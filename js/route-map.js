document.addEventListener("DOMContentLoaded", () => {
  const date = document.getElementById("routeDate");
  date.textContent = new Date().toLocaleDateString("en-PH", {weekday:"long", year:"numeric", month:"short", day:"numeric"});

  const bukidnon = [8.1574, 125.1277];

  // Open-Meteo provides free forecasts and does not require an API key.
  const weatherCodes = {
    0:["Clear sky","☀️"],1:["Mainly clear","🌤️"],2:["Partly cloudy","⛅"],3:["Overcast","☁️"],
    45:["Fog","🌫️"],48:["Rime fog","🌫️"],51:["Light drizzle","🌦️"],53:["Drizzle","🌦️"],55:["Heavy drizzle","🌧️"],
    56:["Freezing drizzle","🌧️"],57:["Freezing drizzle","🌧️"],61:["Light rain","🌧️"],63:["Moderate rain","🌧️"],65:["Heavy rain","⛈️"],
    66:["Freezing rain","🌧️"],67:["Heavy freezing rain","🌧️"],71:["Light snow","🌨️"],73:["Snow","🌨️"],75:["Heavy snow","❄️"],
    77:["Snow grains","🌨️"],80:["Rain showers","🌦️"],81:["Rain showers","🌧️"],82:["Heavy rain showers","⛈️"],
    85:["Snow showers","🌨️"],86:["Heavy snow showers","❄️"],95:["Thunderstorm","⛈️"],96:["Thunderstorm with hail","⛈️"],99:["Severe thunderstorm with hail","⛈️"]
  };
  const weatherInfo = code => weatherCodes[code] || ["Conditions unavailable","🌤️"];

  async function loadOpenMeteoWeather(lat, lon, locationName = "Selected location") {
    const status = document.getElementById("weatherStatus");
    status.textContent = "Updating...";
    try {
      const params = new URLSearchParams({
        latitude: lat, longitude: lon,
        current: "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m",
        hourly: "temperature_2m,precipitation_probability,weather_code",
        timezone: "auto", forecast_days: "2"
      });
      const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
      if (!response.ok) throw new Error(`Weather request failed (${response.status})`);
      const data = await response.json();
      const current = data.current;
      const [description, icon] = weatherInfo(current.weather_code);
      document.getElementById("weatherTemperature").textContent = `${Math.round(current.temperature_2m)}°C`;
      document.getElementById("weatherDescription").textContent = description;
      document.getElementById("weatherIcon").textContent = icon;
      document.getElementById("weatherHumidity").textContent = `${current.relative_humidity_2m}%`;
      document.getElementById("weatherRain").textContent = `${Number(current.precipitation).toFixed(1)} mm`;
      document.getElementById("weatherWind").textContent = `${Number(current.wind_speed_10m).toFixed(1)} km/h`;
      document.getElementById("weatherFeels").textContent = `${Math.round(current.apparent_temperature)}°C`;
      document.getElementById("weatherUpdated").textContent = `${locationName} · Updated ${new Date().toLocaleTimeString("en-PH",{hour:"numeric",minute:"2-digit"})}`;
      status.textContent = "LIVE WEATHER";
      document.getElementById("rainText").textContent = `${description}. Current rainfall: ${Number(current.precipitation).toFixed(1)} mm.`;
      renderHourlyForecast(data.hourly, current.time);
    } catch (error) {
      console.error("Open-Meteo weather error:", error);
      status.textContent = "Unavailable";
      document.getElementById("weatherDescription").textContent = "Weather data could not be loaded. Check your connection and try again.";
      document.getElementById("weatherUpdated").textContent = locationName;
      document.getElementById("hourlyForecast").textContent = "Forecast unavailable.";
    }
  }

  function renderHourlyForecast(hourly, currentTime) {
    const container = document.getElementById("hourlyForecast");
    container.replaceChildren();
    let start = hourly.time.findIndex(time => time >= currentTime);
    if (start < 0) start = 0;
    for (let i = start; i < Math.min(start + 6, hourly.time.length); i++) {
      const [description, icon] = weatherInfo(hourly.weather_code[i]);
      const card = document.createElement("div");
      card.className = "hourly-weather-item";
      const time = document.createElement("span");
      time.textContent = i === start ? "Now" : new Date(hourly.time[i]).toLocaleTimeString("en-PH",{hour:"numeric",timeZone:"Asia/Manila"});
      const symbol = document.createElement("strong");
      symbol.textContent = icon;
      symbol.title = description;
      const temp = document.createElement("b");
      temp.textContent = `${Math.round(hourly.temperature_2m[i])}°`;
      const rain = document.createElement("small");
      rain.textContent = `Rain ${hourly.precipitation_probability[i] ?? 0}%`;
      card.append(time, symbol, temp, rain);
      container.appendChild(card);
    }
  }

  const map = L.map("routeMap", {center:bukidnon, zoom:9, zoomControl:true});
  const streets = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom:19, attribution:"© OpenStreetMap contributors"
  });
  const satellite = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
    maxZoom:19, attribution:"Tiles © Esri"
  });
  streets.addTo(map);
  L.control.layers({"Street map":streets, "Satellite":satellite}, null, {collapsed:false}).addTo(map);

  const places = [
    {name:"Malaybalay City", coords:[8.1574,125.1277], type:"Farm / pickup area", risk:"General", desc:"City reference point in Bukidnon. Check the exact farm destination and road access before traveling.", landslide:"Check nearby slopes after heavy rainfall. Follow official local advisories.", road:"Confirm the selected route and any temporary road restrictions."},
    {name:"Valencia City", coords:[7.9064,125.0942], type:"Farm / pickup area", risk:"General", desc:"Agricultural destination reference. Contact the farm or supplier to confirm pickup arrangements.", landslide:"Be alert on sloping roads and saturated ground after rain.", road:"Check road surface and passability before departure."},
    {name:"Manolo Fortich", coords:[8.3697,124.8640], type:"Farm / pickup area", risk:"General", desc:"Northern Bukidnon reference location for farm pickup planning.", landslide:"Use caution around steep terrain and cut slopes during rainy conditions.", road:"Verify road access, especially on rural and mountain routes."},
    {name:"Libona", coords:[8.3388,124.7350], type:"Farm / pickup area", risk:"General", desc:"Bukidnon municipality reference. Select your actual farm location for more specific trip planning.", landslide:"Check for slope instability after prolonged rainfall.", road:"Confirm current route conditions with local authorities or your supplier."}
  ];

  const cautionAreas = [
    {name:"Sample Caution Area – Mountain Slope", coords:[8.29,125.20], risk:"Moderate", desc:"Demonstration caution marker for a steep-slope area. This is not a verified landslide report.", landslide:"Moderate caution example: avoid stopping beneath unstable slopes, and watch for cracks, falling rocks, or unusual water flow.", road:"If the road is muddy, cracked, blocked, or officially closed, do not proceed."},
    {name:"Sample Road Hazard – Steep Section", coords:[8.43,124.94], risk:"Moderate", desc:"Demonstration road-hazard marker for a steep road section. Verify conditions before travel.", landslide:"Rain can increase slope instability. Check official notices before using nearby hillside roads.", road:"Drive carefully and confirm whether the route is passable with local authorities."}
  ];

  const markerRefs = [];
  function updatePanel(item) {
    document.getElementById("placeTitle").textContent = item.name;
    document.getElementById("placeDescription").textContent = item.desc;
    document.getElementById("riskBadge").textContent = item.risk || "General";
    document.getElementById("riskBadge").className = "risk-badge" + (item.risk==="Moderate"?" moderate":item.risk==="High"?" high":"");
    document.getElementById("landslideText").textContent = item.landslide;
    document.getElementById("roadText").textContent = item.road;
    if (item.coords && item.coords.length === 2) {
      loadOpenMeteoWeather(item.coords[0], item.coords[1], item.name);
    }
  }
 
  document.getElementById("showBukidnon").addEventListener("click",()=>{map.setView(bukidnon,9);updatePanel({name:"Bukidnon, Philippines",coords:bukidnon,risk:"General",desc:"Choose a marker or click a point on the map to view its travel notes.",landslide:"Use extra caution near steep slopes after prolonged or heavy rain.",road:"Confirm road passability and closures with local authorities before travel."});});
  async function searchPlace(){
    const query=document.getElementById("routeSearch").value.trim();
    if(!query)return;
    const button=document.getElementById("searchLocation");
    button.disabled=true;button.textContent="Searching...";
    try{
      const response=await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query+", Bukidnon, Philippines")}`);
      const results=await response.json();
      if(!results.length){alert("Location not found. Try a municipality in Bukidnon.");return;}
      const point=[Number(results[0].lat),Number(results[0].lon)];
      map.setView(point,14);
      const searched={name:query, coords:point, risk:"General", desc:"Search result location. Confirm that this is the correct farm pickup destination with your supplier.",landslide:"Check official slope and landslide advisories, especially after heavy rainfall.",road:"Verify road accessibility, closures, and local traffic conditions before departure."};
      updatePanel(searched);
      L.marker(point).addTo(map).bindPopup(`<b>${query}</b><br>Search result`).openPopup();
    }catch(error){alert("Could not search the location. Check your internet connection and try again.");}
    finally{button.disabled=false;button.innerHTML='<i class="fa-solid fa-magnifying-glass"></i> Search';}
  }
  document.getElementById("searchLocation").addEventListener("click",searchPlace);
  document.getElementById("routeSearch").addEventListener("keydown",e=>{if(e.key==="Enter")searchPlace();});

  let radarLayer=null, radarEnabled=false;
  document.getElementById("toggleRain").addEventListener("click",async()=>{
    const btn=document.getElementById("toggleRain");
    const status=document.getElementById("radarStatus");
    const rainText=document.getElementById("rainText");
    if(radarEnabled){map.removeLayer(radarLayer);radarLayer=null;radarEnabled=false;btn.innerHTML='<i class="fa-solid fa-cloud-rain"></i> Rain Radar';status.textContent="Rain radar is off.";rainText.textContent="Turn on Rain Radar to view the latest available radar layer.";return;}
    btn.disabled=true;btn.textContent="Loading radar...";
    try{
      const response=await fetch("https://api.rainviewer.com/public/weather-maps.json");
      if(!response.ok)throw new Error("Radar feed unavailable");
      const feed=await response.json();
      const frames=feed.radar?.past||[];
      if(!frames.length)throw new Error("No radar frames currently available");
      const frame=frames[frames.length-1];
      const host=feed.host||"https://tilecache.rainviewer.com";
      radarLayer=L.tileLayer(`${host}${frame.path}/256/{z}/{x}/{y}/2/1_1.png`,{opacity:.55, zIndex:500, attribution:"Radar © RainViewer", maxZoom:12});
      radarLayer.addTo(map);radarEnabled=true;
      btn.innerHTML='<i class="fa-solid fa-eye-slash"></i> Hide Radar';
      status.textContent="Latest available RainViewer radar overlay is displayed. Radar availability and update time depend on the provider.";
      rainText.textContent="Rain radar overlay enabled. Interpret radar together with official weather bulletins.";
    }catch(error){status.textContent="Rain radar could not load right now. Try again later or check the official weather bulletin.";rainText.textContent="Radar feed unavailable at the moment.";}
    finally{btn.disabled=false;if(!radarEnabled)btn.innerHTML='<i class="fa-solid fa-cloud-rain"></i> Rain Radar';}
  });
});
