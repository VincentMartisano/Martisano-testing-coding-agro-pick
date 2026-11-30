// AGRO-PICK interactive map.
// Leaflet + OpenStreetMap / Esri World Imagery tiles are loaded from the internet.
document.addEventListener("DOMContentLoaded", () => {
  const mapElement = document.getElementById("farmMap");
  if (!mapElement || typeof L === "undefined") return;

  // Demo center: Philippines overview. Replace with your actual farm latitude/longitude.
  const demoCenter = [12.8797, 121.774];
  const map = L.map("farmMap", {
    center: demoCenter,
    zoom: 6,
    zoomControl: true,
    scrollWheelZoom: true,
  });

  const satellite = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    { attribution: "Tiles © Esri", maxZoom: 19 },
  );

  const streets = L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    { attribution: "© OpenStreetMap contributors", maxZoom: 19 },
  );

  // Satellite is the default view; users can switch to street map using the layer control.
  satellite.addTo(map);
  L.control
    .layers({ Satellite: satellite, "Street map": streets }, null, {
      collapsed: true,
      position: "topright",
    })
    .addTo(map);

  // Demo site marker. Replace coordinates and label with the real farm site.
  const siteLocation = [8.35, 124.65];
  const siteMarker = L.marker(siteLocation).addTo(map);
  siteMarker.bindPopup(
    "<strong>AGRO-PICK Farm Site</strong><br>Demo location — update coordinates in dashboard.js.",
  );
  siteMarker.bindTooltip("Farm site", { direction: "top", offset: [0, -8] });

  // Example farm node markers around the demo site.
  const demoNodes = [
    { name: "Node 001", coords: [8.352, 124.646] },
    { name: "Node 003", coords: [8.347, 124.655] },
    { name: "Node 011", coords: [8.358, 124.658] },
  ];
  demoNodes.forEach((node) => {
    L.circleMarker(node.coords, {
      radius: 6,
      color: "#ffffff",
      weight: 2,
      fillColor: "#68d20e",
      fillOpacity: 1,
    })
      .addTo(map)
      .bindPopup("<strong>" + node.name + "</strong><br>Demo sensor node");
  });

  // Fit the demo farm and nodes into view after initial map load.
  const allPoints = [siteLocation, ...demoNodes.map((node) => node.coords)];
  map.fitBounds(allPoints, { padding: [28, 28], maxZoom: 15 });

  // Small helper: update this coordinate to move the map to the real farm site.
  window.agroPickMap = {
    map,
    setFarmLocation(latitude, longitude, label = "AGRO-PICK Farm Site") {
      const coords = [Number(latitude), Number(longitude)];
      map.setView(coords, 17);
      siteMarker.setLatLng(coords).bindPopup("<strong>" + label + "</strong>");
      siteMarker.openPopup();
    },
  };
});

// Open-Meteo live weather + air quality for the AGRO-PICK dashboard.
// No API key is required. Coordinates default to the Bukidnon demo location.
(() => {
  const LAT = 8.157;
  const LON = 125.127;
  const $ = (id) => document.getElementById(id);
  const setText = (id, value) => {
    const el = $(id);
    if (el) el.textContent = value;
  };

  function weatherIcon(code, isDay = 1) {
    if (code === 0) return isDay ? "☀️" : "🌙";
    if ([1, 2].includes(code)) return "🌤️";
    if (code === 3) return "☁️";
    if ([45, 48].includes(code)) return "🌫️";
    if ([51, 53, 55, 56, 57].includes(code)) return "🌦️";
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "🌧️";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";
    if ([95, 96, 99].includes(code)) return "⛈️";
    return "🌤️";
  }
  function weatherText(code) {
    const labels = {
      0: "Clear sky",
      1: "Mainly clear",
      2: "Partly cloudy",
      3: "Overcast",
      45: "Fog",
      48: "Rime fog",
      51: "Light drizzle",
      53: "Moderate drizzle",
      55: "Dense drizzle",
      61: "Slight rain",
      63: "Moderate rain",
      65: "Heavy rain",
      80: "Rain showers",
      81: "Moderate rain showers",
      82: "Heavy rain showers",
      95: "Thunderstorm",
      96: "Thunderstorm with hail",
      99: "Severe thunderstorm",
    };
    return labels[code] || "Variable weather";
  }
  function aqiLabel(value) {
    if (value <= 20) return "Good";
    if (value <= 40) return "Fair";
    if (value <= 60) return "Moderate";
    if (value <= 80) return "Poor";
    if (value <= 100) return "Very poor";
    return "Extremely poor";
  }
  function renderForecast(daily) {
    const host = $("wxForecast");
    if (!host) return;
    host.innerHTML = daily.time
      .slice(0, 7)
      .map((date, i) => {
        const day = new Date(date + "T12:00:00").toLocaleDateString("en-US", {
          weekday: "short",
        });
        return `<div class="forecast-day"><small>${day}</small><span>${weatherIcon(daily.weather_code[i])}</span><b>${Math.round(daily.temperature_2m_max[i])}°</b><em>${Math.round(daily.temperature_2m_min[i])}°</em></div>`;
      })
      .join("");
  }
  function renderRain(hourly) {
    const host = $("wxRainBars");
    if (!host) return;
    const today = new Date().toISOString().slice(0, 10);
    const entries = hourly.time
      .map((time, i) => ({ time, value: hourly.precipitation[i] }))
      .filter((x) => x.time.startsWith(today));
    const selected = entries.filter((x, i) => i % 2 === 0).slice(0, 9);
    const max = Math.max(1, ...selected.map((x) => Number(x.value) || 0));
    host.innerHTML = selected
      .map(
        (x) =>
          `<div class="rain-bar" title="${x.time.slice(11, 16)} · ${Number(x.value).toFixed(1)} mm" style="height:${Math.max(3, (Number(x.value) / max) * 62)}px"></div>`,
      )
      .join("");
    const total = entries.reduce((sum, x) => sum + (Number(x.value) || 0), 0);
    setText("wxRainTotal", `${total.toFixed(1)} mm`);
    setText("wxRainDay", `${total.toFixed(1)} mm`);
    setText("wxRainNote", "Hourly precipitation forecast · today");
  }
  async function updateAgroWeather() {
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,pressure_msl&hourly=precipitation&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_gusts_10m_max&timezone=Asia%2FManila&forecast_days=7`;
    const airUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${LAT}&longitude=${LON}&current=european_aqi,pm2_5,pm10,ozone&hourly=european_aqi&timezone=Asia%2FManila&forecast_days=1`;
    try {
      const [weatherResponse, airResponse] = await Promise.all([
        fetch(weatherUrl),
        fetch(airUrl),
      ]);
      if (!weatherResponse.ok)
        throw new Error("Open-Meteo weather request failed");
      const data = await weatherResponse.json();
      const current = data.current;
      setText("wxIcon", weatherIcon(current.weather_code, current.is_day));
      setText("wxTemp", `${Math.round(current.temperature_2m)}°C`);
      setText("wxCondition", weatherText(current.weather_code));
      setText(
        "wxFeels",
        `Feels like ${Math.round(current.apparent_temperature)}°C`,
      );
      setText("wxHumidity", `${current.relative_humidity_2m}%`);
      setText("wxWind", `${Math.round(current.wind_speed_10m)} km/h`);
      setText("wxPressure", `${Math.round(current.pressure_msl)} hPa`);
      setText(
        "wxUpdated",
        `Updated ${new Date().toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit" })} · Open-Meteo`,
      );
      renderForecast(data.daily);
      renderRain(data.hourly);
      const gust = Math.max(...data.daily.wind_gusts_10m_max.map(Number));
      setText("wxGust", `${Math.round(gust)} km/h`);
      const rain = Number(data.daily.precipitation_sum[0]) || 0;
      let advice =
        "No significant rainfall is forecast today. Continue checking local road and slope conditions before pickup.";
      if (rain >= 20 || current.weather_code >= 95)
        advice =
          "Heavy rain or thunderstorm conditions are forecast. Consider delaying pickup and verify local road and slope safety.";
      else if (rain > 5 || current.wind_speed_10m >= 30)
        advice =
          "Rain or strong winds may affect farm pickup travel. Check road access and local advisories before departure.";
      setText("wxAdvice", advice);
      if (airResponse.ok) {
        const air = await airResponse.json();
        const a = air.current;
        const value = Math.round(a.european_aqi);
        setText("wxAqi", Number.isFinite(value) ? value : "N/A");
        setText(
          "wxAqiLabel",
          Number.isFinite(value) ? aqiLabel(value) : "Unavailable",
        );
        setText(
          "wxAirStatus",
          Number.isFinite(value) ? aqiLabel(value) : "Unavailable",
        );
        setText(
          "wxPm25",
          a.pm2_5 == null ? "N/A" : `${Number(a.pm2_5).toFixed(1)} µg/m³`,
        );
        setText(
          "wxPm10",
          a.pm10 == null ? "N/A" : `${Number(a.pm10).toFixed(1)} µg/m³`,
        );
        setText(
          "wxOzone",
          a.ozone == null ? "N/A" : `${Number(a.ozone).toFixed(1)} µg/m³`,
        );
        const bar = $("wxAqiBar");
        if (bar) bar.style.width = `${Math.max(0, Math.min(100, value))}%`;
      } else {
        setText("wxAirStatus", "Unavailable");
        setText("wxAqiLabel", "Air quality data unavailable");
      }
    } catch (error) {
      console.error("AGRO-PICK Open-Meteo update:", error);
      setText("wxCondition", "Weather temporarily unavailable");
      setText("wxUpdated", "Check your internet connection and try again.");
      setText(
        "wxAdvice",
        "Live weather data could not be loaded. Please verify local conditions before pickup.",
      );
    }
  }
  updateAgroWeather();
  window.setInterval(updateAgroWeather, 10 * 60 * 1000);
})();
