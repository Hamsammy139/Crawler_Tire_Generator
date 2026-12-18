// synthetic meshes for the layer check (outward-wound closed solids)
// the layer-check core, loaded straight from between the app's markers (§69)
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'insert-designer.html'), 'utf8');
const src = html.slice(html.indexOf('/*LAYER-BEGIN*/'), html.indexOf('/*LAYER-END*/'));
const L = new Function(src + '; return {layerCheck, layerRuns, layerOpen, layerOpenEDT};')();
let fail = 0; const expect = (name, ok) => { if (!ok) { fail++; console.log('FAIL', name); } };
function prism(poly, z0, z1, out, flip) {           // poly CCW (x,y) pairs; closed outward
  const n = poly.length, T = (a, b, c) => flip ? out.push(...a, ...c, ...b) : out.push(...a, ...b, ...c);
  const P = (i, z) => [poly[i % n][0], poly[i % n][1], z];
  for (let i = 0; i < n; i++) { T(P(i, z0), P(i + 1, z0), P(i + 1, z1)); T(P(i, z0), P(i + 1, z1), P(i, z1)); }
  for (let i = 1; i < n - 1; i++) { T(P(0, z1), P(i, z1), P(i + 1, z1)); T(P(0, z0), P(i + 1, z0), P(i, z0)); }
}
function ring(r0, r1, z0, z1, out, flip, n = 96) {
  const T = (a, b, c) => flip ? out.push(...a, ...c, ...b) : out.push(...a, ...b, ...c);
  const p = (r, i, z) => [r * Math.cos(2 * Math.PI * i / n), r * Math.sin(2 * Math.PI * i / n), z];
  for (let i = 0; i < n; i++) {
    T(p(r1, i, z0), p(r1, i + 1, z0), p(r1, i + 1, z1)); T(p(r1, i, z0), p(r1, i + 1, z1), p(r1, i, z1));   // outer wall
    T(p(r0, i, z0), p(r0, i + 1, z1), p(r0, i + 1, z0)); T(p(r0, i, z0), p(r0, i, z1), p(r0, i + 1, z1));   // inner wall
    T(p(r0, i, z1), p(r1, i, z1), p(r1, i + 1, z1)); T(p(r0, i, z1), p(r1, i + 1, z1), p(r0, i + 1, z1));   // top
    T(p(r0, i, z0), p(r1, i + 1, z0), p(r1, i, z0)); T(p(r0, i, z0), p(r0, i + 1, z0), p(r1, i + 1, z0));   // bottom
  }
}
const box = (x0, y0, x1, y1, z0, z1, out, flip) => prism([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, out, flip);
const disc = (cx, cy, r, z0, z1, out, n = 64) => prism(Array.from({ length: n }, (_, i) => [cx + r * Math.cos(2 * Math.PI * i / n), cy + r * Math.sin(2 * Math.PI * i / n)]), z0, z1, out);
const run = (name, build, opts) => { const a = []; build(a); const t0 = Date.now(); const r = L.layerCheck(Float32Array.from(a), opts);
  const firstMid = r.layers.find(l => l.mid.length);
  console.log(name.padEnd(46), JSON.stringify(r.summary), firstMid ? `first mid-air: layer ${firstMid.n} z ${firstMid.z.toFixed(2)}` : '', `${Date.now() - t0} ms`); return r; };
// run('1. ring + block floating z 1..2', a => { ring(20, 30, 0, 10, a); box(-5, -5, 5, 5, 1, 2, a); });
// run('2. ring + block resting on it (z 10..12)', a => { ring(20, 30, 0, 10, a); box(18, -5, 32, 5, 10, 12, a); });
// run('3a. two discs + 0.2 mm bridge, bead filter on', a => { disc(-10, 0, 8, 0, 4, a); disc(10, 0, 8, 0, 4, a); box(-3, -0.1, 3, 0.1, 0, 4, a); });
// run('3b. same, bead filter off', a => { disc(-10, 0, 8, 0, 4, a); disc(10, 0, 8, 0, 4, a); box(-3, -0.1, 3, 0.1, 0, 4, a); }, { beadFilter: false });
// run('3c. same with a 1.0 mm bridge (control)', a => { disc(-10, 0, 8, 0, 4, a); disc(10, 0, 8, 0, 4, a); box(-3, -0.5, 3, 0.5, 0, 4, a); });
const struts = (a, flipHub) => { ring(20, 25, 0, 6, a, flipHub); ring(30, 35, 0, 6, a); for (let k = 0; k < 8; k++) { const t = 2 * Math.PI * k / 8, c = Math.cos(t), s = Math.sin(t), w = 0.6;
  prism([[22 * c - w * s, 22 * s + w * c], [22 * c + w * s, 22 * s - w * c], [32 * c + w * s, 32 * s - w * c], [32 * c - w * s, 32 * s + w * c]], 0, 6, a); } };
// run('4a. inside-out hub ring under struts', a => struts(a, true));
// run('4b. same, hub wound correctly (control)', a => struts(a, false));


// expectations (the spec's synthetic cases)
const chk = (name, build, opts) => { const a = []; build(a); return L.layerCheck(Float32Array.from(a), opts).summary; };
let s;
s = chk('float', a => { ring(20, 30, 0, 10, a); box(-5, -5, 5, 5, 1, 2, a); }); expect('floating block -> mid-air', s.midAir === 1);
s = chk('rest', a => { ring(20, 30, 0, 10, a); box(18, -5, 32, 5, 10, 12, a); }); expect('resting block -> clean', !s.midAir && !s.orphans && !s.thin);
s = chk('bridge', a => { disc(-10, 0, 8, 0, 4, a); disc(10, 0, 8, 0, 4, a); box(-3, -0.1, 3, 0.1, 0, 4, a); }); expect('0.2 mm bridge flagged (bead filter on)', s.orphans > 0 && s.thin > 0);
s = chk('bridgeOff', a => { disc(-10, 0, 8, 0, 4, a); disc(10, 0, 8, 0, 4, a); box(-3, -0.1, 3, 0.1, 0, 4, a); }, { beadFilter: false }); expect('0.2 mm bridge clean (bead filter off)', !s.orphans && !s.thin);
s = chk('inv', a => struts(a, true)); expect('inside-out hub ring flagged', s.orphans > 0);
s = chk('ok', a => struts(a, false)); expect('correct hub ring clean', !s.orphans && !s.thin && !s.midAir);
console.log(fail ? fail + ' FAILED' : 'all layer-check expectations pass'); process.exit(fail ? 1 : 0);
