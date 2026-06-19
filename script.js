const searchForm = document.querySelector("#searchForm");
const cityInput = document.querySelector("#cityInput");
const locationBtn = document.querySelector("#locationBtn");
const statusText = document.querySelector("#status");
const cityName = document.querySelector("#cityName");
const dateText = document.querySelector("#dateText");
const weatherIcon = document.querySelector("#weatherIcon");
const temperature = document.querySelector("#temperature");
const condition = document.querySelector("#condition");
const feelsLike = document.querySelector("#feelsLike");
const humidity = document.querySelector("#humidity");
const wind = document.querySelector("#wind");
const pressure = document.querySelector("#pressure");
const forecastList = document.querySelector("#forecastList");
const timezoneText = document.querySelector("#timezone");

const weatherCodes = {
  0: ["Clear sky", "SUN"],
  1: ["Mainly clear", "SUN"],
  2: ["Partly cloudy", "CLOUD"],
  3: ["Overcast", "CLOUD"],
  45: ["Fog", "FOG"],
  48: ["Depositing rime fog", "FOG"],
  51: ["Light drizzle", "RAIN"],
  53: ["Moderate drizzle", "RAIN"],
  55: ["Dense drizzle", "RAIN"],
  56: ["Freezing drizzle", "RAIN"],
  57: ["Freezing drizzle", "RAIN"],
  61: ["Slight rain", "RAIN"],
  63: ["Moderate rain", "RAIN"],
  65: ["Heavy rain", "RAIN"],
  66: ["Freezing rain", "RAIN"],
  67: ["Freezing rain", "RAIN"],
  71: ["Slight snow", "SNOW"],
  73: ["Moderate snow", "SNOW"],
  75: ["Heavy snow", "SNOW"],
  77: ["Snow grains", "SNOW"],
  80: ["Rain showers", "RAIN"],
  81: ["Rain showers", "RAIN"],
  82: ["Violent showers", "STORM"],
  85: ["Snow showers", "SNOW"],
  86: ["Snow showers", "SNOW"],
  95: ["Thunderstorm", "STORM"],
  96: ["Thunderstorm with hail", "STORM"],
  99: ["Thunderstorm with hail", "STORM"]
};

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();

  if (city) {
    loadWeatherByCity(city);
  }
});

locationBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showStatus("Geolocation is not supported by this browser.", true);
    return;
  }

  showStatus("Getting your location...");
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      loadWeather(latitude, longitude, "Your Location");
    },
    () => showStatus("Location permission denied. Search a city instead.", true)
  );
});

async function loadWeatherByCity(city) {
  try {
    showStatus("Searching city...");
    const location = await getCoordinates(city);
    await loadWeather(location.latitude, location.longitude, location.label);
  } catch (error) {
    showStatus(error.message, true);
  }
}

async function getCoordinates(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Could not search that city right now.");
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error("City not found. Try another city name.");
  }

  const place = data.results[0];
  const admin = place.admin1 ? `${place.admin1}, ` : "";

  return {
    latitude: place.latitude,
    longitude: place.longitude,
    label: `${place.name}, ${admin}${place.country}`
  };
}

async function loadWeather(latitude, longitude, label) {
  try {
    showStatus("Loading weather...");
    const params = new URLSearchParams({
      latitude,
      longitude,
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,pressure_msl",
      daily: "weather_code,temperature_2m_max,temperature_2m_min",
      forecast_days: "5",
      timezone: "auto"
    });
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);

    if (!response.ok) {
      throw new Error("Weather API request failed. Please try again.");
    }

    const data = await response.json();
    renderWeather(data, label);
    showStatus("");
  } catch (error) {
    showStatus(error.message, true);
  }
}

function renderWeather(data, label) {
  const current = data.current;
  const weather = getWeatherInfo(current.weather_code);

  cityName.textContent = label;
  dateText.textContent = formatFullDate(current.time);
  weatherIcon.textContent = weather.icon;
  temperature.textContent = Math.round(current.temperature_2m);
  condition.textContent = weather.text;
  feelsLike.textContent = `${Math.round(current.apparent_temperature)} deg C`;
  humidity.textContent = `${current.relative_humidity_2m}%`;
  wind.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  pressure.textContent = `${Math.round(current.pressure_msl)} hPa`;
  timezoneText.textContent = data.timezone.replace("_", " ");

  renderForecast(data.daily);
}

function renderForecast(daily) {
  forecastList.innerHTML = "";

  daily.time.forEach((day, index) => {
    const weather = getWeatherInfo(daily.weather_code[index]);
    const card = document.createElement("article");
    card.className = "forecast-card";
    card.innerHTML = `
      <p class="day">${formatDay(day)}</p>
      <div class="icon" aria-hidden="true">${weather.icon}</div>
      <strong>${Math.round(daily.temperature_2m_max[index])} / ${Math.round(daily.temperature_2m_min[index])} deg C</strong>
      <span>${weather.text}</span>
    `;
    forecastList.appendChild(card);
  });
}

function getWeatherInfo(code) {
  const [text, icon] = weatherCodes[code] || ["Weather update", "TEMP"];
  return { text, icon };
}

function formatFullDate(dateValue) {
  return new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(dateValue));
}

function formatDay(dateValue) {
  return new Intl.DateTimeFormat("en", {
    weekday: "short",
    month: "short",
    day: "numeric"
  }).format(new Date(dateValue));
}

function showStatus(message, isError = false) {
  statusText.textContent = message;
  statusText.classList.toggle("error", isError);
}

loadWeatherByCity("Kolkata");
