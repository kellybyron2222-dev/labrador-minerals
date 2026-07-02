# Labrador Critical Minerals Explorer

An open-source, **fully serverless** critical minerals exploration web platform for
Labrador, Canada — built for static hosting on **GitHub Pages**.

- Vanilla HTML5 / CSS3 / modern JavaScript — no framework, no build step.
- [MapLibre GL JS](https://maplibre.org/) for high-performance map rendering.
- Free, open [CartoDB Positron](https://carto.com/basemaps/) basemap (OpenStreetMap data) — no API key.
- Map centered on Labrador with navigation, scale, fullscreen, and reset-view controls.
- Data-driven layer control for static GeoJSON datasets in [`/data`](data/).

## Structure

```
index.html        Main layout: sidebar + map canvas
css/style.css     Performance-optimized layout & theme
js/app.js         Map init, Labrador targeting, layer control logic
data/             Static GeoJSON datasets (see data/README.md)
```

## Run locally

It's a static site — open `index.html` directly, or serve the folder with any
static file server (needed so the browser can `fetch` GeoJSON from `/data`):

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

> No Node.js / Python backend is required or included — the Python one-liner
> above is just an optional static file server for local preview.

## Deploy (GitHub Pages)

Enable GitHub Pages for the repository (Settings → Pages → deploy from the
default branch, root). The site is served as-is; `.nojekyll` disables Jekyll
processing.

## Adding data

See [`data/README.md`](data/README.md) — drop a GeoJSON file in `/data` and
register it in the `DATASETS` array in `js/app.js`.
