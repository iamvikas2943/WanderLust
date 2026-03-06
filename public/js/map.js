document.addEventListener("DOMContentLoaded", function () {
  const mapElement = document.getElementById("map");
  if (!mapElement) return;

  if (typeof mapboxgl === "undefined") {
    console.error("Mapbox not loaded");
    return;
  }

  mapboxgl.accessToken = mapToken;

  const map = new mapboxgl.Map({
    container: "map",
    style: "mapbox://styles/mapbox/streets-v12",
    center: listing.geometry.coordinates,
    zoom: 9,
  });

  const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(
    `<h4>${listing.location}</h4><p>Exact location provided after booking</p>`,
  );

  new mapboxgl.Marker({ color: "red" })
    .setLngLat(listing.geometry.coordinates)
    .setPopup(popup)
    .addTo(map);
});
