# Weather Application Using API

A simple weather application built with HTML, CSS, and JavaScript.

## API Key

No API key is used in this project.

This app uses the free Open-Meteo APIs:

- Geocoding API: finds latitude and longitude from a city name
- Forecast API: gets current weather and 5 day forecast

Open-Meteo does not require an API key for basic free usage, so you do not need to create a `.env` file for this project.

## Features

- Search weather by city name
- Use current location
- Shows current temperature
- Shows weather condition
- Shows feels like temperature
- Shows humidity, wind speed, and pressure
- Shows 5 day forecast
- Handles loading and error messages

## Files

```text
weather_application_using_API/
  index.html
  style.css
  script.js
  README.md
```

## How To Run

Open `index.html` in your browser.

For best results, you can also run a local server:

```bash
python -m http.server 5507
```

Then open:

```text
http://localhost:5507
```

## API URLs Used

City search:

```text
https://geocoding-api.open-meteo.com/v1/search
```

Weather forecast:

```text
https://api.open-meteo.com/v1/forecast
```

## Note

If you want to use another weather API like OpenWeatherMap, WeatherAPI, or Tomorrow.io, then you may need an API key. In that case, you should keep the key in a `.env` file for backend projects.

For this pure frontend project, putting a secret API key directly in JavaScript is not safe because anyone can see it in the browser.
