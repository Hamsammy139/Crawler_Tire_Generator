# tests/ — regression and mesh-truth checks for insert-designer.html

These scripts run the app's own code in headless Chromium, with THREE stubbed (`three_stub.js`) so no network is needed. Nothing here ships in the app.

## Setup (once)

    npm install

This installs `playwright-core`. The scripts look for a browser in this order: `$CHROMIUM_PATH`, `/opt/pw-browsers/chromium`, Playwright's own Chromium, then installed Chrome or Edge.

## Commands

| Command | What it does |
|---|---|
| `npm run regress` | Rebuilds the full matrix from `insert-designer.html` and compares it with `tests/baseline/hashes.json`. Prints every differing key; exits 1 on any difference. About 8 s. |
| `npm run regress -- --notes` | Also compares note text and tile states through `update()` (about 900 configs, +9 s). Use it for any change to the note chain. |
| `npm run regress -- --against old.html` | Two-file diff: the same matrix on `old.html` and on the app. |
| `npm run regress -- --app other.html` | Check another file against the baseline. |
| `npm run regress -- --all` | Print every differing key, not just the first 400. |
| `npm run regress:update` | Rewrites the baseline for the groups run (add `-- --groups notes` for the notes group). Only after every difference is confirmed as intended; name the HANDOFF § in the commit message. |
| `npm run test:layers` | §69 Layer check on synthetic meshes, with the core loaded from between the app's `/*LAYER-BEGIN*/` … `/*LAYER-END*/` markers (Node only, ~1 s). |
| `npm run audit` | `q_audit.js`, the full mesh-truth audit (about 4 min). |
| `node tests/run.js insert-designer.html tests/q_xxx.js` | Any single query script. |

## What the matrix covers (`matrix.js`)

| Group | Keys | What |
|---|---|---|
| `fresh:` | 2 | A fresh page as loaded: its config and its mesh. The only group that sees control defaults. |
| `mesh:` | 1,382 | `q_hash.js`'s configs: every preset, every main shape × rows × bevel × tilt × cells × tie, every layer pair, split, lugs, radials, taper, axial fill; plus 224 §71 `lugfill:` builds. `buildMesh()` output hashed byte for byte. |
| `split:` | 576 | §60/§62 split matrix: outer width Δ 0/+6, 45° step, depth auto/12, inner × outer shape, rows, shoulder, bore. Mesh plus the outer-piece ranges. |
| `rel:` | 258 | `relevanceOf()` output (`q_rel.js`), plus 8 §71 lug-fill keys. |
| `upd:` | 11 | `lastPos` through the real `update()` path: the base build and every preset. |
| `note:` | 945 | (`--notes` only) note text, its class and the readout tiles. |

The base config is **pinned** in `matrix.js` (`BASE_CFG`, hub 2.6 etc.), not read from a fresh page, so a change to a control's default doesn't show up as "everything changed".

## Query scripts

| Script | What it checks |
|---|---|
| `q_audit.js` | Full shape sweep for every opted-in join, plus bore, split, lug and tilt checks |
| `q_hash.js` | Byte-for-byte mesh hashes (now part of `npm run regress`) |
| `q_rel.js` | `relevanceOf()` regression (now part of `npm run regress`) |
| `q_user.js` | the author's `auxbowtie-solid_111x40` build |
| `q_sliver.js` | Bowtie neighbours that nearly touch |
| `q_split.js` | Vertices inside a Split gap |
| `q_bore.js` / `q_out.js` | Bore/OD/lug containment |
| `q_perf.js` | Triangle count and build time |
| `q_tilt.js` | §66 tilt clamp: every shape, uniform/layered/split, tilt 0/15/30/45 — vertices past bore/OD/in the gap, over the envelope, watertight |
| `q_lugfill.js` | §71 Fill lug shapes: 244 configs — no void inside a filled lug (sliced, nonzero-winding raster, flood fill), no reach past the outline, closed shells at `hOf`, loose/straddle |
| `q_lean.js` | §66 visible-lean check: mid-row swing clamped vs unclamped at Row 1 = 30° |

`harness.js` (the `H.*` helpers: per-ribbon sweep, volume, watertightness, slicing, winding) and `metric2.js` are added to the page by `run.js` before the query runs.

## Fixtures

`tests/fixtures/app_pre-section58.html` and `app_pre-section52.html` are copies of the old backups (renamed so `.gitignore` doesn't drop them). They're the §69 Layer check's real regressions:
- the author's bowtie build (OD 111, width 40, bore 55.5, hub 4, 2 rows, 18 cells, fill 50 %, Auxetic-bowtie / Solid, Tie off) is flagged on the pre-§58 mesh and clean on the current one.
- HalfArc / Solid with hub 6, Chamfer 1.5 and Deep root anchor is flagged on the pre-§52 mesh (inside-out hub ring) and clean on the current one.
