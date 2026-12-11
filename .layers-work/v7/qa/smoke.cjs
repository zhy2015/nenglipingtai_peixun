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

async function inspectPoster(page, home, mobile, activate) {
  const groups = ['.posterPin', '.posterSteps button'];
  const details = { ask: ['周五谁交字幕'], read: ['小林', '15:00', '封面'], handoff: ['小林', '待确认'] };
  const steps = Object.keys(details);
  const control = (group, step) => home.locator(group + '[data-poster-step="' + step + '"]');
  const evidence = page.locator('#poster-evidence');
  async function checkStep(selected) {
    await evidence.waitFor();
    for (const phrase of details[selected]) {
      assert((await evidence.innerText()).includes(phrase), selected + ': missing ' + phrase);
    }
    for (const group of groups) {
      for (const step of steps) {
        assert.equal(await control(group, step).getAttribute('aria-pressed'), String(step === selected),
          group + ': selection after activating ' + selected);
      }
    }
    if (mobile) {
      const overflow = await home.evaluate(element => Math.max(
        document.documentElement.scrollWidth - document.documentElement.clientWidth,
        element.scrollWidth - element.clientWidth
      ));
      assert(overflow <= 1, selected + ': mobile homepage overflows horizontally by ' + overflow + 'px');
    }
  }
  for (const group of groups) {
    for (const step of steps) {
      const button = control(group, step);
      if (mobile) {
        const box = await button.boundingBox();
        assert(box && box.width >= 44 && box.height >= 44, group + '/' + step + ': touch target below 44px');
      }
      await activate(button);
      await checkStep(step);
    }
  }
  const dialog = page.locator('dialog[open]');
  const closeDialog = () => activate(dialog.locator('button[data-a="close"]:visible').first());
  await activate(home.locator('[data-open-claw-map]:visible'));
  await page.waitForURL(url => url.hash === '#intro/0/openclaw');
  await dialog.locator('[data-intro-panel="claw"]:visible').waitFor();
  await closeDialog();
  await dialog.waitFor({ state: 'hidden' });
  await checkStep('handoff');

  await activate(home.locator('[data-poster-section="full"]:visible'));
  const original = dialog.locator('.posterZoomViewport img');
  await original.waitFor();
  const widthBeforeFit = (await original.boundingBox()).width;
  const fit = dialog.getByRole('button', { name: '适应窗口' });
  await activate(fit);
  const fitted = await original.boundingBox();
  const viewport = await dialog.locator('.posterZoomViewport').boundingBox();
  assert(fitted.width < widthBeforeFit && fitted.width <= viewport.width + 1, 'original poster did not fit the window');
  await closeDialog();
  await dialog.waitFor({ state: 'hidden' });
  await checkStep('handoff');
}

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
    const activate = locator => mobile ? locator.tap() : locator.click();
    const clickAction = name => activate(page.locator('button[data-a="' + name + '"]:visible').first());
    await inspectPoster(page, home, mobile, activate);
    await activate(home.locator('[data-poster-section="scope"]'));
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
    console.log(device + ': poster steps and evidence, OpenClaw return, original poster zoom, forward/back navigation and downloaded ZIP passed');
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
