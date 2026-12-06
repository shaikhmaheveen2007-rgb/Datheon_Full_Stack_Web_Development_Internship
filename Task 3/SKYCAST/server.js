/**
 * SKYCAST Local Backend API & Proxy Server
 * Zero-dependency Node.js server that serves the SKYCAST frontend and provides
 * /api/weather and /api/forecast endpoints:
 *   - Uses OpenWeatherMap when OPENWEATHERMAP_API_KEY is configured in .env (or x-api-key header).
 *   - Automatically falls back to the keyless live Open-Meteo REST API when no OWM key is set,
 *     so real-time global weather telemetry works out of the box locally.
 */

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { URL } = require("node:url");

const ROOT_DIR = __dirname;
const ENV_PATH = path.join(ROOT_DIR, ".env");
const PLACEHOLDER_KEY = "YOUR_OPENWEATHERMAP_API_KEY";
const OWM_BASE_URL = "https://api.openweathermap.org/data/2.5";
const OPEN_METEO_GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";
const OPEN_METEO_FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const REVERSE_GEOCODE_URL = "https://api.bigdatacloud.net/data/reverse-geocode-client";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".json": "application/json; charset=utf-8",
  ".ico": "image/x-icon",
};

/**
 * Loads key=value pairs from .env without overriding existing process.env variables.
 */
function loadDotEnv(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadDotEnv(ENV_PATH);

const PORT = Number(process.env.PORT) || 8080;

function getServerApiKey(req) {
  const envKey = (process.env.OPENWEATHERMAP_API_KEY || "").trim();
  if (envKey && envKey !== PLACEHOLDER_KEY) {
    return envKey;
  }
  const headerKey = String(req.headers["x-api-key"] || "").trim();
  if (headerKey && headerKey !== PLACEHOLDER_KEY) {
    return headerKey;
  }
  return "";
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

/**
 * Maps WMO weather interpretation codes to OpenWeatherMap-compatible condition objects.
 */
function mapWmoToWeather(code, isDay = true) {
  const suffix = isDay ? "d" : "n";
  if (code === 0) {
    return { id: 800, main: "Clear", description: "clear sky", icon: `01${suffix}` };
  }
  if (code === 1) {
    return { id: 801, main: "Clear", description: "mainly clear", icon: `02${suffix}` };
  }
  if (code === 2) {
    return { id: 802, main: "Clouds", description: "partly cloudy", icon: `02${suffix}` };
  }
  if (code === 3) {
    return { id: 804, main: "Clouds", description: "overcast clouds", icon: `04${suffix}` };
  }
  if (code === 45 || code === 48) {
    return { id: 741, main: "Fog", description: "fog", icon: `50${suffix}` };
  }
  if (code >= 51 && code <= 57) {
    return { id: 300, main: "Drizzle", description: "light drizzle", icon: `09${suffix}` };
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    const desc = code === 65 || code === 82 ? "heavy rain" : code === 61 || code === 80 ? "light rain" : "moderate rain";
    return { id: 500, main: "Rain", description: desc, icon: `10${suffix}` };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { id: 601, main: "Snow", description: "snow", icon: `13${suffix}` };
  }
  if (code >= 95 && code <= 99) {
    return { id: 200, main: "Thunderstorm", description: "thunderstorm", icon: `11${suffix}` };
  }
  return { id: 803, main: "Clouds", description: "cloudy", icon: `03${suffix}` };
}

/**
 * Resolves city name or coordinates for the Open-Meteo fallback provider.
 */
async function resolveLocationForOpenMeteo(q, lat, lon) {
  if (q && q.trim()) {
    const parts = q.split(",").map((p) => p.trim()).filter(Boolean);
    const cityQuery = parts[0];
    const countryFilter = parts[1]?.toUpperCase() || "";

    const geoUrl = new URL(OPEN_METEO_GEOCODE_URL);
    geoUrl.searchParams.set("name", cityQuery);
    geoUrl.searchParams.set("count", "5");
    geoUrl.searchParams.set("language", "en");
    geoUrl.searchParams.set("format", "json");

    const geoRes = await fetch(geoUrl);
    if (!geoRes.ok) {
      throw new Error(`Geocoding service failed (HTTP ${geoRes.status})`);
    }
    const geoJson = await geoRes.json();
    const results = geoJson.results;
    if (!Array.isArray(results) || results.length === 0) {
      return null;
    }

    const matched = countryFilter
      ? results.find((item) => item.country_code?.toUpperCase() === countryFilter) || results[0]
      : results[0];

    return {
      name: matched.name,
      country: matched.country_code || "",
      lat: matched.latitude,
      lon: matched.longitude,
    };
  }

  // Coordinate lookup: best-effort reverse geocode for friendly city/country label
  const numLat = Number(lat);
  const numLon = Number(lon);
  let placeName = "Current Location";
  let countryCode = "";

  try {
    const revUrl = new URL(REVERSE_GEOCODE_URL);
    revUrl.searchParams.set("latitude", String(numLat));
    revUrl.searchParams.set("longitude", String(numLon));
    revUrl.searchParams.set("localityLanguage", "en");
    const revRes = await fetch(revUrl, { signal: AbortSignal.timeout(3000) });
    if (revRes.ok) {
      const revJson = await revRes.json();
      placeName = revJson.city || revJson.locality || revJson.principalSubdivision || placeName;
      countryCode = revJson.countryCode || "";
    }
  } catch {
    // Fallback to generic coordinate label cleanly
  }

  return {
    name: placeName,
    country: countryCode,
    lat: numLat,
    lon: numLon,
  };
}

/**
 * Fetches live weather & forecast from Open-Meteo and shapes it to match OpenWeatherMap schema.
 */
async function handleOpenMeteoFallback(res, q, lat, lon, endpoint) {
  try {
    const location = await resolveLocationForOpenMeteo(q, lat, lon);
    if (!location) {
      sendJson(res, 404, { message: "city not found" });
      return;
    }

    const meteoUrl = new URL(OPEN_METEO_FORECAST_URL);
    meteoUrl.searchParams.set("latitude", String(location.lat));
    meteoUrl.searchParams.set("longitude", String(location.lon));
    meteoUrl.searchParams.set(
      "current",
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m"
    );
    meteoUrl.searchParams.set("hourly", "temperature_2m,weather_code,is_day,visibility,uv_index");
    meteoUrl.searchParams.set("daily", "sunrise,sunset,temperature_2m_max,temperature_2m_min");
    meteoUrl.searchParams.set("forecast_days", "6");
    meteoUrl.searchParams.set("wind_speed_unit", "ms");
    meteoUrl.searchParams.set("timeformat", "unixtime");
    meteoUrl.searchParams.set("timezone", "auto");

    const meteoRes = await fetch(meteoUrl);
    if (!meteoRes.ok) {
      sendJson(res, meteoRes.status, {
        message: `Live fallback weather API error (HTTP ${meteoRes.status}).`,
      });
      return;
    }

    const meteo = await meteoRes.json();
    const timezoneOffset = meteo.utc_offset_seconds ?? 0;

    if (endpoint === "weather") {
      const cur = meteo.current || {};
      const daily = meteo.daily || {};
      const hourly = meteo.hourly || {};
      const isDay = cur.is_day === 1;
      const weatherObj = mapWmoToWeather(cur.weather_code, isDay);

      // Find nearest hourly index for visibility & UV index
      let visibilityMeters;
      let currentUvi;
      if (Array.isArray(hourly.time) && hourly.time.length > 0 && typeof cur.time === "number") {
        let nearestIdx = 0;
        let smallestDiff = Infinity;
        for (let i = 0; i < hourly.time.length; i += 1) {
          const diff = Math.abs(hourly.time[i] - cur.time);
          if (diff < smallestDiff) {
            smallestDiff = diff;
            nearestIdx = i;
          }
        }
        if (typeof hourly.visibility?.[nearestIdx] === "number") {
          visibilityMeters = hourly.visibility[nearestIdx];
        }
        if (typeof hourly.uv_index?.[nearestIdx] === "number") {
          currentUvi = hourly.uv_index[nearestIdx];
        }
      }

      const payload = {
        coord: { lat: location.lat, lon: location.lon },
        weather: [weatherObj],
        main: {
          temp: cur.temperature_2m,
          feels_like: cur.apparent_temperature,
          temp_min: daily.temperature_2m_min?.[0] ?? cur.temperature_2m,
          temp_max: daily.temperature_2m_max?.[0] ?? cur.temperature_2m,
          pressure: typeof cur.surface_pressure === "number" ? Math.round(cur.surface_pressure) : undefined,
          humidity: cur.relative_humidity_2m,
        },
        visibility: visibilityMeters,
        wind: {
          speed: cur.wind_speed_10m,
          deg: cur.wind_direction_10m,
        },
        dt: cur.time ?? Math.floor(Date.now() / 1000),
        sys: {
          country: location.country,
          sunrise: daily.sunrise?.[0],
          sunset: daily.sunset?.[0],
        },
        timezone: timezoneOffset,
        name: location.name,
        uvi: currentUvi,
        _provider: "open-meteo",
      };

      sendJson(res, 200, payload);
      return;
    }

    // Forecast endpoint: sample 3-hour intervals from Open-Meteo hourly telemetry
    const hourly = meteo.hourly || {};
    const times = hourly.time || [];
    const temps = hourly.temperature_2m || [];
    const codes = hourly.weather_code || [];
    const isDays = hourly.is_day || [];

    const list = [];
    for (let i = 0; i < times.length; i += 3) {
      const tempVal = temps[i];
      if (typeof tempVal !== "number") continue;
      const weatherObj = mapWmoToWeather(codes[i], isDays[i] === 1);
      list.push({
        dt: times[i],
        main: {
          temp: tempVal,
          temp_min: tempVal,
          temp_max: tempVal,
        },
        weather: [weatherObj],
      });
    }

    sendJson(res, 200, {
      city: {
        name: location.name,
        country: location.country,
        timezone: timezoneOffset,
        coord: { lat: location.lat, lon: location.lon },
      },
      list,
      _provider: "open-meteo",
    });
  } catch (error) {
    sendJson(res, 502, {
      message: "Unable to reach weather telemetry provider from local API.",
      detail: error.message,
    });
  }
}

/**
 * Proxies /api/weather or /api/forecast to OpenWeatherMap when configured,
 * or falls back to live Open-Meteo telemetry when no OpenWeatherMap key is set.
 */
async function handleWeatherProxy(req, res, requestUrl, endpoint) {
  const q = requestUrl.searchParams.get("q");
  const lat = requestUrl.searchParams.get("lat");
  const lon = requestUrl.searchParams.get("lon");

  const hasCity = Boolean(q && q.trim());
  const hasCoords = lat !== null && lon !== null && lat.trim() !== "" && lon.trim() !== "";

  if (!hasCity && !hasCoords) {
    sendJson(res, 400, {
      message: "Missing required query parameters: provide either 'q' or 'lat' and 'lon'.",
    });
    return;
  }

  const apiKey = getServerApiKey(req);
  if (!apiKey) {
    await handleOpenMeteoFallback(res, q, lat, lon, endpoint);
    return;
  }

  const upstream = new URL(`${OWM_BASE_URL}/${endpoint}`);
  upstream.searchParams.set("appid", apiKey);
  upstream.searchParams.set("units", "metric");

  if (hasCity) {
    upstream.searchParams.set("q", q.trim());
  } else {
    upstream.searchParams.set("lat", lat.trim());
    upstream.searchParams.set("lon", lon.trim());
  }

  try {
    const upstreamRes = await fetch(upstream);
    const text = await upstreamRes.text();
    if (upstreamRes.ok) {
      const parsed = JSON.parse(text);
      parsed._provider = "openweathermap";
      sendJson(res, upstreamRes.status, parsed);
      return;
    }
    res.writeHead(upstreamRes.status, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(text);
  } catch (error) {
    sendJson(res, 502, {
      message: "Unable to reach OpenWeatherMap from local proxy server.",
      detail: error.message,
    });
  }
}

/**
 * Serves static frontend files safely within ROOT_DIR.
 */
function handleStaticFile(res, pathname) {
  const safePath = pathname === "/" ? "/index.html" : pathname;
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(safePath);
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad Request");
    return;
  }

  const resolved = path.resolve(ROOT_DIR, `.${decodedPath}`);
  const relative = path.relative(ROOT_DIR, resolved);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  // Block sensitive files from being served publicly
  const baseName = path.basename(resolved);
  if (baseName.startsWith(".env") || baseName === "server.js") {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
    return;
  }

  fs.readFile(resolved, (err, data) => {
    if (err) {
      res.writeHead(err.code === "ENOENT" ? 404 : 500, {
        "Content-Type": "text/plain; charset=utf-8",
      });
      res.end(err.code === "ENOENT" ? "Not Found" : "Internal Server Error");
      return;
    }

    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
    });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host || `localhost:${PORT}`}`);
  const { pathname } = requestUrl;

  if (req.method === "GET" && pathname === "/api/health") {
    const envKey = (process.env.OPENWEATHERMAP_API_KEY || "").trim();
    const configured = Boolean(envKey && envKey !== PLACEHOLDER_KEY);
    sendJson(res, 200, {
      ok: true,
      mode: "local-proxy",
      configured,
      activeProvider: configured ? "openweathermap" : "open-meteo",
    });
    return;
  }

  if (req.method === "GET" && pathname === "/api/weather") {
    await handleWeatherProxy(req, res, requestUrl, "weather");
    return;
  }

  if (req.method === "GET" && pathname === "/api/forecast") {
    await handleWeatherProxy(req, res, requestUrl, "forecast");
    return;
  }

  if (req.method === "GET" || req.method === "HEAD") {
    handleStaticFile(res, pathname);
    return;
  }

  res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Method Not Allowed");
});

if (require.main === module) {
  server.listen(PORT, () => {
    const hasEnvKey = Boolean(
      (process.env.OPENWEATHERMAP_API_KEY || "").trim() &&
        process.env.OPENWEATHERMAP_API_KEY.trim() !== PLACEHOLDER_KEY
    );
    console.log(`SKYCAST local API server running at http://localhost:${PORT}`);
    console.log(
      hasEnvKey
        ? "OpenWeatherMap API key loaded from .env (primary provider active)."
        : "No OpenWeatherMap key in .env — keyless live Open-Meteo fallback active on /api/weather & /api/forecast."
    );
  });
}

module.exports = { server, loadDotEnv, mapWmoToWeather };
