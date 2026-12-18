# Crawler Tire Generator (Tire Insert Designer)

A browser-based design tool for generating custom foam/print tire inserts for 1/10 scale RC rock crawlers. Everything runs client-side in a single HTML file — no build step, no server required.

## Running it

**Option 1 — GitHub Pages (no install needed)**
With Pages enabled on this repo (Settings → Pages → Deploy from branch `main` / root), open:

```
https://hamsammy139.github.io/Crawler_Tire_Generator/insert-designer.html
```

**Option 2 — Locally**
Just open `insert-designer.html` directly in a browser (Chrome/Edge recommended). It pulls in [Three.js](https://threejs.org/) from a CDN (`cdnjs.cloudflare.com`) for 3D preview/rendering, so an internet connection is needed the first time it loads; everything else is self-contained in the file.

## Files

| File | Purpose |
|---|---|
| `insert-designer.html` | The app itself — the only file you need to run it. |
| `HANDOFF.md` | Current-state doc: constraints, defaults, code map, how to verify, and an index of every numbered § change. |
| `tests/`, `package.json` | Regression and mesh-truth checks. `npm install`, then `npm run regress` (byte-for-byte against `tests/baseline/hashes.json`, about 8 s) or `npm run audit`. See `tests/README.md`. |
| `Insert_Designer_Guide.md` | User-facing guide to the app's controls and workflow. |
| `guides/` | TPU printing, slicer-check and tire-size reference guides (linked from the Guide). |


## Status

Actively developed. See `HANDOFF.md` for the latest shipped changes and open issues.

## License

MIT, see `LICENSE`.
