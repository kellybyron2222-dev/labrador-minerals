---
name: testing-map-app
description: Test the Labrador critical minerals MapLibre web app end-to-end. Use when verifying map UI changes (basemap, centering, zoom/reset controls, coordinate readout, GeoJSON layer control) in this static site.
---

# Testing the Labrador Minerals map app

This is a **serverless static site** (vanilla HTML/CSS/JS + MapLibre GL JS, no build step,
no backend). Everything runs client-side; there are no credentials or secrets needed.

## Run it locally
The browser must `fetch` files (e.g. GeoJSON from `/data`), so serve the folder rather
than opening `index.html` via `file://`:

```bash
cd <repo root>
python3 -m http.server 8000
# then open http://localhost:8000/index.html
```
Confirm it's up with `curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8000/index.html` (expect `200`).

## Key UI landmarks (for computer-use testing)
- Sidebar (left): title "Labrador Minerals", "Map Layers" panel, "Reset to Labrador" button,
  live "Coordinates" readout (Lng/Lat/Zoom).
- Map controls top-right (MapLibre `NavigationControl` + `FullscreenControl`): zoom-in `+`,
  zoom-out `−`, compass, fullscreen — stacked vertically in that order.
- Scale bar bottom-right; attribution bottom-right ("OpenStreetMap contributors © CARTO").

## Golden-path assertions (concrete expected values)
Defaults come from `HOME_VIEW`/`LABRADOR_BOUNDS` in `js/app.js` — re-read them if the map
looks off, since the numbers below may change.
- Initial load: readout Lng ≈ -61.5000, Lat ≈ 54.0000, Zoom ≈ 4.60; Positron (light/grey)
  tiles render (not blank); Labrador/Newfoundland landmass visible.
- Zoom `+` twice → Zoom readout rises by ~1 per click (4.60→6.60), scale bar shrinks
  (200km→50km); `−` reverses it.
- Panning (drag map) changes Lng/Lat readout live (proves the `map.on("move")` handler).
- "Reset to Labrador" runs `fitBounds(LABRADOR_BOUNDS)` and returns the view to the Labrador
  region (Lat ~55, Lng ~-61) regardless of where you panned.
- Layer panel: with `DATASETS = []` it shows italic "No datasets registered yet. Add GeoJSON
  to /data." Add an entry to `DATASETS` to get a toggle + colored swatch.
- Always end by checking the browser console is empty (no errors).

## Gotchas / future-proofing
- Basemap tiles are remote (CartoDB/OSM). If tiles are blank, it may be a network/CDN issue,
  not a code bug — check the console for tile fetch errors before failing the test.
- Repo was created empty; PRs target a `main` base branch. Changing the default branch and
  enabling GitHub Pages need repo-admin rights the Devin bot lacks — ask the user to do those.
- GitHub Pages preview (once enabled): `https://<owner>.github.io/labrador-minerals/`.

## Devin Secrets Needed
- None. Fully static, no auth.
