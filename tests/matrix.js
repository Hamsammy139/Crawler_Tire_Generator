/* Regression matrix, run inside the app page (injected by regress.js).
   window.__regress(groups) -> { key: value }. Values are short hashes or
   JSON strings; equal values mean byte-identical output.

   The base config is PINNED below rather than read from a fresh page, so a
   change to a control's default (e.g. §64 Part 3e's hub 2.6 -> 2.5) doesn't
   show up as "everything changed". Fresh-page defaults are checked by the
   separate "fresh:" group. */
(function () {
  const BASE_CFG = {"boreD":"55.9","odD":"110","wIn":"32","wOut":"30","taper":false,"taperStyle":"flat","hubR":"2.6","rimR":"1.6","boreBevel":"square","boreBevelR":"1.5","rootMode":"deep","wallLoopsR":"2","boreStep":false,"engageWR":"32","engageAnchor":"center","reliefD":"59.9","stepStyle":"hard","chamferR":"2","shoul":"square","shR":"4","asymShoulder":false,"shoulIn":"square","shoulOut":"ogee","trim":true,"noRing":false,"openSidewall":false,"pat":"grid","wallR":"0.8","wallGradR":"100","sbAmpR":"0.35","sbWaveR":"1","cvApexR":"0.5","cvAmpR":"0.4","funnelDir":"wideOut","tendrilArmsR":"3","tendrilReachR":"0.55","ovalRadial":false,"hexRotR":"0","fullReach":false,"halfarcReverse":false,"rowsR":"2","rowBiasR":"1","cellsR":"18","fillR":"85","tilt1R":"0","tilt2R":"0","tilt3R":"0","tilt4R":"0","tilt5R":"0","tilt6R":"0","perRow":false,"patInner":"circles","patOuter":"triangles","split":false,"splitGapR":"0.3","outerDepthR":"0","outerDWR":"0","outerEase":false,"axialFill":false,"fillZones":"2","fillZ1R":"85","fillZ2R":"45","fillZ3R":"85","radGrad":false,"wallInnerR":"2.4","wallOuterR":"0.8","fillInnerR":"85","fillOuterR":"45","tie":true,"radN":"0","radT":"1.6","radSpan":"pattern","radProg":false,"shore":"95","nozzle":"0.4","solidInfillR":"100","lug":"none","lugN":"18","lugR":"3","lugFill":false};
  const PATS = ["grid","spokes","gyroid","squares","circles","oval","honeycomb","triangles","auxetic","auxbowtie","auxchevron","chainmail","herringbone","herringsym","lamella","sbend","chevron","halfarc","funnel","tendril","solid"];
  const PATS20 = PATS.filter(p => p !== "herringsym");   // q_hash's original list

  function fnv(a) {
    const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let h = 2166136261 >>> 0;
    for (let i = 0; i < u.length; i++) { h ^= u[i]; h = Math.imul(h, 16777619) >>> 0; }
    return h.toString(16) + ":" + a.length;
  }
  const strHash = s => "s" + fnv(new TextEncoder().encode(s));
  const meshHash = P => {
    try { const r = buildMesh(P); return fnv(r.pos) + (r.outRanges ? "|r" + fnv(new Float64Array([].concat(...r.outRanges))) : ""); }
    catch (e) { return "ERR " + String(e.message || e).slice(0, 100); }
  };
  function applyBase(over) {
    const o = Object.assign({}, BASE_CFG, over || {}, { _mode: "advanced" });
    applyConfig(o);
    try { $("tireSize").value = 0; $("buildPreset").value = 0; } catch (e) {}
  }
  function baseP() { applyBase(); return readP(); }

  /* fresh: a fresh page as loaded, captured at injection before any group runs */
  const FRESH = (() => { const o = serializeConfig(); delete o._mode; return { cfg: JSON.stringify(o), pos: lastPos ? fnv(lastPos) : "null" }; })();
  const GROUPS = {
    fresh(C) { C["fresh:cfg"] = FRESH.cfg; C["fresh:pos"] = FRESH.pos; },
    /* q_hash.js's 1,158 configs (buildMesh on P-space overrides) */
    mesh(C) {
      const base = baseP(), add = (k, over) => { C["mesh:" + k] = meshHash(Object.assign({}, base, over)); };
      BUILD_PRESETS.forEach(b => add("preset:" + b.name, b.set));
      for (const pat of PATS20) for (const rows of [1, 2, 4]) for (const sq of [true, false]) for (const tilt of [0, 20]) for (const cells of [8, 18]) for (const tie of [true, false])
        add(`main:${pat}:r${rows}:${sq ? "sq" : "ch"}:t${tilt}:c${cells}:tie${tie}`, { pat, perRow: false, rows, cells, tie, lug: "none", radN: 0,
          boreBevel: sq ? "square" : "chamfer", boreBevelR: 2, shoul: sq ? "square" : "chamfer", shR: 3, trim: !sq, tiltRows: [tilt, -tilt, tilt, -tilt, tilt, -tilt] });
      for (const pi of PATS20) for (const po of ["grid", "solid", "halfarc", pi]) for (const rows of [2, 3])
        add(`layer:${pi}/${po}:r${rows}`, { perRow: true, patInner: pi, patOuter: po, pat: pi, rows, lug: "none", radN: 0 });
      for (const pi of ["auxbowtie", "triangles", "honeycomb", "herringbone", "chevron", "grid", "halfarc"]) for (const gap of [0.6, 1.0])
        add(`split:${pi}:g${gap}`, { perRow: true, patInner: pi, patOuter: "grid", pat: pi, rows: 4, split: true, splitGap: gap, lug: "none", radN: 0 });
      for (const lug of ["halfcircle", "triangle", "sawtooth", "square", "trapezoid", "stud"]) for (const lugN of [12, 30])
        add(`lug:${lug}:${lugN}`, { pat: "grid", lug, lugN, radN: 0 });
      /* §71 Fill lug shapes: shape × size × count × trim × shoulder, plus wall gradient, split, axial, taper */
      for (const lug of ["halfcircle", "triangle", "sawtooth", "square", "trapezoid", "stud"]) for (const lugR of [1, 3, 8]) for (const lugN of [3, 18, 48])
        for (const trim of [true, false]) for (const shoul of ["square", "ogee"])
          add(`lugfill:${lug}:R${lugR}:N${lugN}:${trim ? "trim" : "notrim"}:${shoul}`, { pat: "grid", lug, lugR, lugN, trim, shoul, shR: 4, lugFill: true, radN: 0 });
      for (const lug of ["triangle", "square", "stud"]) add(`lugfill:${lug}:grad40`, { pat: "grid", lug, lugR: 5, lugN: 18, wallGrad: 0.4, lugFill: true, radN: 0 });
      add("lugfill:split", { perRow: true, rows: 2, patInner: "circles", patOuter: "grid", pat: "circles", split: true, splitGap: 0.3, lug: "triangle", lugR: 3, lugN: 24, lugFill: true, radN: 0 });
      add("lugfill:split+outer6", { perRow: true, rows: 2, patInner: "circles", patOuter: "grid", pat: "circles", split: true, splitGap: 0.3, outerDW: 6, lug: "square", lugR: 3, lugN: 24, lugFill: true, radN: 0 });
      add("lugfill:axial", { pat: "grid", axialFill: true, fillZones: 2, lug: "halfcircle", lugR: 3, lugN: 24, lugFill: true, radN: 0 });
      add("lugfill:taperflat", { pat: "grid", taper: true, taperStyle: "flat", wOut: 28, lug: "trapezoid", lugR: 3, lugN: 24, lugFill: true, radN: 0 });
      add("lugfill:solid:user", { pat: "solid", rows: 2, lug: "triangle", lugR: 3, lugN: 47, lugFill: true, radN: 0 });
      for (const radSpan of ["pattern", "full"]) for (const radN of [6, 18]) add(`rad:${radSpan}:${radN}`, { pat: "grid", radN, radSpan, lug: "none" });
      add("radgrad:auxbowtie", { perRow: true, rows: 3, patInner: "auxbowtie", patOuter: "triangles", radGrad: true, lug: "none", radN: 0 });
      add("axial:triangles", { pat: "triangles", axialFill: true, fillZones: 3, lug: "none", radN: 0 });
      add("taperflat:honeycomb", { pat: "honeycomb", taper: true, taperStyle: "flat", wOut: 40, lug: "none", radN: 0 });
      add("wallgrad:auxchevron", { pat: "auxchevron", wallGrad: 0.6, lug: "none", radN: 0 });
    },
    /* §60/§62 split matrix: outer width Δ 0/+6, 45° step on/off, depth auto/12 */
    split(C) {
      const base = baseP();
      for (const dw of [0, 6]) for (const ease of [false, true]) for (const po of ["solid", "grid", "halfarc", "lamella"]) for (const pi of ["lamella", "solid", "halfarc"])
        for (const rows of [2, 3]) for (const sh of ["square", "round"]) for (const bore of ["square", "chamfer"]) for (const depth of [0, 12]) {
          if (ease && !dw) continue;
          C[`split:dw${dw}:e${+ease}:${pi}/${po}:r${rows}:${sh}:${bore}:d${depth}`] = meshHash(Object.assign({}, base, {
            perRow: true, rows, patInner: pi, patOuter: po, pat: pi, split: true, splitGap: 0.3, outerDW: dw, outerEase: ease, outerDepth: depth,
            shoul: sh, shR: 4, boreBevel: bore, boreBevelR: 4, lug: "none", radN: 0 }));
        }
    },
    /* q_rel.js: relevanceOf() output */
    rel(C) {
      if (typeof relevanceOf !== "function") return;
      const base = baseP();
      BUILD_PRESETS.forEach(b => { C["rel:p:" + b.name] = strHash(JSON.stringify(relevanceOf(Object.assign({}, base, b.set)))); });
      for (const pat of PATS20) for (const rows of [1, 2, 4]) for (const perRow of [false, true]) for (const tie of [false, true])
        C[`rel:${pat}${rows}${perRow}${tie}`] = strHash(JSON.stringify(relevanceOf(Object.assign({}, base, { pat, rows, perRow, patInner: pat, patOuter: "grid", tie }))));
      for (const pat of ["grid", "solid"]) for (const lug of ["none", "triangle"]) for (const lugFill of [false, true])   // §71
        C[`rel:lugfill:${pat}:${lug}:${lugFill}`] = strHash(JSON.stringify(relevanceOf(Object.assign({}, base, { pat, lug, lugFill }))));
    },
    /* lastPos through the real update() path: the base build and every preset */
    upd(C) {
      const h = () => lastPos ? fnv(lastPos) : "null";
      applyBase(); update(); C["upd:base"] = h();
      for (let i = 1; i <= BUILD_PRESETS.length; i++) { applyBase(); applyBuildPreset(i); C["upd:preset:" + BUILD_PRESETS[i - 1].name] = h(); }
    }
  };
  /* Optional (--notes): note text + tile states through update(), in control space */
  GROUPS.notes = function (C) {
    const rd = () => { const t = id => { const e = $(id); return e ? e.parentElement.className + "=" + e.textContent : ""; };
      return [$("note").className, $("note").textContent, t("mLand"), t("mSeat"), t("mRootW"), t("mParts"), t("mOD")].join(" | "); };
    for (let i = 1; i <= BUILD_PRESETS.length; i++) { applyBase(); applyBuildPreset(i); C["note:preset:" + BUILD_PRESETS[i - 1].name] = rd(); }
    for (const pat of ["grid", "halfarc", "auxbowtie", "circles", "lamella", "solid"]) for (const bev of ["square", "chamfer", "round", "bullnose"])
      for (const r of ["1.5", "2.25", "4", "6", "9", "12"]) for (const hub of ["2.6", "4", "7", "12"]) for (const root of ["deep", "walldepth"]) {
        if (bev === "square" && r !== "1.5") continue;
        applyBase({ pat, boreBevel: bev, boreBevelR: r, hubR: hub, rootMode: root }); update();
        C[`note:${pat}:${bev}${r}:hub${hub}:${root}`] = rd();
      }
    for (const relief of ["58", "61", "66"]) for (const hub of ["2.6", "5"]) {
      applyBase({ boreStep: true, reliefD: relief, hubR: hub }); update(); C[`note:step:relief${relief}:hub${hub}`] = rd();
    }
    for (const lug of ["triangle", "square"]) for (const fill of [false, true]) for (const r of ["3", "8"]) {   // §71
      applyBase({ lug, lugR: r, lugN: "18", lugFill: fill }); update();
      C[`note:lugfill:${lug}:${r}:${fill}`] = rd() + " | " + ($("mMassTip") ? $("mMassTip").getAttribute("data-tip") : "");
    }
    for (const rim of ["0.4", "0.6", "1.6"]) for (const wall of ["0.3", "0.5", "0.8"]) { applyBase({ rimR: rim, wallR: wall }); update(); C[`note:rim${rim}:wall${wall}`] = rd(); }
  };

  window.__regress = function (groups) {
    const C = {}, t = {};
    for (const g of groups) { const t0 = performance.now(); try { GROUPS[g](C); } catch (e) { C["group:" + g] = "ERR " + String(e.message || e).slice(0, 160); } t[g] = Math.round(performance.now() - t0); }
    return { values: C, ms: t };
  };
})();
