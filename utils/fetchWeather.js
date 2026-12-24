
const axios = require("axios");

const URL =
  "https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=36.75&lon=3.06";

// MET Norway requires at least 3 hours between identical requests
// for locations outside Nordic countries.
const CACHE_DURATION = 3 * 60 * 60 * 1000 + 5 * 60 * 1000;

let cachedWeather = null;
let lastApiFetch = 0;

async function fetchWeather() {
  const now = Date.now();

  // Reuse the cached weather data when it is still valid.
  if (cachedWeather && now - lastApiFetch < CACHE_DURATION) {
    return {
      ...cachedWeather,
      timestamp: new Date()
    };
  }

  try {
    const response = await axios.get(URL, {
      timeout: 15000,
      headers: {
        "User-Agent":
          "CheroukWeatherMonitor/1.0 (https://github.com/cheroukmeriem05-ux/weather-app)"
      }
    });

    const details =
      response.data.properties.timeseries[0].data.instant.details;

    const temperature = details.air_temperature;
    const humidity = details.relative_humidity;

    if (
      typeof temperature !== "number" ||
      typeof humidity !== "number"
    ) {
      throw new Error("Invalid weather data received.");
    }

    cachedWeather = {
      temperature,
      humidity
    };

    lastApiFetch = Date.now();

    return {
      ...cachedWeather,
      timestamp: new Date()
    };

  } catch (error) {
    console.error("Weather API error:", error.message);

    // If the API temporarily fails, use previously cached data.
    if (cachedWeather) {
      console.log("Using previously cached weather data.");

      return {
        ...cachedWeather,
        timestamp: new Date()
      };
    }

    throw error;
  }
}

module.exports = fetchWeather;

