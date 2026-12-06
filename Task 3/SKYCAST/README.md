# SKYCAST — Real-Time Weather Forecast & Climate Telemetry

> **"Weather, Wherever Life Takes You."**

SKYCAST is a responsive, glassmorphic weather forecasting and climate telemetry web application built with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)** using the **OpenWeatherMap REST API**.

---

## Features

- **Global City Search**: Search any city worldwide via Enter key or Search button, plus 1-click Quick Explore city chips.
- **Current Weather Hero Card**: City & full country name, city-local date & time, dynamic weather icon, large temperature display, condition description, feels-like temperature, daily high/low, sunrise/sunset times, and a live daylight progress bar.
- **Weather at a Glance (Telemetry Grid)**:
  - **Humidity** (`%` + moisture meter + comfort status)
  - **Wind Speed & Direction** (`km/h`, `m/s`, compass bearing & rotating directional arrow)
  - **Atmospheric Pressure** (`hPa` + barometric interpretation)
  - **Visibility** (`km` + clarity descriptor)
  - **UV Index** (displays an explicit `Unavailable` state when using the standard OpenWeatherMap 2.5 tier rather than inventing data)
  - **Feels Like** (apparent temperature + thermal delta note)
- **5-Day Forecast**: Dynamically groups 3-hour forecast intervals by calendar day, calculates daily min/max temperatures, selects a midday-representative condition, and renders 5 cards using `Array.map()`.
- **Dynamic Weather Backgrounds**: Smoothly switches atmospheric gradients and lightweight particle effects (Sunny, Rainy, Cloudy, Snowy, Night, Mist) while respecting `prefers-reduced-motion`.
- **°C / °F Instant Conversion**: Converts all current and 5-day forecast temperatures in memory without redundant API calls.
- **Light & Dark Themes**: Full Light/Dark mode toggle persisted in `localStorage`.
- **Location Telemetry & Geolocation**: Displays exact latitude, longitude, and UTC offset; requests browser GPS coordinates only on explicit user click, with friendly fallback if denied.
- **Favorites, Recent Searches & Weather Advice**: Save/remove favorite cities, access the last 5 searched cities, clear search history, manually refresh with cooldown protection, and view general weather suggestions.

---

## Project Structure

```text
SKYCAST/
├── index.html
├── style.css
├── script.js
├── README.md
└── assets/
    ├── icons/
    │   ├── clear-day.svg
    │   ├── clear-night.svg
    │   ├── cloudy.svg
    │   ├── drizzle.svg
    │   ├── mist.svg
    │   ├── partly-cloudy-day.svg
    │   ├── partly-cloudy-night.svg
    │   ├── rain.svg
    │   ├── skycast-logo.svg
    │   └── snow.svg
    │   └── thunderstorm.svg
    └── images/
        └── telemetry-grid.svg
```

---

## Setup & Configuration

### Option 1 (Recommended): Local Node.js API & Proxy Server (Port `8080`)

1. Start the local server (zero external dependencies — no `npm install` needed):
   ```bash
   node --use-system-ca server.js
   ```
   *(Or `npm start`; `--use-system-ca` ensures Node.js trusts your OS root certificates on Windows.)*
2. Open [http://localhost:8080](http://localhost:8080).
   - **With an OpenWeatherMap key in `.env`**: Requests to `/api/weather` and `/api/forecast` proxy to OpenWeatherMap using `OPENWEATHERMAP_API_KEY`.
   - **Without an OpenWeatherMap key**: `server.js` automatically falls back to the keyless live **Open-Meteo** REST API (`open-meteo.com`) so real-time global weather & 5-day forecasts work out of the box locally.
3. To enable OpenWeatherMap as the primary provider, set your key in `.env`:
   ```env
   OPENWEATHERMAP_API_KEY=your_actual_api_key_here
   PORT=8080
   ```
   and restart `node server.js`.

### Option 2: Direct Static Frontend

1. Replace the placeholder in `script.js`:
   ```js
   const API_KEY = "YOUR_OPENWEATHERMAP_API_KEY";
   ```
   *(Or paste your key into the in-app setup banner for temporary testing during a browser session.)*
2. Open `index.html` using a static server or directly in your browser.

---

## API Endpoints Used

- **Local API Endpoints** (when running `node server.js`):
  - `GET /api/health`
  - `GET /api/weather?q={city}` or `GET /api/weather?lat={lat}&lon={lon}`
  - `GET /api/forecast?q={city}` or `GET /api/forecast?lat={lat}&lon={lon}`
- **Primary Upstream (OpenWeatherMap)**:
  - `https://api.openweathermap.org/data/2.5/weather` (`units=metric`)
  - `https://api.openweathermap.org/data/2.5/forecast` (`units=metric`)
- **Keyless Local Fallback (Open-Meteo)**:
  - `https://geocoding-api.open-meteo.com/v1/search`
  - `https://api.open-meteo.com/v1/forecast`

> **UV Index Note**: Standard OpenWeatherMap `/data/2.5/weather` and `/data/2.5/forecast` endpoints do not include UV index readings, so SKYCAST displays `Unavailable` when using that tier. When live Open-Meteo telemetry supplies `uv_index`, it is displayed from the real response.

---

## Security & Production Deployment Note

`.env` is included in `.gitignore` so your API key is never committed to GitHub. Never expose a real secret in client-side JavaScript (`script.js`) in a public repository. For cloud production deployments, keep using a backend proxy or serverless function (e.g., Netlify Functions, Vercel Serverless Functions, or Cloudflare Workers) with your API key stored as a server-side environment variable.
