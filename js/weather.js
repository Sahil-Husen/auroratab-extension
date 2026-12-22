const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

export function initWeather() {
  const tempEl = document.getElementById("weather-temp");
  const descEl = document.getElementById("weather-desc");
  const iconEl = document.getElementById("weather-icon");
  const widget = document.getElementById("weather-widget");

  if (!tempEl || !descEl || !iconEl) return;

  const setStatus = (message, icon = "🌤️") => {
    iconEl.textContent = icon;
    tempEl.textContent = "--°";
    descEl.textContent = message;
    if (widget) widget.title = `${message} — click to retry`;
  };

  const loadWeather = () => {
    if (!navigator.geolocation) {
      setStatus("Location not supported");
      return;
    }

    setStatus("Finding your weather…");
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const params = new URLSearchParams({
          latitude: String(coords.latitude),
          longitude: String(coords.longitude),
          current: "temperature_2m,weather_code",
          timezone: "auto"
        });
        const response = await fetch(`${WEATHER_URL}?${params.toString()}`, {
          headers: { Accept: "application/json" },
          cache: "no-store",
          signal: AbortSignal.timeout(10000)
        });
        if (!response.ok) throw new Error(`Weather service returned ${response.status}`);

        const data = await response.json();
        const current = data?.current;
        const temperature = current?.temperature_2m;
        const weatherCode = current?.weather_code;
        if (!Number.isFinite(temperature) || !Number.isFinite(weatherCode)) {
          throw new Error("Weather data was incomplete");
        }

        const [icon, label] = mapWeatherCode(weatherCode);
        tempEl.textContent = `${Math.round(temperature)}°C`;
        iconEl.textContent = icon;
        descEl.textContent = label;
        if (widget) widget.title = "Live local weather · Click to refresh";
      } catch (error) {
        console.warn("AuroraTab weather fetch failed:", error);
        setStatus("Weather unavailable · Retry");
      }
    }, (error) => {
      const message = error.code === error.PERMISSION_DENIED
        ? "Allow location · Retry"
        : error.code === error.TIMEOUT
          ? "Location timed out · Retry"
          : "Location unavailable · Retry";
      setStatus(message);
    }, {
      enableHighAccuracy: false,
      timeout: 12000,
      maximumAge: 10 * 60 * 1000
    });
  };

  if (widget) {
    widget.setAttribute("role", "button");
    widget.setAttribute("tabindex", "0");
    widget.setAttribute("aria-label", "Local weather. Activate to refresh weather");
    widget.addEventListener("click", loadWeather);
    widget.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        loadWeather();
      }
    });
  }

  loadWeather();
}

function mapWeatherCode(code) {
  if (code === 0) return ["☀️", "Clear sky"];
  if ([1, 2, 3].includes(code)) return ["⛅", "Partly cloudy"];
  if ([45, 48].includes(code)) return ["🌫️", "Foggy"];
  if ([51, 53, 55, 56, 57].includes(code)) return ["🌦️", "Drizzle"];
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return ["🌧️", "Rain"];
  if ([71, 73, 75, 77, 85, 86].includes(code)) return ["❄️", "Snow"];
  if ([95, 96, 99].includes(code)) return ["⛈️", "Thunderstorm"];
  return ["🌤️", "Weather"];
}
