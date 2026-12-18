# HamSammy's Insert Designer — How to Use It

This app builds a custom 3D-printable RC tire insert and exports it as an STL, ready to slice. You pick your wheel/tire fit, tune the internal structure, and it generates the part. Here's a walk-through of every section, top to bottom.

## Quick Start

1. Pick a **Preset** (or start from the defaults)
2. Confirm **Bore diameter** with actual calipers — this is the one number that has to be right
3. Tweak sidewall, pattern, and material to taste
4. Export, slice, print
5. Read the status line under the readouts. A warning names the control to change (click it), and **Why? Guide: …** under it opens the Guide at the section that explains it.

If you only change one thing today, make it **wall thickness** — it's the single biggest lever for softness (see Material & Printing below).

**Companion guides** (in the `guides` folder, and in the app's Guide panel):

- [Compliant TPU Printing Guide](guides/TPU_Printing_Guide.md) — slicer settings for walls, shells and low-density infill. Where it and the Slicer Settings section below disagree, it wins.
- [Slicer Preview Check Guide](guides/Slicer_Preview_Check_Guide.md) — five-minute checks in the slicer preview for disconnected pieces before you print.
- [Tire Size Reference](guides/Tire_Size_Reference.md) — published outside diameter and width for 358 crawler tires by wheel size, with a filter box in the app. These are outside sizes: the insert's Outer diameter goes to the tire's inner cavity, which is smaller.

## Presets

| Control | What it does |
|---|---|
| **Tire size** | Sets outer diameter and width from a verified reference size. Pick "Custom" to enter your own dimensions — always double check bore with calipers regardless. |
| **Build character** | A bundled preset for sidewall, pattern, radials, and durometer — a design "personality." The tyre-matched and two-layer presets also set bore, OD and width (plus bore edge and root anchor) and switch Tire size to "custom"; the two Solid presets leave your fit alone. Tread lugs are never touched. |

The presets come in three groups:

- **Tyre-matched** — **2.2 C2 UGRC Shield** (16 half-circle arcs, 111 × 41mm, 64mm bore), **1.9 C1 Megalithic** (17 full-reach ovals, 85A, 110 × 33.5mm, 67.6mm bore) and **2.2 C2 FYR** (10 large circles, 100 × 40.5mm, 55.9mm bore). Each reproduces a printed insert: Shield and Megalithic exactly, FYR with its bore chamfer limited to 5.2mm by the 0.8mm face-land floor.
- **Two-layer lattice + solid ring** — five variations on those fits: Shield with a **honeycomb** or **gyroid** core, Megalithic with an **auxetic bowtie** or **chainmail** core, FYR with a **squares** core. A lattice inner row and a sealed outer row for light slicer infill.
- **Solid** — *slicer infill decides* and *wider hub backbone*. One sealed band; slicer: 2 wall loops, Top and Bottom shells 0, gyroid 3–5 %.

Slicer settings for the tyre-matched and two-layer presets: keep **2 wall loops** (the lattice ribbons are two beads wide and must print as walls), top and bottom shells 0, gyroid sparse infill around 3.8% (workable 3–10%). The infill only lands in the solid outer ring and the hub band.

## Wheel & Tire Fit

| Control | What it does |
|---|---|
| **Bore diameter** | The hole in the middle, sized to your beadlock ring — not the raw wheel bore. Always confirm with calipers before printing; this is wheel-specific and the app can't guess it for you. |
| **Outer diameter** | Should sit at or just under your tire's *inner cavity* diameter (not the tire's external tread spec). Oversizing stretches the tire and quietly grows its real OD. |
| **Width at bore** | The insert's axial width. Untapered parts print as a straight prism, so you can rescale Z in your slicer for other widths without distortion. |
| **Taper to outer width** | Turns the insert into a taper instead of a straight cylinder, with its own **taper style**: *One side only* keeps one face flat on the bed (no supports needed), *Both sides* grows symmetrically from a centerline (closer to a real tire's shape, but the thin end may want supports). |

### My tires

**My tires** (the button under Wheel & Tire Size, or the My tires tab in Builds) keeps your own measured tires. Each one stores the tire's outside diameter, the cavity diameter and width measured inside it, the bore it seats on, and an optional insert OD offset (insert OD = cavity OD + offset; negative sits slightly under). Your usable tires appear at the top of Wheel & Tire Size; picking one sets Bore diameter, Outer diameter and Width and turns taper off, as one undo step. Lengths can be typed in mm or inches (4.75in or 4.75"). In the Guide's Tire Size Reference, **+ My tires** on any row starts a new tire with its name, wheel and OD filled in. **Max tire OD** (default 120.7 mm, 4.75") flags a selected tire that's bigger, and an insert that reaches it, with a tag beside Wheel & Tire Size and a note under the readouts; reference rows over it read "over limit".

### Measuring a tire

1. Cavity diameter: with the tire off the wheel, measure across the inside of the crown (inside calipers, or the tire's OD minus twice the tread and carcass thickness).
2. Cavity width: inside the tire, bead to bead, measured at the crown.
3. Bore: calipers across the beadlock ring where the insert seats.
4. Put the insert's Outer diameter at the cavity diameter or just under it (a negative offset). Oversizing stretches the tire and grows its real OD.

## Sidewall Band

This is your side-hill backbone — the solid ring near the bore that keeps the insert from folding over sideways on a hard lean.

| Control | What it does |
|---|---|
| **Solid band from bore** | Width of the solid support ring. Keep it near 2.5 mm at 2 slicer wall loops, or set **Root anchor** to **Wall depth** if you need it wider: a wide band slices as two thin walls around a sparse infill core, and roots embedded in that core are anchored to almost nothing. Don't widen it to strengthen the roots. See the [Compliant TPU Printing Guide](guides/TPU_Printing_Guide.md), §3. |
| **Outer rim wall** | Thickness of the ring at the very outer edge. |
| **Bore edge** | Chamfer/round/bullnose/cove/ogee options to ease the inner bore so the insert slides over the beadlock hub more easily. Independent of the outer shoulder. Keep it **Square**, or use **Chamfer** with Profile size ≤ 0.3 × Hub width (0.75 mm on a 2.5 mm hub) in Deep root mode; past that the chamfer cuts under each root tip at the faces and those tips print as loose beads. For anything larger, switch Root anchor to **Wall depth**. Profile size runs 0.5–12 mm; above about 3 mm also keep Hub width at least bevel + 1.3 mm, and prefer **Chamfer** (always 45°, prints without supports) over Round or Cove, which overhang more steeply on the bottom face as they grow. Profile size steps 0.05 mm, and **Max safe** beside it sets the largest size that gives no bore warning (it greys out when no bevel fits the hub; use Square then). See the [Compliant TPU Printing Guide](guides/TPU_Printing_Guide.md), §6. |
| **Bore seat** (readout) | Ring width at the bore: the axial band of the bore surface that actually sits on the wheel, i.e. width at the bore minus the bore edge profile on each face (or the engagement width with Step the bore). Amber under 50 % of the width or 10 mm, red under 2 mm. Compare it with your wheel's seat width. |

## Outer Shoulder

Controls the profile of the insert's outer edge (where it meets the tire crown).

| Control | What it does |
|---|---|
| **Edge profile** | Square, round, chamfer, bullnose, cove, ogee, step, plus a few experimental ones (reeded, sawedge, scallop). Mostly shape/feel at the tread contact zone. |
| **Profile size** | How pronounced the profile is. |
| **Different profile on each side** | Lets the bottom (bed side) and top edges use different profiles — good for a taper that's flat on the bed but styled differently on top. Only the six classic profiles support this split. |
| **Trim cells to shoulder** | Keeps the internal cell pattern from poking out past the shoulder profile — leave this on unless you have a reason not to. |

## Cell Pattern

This is the internal structure — the actual "give" of the insert.

| Control | What it does |
|---|---|
| **Shape** | The repeating cell geometry: grid (classic ribs+rings), spokes, gyroid, squares, circles, honeycomb, triangles, auxetic (and variants), plus experimental chainmail/herringbone/lamella, and **Herringbone — symmetric** (the same diagonal ribs as Herringbone, but every rib gets the same shallow mirror-image kink, alternating side rib to rib, so no rib ever folds back on itself; Shape fill sets how deep the kink is). Auxetic and lamella shapes tend to be the most compliant; honeycomb and grid trend stiffer. There's also **Solid — slicer infill decides**: seals the row into one bare band with no internal cell geometry at all, at any Rows count (1 included) — see "What NOT to change in the slicer to tune softness" below for why this one shape is the deliberate exception to that section, and the **Solid** build-character presets for a ready-made starting point. |
| **Wall thickness** | **The strongest lever for softness.** Thinner walls flex more. The app flags any wall too thin to print cleanly at your chosen nozzle size. |
| **Wall gradient** | Tapers wall thickness from full at the bed up to a lighter percentage at the top of the part — prints clean with no supports and saves a bit of filament. 100% = uniform. |
| **Rows (radial)** | How many concentric rows of cells, bore to rim. |
| **Row 1–6 tilt** | Leans that row's strut/cell walls out of the flat radial-tangential plane, in degrees (−45 to 45), instead of standing perpendicular to the wheel's plane — one slider per row, shown only for rows that exist at the current Rows count. Fully independent per row. Only affects Grid, Squares, Gyroid, Circles, Honeycomb, Chainmail, Oval, Triangles, Auxetic (and bowtie/fine-chevron variants), Herringbone (both kinds), and Half-circle arcs — row-boundary rings, the hub/rim solids, radials, tread lugs, the "Solid — slicer infill decides" row option, and the full-depth Spokes/Lamella/S-bend/Chevron springs/Funnel/Curled tendrils patterns stay untilted when picked as the main Shape (they have no single row to tilt by). Picked as an Inner/Outer layer under Vary shape by layer, those six are built per row and do tilt. Past roughly 30–45°, watch the 3D preview for strut self-intersection. Near the bore, the OD or the Split gap the app pulls a row's lean in, station by station, so the struts stay inside the part; the status note then says "Row k tilt limited to about N°". Experimental: verified in the geometry test harness and a live browser check, not yet printed or load-tested. |
| **Row spacing bias** | Skews where row boundaries fall — below 1 widens the inner band, above 1 widens the outer (tread-side) band. |
| **Cells per row** | Density of cells around each ring. |
| **Shape fill** | How much of each cell is filled in vs. open — lower fill = softer/lighter, but more prone to feeling "loose" without ties. Two shapes read it differently: **Auxetic — bowtie** cells always reach both of their row's rings (they root into the hub and the next ring, ties or not), so fill only sets how wide each bowtie is and how deep its waist pinches; **Herringbone — symmetric** uses it as the kink depth. |
| **Tie cells together** | Adds connecting rings/stubs so low-fill circle/honeycomb cells don't float free. Generally leave on. Auxetic — bowtie cells anchor themselves into the rings, so for them Tie only adds the extra rings and stubs through each cell. |
| **Vary shape by layer** | Splits rows into inner/outer halves, each with its own cell shape — e.g. dense/stiff near the bore, open/soft toward the tread. Needs 2+ rows. Every Shape can be picked here. Spokes, Lamella, S-bend, Chevron springs, Funnel and Curled tendrils normally run bore-to-rim in one piece; as a layer they're built per row instead: members run ring-to-ring within each row, and their sideways swing scales with the row's depth so the bend keeps the same proportions. Their sub-controls (spring wavelength, chevron apex, tendril reach, funnel direction) then apply within each row. A row too shallow for the shape falls back to straight radial struts so it stays connected. |
| **Split into two pieces** | Cuts the part at the inner/outer boundary into two separately-printable, press-fit pieces instead of one fused body. Requires "Vary shape by layer." |
| **Outer piece depth** | Radial depth of the outer piece, from the split to the OD. *auto* (0) lets Row bias place the split, as before; any other value pins it, and the rows on each side spread over their own side. Clamped so every row keeps real room. |
| **Outer piece width** | Extra axial width for the outer piece (−16 to +20 mm, half past each face). Positive overstuffs the tire crown, e.g. a Solid outer piece printed as soft infill only. Each piece exports flat on the bed; the preview shows them assembled. The axial keeper is left out whenever this isn't 0. Not available with Taper. |
| **45° step at the split** | With a wider outer piece, ramps its width up from the inner piece's width at 45° instead of a square step, so it doesn't press a hard edge into the sidewall. Prints without supports. |
| **Inner piece STL / Outer piece STL** | Buttons under Export STL when Split is on. Each exports one piece on its own, flat on the bed, so the slicer can give it its own settings. |

## Radials

Full-depth ribs running bore-to-rim (or partway), on top of the cell pattern — the surest way to guarantee everything stays one connected body and adds side-hill support.

| Control | What it does |
|---|---|
| **Count** | Number of radial ribs (0 = none). |
| **Thickness** | Rib thickness. |
| **Span** | *Band to rim* (from the solid sidewall band outward) or *Bore to outer ring* (full depth). Full depth = max support. |
| **Progressive secondary ribs** | Adds a second, shorter set of ribs floating mid-span that don't carry load on light flex, but engage for extra resistance once the tread compresses further — same idea as commercial dual-stage inserts. |

## Material & Printing

| Control | What it does |
|---|---|
| **TPU durometer** | 60A (very soft) → 70A → 85A → 95A (firm). Lower = softer/bouncier but harder to print and less durable. This is the "last resort" softness lever — try wall thickness and fill first. |
| **Nozzle diameter** | 0.4 / 0.6 / 0.8 / 1.0mm. Walls are sized in whole extrusion lines for your nozzle, and the app's readout flags any wall too thin to print cleanly. |
| **Slicer infill (Solid)** | The sparse infill % you print Solid regions at. Slicer walls aren't counted, so expect a few grams more with 2 wall loops. Feeds Est. mass only: Solid bands, the rings fused to them and filled lugs count at this fraction. 100 % reproduces the old estimate. With Split on, the Est. mass info bubble shows each piece's mass. |

## Tread Lugs on OD

Optional raised lugs on the outer surface for extra tire-carcass grip/shape support.

| Control | What it does |
|---|---|
| **Shape** | None, half circles, triangles, sawtooth, square tabs, trapezoid, or small round studs. |
| **Count** | Number of lugs around the circumference. |
| **Size** | Lug size. Lugs sit proud of the outer wall and raise the effective OD — keep an eye on the OD readout against your tire's actual cavity. |
| **Fill lug shapes** | Builds each lug solid instead of as one outline wall (off by default). Lug reach and the effective OD don't change. The slicer prints a filled lug with wall loops round it and sparse infill inside, and it puts top/bottom skin layers on the lug's two faces. That's allowed here: lugs are a tread feature outside the cell lattice, whose faces stay open. Est. mass counts the inside at Slicer infill (Solid). A filled lug is also seated on the rim at every size. Outline-only Half circles and Square tabs above about Size 7.25 at OD 110 sit just outside the rim at their ends. |

## Unit Converter

A quick mm ↔ inch helper for wheel sizing (type into either field). Handy reference: 1.9" wheel ≈ 48.26mm, 2.2" ≈ 55.88mm, 1" = 25.4mm.

## Undo

**↶ Undo** and **↷ Redo** sit in the header next to Guide. The keyboard works too: **Ctrl+Z** undoes, and **Ctrl+Shift+Z** or **Ctrl+Y** redoes (use Cmd on a Mac). Hover a button to see which change it will undo.

- Each change is one step: a slider drag, a dropdown pick, a checkbox, or a typed number once you press Enter or leave the field. Quick arrow-key nudges on the same slider count as one step.
- Build character, Wheel & Tire Size, Reset and loading a saved build are one step each, so you can undo back past a preset.
- Inside a number field, Ctrl+Z undoes your typing as usual.
- Undo keeps the last 100 steps until the page closes. It doesn't change Basic/Advanced or move the camera.

## Saved builds

**Builds** in the header opens your list of saved builds. Use it to keep each design next to how it actually printed, e.g. "Spokes v3 — printed 10/5 — too hard at 95A".

- **Save as new…** stores the current design with a name, a status (Not printed, Printed, Failed or Keeper), the date you printed it and free-form notes.
- **• modified** in the header means you've changed the design since you loaded a saved build. **Update "<name>"** writes your changes back into it and keeps its name, notes and status.
- Each build has these buttons:
  - **Load** brings the build back. There's no confirmation; Undo takes it back.
  - **Pin as A** pins it for Compare A/B.
  - **Copy link** copies a link that opens the build.
  - **Export** downloads that one build as a file.
  - **Duplicate** makes a copy.
  - **Delete** removes it. **Undo** on the message that pops up brings it back.
- Click a build's name to edit its name, notes, status and date. The search box filters by name and notes.
- **Export all** saves every build to an `insert-builds-YYYY-MM-DD.json` file, and **Import…** reads one back. You can also drop the file onto the panel. Importing never overwrites anything: a build that's already in the list is skipped, and a changed copy of one comes in with "(imported)" added to its name.
- **Add from link** turns a copied build link into a saved build without loading it.
- **Saved builds live in your browser, and each copy of the app keeps its own list.** The file on your disk and the GitHub Pages site don't share builds. Use Export to back them up or to move them between copies, and keep the exported file with your STLs. If the browser blocks storage, the panel says so, and builds only last until the page closes.

### Measured results

Each saved build can carry what the print actually did. Click its name and fill in **Measured**: weighed mass (and each piece for a split build), squish at the test load and optionally at a second load, the tire you tested in, the date and notes. The date fills itself in when you type the first value, and a Not printed build becomes Printed. The row then reads e.g. "measured 79 g · 6.2 mm @ 690 g · 111 g/mm". Rate is load ÷ squish in g/mm: higher is firmer. **Results** at the top of the list shows every measured build in one table (click a header to sort, a name to load it, **Copy as CSV** for a spreadsheet), with the test-load working: rig mass × front bias ÷ 2 (2500 g × 55 % ÷ 2 = 688 g, so 690 g by default). Compare A/B adds measured rows when A and B are saved builds; it says "different loads" when they were tested at different loads.

### Squish test

1. Mount the insert in the tire on the wheel.
2. Stand the wheel on its tread on a flat table and measure from the table to the top of the rim at the hub (the calipers' depth rod, or a straightedge across the rim).
3. Centre the load on top of the wheel (a small plate over the hub carrying the weights). Wait 10 s and measure again.
4. Squish = unloaded − loaded.
5. Use the same tire and wheel when comparing builds, and record which in Tested in tire.

## Compare A/B

Pin one build as **A**, keep editing (that's **B**), and flip between them to see what a change did.

- **Pin as A**, next to *Copy link to this build*, pins the current design. **Pin as A** on a saved build's row pins that build.
- The **A | B** switch over the 3D view, or the **X** key, flips between them. The camera stays where it is, so the two views compare like for like.
- **While you're viewing A:**
  - the controls are locked and dimmed;
  - **Export STL (A)** exports A;
  - **Make A my current build** loads A for editing. You can undo it.
- **The Compare card** under the readouts shows A, B and the difference (B − A) for:
  - Est. mass, plus each piece on split builds;
  - Solid fraction, Face land and Bore seat;
  - Root in walls, Outer diameter, Loose pieces and Triangles.

  A difference is only coloured when B crosses a Face land or Bore seat warning, or picks up extra loose pieces.
- **Changed settings** lists every control that differs, grouped by section. Click one to jump to it. Controls that don't affect either build are left out, e.g. S-bend amplitude on a Grid build.
- **Unpin** clears A.

## Layer check

**Check layers** (beside Export STL) slices the exported STL the way a slicer would and looks at every layer for three things:

- **Starts in mid-air**: something with almost nothing under it (less than one bead's area of the layer below). The slicer would lay it onto air.
- **Orphans**: pieces that float free of the rest of the layer.
- **Held by sub-bead features**: the layer only stays in one piece through something thinner than a bead, which the slicer will probably drop. The bead filter (0.85 × line width) is what shows this; switch it off to see the raw slice.

Set layer height, first layer and line width to match your slicer. The check runs only when you press **Run**, and **Cancel** stops it. A split build with an outer piece width is checked one piece at a time, as each piece prints.

The status line under the readouts says "✓ clean", "⚠ 18 orphans on 6 layers" or, after any edit, "stale: design changed". The findings list groups layers with the same problem (e.g. "Layers 1–3 and 158–160: 18 orphans each, about 0.39 mm², at r ≈ 29.5 mm"); click one to see it.

In the layer view, grey is the layer, the blue outline is the layer below, magenta starts in mid-air, red is an orphan and amber hatching is thinner than a bead. Numbered rings mark each finding. Wheel zooms, drag pans, double-click resets; ←/→ step a layer and PgUp/PgDn jump between findings.

Saving or updating a build stores the result when it was run on that exact design, and the build's row shows "layers ✓" or "layers ⚠ N". Compare the findings with your slicer's preview at the same layers before trusting either.

## Tuning Cheat Sheet — Softer Tread Without Losing Durability

Strongest lever to weakest, in order:

1. Reduce **wall thickness** (biggest single lever)
2. Widen the **Hub width** (with **Root anchor** set to Wall depth) — keeps side-hill support via a wide hub band while the tread itself stays open and compliant
3. Lower **shape fill** / reduce **cells per row**
4. Drop **TPU durometer** (70A or lower) — last resort, trades away durability

## Slicer Settings — Printing the Exported STL

> **Start with the [Compliant TPU Printing Guide](guides/TPU_Printing_Guide.md).** It is the tested, current reference for wall loops, top/bottom shells, infill density and pattern, brim and the hub band, and it supersedes this section wherever they overlap. Before printing, run the checks in the [Slicer Preview Check Guide](guides/Slicer_Preview_Check_Guide.md). What remains below is the per-slicer detail the new guides don't repeat: where the wall-generator setting lives, line width, and Bowden vs. direct-drive.

Everything above happens in the app and is baked into the mesh. This section covers what
to set in your slicer (Cura, PrusaSlicer, OrcaSlicer, etc.) once you've exported the STL —
it's the print-side companion to the app walkthrough above. Reference point for the
numbers below: the app's current default is **95A TPU at a 0.4mm nozzle**, with wall
thickness (base or narrowed) able to run as thin as the app's **0.6mm floor**.

### Wall generator: use Arachne, not Classic

Arachne is a wall-generation mode that varies the extrusion line width along each wall
instead of printing every perimeter loop at one fixed width. This project's inserts lean
on it more than a typical print: continuous radial wall tapers, the axial "recede the
wall" chamfer, and narrowed-wall bevels all vary wall thickness smoothly rather than in
clean multiples of a line width. A fixed-width ("Classic") wall generator handles that
badly — it tends to leave gaps where a wall pinches down below one line width, or
over-extrude/blob where a wall lands between two whole line counts. Arachne fills the
actual local thickness instead, and tapers wall count up/down where thickness changes
rather than jumping abruptly.

| Slicer | Setting name / location | Default |
|---|---|---|
| PrusaSlicer | Print Settings → Layer and perimeters → **Perimeter generator** | Arachne by default since 2.5.0 — just confirm it hasn't been switched to Classic |
| Cura | Shell category → **Wall Generator** (in Custom/Expert print setup) | Arachne by default since Cura 5.0 |
| OrcaSlicer / Bambu Studio / Anycubic Slicer (Orca-based) | Quality settings → **Wall generator** (`wall_generator`, Advanced/Expert mode) | Check the profile you're using — some inherited/older profiles still ship set to Classic even in current versions, so this is the one worth double-checking rather than assuming |

Whichever slicer you're on, this is worth a one-time check per printer profile rather than
trusting the install default — profiles get cloned and imported, and the setting doesn't
always carry forward correctly.

### Line width vs. the app's wall values

The app's wall numbers (base wall, narrowed wall down to 0.6mm, hub band width) are real
physical thicknesses in the mesh — the slicer doesn't invent or resize them. What the
slicer's **line width** setting controls is how cleanly those thicknesses translate into
actual extruded lines. With Arachne on, line width can flex to fit almost any wall
thickness above roughly nozzle diameter × 0.5, so the stock 0.4mm line width (matching a
0.4mm nozzle) works fine even at the app's 0.6mm floor — about 1.5 lines, which Arachne
handles natively. With Classic wall generation, a 0.6mm wall at 0.4mm line width rounds to
either one skinny/over-extruded line or two thin ones depending on the slicer's tolerance
settings, which is the gap-or-blob problem above. If you ever do print with Classic mode
(intentionally or because a profile defaulted to it), reducing line width to roughly
0.3–0.35mm gives it a better chance at the thinnest walls this app produces.

### TPU print settings (95A, 0.4mm nozzle baseline)

| Setting | Recommended range | Notes |
|---|---|---|
| Nozzle temperature | 220–240°C | Run a temperature tower once per TPU brand/color if you want to dial it in further |
| Bed temperature | 30–40°C | A glue stick or PEI-style surface helps adhesion more than bed temp does with TPU |
| Print speed (normal layers) | 30–40 mm/s | This project's parts are all thin/variable-wall geometry — favor the slow end |
| First layer speed | 15–20 mm/s | |
| Travel speed | 80–100 mm/s | Keeps stringing down between the pattern's open cells |
| Retraction distance | 1–2mm (direct-drive) / 4–7mm (Bowden) | See Bowden vs. direct-drive below — this is the setting most often left at a non-flexible-filament default by mistake |
| Retraction speed | ~20 mm/s (direct-drive) / 40–60 mm/s (Bowden) | |
| Cooling fan | 40–70% | Lower (40–50%) for stronger layer bonding on load-bearing struts/springs; higher (up to 70%) only where bridging/overhangs need it, e.g. some shoulder profiles |

### Direct-drive vs. Bowden

The app's Material & Printing panel already flags this as advisory; here's the fuller
version for the slicer side. Direct-drive handles 95A TPU at 0.4mm reliably at normal
speed with minimal retraction (0.5–1.5mm). Bowden setups need noticeably more retraction
(4–7mm, at higher speed) to clear the longer tube path, and should also slow down
specifically through retractions and sharp direction changes — that's where a Bowden
setup is most likely to skip steps or blob on a flexible filament, more than during a
straight run. Keep the PTFE tube short and well-seated at both ends; a loose fitting or
long unsupported run is a common source of Bowden-TPU jams that reads as a "bad
settings" problem but is really mechanical.

One counter-intuitive point worth remembering: **softer durometers are riskier than
firmer ones on Bowden**, not the other way around. 95A is close to the practical minimum
for a Bowden setup — 85A and below tends to compress and jam in the tube before it ever
reaches the hot end. If you're tempted to drop to 70A/60A per the Tuning Cheat Sheet above
and you're on a Bowden printer, that's the point where a direct-drive setup (or a
short/upgraded Bowden path) stops being optional.

### Thin/variable-wall printability checklist

Before slicing a fresh export from this app, especially anything using the continuous
wall taper, the axial chamfer, or a narrowed wall near the 0.6mm floor:

- [ ] Wall generator is set to **Arachne**, not Classic (check the table above — don't
      assume the profile you're using has it on)
- [ ] Line width matches your nozzle (0.4mm nozzle → ~0.4mm line width is fine under
      Arachne; drop to ~0.3–0.35mm only if you're stuck on Classic mode)
- [ ] Retraction distance/speed match your extruder type (direct-drive vs. Bowden table
      above), not a generic PLA/PETG default left over from another profile
- [ ] Print speed is on the slower end (30–40 mm/s) given how much of this part's
      structure is thin struts/springs rather than solid infill
- [ ] Top and bottom shell layers = 0, brim inner + outer, low-density gyroid infill —
      see the [Compliant TPU Printing Guide](guides/TPU_Printing_Guide.md)
- [ ] Preview checked for orphan beads, roots in sparse infill and hub notches — see the
      [Slicer Preview Check Guide](guides/Slicer_Preview_Check_Guide.md)

### What NOT to change in the slicer to tune softness

This is now covered, with measured numbers, in the [Compliant TPU Printing Guide](guides/TPU_Printing_Guide.md) (§1 "The one idea to keep in mind", §3 "Why only two wall loops", §5 "Low infill with gyroid or TPMS"). The short version:

- For the lattice shapes, softness is set in the app — wall thickness, pattern, cells/rows, durometer, in the order of the Tuning Cheat Sheet above. Slicer infill % does nothing to a ribbon that is already two beads wide.
- Keep **wall loops at 2**. Raising it doesn't thicken the ribbons, but it does add perimeter to sealed bands and the hub band, which stiffens the part.
- Set **Top and Bottom shell layers = 0** for compliant inserts; shells cap sealed bands into a stiff drum.
- **Don't raise infill to strengthen the hub.** The hub band is already solid wall beads; 100 % infill only fills the outer sealed band.

**The deliberate exception: the "Solid — slicer infill decides" Shape.** Picking **Solid** as the main Shape (Cell Pattern → Shape, at any Rows count) exports a sealed, bare volume with no internal cell geometry at all, so the slicer's own infill % and pattern become the printed structure. Set **2 wall loops** (they form the bore seat and tread skin) and **Top and Bottom shell layers = 0**, then tune with infill density (3–10 %, 3.8 % proven, gyroid) as described in the TPU guide's §5. The two **Solid** build-character presets set this up as a starting point.
