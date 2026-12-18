#!/usr/bin/env node
// usage: node tests/run.js <app.html> <query.js>
// Loads the app (THREE stubbed), adds harness.js + metric2.js, evaluates the
// query file as an expression in the page and prints the result.
const fs = require('fs'), path = require('path');
const { launch, openApp, addHarness } = require('./lib');
(async () => {
  const [html, q] = process.argv.slice(2);
  if (!html || !q) { console.log('usage: node tests/run.js <app.html> <query.js>'); process.exit(2); }
  const browser = await launch();
  const app = await openApp(browser, html);
  await addHarness(app.page);
  const r = await app.page.evaluate(fs.readFileSync(path.resolve(q), 'utf8'));
  console.log(typeof r === 'string' ? r : JSON.stringify(r, null, 1));
  const errs = app.errors.filter(e => !/reading 'add'/.test(e));
  if (errs.length) console.error('PAGE ERRORS', errs.slice(0, 5));
  await browser.close(); app.cleanup();
})().catch(e => { console.error(e); process.exit(2); });
