// Shared launcher for the regression and query scripts.
// Finds Playwright and a Chromium wherever they are, copies the app to a temp
// file, stubs THREE (so no network is needed) and hands back a loaded page.
const fs = require('fs'), os = require('os'), path = require('path');

function loadPlaywright() {
  const tries = ['playwright-core', 'playwright'];
  for (const m of tries) { try { return require(m); } catch (e) {} }
  // global installs
  const { execSync } = require('child_process');
  let root = ''; try { root = execSync('npm root -g', { encoding: 'utf8' }).trim(); } catch (e) {}
  for (const m of tries) { try { return require(path.join(root, m)); } catch (e) {} }
  for (const m of tries) { try { return require('/home/claude/.npm-global/lib/node_modules/' + m); } catch (e) {} }
  throw new Error('Playwright not found. Run `npm install` in the repo folder (it installs playwright-core).');
}

async function launch() {
  const { chromium } = loadPlaywright();
  const cands = [];
  if (process.env.CHROMIUM_PATH) cands.push({ executablePath: process.env.CHROMIUM_PATH });
  if (fs.existsSync('/opt/pw-browsers/chromium')) cands.push({ executablePath: '/opt/pw-browsers/chromium' });
  try { const p = chromium.executablePath(); if (p && fs.existsSync(p)) cands.push({ executablePath: p }); } catch (e) {}
  cands.push({ channel: 'chrome' }, { channel: 'msedge' });
  if (process.platform === 'win32') {
    for (const p of ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'])
      if (fs.existsSync(p)) cands.push({ executablePath: p });
  }
  let last;
  for (const c of cands) { try { return await chromium.launch(Object.assign({ headless: true }, c)); } catch (e) { last = e; } }
  throw new Error('No Chromium could be launched. Set CHROMIUM_PATH. Last error: ' + (last && last.message));
}

// three_stub.js: every THREE call returns a do-nothing proxy, except
// renderer.domElement, which is a real <canvas> so update() runs to the end.
const STUB = fs.readFileSync(path.join(__dirname, 'three_stub.js'), 'utf8');

async function openApp(browser, html, opts) {
  opts = opts || {};
  const tmp = path.join(os.tmpdir(), 'insert-designer-tests');
  fs.mkdirSync(tmp, { recursive: true });
  const copy = path.join(tmp, process.pid + '_' + Math.random().toString(36).slice(2, 8) + '.html');
  fs.copyFileSync(path.resolve(html), copy);
  const ctx = opts.context || await browser.newContext({ acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e).slice(0, 300)));
  await page.route('**/*', r => {
    const u = r.request().url();
    if (/three(\.min)?\.js/.test(u)) return r.fulfill({ body: STUB, contentType: 'text/javascript' });
    if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue();
    return r.fulfill({ body: '', contentType: 'text/plain' });   // fonts etc.: offline
  });
  const url = 'file:///' + copy.replace(/\\/g, '/').replace(/^\/+/, '');
  await page.goto(url);
  await page.waitForFunction(() => typeof window.update === 'function' || typeof update === 'function', null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(300);
  const cleanup = () => { try { fs.unlinkSync(copy); } catch (e) {} };
  return { page, ctx, url, errors, cleanup };
}

async function addHarness(page) {
  for (const f of ['harness.js', 'metric2.js'])
    await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, f), 'utf8') });
}

module.exports = { launch, openApp, addHarness };
