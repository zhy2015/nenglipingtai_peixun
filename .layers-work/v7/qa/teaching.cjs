// Exercise the deployed origin with intercepted responses. Never spend classroom credit in CI.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { launchBrowser } = require('./browser.cjs');
const cases = require('../teaching/cases.json');
const html = fs.readFileSync(require.resolve('../site.html'));
const base = 'https://test.bondtechdigital.com/';

(async () => {
  const browser = await launchBrowser();
  try {
    for (const width of [1280, 375, 320]) {
      const page = await browser.newPage({viewport:{width,height:740}});
      const errors = [], calls = [];
      page.on('pageerror', error => errors.push(error));
      let status = 200, cached = false;
      await page.route('**/*', async route => {
        const request = route.request();
        if (request.url() === base) return route.fulfill({body:html,contentType:'text/html; charset=utf-8'});
        if (request.url() !== base+'api/training/answer') return route.abort();
        const data = request.postDataJSON();
        calls.push(data);
        return route.fulfill({status, json:{
          answer:'<img src=x> 现场测试', model:cases[data.lesson].model, at:1780000000, cached
        }});
      });
      page.setDefaultTimeout(3500);
      const click = selector => page.locator(selector).first().click();
      for (const lesson of Object.keys(cases)) {
        const hash = '#intro/0/history/'+lesson;
        await page.goto(base+hash);
        if (lesson === 'rules') {
          await click('[data-custom-rule]');
          await page.locator('.customRule input').fill('这句话只能留在本地');
          await click('.customRule [type=submit]');
        }
        const count = calls.length;
        await click('[data-teaching="'+lesson+'"]');
        const modal = page.locator('#modal[open]');
        const first = modal.locator('.aiPair').first();
        const answer = first.locator('.aiAnswer');
        assert.equal(await modal.locator('.aiPair').count(),2);
        assert.ok(await modal.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        assert.equal(calls.length,count);
        const ask = () => click('[data-ask="0"]');
        for (const code of [200, 429, 503]) {
          status = code;
          cached = false;
          await ask();
          if (code===200) {
            await answer.getByText(/AI 现场回答/).waitFor();
            assert.equal(await answer.locator('img').count(),0);
            assert.ok((await answer.innerText()).includes('<img src=x>'));
            cached=true;
            await ask();
            await answer.getByText(/课堂共享回答/).waitFor();
            await click('[data-replay="0"]');
          } else {
            await first.getByText(code===429?/已达限额/:/没拿到新回答/).waitFor();
          }
          assert.equal(await answer.locator('p').textContent(),cases[lesson].cases[0].sample);
        }
        assert.equal(calls.length,count+4);
        for (const body of calls.slice(count)) assert.deepEqual(body,{lesson,index:0});
        await page.keyboard.press('Escape');
        assert.equal(new URL(page.url()).hash,hash);
      }
      assert.deepEqual(errors,[]);
      await page.close();
      console.log(width+'px · 5 AI comparisons, opt-in, escaped text, cache, 429, 503, restore');
    }
  } finally { await browser.close(); }
})().catch(error=>{ console.error(error);process.exitCode=1; });
