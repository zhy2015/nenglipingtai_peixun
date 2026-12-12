const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { launchBrowser } = require('./browser.cjs');

async function run() {
  const [width, height, script, followup, delay] = process.argv.slice(2);
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ viewport: { width: Number(width), height: Number(height) } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const html = path.join(__dirname, '..', 'site.html');
    if (process.env.QA_LOCAL_HTTP === '1') {
      // Managed Chromium can disallow file: URLs. Serve the same build in memory.
      const local = 'http://127.0.0.1/site.html';
      await page.route(local, route => route.fulfill({ path: html, contentType: 'text/html; charset=utf-8' }));
      await page.goto(local);
    } else {
      await page.goto(pathToFileURL(html).href);
    }
    await page.evaluate(() => document.fonts.ready);
    const source = await fs.readFile(path.join(__dirname, script), 'utf8');
    const runSnippet = text => page.evaluate('(() => {\n' + text + '\n})()');
    console.log(JSON.stringify(await runSnippet(source)));
    if (followup) {
      // intro.js also rasterizes a diagram asynchronously. Wait for the actual exports.
      if (script === 'intro.js') {
        await page.waitForFunction(() => window.out5?.length === 3);
      } else {
        await new Promise(resolve => setTimeout(resolve, Number(delay) * 1000));
      }
      console.log(JSON.stringify(await runSnippet(followup)));
    }
    console.log(JSON.stringify({ errors }));
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
