# Data

Reserved for **static GeoJSON datasets** served directly by the static site.

## Adding a dataset

1. Drop a `.geojson` file in this directory, e.g. `data/showings.geojson`.
2. Register it in the `DATASETS` array in [`js/app.js`](../js/app.js):

   ```js
   var DATASETS = [
     {
       id: "showings",
       label: "Mineral Showings",
       url: "data/showings.geojson",
       color: "#f59e0b",
       type: "circle",   // "circle" | "fill" | "line"
       visible: false
     }
   ];
   ```

3. A toggle appears automatically in the sidebar layer control.

No build step, no server — files are fetched at runtime by the browser.
