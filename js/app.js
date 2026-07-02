/* =============================================================================
 * Labrador Critical Minerals Explorer
 * Serverless / static MapLibre GL application.
 * -----------------------------------------------------------------------------
 * - Initializes a MapLibre GL map centered on Labrador, Canada.
 * - Uses a free, open raster basemap (CartoDB Positron) built inline as a
 *   MapLibre style so no API key or paid vector tile service is required.
 * - Provides navigation controls, a reset-view control, a live coordinate
 *   readout, and a data-driven layer control for static GeoJSON datasets.
 * ============================================================================= */

(function () {
  "use strict";

  /* --- Configuration --------------------------------------------------------- */

  // Labrador, Canada. Centered roughly over the interior; zoomed to show the region.
  var HOME_VIEW = {
    center: [-61.5, 54.0], // [lng, lat]
    zoom: 4.6,
    bearing: 0,
    pitch: 0
  };

  // Optional bounds for a slightly padded "reset" fit over Labrador.
  var LABRADOR_BOUNDS = [
    [-67.8, 51.3], // southwest [lng, lat]
    [-55.6, 60.4]  // northeast [lng, lat]
  ];

  /*
   * Register static GeoJSON datasets here. Each entry becomes a toggle in the
   * sidebar. Drop the file in /data and add a record below — no build step.
   *
   *   {
   *     id: "showings",                 // unique layer id
   *     label: "Mineral Showings",      // sidebar label
   *     url: "data/showings.geojson",   // path relative to index.html
   *     color: "#f59e0b",               // render + swatch color
   *     type: "circle",                 // "circle" | "fill" | "line"
   *     visible: false                  // initial visibility
   *   }
   */
  var DATASETS = [];

  /* --- Basemap style (CartoDB Positron raster, no key required) -------------- */

  var BASEMAP_STYLE = {
    version: 8,
    sources: {
      "carto-positron": {
        type: "raster",
        tiles: [
          "https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png",
          "https://b.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png",
          "https://c.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png",
          "https://d.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png"
        ],
        tileSize: 256,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
      }
    },
    layers: [
      {
        id: "carto-positron",
        type: "raster",
        source: "carto-positron",
        minzoom: 0,
        maxzoom: 20
      }
    ]
  };

  /* --- Map initialization ---------------------------------------------------- */

  function initMap() {
    if (typeof maplibregl === "undefined") {
      // eslint-disable-next-line no-console
      console.error("MapLibre GL JS failed to load from CDN.");
      return;
    }

    var map = new maplibregl.Map({
      container: "map",
      style: BASEMAP_STYLE,
      center: HOME_VIEW.center,
      zoom: HOME_VIEW.zoom,
      bearing: HOME_VIEW.bearing,
      pitch: HOME_VIEW.pitch,
      attributionControl: true,
      hash: false
    });

    // --- Controls ---
    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), "top-right");
    map.addControl(new maplibregl.ScaleControl({ maxWidth: 120, unit: "metric" }), "bottom-right");
    map.addControl(new maplibregl.FullscreenControl(), "top-right");

    // --- Reset view ---
    var resetBtn = document.getElementById("reset-view");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        map.fitBounds(LABRADOR_BOUNDS, { padding: 24, duration: 800 });
      });
    }

    // --- Live coordinate readout ---
    var elLng = document.getElementById("coord-lng");
    var elLat = document.getElementById("coord-lat");
    var elZoom = document.getElementById("coord-zoom");

    function updateReadout() {
      var c = map.getCenter();
      if (elLng) elLng.textContent = c.lng.toFixed(4);
      if (elLat) elLat.textContent = c.lat.toFixed(4);
      if (elZoom) elZoom.textContent = map.getZoom().toFixed(2);
    }

    map.on("move", updateReadout);

    // --- Datasets + layer control ---
    map.on("load", function () {
      updateReadout();
      buildLayerControl(map);
    });
  }

  /* --- Layer control (data-driven) ------------------------------------------- */

  function buildLayerControl(map) {
    var list = document.getElementById("layer-list");
    if (!list) return;

    if (!DATASETS.length) {
      var empty = document.createElement("li");
      empty.className = "layer-list__empty";
      empty.textContent = "No datasets registered yet. Add GeoJSON to /data.";
      list.appendChild(empty);
      return;
    }

    DATASETS.forEach(function (ds) {
      addDatasetSource(map, ds);
      list.appendChild(createLayerToggle(map, ds));
    });
  }

  function addDatasetSource(map, ds) {
    if (map.getSource(ds.id)) return;

    map.addSource(ds.id, { type: "geojson", data: ds.url });

    var visibility = ds.visible ? "visible" : "none";
    var layer = { id: ds.id, source: ds.id, layout: { visibility: visibility } };

    if (ds.type === "fill") {
      layer.type = "fill";
      layer.paint = { "fill-color": ds.color, "fill-opacity": 0.35, "fill-outline-color": ds.color };
    } else if (ds.type === "line") {
      layer.type = "line";
      layer.paint = { "line-color": ds.color, "line-width": 2 };
    } else {
      layer.type = "circle";
      layer.paint = {
        "circle-radius": 5,
        "circle-color": ds.color,
        "circle-stroke-width": 1,
        "circle-stroke-color": "#ffffff"
      };
    }

    map.addLayer(layer);
  }

  function createLayerToggle(map, ds) {
    var li = document.createElement("li");

    var label = document.createElement("label");
    label.className = "layer-item";

    var checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = !!ds.visible;
    checkbox.addEventListener("change", function () {
      map.setLayoutProperty(ds.id, "visibility", checkbox.checked ? "visible" : "none");
    });

    var swatch = document.createElement("span");
    swatch.className = "layer-item__swatch";
    swatch.style.background = ds.color;

    var text = document.createElement("span");
    text.className = "layer-item__label";
    text.textContent = ds.label;

    label.appendChild(checkbox);
    label.appendChild(swatch);
    label.appendChild(text);
    li.appendChild(label);
    return li;
  }

  /* --- Boot ------------------------------------------------------------------ */

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMap);
  } else {
    initMap();
  }
})();
