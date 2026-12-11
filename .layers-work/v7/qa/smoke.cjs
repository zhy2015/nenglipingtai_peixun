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

function action(scope, name) {
  return scope.locator('button[data-a="' + name + '"]:visible').first();
}

async function inspectOpening(page, home, activate, directory) {
  const dialog = page.locator('dialog[open]');
  const close = async () => {
    await activate(action(dialog, 'close'));
    await dialog.waitFor({ state: 'hidden' });
  };
  const map = home.locator('[data-evolution-map]');
  await map.waitFor();
  const mapBounds = await map.boundingBox();
  assert(mapBounds && mapBounds.y < page.viewportSize().height, 'opening diagram starts below the first screen');
  const mainStages = await map.locator('[data-story-main] [data-evolution-step]').evaluateAll(nodes=>nodes.map(node=>node.dataset.evolutionStep));
  assert.deepEqual(mainStages,['vision','tool','openclaw'], 'main story reads as three examples without opening a case');
  for (const stage of ['writing','fewshot','chat','vision','tool','reason','coding','openclaw']) {
    const inline = !['writing','fewshot','chat'].includes(stage);
    const node = map.locator('button[data-evolution-step="'+stage+'"]');
    if(mainStages.includes(stage)){
      const preview = map.locator('[data-evolution-preview="'+stage+'"]');
      assert(await preview.isVisible() && (await preview.innerText()).trim(), 'missing evidence before tapping '+stage);
    }
    const bounds = await node.boundingBox();
    assert(bounds && bounds.width >= 44 && bounds.height >= 44 && bounds.x >= 0 &&
      bounds.x + bounds.width <= page.viewportSize().width + 1, 'case entry size or horizontal position: '+stage);
    await activate(node);
    await page.waitForURL(url => url.hash === '#intro/0/evolution/'+stage);
    const detail = (inline ? home : dialog).locator('[data-evolution-detail="'+stage+'"]');
    await detail.waitFor();
    if(inline){
      assert(!await dialog.isVisible(), 'inline case covered by a dialog: '+stage);
      assert.equal(await node.getAttribute('aria-expanded'), 'true');
    }
    const evidence = detail.locator('[data-case-artifact]');
    const artifact = await evidence.boundingBox();
    assert(artifact && artifact.x >= 0 && artifact.x + artifact.width <= page.viewportSize().width+1,
      'case evidence exceeds the reading width: '+stage);
    if(!inline){
      const pane = await dialog.boundingBox();
      assert(pane && artifact.y < pane.y + pane.height && artifact.y + artifact.height > pane.y,
        'worked result must start on the first screen of '+stage);
    }
    const history = detail.locator('details[data-case-history]');
    await activate(history.locator('summary'));
    const source = history.locator('a[href^="https://"]').first();
    assert(await source.isVisible(), 'missing milestone source: '+stage);
    if (stage === 'openclaw') {
      const csv = await downloadBytes(page, action(detail, 'cut:csv'), activate, '通勤杯-B稿-3-6-6.csv', directory);
      const [header, ...shots] = csv.toString('utf8').trim().split(/\r?\n/);
      assert.match(header, /^"镜头","起秒","止秒",/);
      assert.equal(shots.length, 3, 'confirmed cut contains three shots');
      const timecodes = shots.map(line => line.match(/^"(\d+)","(\d+)","(\d+)",/).slice(1).map(Number));
      assert.deepEqual(timecodes, [[1,0,3],[2,3,9],[3,9,15]], 'confirmed cut shot timing');
      const srt = await downloadBytes(page, action(detail, 'cut:srt'), activate, '通勤杯-B稿-3-6-6.srt', directory);
      assert.match(srt.toString('utf8'), /00:00:09,000 --> 00:00:15,000\r?\n到工位，先喝口水。/);
      await activate(detail.locator('[data-evolution-claw]'));
      await page.waitForURL(url => url.hash === '#intro/0/openclaw');
      await dialog.locator('[data-intro-panel="claw"]:visible').waitFor();
      await close();
      await page.waitForURL(url => url.hash === '#intro/0/evolution/openclaw');
      assert(await detail.isVisible(), 'return from architecture to the handoff case');
    }
    if(inline)await activate(detail.locator('[data-case-collapse]'));
    else await close();
    await page.waitForURL(url => url.hash === '#intro/0');
    await home.waitFor();
    assert(await node.evaluate(el => el === document.activeElement), 'focus lost after '+stage);
  }
  const direct = new URL(page.url());
  direct.hash = '#intro/0/evolution/openclaw';
  const coldPage = await page.context().newPage();
  try {
    await coldPage.goto(direct.href, { waitUntil: 'load' });
    const opening = coldPage.locator('.openingDemo[data-open-step="poster"]');
    const handoff = opening.locator('[data-evolution-detail="openclaw"]');
    await handoff.locator('[data-case-artifact]').waitFor();
    await activate(handoff.locator('[data-case-collapse]'));
    await coldPage.waitForURL(url=>url.hash==='#intro/0');
    await coldPage.waitForFunction(()=>{
      const el=document.activeElement, r=el?.getBoundingClientRect();
      return el?.dataset.evolutionStep==='openclaw' && r.bottom>0 && r.top<innerHeight;
    });
    const tool = opening.locator('[data-evolution-step="tool"]');
    const toolReceipt = opening.locator('[data-evolution-detail="tool"] [data-case-clip]');
    await activate(tool);
    await toolReceipt.waitFor();
    await coldPage.goBack();
    await coldPage.waitForURL(url=>url.hash==='#intro/0');
    assert.equal(await tool.getAttribute('aria-expanded'),'false','browser Back folds the case');
    await coldPage.goForward();
    await coldPage.waitForURL(url=>url.hash==='#intro/0/evolution/tool');
    await toolReceipt.waitFor();
    assert.match(await toolReceipt.innerText(), /CLIP-017/);
  } finally {
    await coldPage.close();
  }
  await activate(home.locator('[data-open-claw-map]'));
  await page.waitForURL(url => url.hash === '#intro/0/openclaw');
  await dialog.locator('[data-intro-panel="claw"]:visible').waitFor();
  await close();

  await activate(home.locator('[data-opening-guide]'));
  await activate(dialog.locator('[data-intro-tab="timeline"]'));
  await page.waitForURL(url => url.hash === '#intro/0/timeline');
  await dialog.locator('[data-product-timeline]:visible').waitFor();
  await close();

  const atlas = home.locator('details[data-original-atlas]');
  assert(!await atlas.evaluate(element => element.open), 'original atlas starts expanded');
  await activate(atlas.locator('summary'));
  await activate(atlas.locator('[data-poster-section="scope"]'));
  await dialog.locator('.posterDetail[data-poster-section-id="scope"]').waitFor();
  await close();
  await activate(atlas.locator('[data-poster-section="full"]'));
  const original = dialog.locator('.posterZoomViewport img');
  const widthBeforeFit = (await original.boundingBox()).width;
  await activate(dialog.getByRole('button', { name: '适应窗口' }));
  const fitted = await original.boundingBox();
  const viewport = await dialog.locator('.posterZoomViewport').boundingBox();
  assert(fitted.width < widthBeforeFit && fitted.width <= viewport.width + 1, 'original poster did not fit the window');
  await close();
  await activate(home.locator('[data-open-action="catalog"]'));
  const overview = page.locator('.openingDemo[data-open-step="overview"]');
  assert.equal(await overview.locator('[data-capability]').count(), 12);
  await activate(overview.locator('[data-open-action="poster"]'));
  await home.waitFor();
}

async function downloadBytes(page, button, activate, filename, directory) {
  const [download] = await Promise.all([page.waitForEvent('download'), activate(button)]);
  assert.equal(download.suggestedFilename(), filename);
  const saved = path.join(directory, filename);
  await download.saveAs(saved);
  assert.equal(await download.failure(), null);
  return fs.readFile(saved);
}

async function inspectExecution(page, activate, directory) {
  const dialog = page.locator('dialog[open]');
  await activate(action(page.locator('footer'), 'exhibit:loopDemo'));
  await page.waitForURL(url => url.hash === '#intro/1/loop');
  const next = action(dialog, 'motion:next');
  const approve = action(dialog, 'motion:approve');
  const handover = action(dialog, 'exhibit:handover');
  const progress = dialog.locator('.loopCount').filter({ hasText: /\d+\s*\/\s*\d+/ });
  const count = (await progress.innerText()).match(/\/\s*(\d+)/);
  assert(count, 'execution should show progress');
  let approved = false;
  for (let step = 0; step < Number(count[1]) && !(await handover.isVisible()); step++) {
    if (await approve.isVisible()) {
      assert(await next.isDisabled(), 'approval must pause the lesson');
      await activate(approve);
      approved = true;
    } else {
      await activate(next);
    }
  }
  assert(approved, 'the learner must approve the B cut before handoff');
  await activate(handover);
  const srt = await downloadBytes(page, action(dialog, 'cut:srt'), activate, '通勤杯-B稿-3-6-6.srt', directory);
  assert.match(srt.toString('utf8'), /00:00:03,000 --> 00:00:09,000/);
  assert.match(srt.toString('utf8'), /00:00:09,000 --> 00:00:15,000/);
  await activate(action(dialog, 'close'));
  await page.waitForURL(url => url.hash === '#intro/1');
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
    const activate = locator => mobile ? locator.tap() : locator.click();
    const dialog = page.locator('dialog[open]');
    const footer = page.locator('footer');
    const clickRoute = async (scope, name, hash) => {
      await activate(action(scope, name));
      await page.waitForURL(url => url.hash === hash);
    };
    await home.waitFor();
    const task = await home.innerText();
    assert.match(task, /通勤杯/);
    assert.match(task, /15\s*秒/);
    assert.match(task, /编导/);
    if (mobile) {
      assert(await home.evaluate(el => el.scrollWidth <= el.clientWidth + 1), 'mobile homepage overflows');
      for (const plate of [1, 2]) {
        const box = await action(home, 'intro:' + plate).boundingBox();
        assert(box && box.width >= 44 && box.height >= 44, 'small section target: ' + plate);
      }
    }
    await inspectOpening(page, home, activate, directory);
    await clickRoute(home, 'intro:1', '#intro/1');
    await clickRoute(page.locator('main'), 'intro:3', '#intro/1/concepts');
    await clickRoute(footer, 'prev', '#intro/1');
    await clickRoute(page.locator('main'), 'intro:4', '#intro/1/flow');
    await clickRoute(footer, 'prev', '#intro/1');
    await inspectExecution(page, activate, directory);
    await clickRoute(footer, 'next', '#intro/2');
    await clickRoute(footer, 'prev', '#intro/1');
    await clickRoute(footer, 'prev', '#intro/0');
    await clickRoute(home, 'intro:2', '#intro/2');
    for (const [index, name] of ['SkillBox','AssetHub','xbentry','exec-gateway'].entries()) {
      const system = mobile ? page.locator('.companyQuestion').nth(index)
        : page.locator('.hot5[aria-label^="展开' + name + '"]');
      await activate(system);
      assert((await dialog.locator('h2').innerText()).includes(name), 'wrong company system: ' + name);
      assert((await dialog.innerText()).includes('本单能拿到什么'), 'missing company case: ' + name);
      await activate(action(dialog, 'close'));
    }
    await clickRoute(footer, 'path:0', '#path/0');
    const lookup = await page.locator('main').innerText();
    assert.match(lookup, /SkillBox/);
    assert.match(lookup, /AssetHub/);
    await page.goBack();
    await page.waitForURL(url => url.hash === '#intro/2');
    await clickRoute(footer, 'next', '#intro/0');

    for (const part of [1, 2]) {
      await activate(action(page, 'index'));
      await clickRoute(dialog, 'intro:' + part, '#intro/' + part);
      await page.reload({ waitUntil: 'load' });
      await action(footer, part === 1 ? 'exhibit:loopDemo' : 'path:0').waitFor();
      if (part === 1) await clickRoute(footer, 'prev', '#intro/0');
      else await clickRoute(footer, 'next', '#intro/0');
    }
    await activate(action(page, 'more'));
    const zip = await downloadBytes(page, action(dialog, 'save:commute-ad.zip'), activate, 'commute-ad.zip', directory);
    assert.equal(sha(zip), expected.zip, device + ': downloaded ZIP SHA-256');
    assert.deepEqual(errors, [], device + ': page errors');
    console.log(device + ': three immediately readable examples, eight historical entries, inline cases, browser history, OpenClaw architecture, original poster, both sections, course menu, approval, B-cut SRT, company path, return navigation and ZIP passed');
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
