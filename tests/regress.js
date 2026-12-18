#!/usr/bin/env node
/* Byte-for-byte regression for insert-designer.html.

   npm run regress                      compare the app against tests/baseline/hashes.json
   npm run regress:update               rewrite the baseline (only after the differences are confirmed;
                                        name the HANDOFF § in the commit message)
   npm run regress -- --against old.html   two-file diff: old.html vs the app
   options: --app <file>   (default insert-designer.html)
            --notes        also compare note text + tile states through update()
            --groups a,b   only these groups (mesh, split, rel, upd, notes)
            --all          print every difference, not just the first 400 */
const fs = require('fs'), path = require('path');
const { launch, openApp } = require('./lib');

const ROOT = path.join(__dirname, '..');
const BASELINE = path.join(__dirname, 'baseline', 'hashes.json');
const args = process.argv.slice(2);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const has = n => args.includes(n);

async function runMatrix(browser, html, groups) {
  const app = await openApp(browser, html);
  await app.page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'matrix.js'), 'utf8') });
  const r = await app.page.evaluate(g => window.__regress(g), groups);
  r.errors = app.errors.filter(e => !/reading 'add'/.test(e));
  await app.ctx.close(); app.cleanup();
  return r;
}
function diff(a, b) {
  const keys = new Set(Object.keys(a).concat(Object.keys(b))), out = [];
  for (const k of keys) if (a[k] !== b[k]) out.push({ k, was: a[k], now: b[k] });
  return out;
}
function report(d, label) {
  if (!d.length) { console.log(`0 differences (${label}).`); return; }
  console.log(`${d.length} difference${d.length === 1 ? '' : 's'} (${label}):`);
  const cap = has('--all') ? Infinity : 400;
  for (const x of d.slice(0, cap)) console.log(`  ${x.k}\n      was ${x.was === undefined ? '(missing)' : String(x.was).slice(0, 160)}\n      now ${x.now === undefined ? '(missing)' : String(x.now).slice(0, 160)}`);
  if (d.length > cap) console.log(`  … and ${d.length - cap} more (--all shows every one)`);
}

(async () => {
  const t0 = Date.now();
  const app = path.resolve(ROOT, opt('--app') || 'insert-designer.html');
  let groups = (opt('--groups') || 'fresh,mesh,split,rel,upd').split(',');
  if (has('--notes') && !groups.includes('notes')) groups.push('notes');
  const browser = await launch();
  let code = 0;
  try {
    const now = await runMatrix(browser, app, groups);
    const n = Object.keys(now.values).length;
    const errs = Object.entries(now.values).filter(([, v]) => /^ERR/.test(v));
    if (now.errors.length) { console.log('Page errors:', now.errors.slice(0, 5)); code = 1; }
    if (errs.length) { console.log(`${errs.length} configs threw:`); errs.slice(0, 20).forEach(([k, v]) => console.log('  ' + k + ': ' + v)); code = 1; }
    if (opt('--against')) {
      const old = await runMatrix(browser, path.resolve(opt('--against')), groups);
      const d = diff(old.values, now.values); report(d, `${path.basename(opt('--against'))} -> ${path.basename(app)}, ${n} keys`);
      if (d.length) code = 1;
    } else if (has('--update')) {
      fs.mkdirSync(path.dirname(BASELINE), { recursive: true });
      const prev = fs.existsSync(BASELINE) ? JSON.parse(fs.readFileSync(BASELINE, 'utf8')).values : {};
      const pre = groupPrefix(groups), keep = Object.assign({}, prev);
      for (const k of Object.keys(keep)) if (k.split(':')[0] in pre) delete keep[k];   // refreshed groups are replaced whole
      const values = Object.assign(keep, now.values);
      fs.writeFileSync(BASELINE, JSON.stringify({ app: path.basename(app), written: new Date().toISOString(), groups: Array.from(new Set(Object.keys(values).map(k => k.split(':')[0]))), values }, null, 0).replace(/","/g, '",\n"'));
      console.log(`Baseline written: ${Object.keys(values).length} keys (${groups.join(', ')} refreshed) -> ${path.relative(ROOT, BASELINE)}`);
      report(diff(prev, values), 'previous baseline -> new baseline');
    } else {
      if (!fs.existsSync(BASELINE)) { console.log('No baseline yet. Run `npm run regress:update` on a known-good app first.'); process.exit(1); }
      const base = JSON.parse(fs.readFileSync(BASELINE, 'utf8')).values;
      const want = {}; for (const k of Object.keys(base)) if (k.split(':')[0] in groupPrefix(groups)) want[k] = base[k];
      const d = diff(want, now.values); report(d, `baseline vs ${path.basename(app)}, ${n} keys`);
      if (d.length) code = 1;
    }
    console.log(`Groups ${groups.join(', ')}: ${Object.entries(now.ms).map(([g, ms]) => g + ' ' + (ms / 1000).toFixed(1) + ' s').join(', ')}. Total ${((Date.now() - t0) / 1000).toFixed(1)} s.`);
  } finally { await browser.close(); }
  process.exit(code);
})().catch(e => { console.error(e); process.exit(2); });

function groupPrefix(groups) {
  const m = {}; for (const g of groups) m[{ mesh: 'mesh', split: 'split', rel: 'rel', upd: 'upd', notes: 'note', fresh: 'fresh' }[g] || g] = 1; return m;
}
