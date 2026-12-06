/* ==========================================================================
   SKYCAST — Real-Time Weather Forecast & Climate Telemetry Application
   ========================================================================== */

/* --------------------------------------------------------------------------
   API CONFIGURATION
   Replace the placeholder below with your OpenWeatherMap API key.
   Note: Client-side API keys are visible in browser network requests.
   For production deployments, route requests through a backend proxy or
   serverless function so your secret key is never exposed publicly.
   -------------------------------------------------------------------------- */
const API_KEY = "YOUR_OPENWEATHERMAP_API_KEY";

const API_BASE_URL = "https://api.openweathermap.org/data/2.5";
const PLACEHOLDER_KEY = "YOUR_OPENWEATHERMAP_API_KEY";
const REFRESH_COOLDOWN_MS = 5000;
const MAX_RECENT_CITIES = 5;

const STORAGE_KEYS = {
  UNIT: "skycast_unit",
  THEME: "skycast_theme",
  RECENT: "skycast_recent_cities",
  FAVORITES: "skycast_favorite_cities",
  SESSION_KEY: "skycast_session_api_key",
};

/* --------------------------------------------------------------------------
   Application State
   -------------------------------------------------------------------------- */
const state = {
  unit: localStorage.getItem(STORAGE_KEYS.UNIT) === "F" ? "F" : "C",
  theme: localStorage.getItem(STORAGE_KEYS.THEME) === "light" ? "light" : "dark",
  recentCities: loadJsonStorage(STORAGE_KEYS.RECENT, []),
  favoriteCities: loadJsonStorage(STORAGE_KEYS.FAVORITES, []),
  currentWeather: null,
  forecastData: null,
  lastQuery: null, // { type: "city", city } or { type: "coords", lat, lon }
  lastFetchTimestamp: 0,
  isLoading: false,
  activeBackgroundKey: "",
  useLocalProxy: false,
  proxyConfigured: false,
};

/* --------------------------------------------------------------------------
   DOM Element References
   -------------------------------------------------------------------------- */
const dom = {
  body: document.body,
  html: document.documentElement,
  weatherParticles: document.getElementById("weather-particles"),
  loadingOverlay: document.getElementById("loading-overlay"),

  searchForm: document.getElementById("search-form"),
  cityInput: document.getElementById("city-input"),
  clearSearchBtn: document.getElementById("clear-search-btn"),
  locationBtn: document.getElementById("location-btn"),
  locCardBtn: document.getElementById("loc-card-btn"),
  unitCBtn: document.getElementById("unit-c-btn"),
  unitFBtn: document.getElementById("unit-f-btn"),
  themeToggle: document.getElementById("theme-toggle"),
  themeIconSun: document.getElementById("theme-icon-sun"),
  themeIconMoon: document.getElementById("theme-icon-moon"),
  refreshBtn: document.getElementById("refresh-btn"),

  errorBanner: document.getElementById("error-banner"),
  errorMessage: document.getElementById("error-message"),
  dismissErrorBtn: document.getElementById("dismiss-error-btn"),

  apiSetupBanner: document.getElementById("api-setup-banner"),
  apiKeyForm: document.getElementById("api-key-form"),
  sessionApiKeyInput: document.getElementById("session-api-key-input"),

  welcomeLocation: document.getElementById("welcome-location"),
  lastUpdated: document.getElementById("last-updated"),
  quickCityChips: document.querySelectorAll(".city-chip"),

  cityCountry: document.getElementById("city-country"),
  localDatetime: document.getElementById("local-datetime"),
  favoriteToggleBtn: document.getElementById("favorite-toggle-btn"),
  favoriteBtnText: document.getElementById("favorite-btn-text"),
  currentTemp: document.getElementById("current-temp"),
  weatherCondition: document.getElementById("weather-condition"),
  heroFeelsLike: document.getElementById("hero-feels-like"),
  tempHigh: document.getElementById("temp-high"),
  tempLow: document.getElementById("temp-low"),
  weatherIcon: document.getElementById("weather-icon"),
  daylightStatus: document.getElementById("daylight-status"),
  daylightProgress: document.getElementById("daylight-progress"),
  sunriseTime: document.getElementById("sunrise-time"),
  sunsetTime: document.getElementById("sunset-time"),
  weatherAdviceText: document.getElementById("weather-advice-text"),

  humidityValue: document.getElementById("humidity-value"),
  humidityBar: document.getElementById("humidity-bar"),
  humidityStatus: document.getElementById("humidity-status"),
  windSpeed: document.getElementById("wind-speed"),
  windDirection: document.getElementById("wind-direction"),
  windCompassArrow: document.getElementById("wind-compass-arrow"),
  pressureValue: document.getElementById("pressure-value"),
  pressureStatus: document.getElementById("pressure-status"),
  visibilityValue: document.getElementById("visibility-value"),
  visibilityStatus: document.getElementById("visibility-status"),
  uvValue: document.getElementById("uv-value"),
  uvStatus: document.getElementById("uv-status"),
  feelsLikeValue: document.getElementById("feels-like-value"),
  feelsLikeNote: document.getElementById("feels-like-note"),

  forecastGrid: document.getElementById("forecast-grid"),

  locCity: document.getElementById("loc-city"),
  locCountry: document.getElementById("loc-country"),
  locCoords: document.getElementById("loc-coords"),
  locTimezone: document.getElementById("loc-timezone"),
  locPermissionStatus: document.getElementById("loc-permission-status"),

  favoritesList: document.getElementById("favorites-list"),
  favoritesCount: document.getElementById("favorites-count"),
  recentList: document.getElementById("recent-list"),
  clearHistoryBtn: document.getElementById("clear-history-btn"),
};

/* --------------------------------------------------------------------------
   Storage & Helper Utilities
   -------------------------------------------------------------------------- */
function loadJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJsonStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function getActiveApiKey() {
  if (API_KEY && API_KEY.trim() !== "" && API_KEY !== PLACEHOLDER_KEY) {
    return API_KEY.trim();
  }
  const sessionKey = sessionStorage.getItem(STORAGE_KEYS.SESSION_KEY);
  return sessionKey ? sessionKey.trim() : "";
}

function hasValidApiKey() {
  return state.useLocalProxy || getActiveApiKey().length > 0;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getCountryFullName(countryCode) {
  if (!countryCode) return "";
  try {
    const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
    return regionNames.of(countryCode) || countryCode;
  } catch {
    return countryCode;
  }
}

function formatCityTime(unixSeconds, timezoneOffsetSeconds, options = {}) {
  const localMs = (unixSeconds + timezoneOffsetSeconds) * 1000;
  const date = new Date(localMs);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    ...options,
  }).format(date);
}

function formatUtcOffset(offsetSeconds) {
  const sign = offsetSeconds >= 0 ? "+" : "-";
  const absSeconds = Math.abs(offsetSeconds);
  const hours = String(Math.floor(absSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((absSeconds % 3600) / 60)).padStart(2, "0");
  return `UTC${sign}${hours}:${minutes}`;
}

function formatCoordinates(lat, lon) {
  const latDir = lat >= 0 ? "N" : "S";
  const lonDir = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lon).toFixed(4)}° ${lonDir}`;
}

function getCompassDirection(deg) {
  if (typeof deg !== "number" || Number.isNaN(deg)) return null;
  const directions = [
    "N", "NNE", "NE", "ENE",
    "E", "ESE", "SE", "SSE",
    "S", "SSW", "SW", "WSW",
    "W", "WNW", "NW", "NNW",
  ];
  const index = Math.round(((deg % 360) / 22.5)) % 16;
  return directions[index];
}

/* --------------------------------------------------------------------------
   Required Temperature Conversion Function
   -------------------------------------------------------------------------- */
function convertTemperature(value, unit = state.unit) {
  if (typeof value !== "number" || Number.isNaN(value)) return "--";
  const converted = unit === "F" ? (value * 9) / 5 + 32 : value;
  return Math.round(converted);
}

function formatTemp(value, unit = state.unit) {
  const num = convertTemperature(value, unit);
  return num === "--" ? `--°${unit}` : `${num}°${unit}`;
}

/* --------------------------------------------------------------------------
   Loading & Error UI Helpers (Required Functions)
   -------------------------------------------------------------------------- */
function showLoading() {
  state.isLoading = true;
  dom.loadingOverlay.classList.remove("hidden");
  dom.refreshBtn.classList.add("spinning");
}

function hideLoading() {
  state.isLoading = false;
  dom.loadingOverlay.classList.add("hidden");
  dom.refreshBtn.classList.remove("spinning");
}

function showError(message) {
  dom.errorMessage.textContent = message;
  dom.errorBanner.classList.remove("hidden");
}

function clearError() {
  dom.errorBanner.classList.add("hidden");
}

/* --------------------------------------------------------------------------
   API Request Helper & Validation
   -------------------------------------------------------------------------- */
async function requestWeatherJson(url) {
  if (!navigator.onLine) {
    throw new Error("Unable to connect. Please check your internet connection.");
  }

  const headers = {};
  if (state.useLocalProxy && !state.proxyConfigured) {
    const sessionOrClientKey = getActiveApiKey();
    if (sessionOrClientKey) {
      headers["x-api-key"] = sessionOrClientKey;
    }
  }

  let response;
  try {
    response = await fetch(url, Object.keys(headers).length ? { headers } : undefined);
  } catch {
    throw new Error("Unable to connect. Please check your internet connection.");
  }

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("City not found. Please check the city name.");
    }
    if (response.status === 401) {
      throw new Error(
        "API configuration error: Invalid or unactivated OpenWeatherMap API key. Check your .env file or script.js."
      );
    }
    if (response.status === 429) {
      throw new Error("API rate limit reached. Please wait a moment and try again later.");
    }
    if (response.status === 503) {
      throw new Error(
        "Local server API key missing: Set OPENWEATHERMAP_API_KEY in .env or enter a session key above."
      );
    }

    let apiMessage = `Weather service returned an error (HTTP ${response.status}).`;
    try {
      const errBody = await response.json();
      if (errBody && errBody.message) {
        apiMessage = `Weather API error: ${errBody.message}`;
      }
    } catch {
      // Keep default status message
    }
    throw new Error(apiMessage);
  }

  return response.json();
}

function buildWeatherEndpointUrl(endpoint, queryParams) {
  if (state.useLocalProxy) {
    return `/api/${endpoint}?${queryParams}`;
  }
  const key = getActiveApiKey();
  return `${API_BASE_URL}/${endpoint}?${queryParams}&appid=${encodeURIComponent(key)}&units=metric`;
}

/* --------------------------------------------------------------------------
   Required Async API Fetch Functions
   -------------------------------------------------------------------------- */
async function fetchCurrentWeather(city) {
  const normalizedCity = city.trim().replace(/\s*,\s*/g, ",");
  const url = buildWeatherEndpointUrl("weather", `q=${encodeURIComponent(normalizedCity)}`);
  return requestWeatherJson(url);
}

async function fetchFiveDayForecast(city) {
  const normalizedCity = city.trim().replace(/\s*,\s*/g, ",");
  const url = buildWeatherEndpointUrl("forecast", `q=${encodeURIComponent(normalizedCity)}`);
  return requestWeatherJson(url);
}

async function fetchWeatherByCoordinates(lat, lon) {
  if (!hasValidApiKey()) {
    dom.apiSetupBanner.classList.remove("hidden");
    showError("API configuration required: Add OPENWEATHERMAP_API_KEY in .env or enter a session key above.");
    return;
  }

  const coordParams = `lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`;
  const currentUrl = buildWeatherEndpointUrl("weather", coordParams);
  const forecastUrl = buildWeatherEndpointUrl("forecast", coordParams);

  clearError();
  showLoading();

  try {
    const [currentData, forecastData] = await Promise.all([
      requestWeatherJson(currentUrl),
      requestWeatherJson(forecastUrl),
    ]);

    state.currentWeather = currentData;
    state.forecastData = forecastData;
    state.lastQuery = { type: "coords", lat, lon };
    state.lastFetchTimestamp = Date.now();

    displayCurrentWeather(currentData);
    displayFiveDayForecast(forecastData);
    addRecentCity(currentData.name);
    updateLastUpdatedStamp();
  } catch (error) {
    showError(error.message || "Unable to fetch weather for your coordinates.");
  } finally {
    hideLoading();
  }
}

async function loadWeatherForCity(cityInput, options = { recordRecent: true }) {
  const city = cityInput.trim();
  if (!city) {
    showError("Please enter a city name to search.");
    dom.cityInput.focus();
    return;
  }

  if (!hasValidApiKey()) {
    dom.apiSetupBanner.classList.remove("hidden");
    showError("API configuration required: Please add your OpenWeatherMap API key in script.js or the setup banner.");
    return;
  }

  clearError();
  showLoading();

  try {
    const [currentData, forecastData] = await Promise.all([
      fetchCurrentWeather(city),
      fetchFiveDayForecast(city),
    ]);

    state.currentWeather = currentData;
    state.forecastData = forecastData;
    state.lastQuery = { type: "city", city: currentData.name || city };
    state.lastFetchTimestamp = Date.now();

    displayCurrentWeather(currentData);
    displayFiveDayForecast(forecastData);

    if (options.recordRecent && currentData.name) {
      addRecentCity(currentData.name);
    }

    updateLastUpdatedStamp();
  } catch (error) {
    showError(error.message || "Something went wrong while fetching weather data.");
  } finally {
    hideLoading();
  }
}

/* --------------------------------------------------------------------------
   Weather Icon & Dynamic Background Mapping
   -------------------------------------------------------------------------- */
function resolveWeatherIconPath(weatherId, iconCode = "") {
  const isNight = iconCode.endsWith("n");

  if (weatherId >= 200 && weatherId < 300) {
    return "./assets/icons/thunderstorm.svg";
  }
  if (weatherId >= 300 && weatherId < 400) {
    return "./assets/icons/drizzle.svg";
  }
  if (weatherId >= 500 && weatherId < 600) {
    return "./assets/icons/rain.svg";
  }
  if (weatherId >= 600 && weatherId < 700) {
    return "./assets/icons/snow.svg";
  }
  if (weatherId >= 700 && weatherId < 800) {
    return "./assets/icons/mist.svg";
  }
  if (weatherId === 800) {
    return isNight ? "./assets/icons/clear-night.svg" : "./assets/icons/clear-day.svg";
  }
  if (weatherId === 801 || weatherId === 802) {
    return isNight ? "./assets/icons/partly-cloudy-night.svg" : "./assets/icons/partly-cloudy-day.svg";
  }
  return "./assets/icons/cloudy.svg";
}

function updateWeatherBackground(condition, isNight) {
  const normalized = String(condition || "").toLowerCase();
  let weatherClass = "weather-cloudy";
  let particleMode = "cloudy";

  if (normalized.includes("snow") || normalized.includes("sleet") || normalized.includes("blizzard")) {
    weatherClass = "weather-snowy";
    particleMode = "snowy";
  } else if (
    normalized.includes("rain") ||
    normalized.includes("drizzle") ||
    normalized.includes("thunderstorm") ||
    normalized.includes("squall")
  ) {
    weatherClass = "weather-rainy";
    particleMode = "rainy";
  } else if (isNight) {
    weatherClass = "weather-night";
    particleMode = "night";
  } else if (
    normalized.includes("mist") ||
    normalized.includes("fog") ||
    normalized.includes("haze") ||
    normalized.includes("smoke") ||
    normalized.includes("dust")
  ) {
    weatherClass = "weather-mist";
    particleMode = "cloudy";
  } else if (normalized.includes("clear")) {
    weatherClass = "weather-sunny";
    particleMode = "sunny";
  } else {
    weatherClass = "weather-cloudy";
    particleMode = "cloudy";
  }

  dom.body.classList.remove(
    "weather-sunny",
    "weather-rainy",
    "weather-cloudy",
    "weather-snowy",
    "weather-night",
    "weather-mist"
  );
  dom.body.classList.add(weatherClass);

  if (state.activeBackgroundKey !== particleMode) {
    state.activeBackgroundKey = particleMode;
    renderWeatherParticles(particleMode);
  }
}

function renderWeatherParticles(mode) {
  const container = dom.weatherParticles;
  container.innerHTML = "";
  const fragment = document.createDocumentFragment();

  if (mode === "sunny") {
    const orb = document.createElement("div");
    orb.className = "particle-sun-orb";
    fragment.appendChild(orb);

    for (let i = 0; i < 14; i += 1) {
      const mote = document.createElement("div");
      mote.className = "particle-sun-mote";
      const size = 4 + (i % 4) * 3;
      mote.style.width = `${size}px`;
      mote.style.height = `${size}px`;
      mote.style.left = `${(i * 7 + 5) % 95}%`;
      mote.style.top = `${(i * 11 + 15) % 85}%`;
      mote.style.animationDuration = `${6 + (i % 5) * 2}s`;
      mote.style.animationDelay = `${(i % 6) * 0.8}s`;
      fragment.appendChild(mote);
    }
  } else if (mode === "rainy") {
    for (let i = 0; i < 42; i += 1) {
      const drop = document.createElement("div");
      drop.className = "particle-rain";
      drop.style.left = `${(i * 2.4 + (i % 3)) % 100}%`;
      drop.style.height = `${16 + (i % 4) * 6}px`;
      drop.style.animationDuration = `${0.65 + (i % 5) * 0.14}s`;
      drop.style.animationDelay = `${(i % 10) * 0.12}s`;
      fragment.appendChild(drop);
    }
  } else if (mode === "snowy") {
    for (let i = 0; i < 32; i += 1) {
      const flake = document.createElement("div");
      flake.className = "particle-snow";
      const size = 3 + (i % 5) * 1.5;
      flake.style.width = `${size}px`;
      flake.style.height = `${size}px`;
      flake.style.left = `${(i * 3.1 + 2) % 98}%`;
      flake.style.animationDuration = `${5 + (i % 6) * 1.3}s`;
      flake.style.animationDelay = `${(i % 8) * 0.6}s`;
      fragment.appendChild(flake);
    }
  } else if (mode === "night") {
    const moon = document.createElement("div");
    moon.className = "particle-moon-halo";
    fragment.appendChild(moon);

    for (let i = 0; i < 38; i += 1) {
      const star = document.createElement("div");
      star.className = "particle-star";
      const size = i % 5 === 0 ? 3 : 2;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${(i * 13 + 4) % 97}%`;
      star.style.top = `${(i * 17 + 3) % 72}%`;
      star.style.animationDuration = `${2.4 + (i % 4) * 1.1}s`;
      star.style.animationDelay = `${(i % 7) * 0.4}s`;
      fragment.appendChild(star);
    }
  } else {
    for (let i = 0; i < 5; i += 1) {
      const cloud = document.createElement("div");
      cloud.className = "particle-cloud";
      cloud.style.width = `${220 + i * 55}px`;
      cloud.style.height = `${70 + (i % 3) * 24}px`;
      cloud.style.top = `${8 + i * 16}%`;
      cloud.style.left = `${-20 + i * 10}%`;
      cloud.style.animationDuration = `${34 + i * 9}s`;
      cloud.style.animationDelay = `${-i * 7}s`;
      fragment.appendChild(cloud);
    }
  }

  container.appendChild(fragment);
}

/* --------------------------------------------------------------------------
   Render Current Weather & Telemetry
   -------------------------------------------------------------------------- */
function displayCurrentWeather(data) {
  if (!data || !data.main || !data.weather || !data.weather[0]) return;

  const weather = data.weather[0];
  const countryCode = data.sys?.country || "";
  const countryName = getCountryFullName(countryCode);
  const timezone = data.timezone ?? 0;
  const nowUnix = Math.floor(Date.now() / 1000);
  const isNight =
    weather.icon?.endsWith("n") ||
    (data.sys?.sunrise && data.sys?.sunset && (nowUnix < data.sys.sunrise || nowUnix > data.sys.sunset));

  // Update welcome pill & hero location
  const locationLabel = countryName ? `${data.name}, ${countryName}` : data.name;
  dom.welcomeLocation.textContent = locationLabel;
  dom.cityCountry.textContent = countryCode
    ? `${data.name.toUpperCase()}, ${countryName.toUpperCase()}`
    : data.name.toUpperCase();

  dom.localDatetime.textContent = formatCityTime(nowUnix, timezone, {
    weekday: "long",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  // Hero Temperatures & Condition
  dom.currentTemp.textContent = formatTemp(data.main.temp);
  dom.weatherCondition.textContent = weather.description || weather.main;
  dom.heroFeelsLike.textContent = `Feels Like ${formatTemp(data.main.feels_like)}`;
  dom.tempHigh.textContent = `H: ${formatTemp(data.main.temp_max)}`;
  dom.tempLow.textContent = `L: ${formatTemp(data.main.temp_min)}`;

  // Weather Icon & Atmospheric Background
  dom.weatherIcon.src = resolveWeatherIconPath(weather.id, weather.icon);
  dom.weatherIcon.alt = `${weather.description || weather.main} weather icon`;
  updateWeatherBackground(weather.main, isNight);

  // Sunrise, Sunset & Daylight Progress
  if (data.sys?.sunrise && data.sys?.sunset) {
    dom.sunriseTime.textContent = formatCityTime(data.sys.sunrise, timezone, {
      hour: "2-digit",
      minute: "2-digit",
    });
    dom.sunsetTime.textContent = formatCityTime(data.sys.sunset, timezone, {
      hour: "2-digit",
      minute: "2-digit",
    });

    const daySpan = data.sys.sunset - data.sys.sunrise;
    const elapsed = nowUnix - data.sys.sunrise;
    const pct = daySpan > 0 ? Math.min(100, Math.max(0, (elapsed / daySpan) * 100)) : 0;
    dom.daylightProgress.style.width = `${pct.toFixed(0)}%`;

    if (nowUnix < data.sys.sunrise) {
      dom.daylightStatus.textContent = "Before sunrise";
    } else if (nowUnix > data.sys.sunset) {
      dom.daylightStatus.textContent = "After sunset";
    } else {
      dom.daylightStatus.textContent = `${Math.round(pct)}% daylight elapsed`;
    }
  } else {
    dom.sunriseTime.textContent = "—";
    dom.sunsetTime.textContent = "—";
    dom.daylightProgress.style.width = "0%";
    dom.daylightStatus.textContent = "—";
  }

  // Telemetry Card 1: Humidity
  const humidity = data.main.humidity;
  dom.humidityValue.textContent = typeof humidity === "number" ? `${humidity}%` : "—";
  dom.humidityBar.style.width = typeof humidity === "number" ? `${Math.min(100, Math.max(0, humidity))}%` : "0%";
  dom.humidityStatus.textContent = describeHumidity(humidity);

  // Telemetry Card 2: Wind Speed & Direction
  const windMs = data.wind?.speed;
  if (typeof windMs === "number") {
    const windKmh = (windMs * 3.6).toFixed(1);
    dom.windSpeed.textContent = `${windKmh} km/h`;
    const compass = getCompassDirection(data.wind.deg);
    dom.windDirection.textContent = compass
      ? `Direction: ${compass} (${Math.round(data.wind.deg)}°) • ${windMs.toFixed(1)} m/s`
      : `Speed: ${windMs.toFixed(1)} m/s`;
    if (typeof data.wind.deg === "number") {
      dom.windCompassArrow.style.transform = `rotate(${data.wind.deg}deg)`;
    }
  } else {
    dom.windSpeed.textContent = "—";
    dom.windDirection.textContent = "Direction: Unavailable";
  }

  // Telemetry Card 3: Atmospheric Pressure
  const pressure = data.main.pressure;
  dom.pressureValue.textContent = typeof pressure === "number" ? `${pressure} hPa` : "—";
  dom.pressureStatus.textContent = describePressure(pressure);

  // Telemetry Card 4: Visibility
  if (typeof data.visibility === "number") {
    const visKm = (data.visibility / 1000).toFixed(1);
    dom.visibilityValue.textContent = `${visKm} km`;
    dom.visibilityStatus.textContent = describeVisibility(data.visibility);
  } else {
    dom.visibilityValue.textContent = "Unavailable";
    dom.visibilityStatus.textContent = "Visibility sensor data unavailable";
  }

  // Telemetry Card 5: UV Index (honest state when not returned by standard 2.5 endpoints)
  if (typeof data.uvi === "number") {
    dom.uvValue.textContent = data.uvi.toFixed(1);
    dom.uvValue.classList.remove("telemetry-unavailable");
    dom.uvStatus.textContent = "Live ultraviolet index";
  } else {
    dom.uvValue.textContent = "Unavailable";
    dom.uvValue.classList.add("telemetry-unavailable");
    dom.uvStatus.textContent = "Not included in standard OpenWeatherMap 2.5 API";
  }

  // Telemetry Card 6: Feels Like
  dom.feelsLikeValue.textContent = formatTemp(data.main.feels_like);
  const tempDiff = Math.round(data.main.feels_like - data.main.temp);
  if (tempDiff >= 2) {
    dom.feelsLikeNote.textContent = "Feels warmer than actual air temp";
  } else if (tempDiff <= -2) {
    dom.feelsLikeNote.textContent = "Feels cooler due to wind or moisture";
  } else {
    dom.feelsLikeNote.textContent = "Close to actual air temperature";
  }

  // Weather Advice
  dom.weatherAdviceText.textContent = generateWeatherAdvice(data);

  // Location Telemetry Card
  dom.locCity.textContent = data.name || "—";
  dom.locCountry.textContent = countryName ? `${countryName} (${countryCode})` : countryCode || "—";
  if (data.coord && typeof data.coord.lat === "number" && typeof data.coord.lon === "number") {
    dom.locCoords.textContent = formatCoordinates(data.coord.lat, data.coord.lon);
  } else {
    dom.locCoords.textContent = "—";
  }
  dom.locTimezone.textContent = formatUtcOffset(timezone);

  // Favorite Button Sync
  dom.favoriteToggleBtn.disabled = false;
  syncFavoriteButtonState(data.name, countryCode);
}

/* --------------------------------------------------------------------------
   Render 5-Day Forecast (Grouped by Calendar Day + Array.map)
   -------------------------------------------------------------------------- */
function displayFiveDayForecast(data) {
  if (!data || !Array.isArray(data.list) || data.list.length === 0) {
    dom.forecastGrid.innerHTML = `
      <div class="forecast-placeholder glass-card">
        5-day forecast data is currently unavailable for this location.
      </div>
    `;
    return;
  }

  const timezone = data.city?.timezone ?? state.currentWeather?.timezone ?? 0;

  // Group 3-hour interval records by local calendar day
  const groupedByDay = new Map();

  for (const item of data.list) {
    const localMs = (item.dt + timezone) * 1000;
    const localDate = new Date(localMs);
    const dayKey = `${localDate.getUTCFullYear()}-${String(localDate.getUTCMonth() + 1).padStart(2, "0")}-${String(
      localDate.getUTCDate()
    ).padStart(2, "0")}`;

    if (!groupedByDay.has(dayKey)) {
      groupedByDay.set(dayKey, []);
    }
    groupedByDay.get(dayKey).push({ item, localHour: localDate.getUTCHours(), localDate });
  }

  // Prefer upcoming 5 days if more than 5 calendar dates exist; otherwise take up to 5
  const allDays = Array.from(groupedByDay.entries());
  const todayFormatted = (() => {
    const nowLocal = new Date((Math.floor(Date.now() / 1000) + timezone) * 1000);
    return `${nowLocal.getUTCFullYear()}-${String(nowLocal.getUTCMonth() + 1).padStart(2, "0")}-${String(
      nowLocal.getUTCDate()
    ).padStart(2, "0")}`;
  })();

  let selectedDays = allDays.filter(([key]) => key !== todayFormatted);
  if (selectedDays.length < 5) {
    selectedDays = allDays.slice(0, 5);
  } else {
    selectedDays = selectedDays.slice(0, 5);
  }

  const dailySummaries = selectedDays.map(([, entries]) => {
    let minTemp = Infinity;
    let maxTemp = -Infinity;

    for (const { item } of entries) {
      if (typeof item.main?.temp_min === "number" && item.main.temp_min < minTemp) {
        minTemp = item.main.temp_min;
      }
      if (typeof item.main?.temp_max === "number" && item.main.temp_max > maxTemp) {
        maxTemp = item.main.temp_max;
      }
    }

    // Select representative forecast nearest midday (12:00 local time)
    const representative = entries.reduce((best, candidate) => {
      const bestDiff = Math.abs(best.localHour - 12);
      const candDiff = Math.abs(candidate.localHour - 12);
      return candDiff < bestDiff ? candidate : best;
    }, entries[0]);

    const repItem = representative.item;
    const repWeather = repItem.weather?.[0] || { id: 803, main: "Clouds", description: "Cloudy", icon: "03d" };
    const dayName = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short" }).format(
      representative.localDate
    );
    const dateLabel = new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      month: "short",
      day: "numeric",
    }).format(representative.localDate);

    // Ensure forecast cards show daytime variant icons for midday summary
    const dayIconCode = repWeather.icon ? repWeather.icon.replace("n", "d") : "02d";

    return {
      dayName,
      dateLabel,
      condition: repWeather.description || repWeather.main,
      iconPath: resolveWeatherIconPath(repWeather.id, dayIconCode),
      maxTemp,
      minTemp,
    };
  });

  // Render dynamically via Array.map()
  const cardsMarkup = dailySummaries
    .map(
      (day) => `
        <article class="forecast-card glass-card">
          <div class="forecast-day">${escapeHtml(day.dayName)}</div>
          <div class="forecast-date">${escapeHtml(day.dateLabel)}</div>
          <img
            src="${escapeHtml(day.iconPath)}"
            alt="${escapeHtml(day.condition)} icon"
            class="forecast-icon"
            width="58"
            height="58"
          >
          <div class="forecast-condition">${escapeHtml(day.condition)}</div>
          <div class="forecast-temps">
            <span class="forecast-max">${escapeHtml(formatTemp(day.maxTemp))}</span>
            <span class="forecast-min">${escapeHtml(formatTemp(day.minTemp))}</span>
          </div>
        </article>
      `
    )
    .join("");

  dom.forecastGrid.innerHTML = cardsMarkup;
}

/* --------------------------------------------------------------------------
   Contextual Telemetry Descriptors & Weather Advice
   -------------------------------------------------------------------------- */
function describeHumidity(humidity) {
  if (typeof humidity !== "number") return "Relative air moisture";
  if (humidity < 30) return "Dry air";
  if (humidity <= 60) return "Comfortable moisture";
  if (humidity <= 80) return "Noticeably humid";
  return "High moisture / muggy";
}

function describePressure(pressure) {
  if (typeof pressure !== "number") return "Barometric reading";
  if (pressure < 1005) return "Low pressure — unsettled sky possible";
  if (pressure <= 1020) return "Normal sea-level pressure";
  return "High pressure — generally stable conditions";
}

function describeVisibility(meters) {
  const km = meters / 1000;
  if (km >= 10) return "Clear, unobstructed visibility";
  if (km >= 5) return "Moderate visibility";
  if (km >= 2) return "Reduced visibility — haze or light rain";
  return "Low visibility — exercise caution outdoors";
}

function generateWeatherAdvice(data) {
  const weatherId = data.weather?.[0]?.id ?? 800;
  const tempC = data.main?.temp ?? 22;
  const windMs = data.wind?.speed ?? 0;
  const humidity = data.main?.humidity ?? 50;

  if (weatherId >= 200 && weatherId < 300) {
    return "Thunderstorms active in the area. Plan indoor time where possible and carry waterproof gear.";
  }
  if (weatherId >= 300 && weatherId < 600) {
    return "Rain or drizzle expected. Consider carrying an umbrella and wearing water-resistant footwear.";
  }
  if (weatherId >= 600 && weatherId < 700) {
    return "Snowy conditions detected. Dress in insulated layers and allow extra travel time.";
  }
  if (weatherId >= 700 && weatherId < 800) {
    return "Misty or hazy visibility. Keep headlights on if driving and pace outdoor activity.";
  }
  if (tempC >= 33) {
    return "High temperatures recorded. Stay hydrated, seek shade during peak sun, and wear breathable fabrics.";
  }
  if (tempC <= 10) {
    return "Chilly conditions outside. Consider wearing a warm jacket or layered clothing.";
  }
  if (windMs >= 10) {
    return "Breezy to windy conditions. Secure loose items outdoors and consider a windproof layer.";
  }
  if (humidity >= 80) {
    return "High humidity levels. Light, moisture-wicking clothing can help keep you comfortable.";
  }
  return "Pleasant conditions overall — a great window for outdoor errands or a walk.";
}

/* --------------------------------------------------------------------------
   Unit Toggle (°C / °F) & Theme Toggle (Light / Dark)
   -------------------------------------------------------------------------- */
function applyTemperatureUnit(unit) {
  state.unit = unit === "F" ? "F" : "C";
  localStorage.setItem(STORAGE_KEYS.UNIT, state.unit);

  dom.unitCBtn.classList.toggle("active", state.unit === "C");
  dom.unitFBtn.classList.toggle("active", state.unit === "F");
  dom.unitCBtn.setAttribute("aria-pressed", String(state.unit === "C"));
  dom.unitFBtn.setAttribute("aria-pressed", String(state.unit === "F"));

  // Convert all displayed temperatures using cached API responses without refetching
  if (state.currentWeather) {
    displayCurrentWeather(state.currentWeather);
  }
  if (state.forecastData) {
    displayFiveDayForecast(state.forecastData);
  }
}

function applyTheme(theme) {
  state.theme = theme === "light" ? "light" : "dark";
  localStorage.setItem(STORAGE_KEYS.THEME, state.theme);
  dom.html.setAttribute("data-theme", state.theme);

  if (state.theme === "light") {
    dom.themeIconSun.classList.remove("hidden");
    dom.themeIconMoon.classList.add("hidden");
  } else {
    dom.themeIconSun.classList.add("hidden");
    dom.themeIconMoon.classList.remove("hidden");
  }
}

/* --------------------------------------------------------------------------
   Recent Searches & Favorite Cities (localStorage)
   -------------------------------------------------------------------------- */
function addRecentCity(cityName) {
  if (!cityName) return;
  const cleaned = cityName.trim();
  const filtered = state.recentCities.filter((c) => c.toLowerCase() !== cleaned.toLowerCase());
  state.recentCities = [cleaned, ...filtered].slice(0, MAX_RECENT_CITIES);
  saveJsonStorage(STORAGE_KEYS.RECENT, state.recentCities);
  renderRecentCities();
}

function renderRecentCities() {
  if (state.recentCities.length === 0) {
    dom.recentList.innerHTML = `<p class="empty-hint">Your last 5 searched cities will appear here.</p>`;
    dom.clearHistoryBtn.classList.add("hidden");
    return;
  }

  dom.clearHistoryBtn.classList.remove("hidden");
  dom.recentList.innerHTML = state.recentCities
    .map(
      (city) => `
        <button type="button" class="recent-pill" data-city="${escapeHtml(city)}">
          ${escapeHtml(city)}
        </button>
      `
    )
    .join("");
}

function getFavoriteKey(name, country) {
  return country ? `${name}, ${country}` : name;
}

function isCityFavorite(name, country) {
  const target = getFavoriteKey(name, country).toLowerCase();
  return state.favoriteCities.some((fav) => fav.toLowerCase() === target);
}

function syncFavoriteButtonState(name, country) {
  const saved = isCityFavorite(name, country);
  dom.favoriteToggleBtn.classList.toggle("is-favorite", saved);
  dom.favoriteToggleBtn.setAttribute("aria-pressed", String(saved));
  dom.favoriteBtnText.textContent = saved ? "Saved" : "Save";
}

function toggleFavoriteCurrentCity() {
  if (!state.currentWeather) return;
  const name = state.currentWeather.name;
  const country = state.currentWeather.sys?.country || "";
  const key = getFavoriteKey(name, country);

  if (isCityFavorite(name, country)) {
    state.favoriteCities = state.favoriteCities.filter((fav) => fav.toLowerCase() !== key.toLowerCase());
  } else {
    state.favoriteCities = [key, ...state.favoriteCities];
  }

  saveJsonStorage(STORAGE_KEYS.FAVORITES, state.favoriteCities);
  syncFavoriteButtonState(name, country);
  renderFavoriteCities();
}

function renderFavoriteCities() {
  dom.favoritesCount.textContent = String(state.favoriteCities.length);

  if (state.favoriteCities.length === 0) {
    dom.favoritesList.innerHTML = `<p class="empty-hint">No favorite cities saved yet. Click Save on any city.</p>`;
    return;
  }

  dom.favoritesList.innerHTML = state.favoriteCities
    .map(
      (fav) => `
        <div class="saved-pill">
          <button type="button" class="saved-pill-btn" data-city="${escapeHtml(fav)}">
            ${escapeHtml(fav)}
          </button>
          <button
            type="button"
            class="saved-pill-remove"
            data-remove="${escapeHtml(fav)}"
            aria-label="Remove ${escapeHtml(fav)} from favorites"
          >
            &times;
          </button>
        </div>
      `
    )
    .join("");
}

function updateLastUpdatedStamp() {
  const formatted = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date());
  const provider = state.currentWeather?._provider;
  const sourceLabel =
    provider === "open-meteo"
      ? " • Live via Open-Meteo (Local API)"
      : provider === "openweathermap"
        ? " • Live via OpenWeatherMap"
        : "";
  dom.lastUpdated.textContent = `Last updated: ${formatted}${sourceLabel}`;
}

/* --------------------------------------------------------------------------
   Geolocation Handler (Only triggered on explicit user click)
   -------------------------------------------------------------------------- */
function handleGeolocationRequest() {
  if (!("geolocation" in navigator)) {
    dom.locPermissionStatus.textContent =
      "Geolocation is not supported by your browser. Please search for a city manually.";
    showError("Geolocation is unavailable in this browser. Please search for a city manually.");
    return;
  }

  dom.locPermissionStatus.textContent = "Requesting your current location permission...";

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      dom.locPermissionStatus.textContent = `Location detected (${latitude.toFixed(2)}, ${longitude.toFixed(2)}).`;
      fetchWeatherByCoordinates(latitude, longitude);
    },
    (geoError) => {
      if (geoError.code === geoError.PERMISSION_DENIED) {
        dom.locPermissionStatus.textContent =
          "Location permission was denied. You can search for any city manually above.";
        showError("Location permission denied. Please search for a city manually.");
      } else if (geoError.code === geoError.POSITION_UNAVAILABLE) {
        dom.locPermissionStatus.textContent =
          "Your location information is currently unavailable. Please search manually.";
        showError("Unable to determine your location. Please search for a city manually.");
      } else {
        dom.locPermissionStatus.textContent =
          "Location request timed out. Please try again or search manually.";
        showError("Location request timed out. Please search for a city manually.");
      }
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
  );
}

/* --------------------------------------------------------------------------
   Event Listeners
   -------------------------------------------------------------------------- */
function bindEvents() {
  // Search Form (Enter key & Search button)
  dom.searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    loadWeatherForCity(dom.cityInput.value);
  });

  // Clear search input button visibility
  dom.cityInput.addEventListener("input", () => {
    dom.clearSearchBtn.classList.toggle("hidden", dom.cityInput.value.trim().length === 0);
  });

  dom.clearSearchBtn.addEventListener("click", () => {
    dom.cityInput.value = "";
    dom.clearSearchBtn.classList.add("hidden");
    dom.cityInput.focus();
  });

  // Dismiss error banner
  dom.dismissErrorBtn.addEventListener("click", clearError);

  // API Setup session key form
  dom.apiKeyForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const enteredKey = dom.sessionApiKeyInput.value.trim();
    if (!enteredKey) {
      showError("Please enter a valid OpenWeatherMap API key.");
      return;
    }
    sessionStorage.setItem(STORAGE_KEYS.SESSION_KEY, enteredKey);
    dom.apiSetupBanner.classList.add("hidden");
    dom.sessionApiKeyInput.value = "";
    clearError();
    const initialCity = state.recentCities[0] || "Mumbai";
    loadWeatherForCity(initialCity, { recordRecent: false });
  });

  // Quick Explore Chips
  dom.quickCityChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const city = chip.dataset.city;
      if (city) {
        dom.cityInput.value = city;
        dom.clearSearchBtn.classList.remove("hidden");
        loadWeatherForCity(city);
      }
    });
  });

  // Temperature Unit Toggle
  dom.unitCBtn.addEventListener("click", () => applyTemperatureUnit("C"));
  dom.unitFBtn.addEventListener("click", () => applyTemperatureUnit("F"));

  // Theme Toggle
  dom.themeToggle.addEventListener("click", () => {
    applyTheme(state.theme === "dark" ? "light" : "dark");
  });

  // Manual Refresh with anti-spam cooldown
  dom.refreshBtn.addEventListener("click", () => {
    if (state.isLoading) return;
    if (!state.lastQuery) {
      showError("Search for a city first before refreshing.");
      return;
    }
    const elapsed = Date.now() - state.lastFetchTimestamp;
    if (elapsed < REFRESH_COOLDOWN_MS) {
      const waitSec = Math.ceil((REFRESH_COOLDOWN_MS - elapsed) / 1000);
      showError(`Weather data was just updated. Please wait ${waitSec}s before refreshing again.`);
      return;
    }
    if (state.lastQuery.type === "coords") {
      fetchWeatherByCoordinates(state.lastQuery.lat, state.lastQuery.lon);
    } else {
      loadWeatherForCity(state.lastQuery.city, { recordRecent: false });
    }
  });

  // Geolocation Buttons
  dom.locationBtn.addEventListener("click", handleGeolocationRequest);
  dom.locCardBtn.addEventListener("click", handleGeolocationRequest);

  // Favorite Toggle
  dom.favoriteToggleBtn.addEventListener("click", toggleFavoriteCurrentCity);

  // Delegated Clicks for Favorite Cities
  dom.favoritesList.addEventListener("click", (event) => {
    const removeBtn = event.target.closest("[data-remove]");
    if (removeBtn) {
      const target = removeBtn.dataset.remove;
      state.favoriteCities = state.favoriteCities.filter((fav) => fav !== target);
      saveJsonStorage(STORAGE_KEYS.FAVORITES, state.favoriteCities);
      renderFavoriteCities();
      if (state.currentWeather) {
        syncFavoriteButtonState(state.currentWeather.name, state.currentWeather.sys?.country || "");
      }
      return;
    }

    const cityBtn = event.target.closest("[data-city]");
    if (cityBtn) {
      const city = cityBtn.dataset.city;
      dom.cityInput.value = city;
      dom.clearSearchBtn.classList.remove("hidden");
      loadWeatherForCity(city);
    }
  });

  // Delegated Clicks for Recent Searches
  dom.recentList.addEventListener("click", (event) => {
    const recentBtn = event.target.closest("[data-city]");
    if (recentBtn) {
      const city = recentBtn.dataset.city;
      dom.cityInput.value = city;
      dom.clearSearchBtn.classList.remove("hidden");
      loadWeatherForCity(city);
    }
  });

  // Clear Recent History
  dom.clearHistoryBtn.addEventListener("click", () => {
    state.recentCities = [];
    saveJsonStorage(STORAGE_KEYS.RECENT, []);
    renderRecentCities();
  });
}

/* --------------------------------------------------------------------------
   Initialization
   -------------------------------------------------------------------------- */
async function detectLocalProxy() {
  if (typeof window === "undefined" || window.location?.protocol === "file:") {
    return;
  }
  try {
    const res = await fetch("/api/health", { cache: "no-store" });
    if (!res.ok) return;
    const health = await res.json();
    if (health && health.mode === "local-proxy") {
      state.useLocalProxy = true;
      state.proxyConfigured = Boolean(health.configured);
    }
  } catch {
    // Running on a plain static server without Node proxy
  }
}

async function initApp() {
  applyTheme(state.theme);
  applyTemperatureUnit(state.unit);
  renderRecentCities();
  renderFavoriteCities();
  updateWeatherBackground("Clouds", false);
  bindEvents();

  await detectLocalProxy();

  if (hasValidApiKey()) {
    dom.apiSetupBanner.classList.add("hidden");
    const defaultCity = state.recentCities[0] || "Mumbai";
    await loadWeatherForCity(defaultCity, { recordRecent: false });
  } else {
    dom.apiSetupBanner.classList.remove("hidden");
  }
}

document.addEventListener("DOMContentLoaded", initApp);
