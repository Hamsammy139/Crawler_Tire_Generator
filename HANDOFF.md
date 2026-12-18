# HamSammy's Insert Designer — Handoff

**Start here.** This is the short current-state doc: read it whole. To find one, grep for `## NN.`

**Latest:** §71 Fill lug shapes (`prompts/lug_fill_prompt.md`, executed; move it to `prompts/done/`). Nothing is in progress. Executed prompt docs live in `prompts/done/`; `organic_strut_approximation_prompt.md` is still open.

---

## What this is

- **The app:** `insert-designer.html`, a single self-contained HTML file. It's a parametric generator for 3D-printed TPU tire inserts for 1/10 crawlers (1.9" and 2.2" beadlock wheels) and exports binary STL. Three.js r128 comes from cdnjs; everything else is inline. It opens from disk (`file://`) or from GitHub Pages.
- **The goal:** a soft, compliant tread zone that conforms to rock, plus enough sidewall support to resist folding on a sidehill.
- **Reference part** (§2, §18): the user's working foam-replacement insert. Its open axial faces, vertical walls and two staggered rib rows are the architecture everything grew from. The verified fit is **bore 55.9 × OD 110** (a 1.9" inner bore; first print §18).
- **To publish:** copy `insert-designer.html` over `index.html` in the GitHub repo and push. Then hard-reload the Pages site (Ctrl+Shift+R).
  - The Pages URL isn't recorded in this repo; add it here.
  - This folder has **no git remote** yet.
- **Companion docs:**
  - `Insert_Designer_Guide.md` / `.docx`: the user guide, mirrored in the in-app Guide panel (`GUIDE_HTML`).
  - `guides/TPU_Printing_Guide.md`, `guides/Slicer_Preview_Check_Guide.md` and `guides/Tire_Size_Reference.md`: rendered into the Guide panel's `guideTpuTpl` / `guideSlicerTpl` / `guideTireTpl` templates with `marked` (GFM).

## Governing constraints (break one of these and prints fail)

- **Don't cap the axial faces.** Every cell runs straight through; all material is vertical wall. Capped faces turned soft lattices rigid three times (§1).
- **Ribbon height is always exactly `hOf(r)` at each swept vertex.** There's no height exemption for roots or tips. Widen them instead (§49 corrected §48; per-vertex evaluation from §7 bug 4).
- **Revolve winding must be outward.** `revolve()` flips clockwise profiles. An inside-out ring cancels every overlapping root in the slicer (§52).
- **Every new design control goes in every wiring array:** `CONTROL_IDS`, `UPDATE_IDS`, `HASH_IDS`, `PERSIST_IDS` (+ `PERSIST_CHECKBOXES`), `RESET_DEFAULTS` / `RESET_CHECKS`, `readP()` and `TIPS`. `checkCoverage()` must report 0. Missing one is the most common bug here (§39, §53).
- **Inputs that aren't design parameters stay outside `#pbody`** and out of those arrays (§63).
- **No blocking confirm dialogs.** the author had one removed on 2026-08-30. Undo plus a toast is the safety net (§63).
- **Programmatic control changes end with exactly one `commitState(label)`**, so they're one undo step and the hash updates (§63).
- **When touching bevel or shoulder code, Square bore and Square shoulder builds must stay byte-identical** (§50). Land and profile clamps take `minLand(P)` only when a profile is actually cut.
- **Profile clamps protect the first layer:** `minLand(P) = max(0.8, 2 × nozzle)` of flat face, never the old 0.05 manifold margin (§50).
- **No CSG anywhere.** The STL is a union of overlapping closed solids, and slicers union them by nonzero winding (§5, §23, §24). Overlap at joints is deliberate.
- **Split pieces never touch.** Nothing may cross the Piece gap (`out.straddle`, §60/§62 caps).
- **localStorage is optional.** Every call is wrapped in try/catch, and the app must work with it blocked (§63).
- **Single file, no new CDN dependencies.**

## Current defaults

| What | Default |
|---|---|
| Fit | bore 55.9, OD 110, width 32 (taper off) |
| Material | 95A TPU, 0.4 nozzle |
| Wall | 0.8 (2 lines) |
| Sidewall band | hub 2.5 (0.1-step slider since §66; it built at 2.6 before), rim 1.6 |
| Bore edge | Square (bevel 1.5 when chosen, 0.05 step, **Max safe** button), Root anchor Deep, 2 slicer wall loops |
| Shoulder | Square, Trim on, Tie on |
| Cells | Grid, 2 rows × 18 cells, fill 85 % |
| Other | no radials, no lugs (Fill lug shapes off). Basic/Advanced: Advanced. Sections start collapsed on a first visit. |

**Presets** (§55): 10 in total.
- Three tyre-matched builds (2.2 C2 UGRC Shield, 1.9 C1 Megalithic and 2.2 C2 FYR), each fitted vertex-for-vertex to the author's STLs.
- Five two-layer lattice + solid-ring builds.
- Two Solid builds.

**Print advice** (TPU guide): 2 wall loops, Arachne, ~3–5 % sparse gyroid. Hub near 2.5 at 2 wall loops; use Root anchor = Wall depth for anything wider or bevelled (§51, §54).

## Code map (`insert-designer.html`)

**Geometry** (pure, Node-loadable):

| Function | What it owns |
|---|---|
| `buildParts(P)` | Every part (`ribbon` / `revolve`), with hub/rim bands, bore/shoulder profiles, root depth (`rootHub`), split radii and piece tags, plus the readout inputs `land`, `boreSeat`, `splitAt`, `straddle`. `ribSolidBand` (inside it) makes Solid rows. |
| `rowCells()` | The per-row cell layouts for every shape. |
| `sweep()` / `sweepMiter()` | Polyline → ribbon solid at `hOf` per vertex, with row tilt; miter/bevel join when opted in (§58). |
| `revolve()` | (r,z) profile → solid of revolution, always wound outward. |
| `LUGS`, `lugFillLines()` | Tread lug outlines; the §71 fill hatch (parts tagged `lugFill`, swept at full width, counted as Solid for mass). |
| `boreProfile`, `boreStepProfile`, `shoulderProfile(Asym)` | The bore and shoulder profiles. |
| `minLand`, `profileFaceLand`, `profileTopAt`, `profileBoreSeat` | Land and seat measurements taken from the emitted profiles. |
| `boreBevelReach`, `lineWidthOf`, `wallDepthOf` | Root-anchor helpers (§51). |
| `envelopeFn` / `envelopeFnInner`, `effHeightFn`, `heightFn` | Trim envelopes and the per-radius height (taper, ease clamp §60). |
| `buildMesh` → `buildMeshOuterWidth` | Triangles; the two-width split route (§60). Also `outRanges`, and `piecePos()` for per-piece export. |
| `measure`, `meshAndMeasure`, `maxProtrusion`, `outerDelta` | Readout math: volume, solid fraction, loose pieces; effective OD; outer piece Δ. |

**UI and state:**

| Function or constant | What it owns |
|---|---|
| `readP()` | DOM → P. |
| `relevanceOf(P)` | Pure: which controls are unused or locked, and why. `applyRelevance()` greys them (§53). |
| `TIPS` | Info bubbles. |
| `CONTROL_IDS` / `UPDATE_IDS` / `HASH_IDS` / `PERSIST_IDS` / `RESET_DEFAULTS` | The wiring arrays. |
| `checkCoverage()` | Wiring audit, run at load. |
| `update()` | Tiles plus the note chain. One message wins; its target control is reached by a click (`noteTarget`/`focusControl`). It fills `lastReadouts`. |
| `serializeConfig` / `applyConfig` / `saveHashNow` / `tryRestoreFromHash` | `#cfg=` links. |
| `BASELINE`, `snapshot()`, `applyConfigFull()`, `commitState()`, `undoStack` | Undo and restores (§63). |
| `builds`, `BUILDS_KEY` | Saved builds (`insertDesigner.builds.v1`) and export/import. Optional `measured` results (`normMeasured`, `measDerived`), Results view (`renderResults`, `resultsCSV`). |
| `prefs`, `PREFS_KEY` | Preferences (`insertDesigner.prefs.v1`): squish-test rig mass, front bias, test load, max tire OD. |
| `myTires`, `TIRES_KEY` | My tires (`insertDesigner.tires.v1`): `normTire`, `parseLen` (mm or inches), `tireSizeOf()` for every Tire size value incl. `my:<id>`, `applyMyTire`, `tireLimitState`/`renderTireTag`. |
| `pinA` / `flipTo` / `renderCompare` | Compare A/B. |
| `/*LAYER-BEGIN*/` … `/*LAYER-END*/` | Layer check core (pure): `layerRunner`, `layerCheck`, `layerSlice`, `layerRaster` (nonzero winding), `layerOpen` (bead filter), `layerComponents`, `layerRuns`. The UI is `lcRun`, `lcDraw`, `lcStatusText`; results are keyed to `fullKey()` + settings. |
| `GUIDE_HTML` + the `guide*Tpl` templates | The Guide panel. |

## How to verify a change

- `npm install` once, then:
  - `npm run regress` (about 8 s) — byte-for-byte against `tests/baseline/hashes.json`: 1,158 mesh configs, the 576-config split matrix, `relevanceOf()` and the `update()` path. **0 differences means every one of those builds exports the same bytes as the baseline.**
  - `npm run regress -- --notes` adds note text and tile states (about 900 configs).
  - `npm run audit` runs the mesh-truth audit (about 4 min).
  - `npm run test:layers` checks the Layer check core on synthetic meshes (about 1 s).
  - `npm run regress -- --against old.html` diffs two files.
  - See `tests/README.md` for the full list.
- After an intended geometry change: list every changed key in the §, then `npm run regress:update` and name the § in the commit.
- **THREE is stubbed in the test browser**, so the tests never see the 3D view. the author has to hard-reload (Ctrl+Shift+R) and look.
- **Nothing is verified until it's printed.** Most changes since about §41 haven't been.
- Commit before editing (`git add -A && git commit -m "pre-§NN"`). Git history is the backup now; the old `insert-designer_pre-*-backup.html` copies were archived and removed in §70.

## Open items

**Printing and validation** (nothing below has been printed):
- Wall-depth root anchor (§51): build hub 6 / bevel 1.5 in wall-depth, slice at 2 walls / 3.8 %, check the chamfer layers for orphan beads, then load-test.
- HalfArc after the §52 winding fix: re-export, re-slice and confirm no V-notches at the roots. **Any STL exported before §52 with a non-Square or stepped bore has an inside-out ring and must be re-exported.**
- §58:
  - Re-export `auxbowtie-solid_111x40` and check that the V arms are continuous.
  - Set Orca Brim type to "Outer brim only" or none.
  - Re-export old STLs of the cornered shapes: Auxetic-bowtie, Triangles, Auxetic, fine chevron, Honeycomb, Herringbone, Chevron springs and the four cornered lugs.
- Large bevels (§59): slice hub 8, Chamfer 6.5, Wall depth and check the chamfer layers.
- Split outer piece (§60): slice the outer piece alone at Δ +4 (Wall loops 0, Top/Bottom 0, ~4 % gyroid) and dry-fit it.
- Vary shape by layer (§57): suggested first print is Inner S-bend / Outer Solid against HalfArc / Solid.
- Row tilt (§41): confirm the lean reads clearly on Circles, 2 rows, ±45°.
- §63 UI: try undo past a preset, save a split build, pin it as A and flip, and export the builds file once.
- Filled lugs (§71): slice a filled-lug build at 2 wall loops / ~4 % gyroid; check the lug insides, that top/bottom skins sit only on the lug faces, and that the bases merge into the rim. Then squish-test it against the outline-lug version.

**Decisions and known behaviour:**
- D1 (§66): the Solid presets, mass bubble and guides now say **2 wall loops** for whole-insert Solid (0 only for the Split outer piece). **Confirm that's how you print whole-Solid inserts.**
- "Solid — wider hub backbone" still uses hub 6, against the keep-hub-~2.5 advice (left as is; §54).
- 2.2 C2 UGRC Shield shows a red stranded-root note (§55). The preset reproduces the printed file; a 2.25 mm bevel clears it.
- On the §62 link build, raising Rim wall 0.6 → 0.8 at bevel 6.25 tips the root into "stranded" (pre-existing). Max safe now lands on 6.2 there.
- Curled tendrils as a layer at 4+ rows come out as short hooks (§57).
- Herringbone's hairpin is by design; use Herringbone — symmetric (§58). S-bend/Lamella layers at 3 rows fold a few tight bends (opted out of the miter join).
- Tire Size Reference rows only seed a new My tire (name, wheel, OD); cavity sizes still have to be measured (§68).
- Tilt clamp (§66): Herringbone keeps only ~27 % of its lean at Row 1 = 30° (3-station hairpins clamped at the bore root, then the 5°-per-station cap); a per-mm cap would keep more. **Re-export any tilted STL.**
- **Outline-only lugs float at large sizes (pre-existing, found in §71):** Half circles above about Size 7.25 and Square tabs above about Size 7 (OD 110; a little higher at OD 120) don't touch the rim at their ends. The straight lug base sits outside the rim's arc, and `loose` misses it at its 0.35 mm raster. Filled lugs are seated at every size. Fixing the outlines changes their bytes, so it's left for a decision.
- Not yet built: the Compare "Overlay A" ghost mesh (§63 stretch) and the Layer check's 3D Z-plane (§69 nice-to-have).
- Layer check: compare its findings with Orca's preview at the same layers on the next build, to see whether the two agree. `organic_strut_approximation_prompt.md` stays open.

**Publishing:** copy `insert-designer.html` over `index.html` in the GitHub repo and hard-reload. Builds saved in one copy of the app don't appear in another until imported.

## Rule for future sections

Each change gets a § number.
- `HANDOFF.md` gets a **short entry, at most 30 lines**: what shipped, what changed in the output (regress keys), and open items. Add one row to the index below and update **Open items** and **In progress**.
- The full write-up (verification detail, numbers, reasoning) goes at the **end of `HANDOFF_archive.md`** under the same `## NN.` heading.

## Change log index

| § | Date | What |
|---|---|---|
| 1 | — | Don't cap the axial faces (governing constraint) |
| 2 | — | Verified dimensions of the reference part |
| 3 | — | Original print setup (85A, 0.8 nozzle) |
| 4 | — | Durometer → modulus/density table |
| 5 | — | Geometry engine: `sweep` + `revolve`, verified numerics |
| 6 | — | Shoulder profiles and the trim envelope |
| 7 | — | Bugs fixed, do not reintroduce (per-vertex height etc.) |
| 8 | — | Connectivity: ties, radials, loose-pieces readout |
| 9 | — | Tuning levers in order of effect |
| 10 | — | Original files |
| 11 | — | Original open items |
| 12 | 2026-08-27 | Session update: first app pass |
| 13 | 2026-08-27 | Presets |
| 14 | 2026-08-27 | Insert OD vs tire OD; radial layering |
| 15 | 2026-08-27 | One-sided taper, wall gradient, asymmetric shoulder, Basic/Advanced |
| 16 | 2026-08-27 | Hover tooltips; tire-size list trimmed |
| 17 | 2026-08-27 | Bore edge bevel |
| 18 | 2026-08-27 | First print of the app's output; new default bore 55.9 / OD 110 |
| 19 | 2026-08-27 | Descriptive STL filenames |
| 20 | 2026-08-28 | App renamed; two Auxetic variants; Split into two pieces |
| 21 | 2026-08-28 | Axial keeper for Split |
| 22 | 2026-08-28 | Removed reference-brand/outside-source material |
| 23 | 2026-08-28 | STL loaded as separate objects → deeper overlap at joints |
| 24 | 2026-08-29 | Hub-side breakage: struts root deep into the hub |
| 25 | 2026-08-30 | 32 mm bore, Ultralight presets, oval cells, ring removal, axial fill zones, ruler |
| 26 | 2026-08-30 | Default bore/width correction |
| 27 | 2026-08-30 | Radial gradient engine; 16 presets |
| 28 | 2026-08-30 | Stepped/rabbeted bore |
| 29 | 2026-08-31 | 95A/0.4 retune; direct-drive/Bowden; S-bend springs |
| 30 | 2026-08-31 | Cell rotation; funnel/squid/half-arc; convex/concave rim; infill row |
| 31 | 2026-08-31 | Curled tendrils rename; three wiring fixes; half-arc float fix |
| 32 | 2026-08-31 | Radial/tangential sizing decoupled; half-arc reverse |
| 33 | 2026-08-31 | Chevron spring; outer chamfer never past OD |
| 34 | 2026-09-01 | Open-sidewall option |
| 35 | 2026-09-01 | Open sidewall narrows the wall instead of removing it |
| 36 | 2026-09-01 | Narrowed wall gets its own bevel |
| 37 | 2026-09-01 | Wall shrinks continuously with Profile size |
| 38 | 2026-09-01 | §37 fix corrected: the wall's Z recedes |
| 39 | 2026-09-02 | S-bend investigated; full control-wiring audit |
| 40 | 2026-09-02 | Removed Clover/Starburst and Extruder type |
| 41 | 2026-09-02 | Per-row strut tilt |
| 42 | 2026-09-02 | Slicer Settings section in the guide |
| 43 | 2026-09-03 | Solid as main Shape; build-character presets |
| 44 | 2026-09-03 | Solid disc inset against a chamfered ring fixed |
| 45 | 2026-09-07 | Cells/radials trim under the bore's own profile |
| 46 | 2026-09-08 | HalfArc bore-tip reinforcement |
| 47 | 2026-09-08 | HalfArc root height vs width conflict |
| 48 | 2026-09-10 | Root height exemption generalised (wrong, see §49) |
| 49 | 2026-09-11 | Height exemption replaced with width-only boost |
| 50 | 2026-09-11 | Bevel clamps keep a printable face land (`minLand`); Face land readout |
| 51 | 2026-09-15 | Root anchor: wall-depth mode; Root in walls readout |
| 52 | 2026-09-16 | Bored hub ring was inside-out; `revolve()` winding fix |
| 53 | 2026-09-21 | UI pass: info bubbles, `relevanceOf`, collapsible sections |
| 54 | 2026-09-21 | TPU Printing and Slicer Preview Check guides in the Guide panel |
| 55 | 2026-09-21 | Preset reset to 10; tyre-matched presets; Stiffness index removed |
| 56 | 2026-09-21 | Tire Size Reference in the Guide panel |
| 57 | 2026-09-24 | Vary shape by layer offers every Shape |
| 58 | 2026-09-28 | Sharp-corner ribbon collapse fixed (miter/bevel join); bowtie anchored; Herringbone — symmetric |
| 59 | 2026-10-03 | Bore bevel slider to 12 mm |
| 60 | 2026-10-11 | Split: outer piece width, 45° step, per-piece export |
| 61 | 2026-10-11 | Bore seat readout |
| 62 | 2026-10-11 | Face land through Solid; Slicer infill (Solid); Outer piece depth; HalfArc/split bugs |
| 63 | 2026-10-11 | Undo/Redo, Saved builds, Compare A/B |
| 64 | 2026-10-12 | Regression scripts in `tests/`, `npm run regress` |
| 65 | 2026-10-12 | HANDOFF split into this doc + `HANDOFF_archive.md` |
| 66 | 2026-10-12 | Queue: tilt clamp, Solid 2-wall wording, bore warning text, 0.05 bevel step + Max safe, hub default 2.5, warning → guide links |
| 67 | 2026-10-12 | Measured print results: Measured group per build, Results table + CSV, test-load prefs, Compare rows, Squish test how-to |
| 68 | 2026-10-12 | My tires (measured cavity, bore, offset) in Wheel & Tire Size; max tire OD tag and note; tire-table "+ My tires"; fixes: hidden Builds forms, tire jump links |
| 69 | 2026-10-12 | On-demand Layer check: mid-air starts, orphans, sub-bead holds; panel with layer viewer; status line; stored with saved builds |
| 70 | 2026-10-12 | Cleanup: old backups archived to `../final-tyres-backups-2026-10.zip` and removed; old harness folder removed; executed prompts moved to `prompts/done/` |
| 71 | 2026-12-02 | Fill lug shapes (hatch fill, seated on the rim); filled lugs count at Slicer infill (Solid) |

---

## Recent entries

### 64. Regression scripts in the repo (2026-10-12)

- `tests/` holds the harness plus `lib.js`, `matrix.js`, `regress.js` and `run.js`; the npm scripts are `regress`, `regress:update` and `audit`.
- The baseline was written from the unchanged §63 app: 2,932 keys, including the optional notes group.
- Regress passes in 7.3 s. A one-character geometry change fails with 1,745 named keys.
- Output changed: none.

### 65. HANDOFF split (2026-10-12)

- `HANDOFF.md` → `HANDOFF_archive.md` (git mv). The archive is byte-identical below its one-line header, SHA-256 `05669ad3…`.
- This file was rewritten as the short entry doc. README's file table was updated.
- Output changed: none (docs only).

### 66. Old queue cleared (2026-10-12)

- **3a tilt clamp:** `tiltLimit()` in `sweep`/`sweepMiter` pulls a station's lean in until its vertices stay within bore..OD, on their side of the Split gap and under the envelope at their final radius (0.02 mm Z tolerance), with a 5° cap between stations; bevel twins share one angle. New amber note "Rows k… tilt limited to about N°".
- **3b:** Solid presets, mass bubble and guides say 2 wall loops; TPU guide §5 adds the one-line rule (template re-rendered with marked 12).
- **3c:** the bore notes give the Wall-depth route instead of "Increase Hub width"; `boreDropped` now targets Bore edge.
- **3d:** `boreChecks(P,parts)` (pure, moved verbatim out of `update()`); Bore bevel size steps 0.05; **Max safe** finds the largest warning-free size lazily on hover/focus/click.
- **3e:** `#hubR` step 0.1, so a fresh page and Reset build at 2.5; old 2.6 links restore as 2.6.
- **3f:** guide headings get stable ids; `GUIDE_LINKS` maps each note key to one; "Why? Guide: … →" under the note opens the Guide there without touching the hash.
- **Output changed:** mesh only in tilted configs (252 of 480 `:t20:` keys); 580 bore note texts (3c); `fresh:` default build (hub 2.6 → 2.5). Everything else identical; baselines refreshed for §66.
- **Open:** D1 confirmation; Herringbone lean (above); re-export tilted STLs.

### 67. Measured print results (2026-10-12)

- Builds carry an optional `measured` record: weighed mass (plus inner and outer for a split build), test load and squish, an optional 2nd load and squish, the tire, the date and notes. `normMeasured()` sanitises it; a record with no results has no `measured` key, so old records and exports are unchanged. The format stays `version: 1`.
- The inline editor gains a **Measured** group. The date fills in on the first value, an empty load defaults to the prefs load, and saving a measurement turns Not printed into Printed (Failed and Keeper are left alone).
- The row line reads e.g. "measured 79 g (+33 % vs est.) · 6.2 mm @ 690 g · 111 g/mm".
- **Builds | Results** toggle: a sortable table (name loads the build), **Copy as CSV**, and the prefs working "2500 g × 55 % ÷ 2 = 688 g · load used 690 g" (`insertDesigner.prefs.v1`).
- **Compare A/B** adds Measured mass, Squish @ load, Rate and Mass vs estimate. Different loads show "different loads"; a modified B shows "—" with a footnote. Nothing is coloured.
- The Squish test how-to is in the Guide, `.md` and `.docx`.
- Output changed: none (regress 0 incl. notes).
- **Open:** weigh and squish-test your printed inserts so the Results table starts with real data.

### 68. My tires and the max tire OD warning (2026-10-12)

- **My tires** (`insertDesigner.tires.v1`, managed in a My tires tab in Builds, also reached from a "My tires…" button under Wheel & Tire Size).
  - Each tire stores name, wheel, tire OD, cavity OD and width, bore, an insert OD offset and notes. Lengths can be typed in mm or inches (`4.75"` gives 120.65).
  - Usable tires form a "My tires" optgroup (`my:<id>`). Picking one sets bore, OD (cavity + offset) and width, turns taper off, and is one undo step.
  - `tireSizeOf()` now backs every Tire-size lookup, so an unknown `my:<id>` shows custom.
- **Tire Size Reference.** Each row gains "+ My tires" (it prefills name, wheel and OD) and an "over limit" tag. The filter still matches on the original row text.
- **Export and import** carry an optional `tires` array with the same merge rules as builds; the summary counts tires separately.
- **Max tire OD** (prefs, 120.7 mm, D5) is display only. It shows a tag beside Wheel & Tire Size ("over 4.75"" or "Insert over 4.75"") and a low-priority amber note linked to the Guide's "How to read it".
- **Fixed on the way:**
  - The Builds panel's Save-as-new form had been visible on every open since §63, because `.bForm{display:grid}` beat `[hidden]`.
  - §66's heading ids overwrote the tire table's `#tires-1-9` jump-link ids. All 14 resolve again.
- **Output changed:** none (regress 0 incl. notes; the new note only fires at OD ≥ 120.7).
- **Open:** add your tires with measured cavity sizes.

### 69. Layer check (2026-10-12)

- **Check layers** (dock, beside Export STL) slices the export layout (per piece for a two-width split) at the slicer's layer heights. It fills by nonzero winding, applies a bead filter (an opening at 0.85 × line width), labels 4-connected components, and reports:
  - starts in mid-air: less than one bead² over the layer below;
  - orphans: more components than pieces;
  - sub-bead holds: fewer raw components than opened ones.
- It never runs from `update()`. Results are keyed to the design plus the settings, and the status line shows not run / ✓ clean / ⚠ … / stale. A saved build stores the summary when it's fresh ("layers ✓" / "layers ⚠ N").
- **Panel:** layer height, first layer, line width and bead filter (all prefs); Run with progress and Cancel; findings grouped into runs; a layer canvas with colours plus numbered rings, zoom, pan and the Z slider (←/→, PgUp/PgDn).
- **Verified:**
  - all 4 synthetic cases;
  - the pre-§58 bowtie and pre-§52 inside-out hub are flagged, and the current app is clean on both;
  - the raster matches the exact winding at 100 % of 600,000 points;
  - every preset and the default build are clean;
  - default 110 mm 0.7–0.9 s, chamfered presets 3.1–4.3 s, 220 mm 5.5 s.
- Output changed: none (regress 0 incl. notes).
- **Open:** compare with Orca's preview on the next build.

### 70. Cleanup (2026-10-12)

- **Archived and removed the backups.** 8 backup HTML files that git didn't hold were zipped into `final-tyres-backups-2026-10.zip` next to the `final-tyres` folder. The zip has a `MANIFEST.txt` (name, bytes, SHA-256), and every entry was re-read from the zip and matched. With the author's yes, all 12 backups (6.8 MB) were then removed:
  - those 8;
  - pre-§52 and pre-§58, which are in git as `tests/fixtures/`;
  - pre-§57 and `insert-designer - Copy.html`, which are identical and in git history.
- `Claude outputs/section58_harness/` was removed; it's in `tests/` since §64.
- 10 executed prompt docs were moved (not deleted) to `prompts/done/`.
- Output changed: none (regress 0; `test:layers` passes).

### 71. Fill lug shapes (2026-12-02)

- New checkbox **Fill lug shapes** under Tread lugs on OD (`#lugFill`, default off, greyed under Shape = None), in every wiring array; `checkCoverage()` 0.
- `lugFillLines()` fills each lug with straight hatch lines parallel to its seat (width 0.8 × wall × wall gradient, 0.8 × that apart, 1 mm sampling). It replaces the prompt's inset rings (Decision B): `sweepMiter()` bevels corners under 60° and clamps inner corners, and the innermost ring would turn inside-out (§52).
- Line ends sit on the outline's centreline, so every step stays inside the outline wall; a last line sits flush with the tip; the lines stop before the tip, so Effective OD is unchanged. Open lugs get lines down into the rim, which curves away from their straight base.
- Fill parts are swept at full width at the top too (`p.lugFill?1:topRatio`), so a wall gradient can't open gaps in the fill. Height is still `hOf(r)` at every vertex.
- `measure()` counts `lugFill` pixels as Solid (a new flag, not `solid`, so `solidSpans` and the rim face land don't change). Slicer infill (Solid) is live when lugs are filled; the mass bubble says "Solid regions and filled lugs".
- Builds/Compare summary says "triangle × 47 filled". Guide (in-app, `.md`, `.docx`) gets a Fill lug shapes row.
- **Output changed:** none with the box off (all 2,683 mesh/split/upd/note keys identical). `rel:` keys gain `lugFill` and the new Slicer infill reason; `fresh:cfg` gains `lugFill:false`. New keys: 224 `mesh:lugfill:*`, 8 `rel:lugfill:*`, 8 `note:lugfill:*` (baseline 3,174 keys).
- Verified: `tests/q_lugfill.js`, 244 configs (no voids, no extra reach, closed shells at `hOf`); Layer check clean on the author's build; hash, undo and coverage OK.
- **Open:** print one (above); the outline-lug float (Decisions).

### Open for the author (end of the §64–§70 queue)

- Hard-reload the app (Ctrl+Shift+R), and copy `insert-designer.html` over `index.html` in the repo to publish. This folder has no git remote yet; add one to push.
- **D1:** confirm the 2-wall-loop wording matches how you actually print whole-Solid inserts.
- Weigh and squish-test your current printed inserts and enter them, so the Results table starts with real data. Add your tires to My tires with measured cavity sizes.
- Run Layer check on the next build before slicing, and compare it with Orca's preview at the same layers. That tells us whether the check agrees with the slicer.
- Tilted builds that hit the new limit look slightly different from before. Re-export any tilted STL you plan to print.
- Builds, measurements and tires live in each copy's browser storage. Export once and keep the file with the STLs.
