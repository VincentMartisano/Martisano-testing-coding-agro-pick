// AGRO-PICK interactive map.
// Leaflet + OpenStreetMap / Esri World Imagery tiles are loaded from the internet.
document.addEventListener("DOMContentLoaded", () => {
  const mapElement = document.getElementById("farmMap");
  if (!mapElement || typeof L === "undefined") return;

  // Demo center: Philippines overview. Replace with your actual farm latitude/longitude.
  const demoCenter = [12.8797, 121.7740];
  const map = L.map("farmMap", {
    center: demoCenter,
    zoom: 6,
    zoomControl: true,
    scrollWheelZoom: true
  });

  const satellite = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    { attribution: "Tiles © Esri", maxZoom: 19 }
  );

  const streets = L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    { attribution: "© OpenStreetMap contributors", maxZoom: 19 }
  );

  // Satellite is the default view; users can switch to street map using the layer control.
  satellite.addTo(map);
  L.control.layers(
    { "Satellite": satellite, "Street map": streets },
    null,
    { collapsed: true, position: "topright" }
  ).addTo(map);

  // Demo site marker. Replace coordinates and label with the real farm site.
  const siteLocation = [8.35, 124.65];
  const siteMarker = L.marker(siteLocation).addTo(map);
  siteMarker.bindPopup("<strong>AGRO-PICK Farm Site</strong><br>Demo location — update coordinates in dashboard.js.");
  siteMarker.bindTooltip("Farm site", { direction: "top", offset: [0, -8] });

  // Example farm node markers around the demo site.
  const demoNodes = [
    { name: "Node 001", coords: [8.352, 124.646] },
    { name: "Node 003", coords: [8.347, 124.655] },
    { name: "Node 011", coords: [8.358, 124.658] }
  ];
  demoNodes.forEach(node => {
    L.circleMarker(node.coords, {
      radius: 6, color: "#ffffff", weight: 2,
      fillColor: "#68d20e", fillOpacity: 1
    }).addTo(map).bindPopup("<strong>" + node.name + "</strong><br>Demo sensor node");
  });

  // Fit the demo farm and nodes into view after initial map load.
  const allPoints = [siteLocation, ...demoNodes.map(node => node.coords)];
  map.fitBounds(allPoints, { padding: [28, 28], maxZoom: 15 });

  // Small helper: update this coordinate to move the map to the real farm site.
  window.agroPickMap = {
    map,
    setFarmLocation(latitude, longitude, label = "AGRO-PICK Farm Site") {
      const coords = [Number(latitude), Number(longitude)];
      map.setView(coords, 17);
      siteMarker.setLatLng(coords).bindPopup("<strong>" + label + "</strong>");
      siteMarker.openPopup();
    }
  };
});
