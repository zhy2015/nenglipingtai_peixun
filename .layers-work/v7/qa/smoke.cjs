const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs/promises');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { launchBrowser } = require('./browser.cjs');

const htmlFile = path.resolve(__dirname, '..', 'site.html');
const zipFile = path.resolve(__dirname, '..', '..', 'v2', 'commute-ad.zip');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

async function inspect(browser, url, device, expected, directory) {
  const mobile = device === 'phone';
  const context = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1366, height: 768 },
    isMobile: mobile, hasTouch: mobile, acceptDownloads: true
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const response = await page.goto(url, { waitUntil: 'load', timeout: 60000 });
    assert(response && response.ok(), device + ': homepage HTTP status ' + response?.status());
    assert.equal(sha(await response.body()), expected.html, device + ': homepage SHA-256');
    const home = page.locator('.openingDemo[data-open-step="poster"]');
    assert.equal(await home.locator('h1').innerText(), 'AI 工作台能替业务做哪些事？');
    const clickAction = name => page.locator('button[data-a="' + name + '"]:visible').first().click();
    await home.locator('[data-poster-section="scope"]').click();
    await page.locator('dialog[open] .posterDetail[data-poster-section-id="scope"]').waitFor();
    await clickAction('close');
    await clickAction('next');
    await page.waitForURL(url => url.hash === '#intro/1');
    await clickAction('prev');
    await page.waitForURL(url => url.hash === '#intro/0');
    await home.waitFor();
    await clickAction('more');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      clickAction('save:commute-ad.zip')
    ]);
    assert.equal(download.suggestedFilename(), 'commute-ad.zip');
    const saved = path.join(directory, device + '.zip');
    await download.saveAs(saved);
    assert.equal(await download.failure(), null);
    assert.equal(sha(await fs.readFile(saved)), expected.zip, device + ': downloaded ZIP SHA-256');
    assert.deepEqual(errors, [], device + ': page errors');
    console.log(device + ': homepage, poster, forward/back navigation and downloaded ZIP passed');
  } finally {
    await context.close();
  }
}

async function main() {
  const [remote, ...extra] = process.argv.slice(2);
  if (extra.length || (remote && !['http:', 'https:'].includes(new URL(remote).protocol))) {
    throw new Error('Usage: node qa/smoke.cjs [http(s)://site/]');
  }
  const html = await fs.readFile(htmlFile);
  const expected = { html: sha(html), zip: sha(await fs.readFile(zipFile)) };
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'training-downloads-'));
  let server, browser;
  try {
    let url = remote;
    if (!url) {
      server = http.createServer((_request, response) => {
        response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        response.end(html);
      });
      await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(0, '127.0.0.1', resolve);
      });
      url = 'http://127.0.0.1:' + server.address().port + '/';
    }
    browser = await launchBrowser();
    for (const device of ['desktop', 'phone']) await inspect(browser, url, device, expected, directory);
    console.log('HTML SHA-256 ' + expected.html + '\nZIP SHA-256 ' + expected.zip);
  } finally {
    if (browser) await browser.close();
    if (server) await new Promise(resolve => server.close(resolve));
    await fs.rm(directory, { recursive:true, force:true });
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
