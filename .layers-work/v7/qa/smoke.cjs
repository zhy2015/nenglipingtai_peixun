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

// Pause the single-file response before the course runtime can replace the first frame.
async function inspectFirstFrame(browser, html) {
  const media = html.indexOf('<details id="staticAtlas"');
  const script = html.indexOf('<script>const {openingTimeline');
  assert(media > 0 && script > media, 'locate the original image and the rest of the course');
  const films = html.indexOf('<script>astraCases.receive(');
  assert(films > script, 'course navigation must load before optional video data');
  let sendPoster, sendRuntime, finish;
  const server = http.createServer((request, response) => {
    if(request.url!=='/') { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    response.write(html.subarray(0, media));
    sendPoster = () => response.write(html.subarray(media, script));
    sendRuntime = () => response.write(html.subarray(script, films));
    finish = () => response.end(html.subarray(films));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    // Stop before the large samples. Paging, magnification and a queued
    // diagram action must survive the handoff to the full course runtime.
    const url='http://127.0.0.1:' + server.address().port + '/';
    const early = await context.newPage();
    await early.goto(url, { waitUntil: 'commit' });
    await early.locator('#initialOpening[hidden] .questionWall').waitFor({state:'attached'});
    assert(!await early.locator('.questionWall').isVisible());
    sendPoster();
    const gallery=early.locator('#pictureBook');
    await gallery.locator('[data-picture-turn="1"]').tap();
    const demo=gallery.locator('[data-a="spot:5"]');
    await demo.tap();
    assert.equal(await demo.getAttribute('aria-busy'),'true');
    sendRuntime();
    await early.locator('#modal[open] .loopCount').waitFor();
    await action(early.locator('#modal'),'close').tap();
    assert.equal(new URL(early.url()).hash,'#pictures/agent');
    finish();
    await early.close();
    console.log('Slow first visit: diagrams can be paged before samples, diagram action retained');

    const page = await context.newPage();
    await page.goto(url + '#intro/0', { waitUntil: 'commit' });
    assert.match(await page.locator('main h1:visible').innerText(), /哪一句/);
    await page.locator('[data-wall-note="1"]').tap();
    await page.locator('[data-wall-jump]').tap();
    assert.match(await page.locator('[data-wall-jump]').innerText(),/正在打开/);
    await page.locator('[data-wall-reset]').tap();
    await page.locator('.questionWall [data-era="rules"]').tap();
    await page.locator('[data-trial="miss"]').tap();
    assert.match(await page.locator('.ruleScreen').innerText(),/请再说一遍/);
    await page.locator('.historyLead [data-into-movie]').tap();
    assert.match(await page.locator('main h1:visible').innerText(), /看电影/);
    await page.locator('main a[href="#intro/0/evolution/vision"]:visible').tap();
    await page.locator('[data-evolution-detail="vision"] [data-case-artifact]').waitFor();
    sendPoster();
    await page.locator('#openingPosterSource').waitFor({ state: 'attached' });
    assert(!await page.locator('#openingPosterSource').isVisible(), 'the full-screen poster covers the lesson during download');
    await page.getByRole('button',{name:'17:50',exact:true}).tap();
    await page.locator('[data-evolution-step="openclaw"]').tap();
    await page.locator('[data-confirm-movie]').tap();
    const receipt=page.locator('[data-movie-receipt] [download$=".ics"]');
    await receipt.waitFor();
    sendRuntime();
    await page.locator('[data-track-option="study"]').waitFor();
    assert(!await page.locator('[data-original-atlas]').isVisible());
    assert(await receipt.isVisible() && (await page.locator('[data-movie-receipt]').innerText()).includes('DEMO-1830'), 'finishing the download must preserve the chosen show and approved case');
    await action(page.locator('#nav'), 'sky-post').tap();
    await page.locator('[data-work="city"]').tap();
    const cue = page.locator('#postShelf [data-cue="20"]');
    assert(await cue.isDisabled());
    assert(await page.locator('.astraScreen [role="status"]').isVisible());
    finish();
    await cue.tap();
    await page.waitForFunction(() => document.querySelector('#postShelf video')?.currentTime > 20);
    await page.locator('[data-post="close"]').tap();
    await receipt.waitFor();
    console.log('Slow first visit: approval retained, course usable before videos, late city video plays on demand');
  } finally {
    await context.close();
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
}

async function inspectLessonPlan(page,home,activate){
  const dialog=page.locator('dialog[open]'),nav=page.locator('#nav'),footer=page.locator('#foot');
  const agenda=()=>activate(action(nav,'handoff'));
  const jump=id=>activate(action(dialog,'lesson:'+id));
  const at=async hash=>page.waitForURL(url=>url.hash==='#intro/'+hash);
  assert.equal(await nav.locator('[data-track-option="live"]').getAttribute('aria-pressed'),'true');
  assert.equal(await home.locator('[data-wall-note]:visible').count(),6);
  await agenda();
  assert.equal(await dialog.locator('.planRow').count(),9);
  assert.deepEqual(await dialog.locator('.planTotals b').allTextContents(),['110','30','10','30']);
  assert.equal(await dialog.locator('[aria-current="step"]').getAttribute('data-period'),'history');
  assert(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'agenda overflow');
  await jump('movie');await at('0/history/chat');
  await page.keyboard.press('PageDown');await at('0/history/reason');
  assert.match(await home.locator('.liveIntro').innerText(),/20–35 分钟/);
  await page.keyboard.press('PageDown');await at('0/history/agent');
  await activate(home.locator('.toPractice'));await at('1/team');
  const team=page.locator('main .teamPage');
  assert.equal(await team.locator('.teamRoles section').count(),3);
  await activate(action(team,'teamCase:1'));
  for(let i=0;i<4;i++)await activate(action(team,'teamDetail:'+i));
  assert.match(await team.innerText(),/等编导/);
  await activate(action(footer,'teamMap'));await at('1');
  await activate(action(footer,'resumePractice'));await at('1/team');
  await activate(action(footer,'next'));await at('1/practice');
  await agenda();await jump('cut');await at('1/loop');
  await activate(action(dialog,'close'));await at('1');
  assert.match(await footer.innerText(),/休息 10 分钟/);
  await activate(action(nav,'index'));await activate(action(dialog,'explore'));await at('0/explore');
  await activate(nav.locator('[data-track-option="live"]'));await at('1');
  assert.match(await footer.innerText(),/休息 10 分钟/);
  await activate(action(footer,'next'));await at('1/pause');
  assert.match(await page.locator('.handoverState').innerText(),/等授权/);
  await activate(action(footer,'next'));await at('2/why');
  const foundation=page.locator('main .foundation');
  assert.match(await foundation.innerText(),/88–91 分钟/);
  assert.match(await foundation.innerText(),/星邦为什么不自研/);
  assert.match(await foundation.innerText(),/GitHub.*框架/);
  assert.deepEqual(await foundation.locator('.foundationMethod b').allTextContents(),['Skill','MCP','知识库']);
  const replies=foundation.locator('.foundationFigure li p');
  const connected=await replies.allInnerTexts();
  assert.match(connected[0],/团队清单/);
  assert.match(connected[1],/6 秒.*预览/);
  assert.match(connected[2],/350 毫升/);
  await activate(action(foundation,'foundationCase:alone'));
  const alone=await replies.allInnerTexts();
  assert.equal(alone.length,3);
  assert(alone.every((line,i)=>line!==connected[i]));
  assert.doesNotMatch(alone.join(''),/350 毫升|6 秒/);
  await activate(action(foundation,'foundationCase:connected'));
  assert.deepEqual(await replies.allInnerTexts(),connected);
  assert(await foundation.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Company reasoning fits the screen');
  await activate(action(footer,'coach'));
  assert.match(await dialog.innerText(),/剪辑软件/);
  await activate(action(dialog,'close'));
  await agenda();
  assert.equal(await dialog.locator('[aria-current="step"]').getAttribute('data-period'),'company');
  await jump('company');await at('2/why');
  await page.keyboard.press('PageDown');await at('2/practice');
  assert.match(await page.locator('main').innerText(),/91–118 分钟/);
  await page.goBack();await at('2/why');
  await page.goForward();await at('2/practice');
  await agenda();await jump('evidence');await at('2/demo');
  const field=page.locator('main [data-step=demo]');
  assert.equal(await field.locator('.fieldNav button').count(),5);
  await activate(action(field,'fieldVote:0'));assert.match(await field.innerText(),/私人账号可能/);
  await activate(action(field,'fieldVote:1'));assert.match(await field.innerText(),/用项目账号/);
  await activate(action(footer,'fieldMap'));await at('2');
  const tool=page.viewportSize().width>700?page.locator('.hot5[aria-label^="展开xbentry"]'):page.locator('.companyQuestion').nth(2);
  await activate(tool);await activate(action(dialog,'path:2'));
  await activate(action(footer,'intro:2'));await at('2');
  assert.match(await footer.innerText(),/回到现场操作/);
  await activate(action(nav,'index'));await activate(action(dialog,'explore'));await at('0/explore');
  await activate(home.locator('.localNav button').nth(1));
  await activate(nav.locator('[data-track-option="live"]'));await at('2');
  assert.match(await footer.innerText(),/回到现场操作/);
  await activate(action(footer,'resumePractice'));await at('2/demo');
  await activate(action(field,'fieldStep:4'));await at('2/demo/5');
  await activate(action(footer,'next'));await at('2/review');
  await activate(action(footer,'prev'));await at('2/demo/5');
  await agenda();await jump('discuss');await at('2/discuss');
  assert.equal(await page.locator('.peerRounds li').count(),3);
  await activate(action(footer,'prev'));await at('2/brief');
  assert.equal(await page.locator('.practiceDraft input').count(),5);
  await activate(action(nav,'index'));
  await activate(action(dialog,'explore'));await at('0/explore');
  await activate(nav.locator('[data-track-option="live"]'));await at('2/brief');
  await activate(action(nav,'intro:0'));await at('0');
}

async function inspectHistory(page,home,activate){
  await activate(home.locator('[data-wall-note="1"]'));
  assert.equal(await home.locator('[data-wall-note]:visible').count(),1);
  assert.match(await home.innerText(),/怎么比自己做还慢/);
  await page.keyboard.press('Escape');
  assert.equal(await home.locator('[data-wall-note]:visible').count(),6);
  const routes=['0/history/rules','2/demo/2','2/review','0/history/agent','1/team','2/roles'];
  const brand=action(page.locator('#nav'),'intro:0');
  for(const [i,path] of routes.entries()){
    await activate(home.locator('[data-wall-note="'+i+'"]'));
    assert.equal(new URL(page.url()).hash,'#intro/0');
    const jump=home.locator('[data-wall-jump]');
    assert.match(await jump.innerText(),/看这段/);
    await activate(jump);
    await page.waitForURL(url=>url.hash==='#intro/'+path);
    if(path==='2/demo/2')await activate(action(page.locator('#app'),'fieldStep:2'));
    if(path==='2/roles')await activate(action(page.locator('#app'),'job:1'));
    assert.match(await brand.innerText(),/问题墙/);
    await activate(brand);
    await page.waitForURL(url=>url.hash==='#intro/0');
    assert.equal(await home.locator('[data-wall-note]:visible').count(),6);
    assert.match(await brand.innerText(),/星邦/);
  }
  await activate(home.locator('.questionWall [data-era="rules"]'));
  await activate(home.locator('[data-trial="also"]'));
  assert.match(await home.locator('.ruleScreen').innerText(),/请再说一遍/);
  const stage=home.locator('#historyStage');
  const choose=async name=>activate(stage.locator('[data-trial="'+name+'"]'));
  const ids=['rules','learn','vision','language','chat','reason','agent'];
  const strip=home.locator('.eraStrip');
  assert.deepEqual(await strip.locator('.eraYear').allTextContents(),['1956–1966','1986','2012','2017–2019','2022','2023–2024','2025–2026']);
  await choose('miss');
  assert.match(await stage.innerText(),/请再说一遍/);
  await choose('meaning');
  assert.match(await stage.innerText(),/我觉得/);
  await activate(stage.locator('.ruleOptions [data-custom-rule]'));
  await stage.locator('.customRule input').fill('我想学街舞');
  await activate(stage.locator('.customRule [type="submit"]'));
  assert.match(await stage.locator('.ruleScreen').innerText(),/你为什么想学街舞/);
  assert(!await page.evaluate(()=>JSON.stringify(localStorage).includes('学街舞')));
  await activate(stage.locator('form [data-custom-rule]'));
  for (const id of ids.slice(1)) {
    await activate(stage.locator('.eraTurns [data-era="'+id+'"]'));
    assert.equal(new URL(page.url()).hash,'#intro/0/history/'+id);
    assert.equal(await strip.locator('[aria-pressed="true"]').getAttribute('data-era'),id);
    assert(await stage.locator('.eraSources a').first().isVisible());
    assert(await home.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'history overflow '+id);
    if(id==='learn'){
      const slider=stage.locator('.gradeSlide input');
      const grade=async (share,score)=>{
        assert.equal(await slider.inputValue(),String(share));
        assert.equal(await stage.locator('[data-total]').innerText(),score+' 分');
      };
      await grade(50,80);
      await slider.press('ArrowRight');await grade(60,76);
      await choose('reset');await grade(50,80);
      await choose('train');await grade(60,76);
      await choose('train');await grade(70,72);
      assert(await stage.locator('[data-trial="train"]').isDisabled());
      await choose('swap');await grade(70,88);
      assert.match(await stage.locator('.eraStory').innerText(),/小夏.*88 分/);
      await slider.press('End');await grade(100,100);
      await choose('train');await grade(90,96);
      await choose('reset');await grade(50,80);
    }else if(id==='vision'){
      const pair=stage.locator('.animalLab');
      assert.equal(await pair.locator('svg image[href^="data:image/jpeg;base64,"]').count(),2);
      assert.equal(await pair.getAttribute('data-view'),'ear');
      await choose('nose');
      assert.equal(await pair.getAttribute('data-view'),'nose');
      await choose('guessA');
      assert.match(await pair.innerText(),/B 是猫/);
      await choose('edges');assert.equal(await pair.locator('image[filter]').count(),2);
      await choose('whole');await choose('again');await choose('guessA');
      assert.match(await pair.innerText(),/猜对了！A 是猫/);
    }else if(id==='language'){
      const sentence=stage.locator('.sentence');
      await choose('station');assert.match(await sentence.textContent(),/火车…$/);
      await choose('continue');assert.match(await sentence.textContent(),/火车票。$/);
      await choose('cinema');assert.match(await sentence.textContent(),/电影票。$/);
      await choose('continue');assert.doesNotMatch(await sentence.textContent(),/电影票/);
      await page.reload({waitUntil:'load'});
      assert.equal(await stage.getAttribute('data-era-id'),id);
      await page.goBack();assert.equal(await stage.getAttribute('data-era-id'),'vision');
      await page.goForward();assert.equal(await stage.getAttribute('data-era-id'),id);
    }else if(id==='chat'){
      await choose('sent');await choose('draft');
      assert.match(await stage.innerText(),/草稿/);
    }else if(id==='reason'){
      await choose('early');await choose('seats');await choose('late');
      assert.match(await stage.innerText(),/18:40/);
    }
  }
  for(const [choice,price] of [['earlier','70 元'],['raise','80 元']]){
    await choose('lookup');await choose('buy');
    assert.match(await stage.innerText(),/停下来问/);
    await choose('ask');await choose(choice);
    assert.match(await home.locator('[data-movie-draft]').innerText(),new RegExp(price));
    assert.equal(await home.locator('[data-movie-receipt]').count(),0);
    if(choice==='earlier'){
      await page.reload({waitUntil:'load'});
      assert.match(await home.locator('[data-movie-draft]').innerText(),/17:50 出门.*75 元/);
      await activate(home.locator('[data-confirm-movie]'));
      await page.keyboard.press('PageDown');
      await page.waitForURL(url=>url.hash==='#intro/1/team');
      await page.goBack();
      assert.match(await home.locator('[data-movie-draft]').innerText(),/17:50 出门.*75 元/);
      assert.equal(await home.locator('[data-movie-receipt]').count(),0);
      await activate(home.getByRole('button',{name:'18:10',exact:true}));
      assert.match(await home.locator('[data-movie-paused]').innerText(),/超过预算 5 元/);
      assert.equal(await home.locator('[data-confirm-movie]').count(),0);
      await activate(home.locator('[data-movie-budget="80"]'));
      assert(await home.locator('[data-confirm-movie]').isVisible());
    }
    await page.goBack();
    await stage.locator('[data-trial="lookup"]').waitFor();
  }
  await activate(strip.locator('[data-era="learn"]'));
  const gradeRange=stage.locator('.gradeLab input');
  await gradeRange.press('ArrowRight');await gradeRange.press('ArrowRight');
  assert.equal(await stage.locator('[data-total]').innerText(),'72 分');
  await gradeRange.press('PageDown');
  await page.waitForURL(url=>url.hash==='#intro/0/history/vision');
  await activate(strip.locator('[data-era="agent"]'));
  await inspectLocalModel(page,home,activate);
  await activate(stage.locator('.eraTurns [data-era="reason"]'));
  await activate(strip.locator('[data-era="rules"]'));
  assert(await stage.locator('[data-trial="match"]').isVisible());
  await activate(home.locator('.historyLead [data-into-movie]'));
  await activate(home.locator('[data-back-history]'));
  assert.equal(new URL(page.url()).hash,'#intro/0/history/rules');
}

async function inspectLocalModel(page,home,activate){
  const panel=home.locator('#historyStage');
  const pick=value=>activate(panel.locator('[data-pick="'+value+'"]'));
  const turn=async id=>{
    await activate(panel.locator('.eraTurns [data-era="'+id+'"]'));
    assert.equal(new URL(page.url()).hash,'#intro/0/history/'+id);
    assert.equal(await panel.getAttribute('data-era-id'),id);
    assert(await home.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Experiment overflow '+id);
  };
  assert(await panel.locator('.toPractice').isVisible());
  assert(!await home.locator('.evoResources').isVisible());
  await activate(page.locator('[data-track-option="study"]'));
  assert.equal(new URL(page.url()).hash,'#intro/0/explore');
  assert.equal(await home.locator('.localNav button').count(),5);
  assert(!await home.locator('.eraStrip').isVisible());
  assert(await home.locator('.evoResources').isVisible());
  await pick('math');
  assert.equal(await panel.locator('.thisQwen b').textContent(),'96.7%');
  await pick('science');
  assert.equal(await panel.locator('.thisQwen b').textContent(),'87.5%');
  await turn('local/size');
  await pick('coarse');
  assert.match(await panel.locator('.shadeBudget').innerText(),/四分之一/);
  await turn('local/experts');
  await page.reload({waitUntil:'load'});
  await pick('plan');
  assert.equal(await panel.locator('.expertDots b').count(),8);
  await page.goBack();
  await panel.locator('.nightCinema').waitFor();
  await page.goForward();
  await panel.locator('.expertDots').waitFor();
  await turn('local/distill');
  await pick('19:55');
  assert.match(await panel.locator('.labReply').innerText(),/规律/);
  await turn('local/cost');
  await pick('two');
  assert.match(await panel.locator('.rentLedger').innerText(),/5 分钱/);
  await page.keyboard.press('PageDown');
  assert.equal(await panel.getAttribute('data-era-id'),'local/cost');
  await activate(home.locator('.localNav [data-era="local"]'));
  assert.equal(new URL(page.url()).hash,'#intro/0/history/local');
  await activate(page.locator('[data-track-option="live"]'));
  assert.equal(await panel.getAttribute('data-era-id'),'agent');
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
  assert.deepEqual(mainStages,['chat','vision','reason','booking','openclaw']);
  assert.deepEqual(await map.locator('[data-story-main] time').allTextContents(),['2022','2023','2024','2025','2026']);
  assert.match(await map.locator('.yearTakeaway').innerText(),/年份标记产品事件.*更早出现.*课堂模拟/);
  const terms = await map.locator('[data-schedule-concepts] [data-evolution-step]').evaluateAll(nodes=>nodes.map(node=>node.dataset.evolutionStep));
  assert.deepEqual(terms,['call','tool','mcp','skill']);
  const early = map.locator('[data-early-writing]');
  const glossary = map.locator('[data-movie-glossary]');
  assert(!await glossary.evaluate(el=>el.open));
  for (const stage of [...mainStages,...terms,'writing','fewshot']) {
    const inline = !['writing','fewshot'].includes(stage);
    if(stage==='writing')await activate(early.locator('summary'));
    if(stage==='call')await activate(glossary.locator('summary').first());
    const node = map.locator('button[data-evolution-step="'+stage+'"]');
    if(inline){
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
    const expectedEvidence={
      call:['查影院场次和余座','周末奇遇','两张'],
      tool:['票务系统查询回执','18:30','6 排 7、8 座'],
      mcp:['tools/list','tools/call','余座'],
      skill:['SKILL.md','提前进场','等我确认']
    };
    if(expectedEvidence[stage]){
      const content=await evidence.innerText();
      for(const term of expectedEvidence[stage])assert(content.includes(term),stage+' is missing '+term);
    }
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
      assert.equal(await detail.locator('[download]').count(),0,'tickets must wait for approval');
      await activate(detail.locator('[data-confirm-movie]'));
      const ticket=await downloadBytes(page,detail.locator('[download$=".txt"]'),activate,'周六看电影-模拟票根.txt',directory);
      for(const term of ['课堂模拟票根','2026-12-19 19:00','6 排 7、8 座','80 元','DEMO-1900'])assert(ticket.toString('utf8').includes(term));
      const reminder=await downloadBytes(page,detail.locator('[download$=".ics"]'),activate,'周六看电影-集合提醒.ics',directory);
      const calendar=reminder.toString('utf8').split('\r\n');
      for(const line of ['BEGIN:VCALENDAR','BEGIN:VEVENT','DTSTART:20261219T105000Z','DTEND:20261219T110000Z','LOCATION:河畔影院门口','END:VCALENDAR'])assert(calendar.includes(line));
      await activate(detail.locator('[data-evolution-claw]'));
      await page.waitForURL(url => url.hash === '#intro/0/openclaw');
      await dialog.locator('[data-intro-panel="claw"]:visible').waitFor();
      await close();
      await page.waitForURL(url => url.hash === '#intro/0/evolution/openclaw');
      assert(await detail.isVisible(), 'return from architecture to the handoff case');
    }
    if(inline)await activate(detail.locator('[data-case-collapse]'));
    else await close();
    await page.waitForURL(url => url.hash === '#intro/0/evolution');
    await home.waitFor();
    assert(await node.evaluate(el => el === document.activeElement), 'focus lost after '+stage);
  }
  await activate(early.locator('summary'));
  await activate(glossary.locator('summary').first());
  const choose=time=>activate(map.getByRole('button',{name:time,exact:true}));
  const handoff=map.locator('[data-evolution-detail="openclaw"]');
  await activate(map.locator('[data-evolution-step="openclaw"]'));
  await handoff.locator('[data-movie-receipt]').waitFor();
  await choose('17:50');
  assert.match(await map.locator('[data-movie-outcome]').innerText(),/18:10 到影院.*18:30 场/);
  assert.match(await handoff.locator('[data-movie-draft]').innerText(),/70 元/);
  assert.equal(await handoff.locator('[download]').count(),0,'a new show needs a new approval');
  await activate(handoff.locator('[data-confirm-movie]'));
  assert.match(await handoff.locator('[data-movie-receipt]').innerText(),/18:20 在河畔影院门口见/);
  const earlyTicket=await downloadBytes(page,handoff.locator('[download$=".txt"]'),activate,'周六看电影-模拟票根.txt',directory);
  assert.match(earlyTicket.toString('utf8'),/DEMO-1830/);
  const earlyCalendar=await downloadBytes(page,handoff.locator('[download$=".ics"]'),activate,'周六看电影-集合提醒.ics',directory);
  assert(earlyCalendar.toString('utf8').includes('DTSTART:20261219T102000Z'));
  await activate(handoff.locator('[data-replay-movie]'));
  assert.equal(await handoff.locator('[download]').count(),0,'replaying the order waits for approval again');
  await activate(handoff.locator('[data-confirm-movie]'));
  assert.match(await handoff.locator('[data-movie-receipt]').innerText(),/DEMO-1830/);
  await choose('18:40');
  await handoff.locator('[data-movie-paused]').waitFor();
  assert.equal(await handoff.locator('[data-confirm-movie], [download]').count(),0,'no booking or notification when neither show fits');
  await activate(handoff.locator('[data-case-nav="booking"]'));
  const lateDraft=map.locator('[data-evolution-detail="booking"]');
  assert.equal(await lateDraft.locator('[data-movie-draft]').count(),0);
  await activate(lateDraft.locator('[data-change-departure]'));
  assert(await map.getByRole('button',{name:'18:40',exact:true}).evaluate(el=>document.activeElement===el));
  await choose('18:10');
  assert.match(await lateDraft.locator('[data-movie-draft]').innerText(),/80 元/);
  await activate(lateDraft.locator('[data-case-collapse]'));
  const direct = new URL(page.url());
  direct.hash = '#intro/0/evolution/openclaw';
  const coldPage = await page.context().newPage();
  try {
    const overview = new URL(page.url());
    overview.hash='#intro/0/evolution';
    await coldPage.goto(overview.href,{waitUntil:'load'});
    const reader=coldPage.locator('main [data-evolution-map]');
    await reader.locator('.storyHeading').waitFor();
    const heading=await reader.locator('.storyHeading').boundingBox();
    assert(heading.y>=0 && heading.y+heading.height<coldPage.viewportSize().height,'the overview permalink lands on the visible timeline');
    assert.equal(await reader.locator('[aria-expanded="true"]').count(),0);
    await activate(reader.locator('[data-evolution-step="vision"]'));
    await activate(reader.locator('[data-case-nav="call"]'));
    await reader.locator('[data-evolution-detail="call"] [data-case-artifact]').waitFor();
    await activate(reader.locator('[data-case-collapse]:visible'));
    await coldPage.waitForURL(url=>url.hash==='#intro/0/evolution');
    await activate(reader.locator('[data-evolution-step="reason"]'));
    await activate(reader.locator('[data-case-nav="booking"]'));
    await coldPage.waitForURL(url=>url.hash==='#intro/0/evolution/booking');
    await activate(reader.locator('[data-case-nav="reason"]'));
    await activate(reader.locator('[data-case-collapse]:visible'));
    await coldPage.waitForURL(url=>url.hash==='#intro/0/evolution');
    await activate(reader.locator('[data-evolution-step="call"]'));
    for(const stage of ['tool','mcp','skill']){
      await activate(reader.locator('[data-case-nav="'+stage+'"]'));
      await coldPage.waitForURL(url=>url.hash==='#intro/0/evolution/'+stage);
    }
    await coldPage.reload({waitUntil:'load'});
    await reader.locator('[data-evolution-detail="skill"] [data-case-artifact]').waitFor();
    await coldPage.goBack();
    await reader.locator('[data-evolution-detail="mcp"] [data-case-artifact]').waitFor();
    await coldPage.goForward();
    await reader.locator('[data-evolution-detail="skill"] [data-case-artifact]').waitFor();
    await activate(reader.locator('[data-case-collapse]:visible'));
    await coldPage.waitForURL(url=>url.hash==='#intro/0/evolution');
    await activate(reader.locator('[data-evolution-step="openclaw"]'));
    await activate(reader.locator('[data-evolution-claw]'));
    await activate(action(coldPage.locator('dialog[open]'),'close'));
    await coldPage.waitForURL(url=>url.hash==='#intro/0/evolution/openclaw');
    await activate(reader.locator('[data-case-collapse]:visible'));
    await coldPage.waitForURL(url=>url.hash==='#intro/0/evolution');
    await coldPage.goto(direct.href, { waitUntil: 'load' });
    const opening = coldPage.locator('.openingDemo[data-open-step="poster"]');
    const handoff = opening.locator('[data-evolution-detail="openclaw"]');
    await handoff.locator('[data-case-artifact]').waitFor();
    await activate(handoff.locator('[data-case-collapse]'));
    await coldPage.waitForURL(url=>url.hash==='#intro/0/evolution');
    await coldPage.waitForFunction(()=>{
      const el=document.activeElement, r=el?.getBoundingClientRect();
      return el?.dataset.evolutionStep==='openclaw' && r.bottom>0 && r.top<innerHeight;
    });
    const tool = opening.locator('[data-evolution-step="tool"]');
    const toolReceipt = opening.locator('[data-evolution-detail="tool"] [data-movie-listing]');
    if(!await tool.isVisible())await activate(opening.locator('[data-movie-glossary] > summary'));
    await activate(tool);
    await toolReceipt.waitFor();
    await coldPage.goBack();
    await coldPage.waitForURL(url=>url.hash==='#intro/0/evolution');
    assert.equal(await tool.getAttribute('aria-expanded'),'false','browser Back folds the case');
    await coldPage.goForward();
    await coldPage.waitForURL(url=>url.hash==='#intro/0/evolution/tool');
    await toolReceipt.waitFor();
    assert.match(await toolReceipt.innerText(), /6 排 7、8 座/);
    const directVision=new URL(page.url());
    directVision.hash='#intro/0/evolution/vision';
    await coldPage.goto(directVision.href);
    await coldPage.reload({waitUntil:'load'});
    const vision=coldPage.locator('[data-evolution-detail="vision"]');
    assert.deepEqual(await vision.locator('[data-movie-listing] tbody th').allTextContents(),['18:30','19:00']);
    await activate(vision.locator('[data-case-collapse]'));
    directVision.hash='#intro/0/evolution/coding';
    await coldPage.goto(directVision.href);
    await coldPage.waitForURL(url=>url.hash==='#intro/0/evolution/booking');
    await reader.locator('[data-evolution-detail="booking"] [data-movie-draft]').waitFor();
  } finally {
    await coldPage.close();
  }
  await activate(page.locator('[data-track-option="study"]'));
  await activate(home.locator('[data-open-claw-map]'));
  await page.waitForURL(url => url.hash === '#intro/0/openclaw');
  await dialog.locator('[data-intro-panel="claw"]:visible').waitFor();
  await close();

  await activate(home.locator('[data-opening-guide]'));
  await activate(dialog.locator('[data-intro-tab="timeline"]'));
  await page.waitForURL(url => url.hash === '#intro/0/timeline');
  await dialog.locator('[data-product-timeline]:visible').waitFor();
  for(const [id,expected] of Object.entries({chatgpt:'改一下开播提醒',claude:'海报和通知都写周六',openclaw:'换稿清单',workbuddy:'便宜 100 元',doubao:'预约卡待投放确认'})){
    await activate(dialog.locator('[data-timeline-product="'+id+'"]'));
    const example=dialog.locator('[data-timeline-case="'+id+'"]');
    assert((await example.innerText()).includes(expected), 'timeline example for '+id);
  }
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
  const example=page.locator('.openingDemo[data-open-step="example"]');
  for(const [caseName,answer] of [['analyze',1],['code',0],['monitor',1],['handoff',0]]){
    await activate(overview.locator('[data-capability="'+caseName+'"]'));
    await activate(example.locator('[data-case-choice="'+(1-answer)+'"]'));
    const feedback=example.locator('.caseDecision [role=status]');
    assert.match(await feedback.innerText(),/再想想/);
    await activate(example.locator('[data-case-choice="'+answer+'"]'));
    assert.match(await feedback.innerText(),/选对了/);
    await activate(example.locator('[data-open-action="overview"]'));
  }
  await activate(overview.locator('[data-open-action="poster"]'));
  await home.waitFor();
  assert(await home.locator('.studyIntro').isVisible());
  await activate(page.locator('[data-track-option="live"]'));
}

async function downloadBytes(page, button, activate, filename, directory) {
  const [download] = await Promise.all([page.waitForEvent('download'), activate(button)]);
  assert.equal(download.suggestedFilename(), filename);
  const saved = path.join(directory, filename);
  await download.saveAs(saved);
  assert.equal(await download.failure(), null);
  return fs.readFile(saved);
}

async function inspectPictures(page, activate, directory, mobile) {
  const book = page.locator('#pictureBook');
  const image = book.locator('.pictureSheet > img');
  const zoom = book.locator('[data-picture-zoom]');
  const turn = direction => activate(book.locator('[data-picture-turn="' + direction + '"]'));
  const dialog = page.locator('dialog[open]');
  const openSpot = async index => {
    const spot = book.locator('.hot5[data-a="spot:' + index + '"]');
    if (mobile) {
      await spot.evaluate(button => button.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }));
    }
    await activate(spot);
  };
  // Read the actual SVG labels, not the title, alt text or speaker notes.
  const artworkText = () => image.evaluate(img => {
    const bytes = Uint8Array.from(atob(img.src.split(',')[1]), c => c.charCodeAt(0));
    const svg = new DOMParser().parseFromString(new TextDecoder().decode(bytes), 'image/svg+xml');
    return [...svg.querySelectorAll('text')].map(node => node.textContent).join('').replace(/\s+/g, '');
  });
  const checkPicture = async (id, slug) => {
    if (slug) await page.waitForURL(url => url.hash === '#pictures/' + slug);
    await image.waitFor();
    assert(await image.evaluate(async (img, n) => {
      await img.decode();
      return img.naturalWidth > 0 && img.getAttribute('src') === plates[n].img;
    }, id), 'wrong artwork on picture ' + id);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2),
      'zooming and panning must stay inside the picture viewer');
    // The local/Feishu comparison is a detail view of the MCP slide.
    const selected = String(id === 6 ? 9 : id);
    assert.equal(await book.locator('select').inputValue(), selected);
    assert.equal(await book.locator('[data-picture-id][aria-current="page"]').getAttribute('data-picture-id'), selected);
  };
  const checkLabels = async (slug, terms) => {
    const text = await artworkText();
    for (const term of terms) {
      assert(text.includes(term), slug + ' diagram missing ' + term);
    }
    assert.doesNotMatch(text, /450ml/i, slug + ' diagram still mentions the wrong capacity');
  };
  const checkExample = async (id, slug, terms, detail) => {
    await checkPicture(id, slug);
    await checkLabels(slug, [...terms, '课堂模拟']);
    await openSpot(0);
    assert((await dialog.innerText()).replace(/\s+/g, '').includes(detail), slug + ' detail missing ' + detail);
    const sample = n => activate(dialog.locator('[data-sample="' + n + '"]'));
    if (slug === 'skill') {
      for (const [i,file] of ['SKILL.md','assets/shots.csv','scripts/build.py','output/A1-B1.csv'].entries()) {
        if (i) await sample(i);
        assert.equal(await dialog.locator('pre').textContent(), await page.evaluate(key => specimenFiles[key].replace(/\r\n?/g, '\n').trimEnd(), file));
      }
      for (const file of ['A1-B1.csv','A1-B1.srt','commute-ad.zip']) {
        const bytes = await downloadBytes(page, action(dialog, 'save:' + file), activate, file, directory);
        if (file.endsWith('zip')) assert.equal(sha(bytes), sha(await fs.readFile(zipFile)));
        else assert.match(bytes.toString('utf8'), /到工位，先喝口水/);
      }
    } else if (slug === 'mcp') {
      await sample(1);
      assert.match(await dialog.innerText(), /没有数据返回/);
      assert.doesNotMatch(await dialog.innerText(), /3,280|A17/);
      await activate(dialog.locator('summary'));
      assert.match(await dialog.locator('pre').innerText(), /tools\/call[\s\S]*"isError": true/);
      await sample(0);
      assert.match(await dialog.innerText(), /A17 · 3,280/);
    } else if (slug === 'rag') {
      await sample(1);
      assert.match(await dialog.innerText(), /12 小时[\s\S]*暂不写保温时长/);
      await sample(0);
      assert.match(await dialog.innerText(), /B 款规格表第 1 行/);
    } else if (slug === 'task') {
      const run = dialog.locator('.adRun');
      const control = name => activate(run.locator('[data-run="' + name + '"]'));
      await control('play');
      assert.equal(await run.getAttribute('data-playing'), 'true');
      await control('play');
      assert.equal(await run.getAttribute('data-playing'), 'false');
      for (let step = 1; step <= 4; step++) {
        await page.keyboard.press('PageDown');
        assert.equal(await run.getAttribute('data-step'), String(step));
      }
      await control('document');
      assert.equal(await run.locator('.adRunScripts strong').count(), 3);
      await control('document');
      await control('next');
      await activate(run.locator('[data-run-pick="B"]'));
      assert.match(await run.locator('.adRunReceipt').innerText(), /D17 选中 B 稿/);
      const txt = await downloadBytes(page, run.locator('[data-run="save"]'), activate, '通勤杯-三条15秒脚本-D17.txt', directory);
      for (const phrase of ['课堂模拟','编导选中 B 稿','喝水了吗？','水杯带了吗？','今天喝了几口水？']) {
        assert(txt.toString('utf8').includes(phrase));
      }
      await control('play');
      assert.equal(await run.getAttribute('data-step'), '0');
      assert.equal(await run.getAttribute('data-pick'), '');
    }
    assert(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1), slug + ' dialog overflow');
    await activate(action(dialog, 'close'));
    await checkPicture(id, slug);
    const filename=({8:'Skill技能包',9:'MCP查询',10:'知识库与RAG',11:'广告任务'})[id];
    const png=await downloadBytes(page, action(book, 'platefile:'+id+':png'), activate, 'AI工作台-'+filename+'.png',directory);
    assert.deepEqual([png.readUInt32BE(0), png.readUInt32BE(16), png.readUInt32BE(20)], [0x89504e47, 3200, 1600]);
    if (id===8) assert(png.length > 500000, 'Skill storyboard missing from the export');
  };

  await checkPicture(0);
  const order = ['0', '1', '8', '9', '10', '5', '11', '7'];
  assert.deepEqual(await book.locator('[data-picture-id]').evaluateAll(nodes => nodes.map(b => b.dataset.pictureId)), order);
  assert.deepEqual(await book.locator('select option').evaluateAll(nodes => nodes.map(o => o.value)), order);
  assert(!await page.locator('.questionWall').isVisible(), 'the full course obscures the picture');
  assert.equal(await zoom.getAttribute('aria-pressed'), String(mobile));
  if (mobile) {
    const view = book.locator('.pictureViewport');
    const overview = book.locator('.pictureOverview');
    const initial = await view.evaluate(element => element.scrollLeft);
    await overview.tap({position:{x:24,y:50}});
    assert(await view.evaluate(element => element.scrollLeft) < initial, 'tapping the overview should move the detail view');
  }
  const firstWidth = (await image.boundingBox()).width;
  await activate(zoom);
  assert.equal(await zoom.getAttribute('aria-pressed'), String(!mobile));
  await page.waitForFunction(({ firstWidth, mobile }) => {
    const width = document.querySelector('#pictureBook .pictureSheet > img').getBoundingClientRect().width;
    return mobile ? width < firstWidth : width > firstWidth;
  }, { firstWidth, mobile });
  await checkPicture(0);
  await activate(zoom);
  assert.equal(await zoom.getAttribute('aria-pressed'), String(mobile));
  const cover = await downloadBytes(page, action(book, 'platefile:0:png'), activate, 'AI工作台-能力总览.png', directory);
  assert.equal(sha(cover), sha(await fs.readFile(path.join(__dirname, '..', 'opening-ai-map.png'))));

  await turn(1);
  await checkPicture(1, 'agent');
  const agent = await downloadBytes(page, action(book, 'platefile:1:png'), activate, 'AI工作台-架构图.png', directory);
  assert.deepEqual([agent.readUInt32BE(0), agent.readUInt32BE(16), agent.readUInt32BE(20)], [0x89504e47, 3200, 1600]);
  await openSpot(5);
  await dialog.locator('.loopCount').waitFor();
  await activate(action(dialog, 'close'));
  await checkPicture(1, 'agent');
  await page.keyboard.press('PageDown');
  await checkExample(8, 'skill', ['SKILL.md', 'shots.csv', 'build.py'], 'SKILL.md');
  await turn(1);
  await checkExample(9, 'mcp', ['MCP', 'A17', '3,280'], 'A17');
  const scriptTerms = ['D17', '350mL', '出门带杯了吗', '课堂模拟'];
  await openSpot(2);
  await checkPicture(6, 'tools');
  await checkLabels('tools', scriptTerms);
  await activate(book.locator('[data-picture-parent]'));
  await checkPicture(9, 'mcp');
  await openSpot(2);
  await checkPicture(6, 'tools');
  await page.keyboard.press('ArrowLeft');
  await checkPicture(9, 'mcp');
  await openSpot(2);
  await checkPicture(6, 'tools');
  await page.keyboard.press('ArrowRight');
  await checkPicture(10, 'rag');
  await turn(-1);
  await checkPicture(9, 'mcp');
  await turn(1);
  await checkExample(10, 'rag', ['350mL', '12小时'], '350mL');
  await turn(1);
  await checkPicture(5, 'company');
  await checkLabels('company', ['SkillBox', 'AssetHub', 'xbentry', 'exec-gateway']);
  await turn(1);
  await checkExample(11, 'task', ['D17', '350mL'], 'A17');
  await turn(1);
  await checkPicture(7, 'revision');
  await checkLabels('revision', scriptTerms);
  const revision = await downloadBytes(page, action(book, 'platefile:7:png'), activate, 'AI工作台-两轮改稿.png', directory);
  assert.deepEqual([revision.readUInt32BE(0), revision.readUInt32BE(16), revision.readUInt32BE(20)], [0x89504e47, 3200, 1600]);
  assert.notEqual(sha(revision), sha(agent), 'last picture downloaded the previous architecture diagram');
  await page.keyboard.press('PageUp');
  await checkPicture(11, 'task');
  for (const [id, slug] of [[5, 'company'], [10, 'rag'], [9, 'mcp'], [8, 'skill'], [1, 'agent']]) {
    await turn(-1);
    await checkPicture(id, slug);
  }
  const company = book.locator('[data-picture-id="5"]');
  if (await company.isVisible()) await activate(company);
  else await book.locator('select').selectOption('5');
  await checkPicture(5, 'company');
  await page.reload({ waitUntil: 'load' });
  await checkPicture(5, 'company');
  await page.goBack();
  await checkPicture(1, 'agent');
  await activate(action(book, 'intro:0'));
  await page.waitForURL(url => url.hash === '#intro/0');
  await activate(action(page.locator('#foot'), 'pictures'));
  await checkPicture(1, 'agent');
  await turn(-1);
  await checkPicture(0, 'ai');
  await activate(action(book, 'intro:0'));
  await page.waitForURL(url => url.hash === '#intro/0');
  console.log('Picture gallery: eight main diagrams, example dialogs, MCP detail, zoom, paging, direct links, reload, back, PNG downloads and course entry passed');
}

async function inspectSkyPost(page, activate, directory, mobile) {
  const original = page.url();
  const panel = page.locator('#postShelf');
  const button = name => panel.locator('[data-post="' + name + '"]');
  const source = name => fs.readFile(path.resolve(__dirname, '..', 'sky-post', name));
  await activate(action(page.locator('#nav'), 'sky-post'));
  assert.deepEqual(await panel.locator('h3').allTextContents(), ['01制作过程', '02试玩《风屿邮差》']);
  assert.match(await panel.innerText(), /Codex.*GPT-6\.3 Astra/);
  assert(await panel.locator('.postStory').evaluate(el => el.scrollWidth <= el.clientWidth + 1));
  assert.equal(await panel.locator('iframe').count(), 0);
  await activate(button('chat'));
  const png = await panel.locator('img').getAttribute('src');
  assert.equal(sha(Buffer.from(png.split(',')[1], 'base64')), sha(await source('conversation.png')));
  await activate(button('zoom'));
  assert(await panel.locator('.postScroll.large').isVisible());
  await activate(button('back'));
  const game = await downloadBytes(page, button('download'), activate, '风屿邮差.html', directory);
  assert.equal(sha(game), sha(await source('game.html')));
  await activate(button('play'));
  const frame = panel.frameLocator('iframe');
  await activate(frame.locator('#start'));
  await frame.locator('body[data-screen=flight]').waitFor();
  if (mobile) {
    await activate(frame.locator('#pause'));
  } else {
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Escape');
  }
  await frame.locator('body[data-screen=paused]').waitFor();
  assert.equal(new URL(page.url()).hash, '#intro/0/sky-post/play');
  await activate(button('back'));
  await button('play').waitFor();
  assert.equal(await panel.locator('iframe').count(), 0);
  await activate(button('close'));
  await panel.waitFor({state:'hidden'});
  assert.equal(page.url(), original);
  console.log((mobile ? 'phone' : 'desktop') + ': Sky Post, original chat, zoom, game HTML, flight, pause and return passed');
}

async function inspectAstra(page, activate) {
  const original = page.url();
  const panel = page.locator('#postShelf');
  const cue = value => activate(panel.locator('[data-cue="' + value + '"]'));
  const tab = async name => {
    const button = panel.locator('[data-work="' + name + '"]');
    await activate(button);
    assert.equal(await button.getAttribute('aria-pressed'), 'true');
    assert.equal(new URL(page.url()).hash, '#intro/0/astra/' + name);
    const section = panel.locator('.astraPage');
    assert(await section.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    return section.locator('a[target="_blank"]').evaluateAll(links => links.map(a => a.href));
  };
  const checkPlay = async (start, rate, duration) => {
    await page.waitForFunction(({start, rate, duration}) => {
      const video = document.querySelector('#postShelf video');
      return video && !video.paused && !video.seeking && video.playbackRate === rate &&
        Math.abs(video.duration - duration) < .3 && video.currentTime > start && video.currentTime < start + 4;
    }, {start, rate, duration});
  };
  await activate(action(page.locator('#nav'), 'sky-post'));
  assert.deepEqual(await tab('city'), ['https://x.com/xikhar/status/2131710174582960467']);
  const city = await panel.locator('video').elementHandle();
  assert(await city.evaluate(v => v.paused));
  for (const t of [20, 74, 0]) {
    await cue(t);
    await checkPlay(t, 1, 84.16);
  }
  assert((await tab('aftershock')).includes('https://www.spawn.co/@mattshumer/aftershock'));
  assert(await city.evaluate(v => v.paused && !v.isConnected && !v.hasAttribute('src')));
  for (const rate of [.5, 1]) {
    await cue(rate);
    await checkPlay(0, rate, 7);
  }
  assert((await tab('garden')).includes('https://github.com/zhanglunet/gpt-6-3-playground'));
  assert.equal(await panel.locator('video').count(), 0);
  await panel.locator('.astraReveal img').first().evaluate(el => el.decode());
  const slider = panel.locator('.astraReveal input');
  for (const value of [0, 100, 50]) {
    await cue(value);
    assert.equal(await slider.inputValue(), String(value));
    assert.equal(await panel.locator('.astraReveal').evaluate(el => el.style.getPropertyValue('--cut')), value + '%');
  }
  await slider.press('ArrowRight');
  assert.equal(await slider.inputValue(), '51');
  await page.goBack();
  await panel.locator('[data-example="aftershock"]').waitFor();
  await page.goForward();
  await panel.locator('[data-example="garden"]').waitFor();
  await activate(panel.locator('[data-post="close"]'));
  await panel.waitFor({state:'hidden'});
  assert.equal(page.url(), original);
  console.log('Astra: three camera cues, two playback rates, media teardown, garden comparison, sources and history passed');
}

async function inspectOuting(page, activate, mobile) {
  const dialog=page.locator('dialog[open]');
  const click=selector=>activate(dialog.locator(selector+':visible'));
  const at=path=>page.waitForURL(url=>url.hash==='#intro/1'+path);
  const open=async label=>activate(mobile?page.locator('.archNode:visible').filter({hasText:label}).first()
    :page.locator('.hot5[aria-label^="展开'+label+'"]:visible'));
  const report=()=>dialog.locator('[data-report]').innerText();
  const readable=async()=>{
    assert(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Outing dialog overflow');
    assert.match(await dialog.innerText(),/课堂模拟/);
    assert.equal(await dialog.locator('.outingNotes a[href^="https://"]').count(),2);
    for(const button of await dialog.locator('.outingLab button:visible').all()){
      const rect=await button.boundingBox();
      assert(rect.height>=44 && rect.x>=0 && rect.x+rect.width<=page.viewportSize().width+1,'Outing button bounds');
    }
  };
  await open('Skill 描述');
  await at('/skill');
  await readable();
  assert.doesNotMatch(await dialog.innerText(),/YAML|jsonrpc/);
  for(const i of [0,1,2]){
    await click('[data-forecast="'+i+'"]');
    await click('[data-pack="'+((i+1)%3)+'"]');
    assert.equal(await dialog.locator('[data-reminder]').getAttribute('data-retry'),'true');
    await click('[data-pack="'+i+'"]');
    assert.match(await dialog.locator('[data-reminder]').innerText(),/选对了/);
  }
  await click('[data-swap]');
  await at('/mcp');
  await readable();
  for(const [i,value] of ['小雨','晴天','没有收到预报'].entries()){
    await click('[data-city="'+i+'"]');
    assert.equal(await report(),'还没查');
    await click('[data-swap]');
    assert.equal(await report(),'没给预报','Do not reuse an earlier forecast for the new city');
    await click('[data-swap]');
    await click('[data-query]');
    assert.equal(await report(),value);
    await click('[data-swap]');
    await at('/skill');
    assert.equal(await report(),value);
    await click('[data-pack="'+i+'"]');
    assert.match(await dialog.locator('[data-reminder]').innerText(),/选对了/);
    await click('[data-outing="mcp"]');
  }
  await click('.outingCheck summary');
  for(const i of [0,1,2]){
    const row=dialog.locator('[data-role-check="'+i+'"]');
    const result=row.locator('[role=status]');
    await activate(row.locator('[data-role-answer="'+((i+1)%3)+'"]'));
    assert.match(await result.innerText(),/再想想/);
    await activate(row.locator('[data-role-answer="'+i+'"]'));
    assert.match(await result.innerText(),/选对了/);
  }
  await click('.outingCheck summary');
  await activate(action(dialog,'exhibit:mcpExamples'));
  await at('/mcp/clip');
  await dialog.locator('.mcp-trace').waitFor();
  await activate(action(dialog,'exhibit:mcpTool'));
  await at('/mcp');
  await click('[data-outing="skill"]');
  await activate(action(dialog,'exhibit:skillPack'));
  await at('/skill/pack');
  await dialog.locator('.skillStructure').waitFor();
  await activate(action(dialog,'exhibit:skillStructure'));
  await at('/skill');
  await activate(action(dialog,'close'));
  await at('');
  await open('通过 MCP 接入');
  await at('/mcp');
  assert.equal(await report(),'还没查');
  await activate(action(dialog,'close'));
  await at('');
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
  const csv=await downloadBytes(page,action(dialog,'cut:csv'),activate,'通勤杯-B稿-3-6-6.csv',directory);
  const [header,...shots]=csv.toString('utf8').trim().split(/\r?\n/);
  assert(shots.every(line=>line.includes('编导已确认配时')));
  assert.match(shots[1],/原片待授权/);
  assert.doesNotMatch(csv.toString(),/教学草稿|请确认/);
  assert.match(header,/^"镜头","起秒","止秒",/);
  assert.deepEqual(shots.map(line=>line.match(/^"(\d+)","(\d+)","(\d+)",/).slice(1).map(Number)),[[1,0,3],[2,3,9],[3,9,15]]);
  const srt = await downloadBytes(page, action(dialog, 'cut:srt'), activate, '通勤杯-B稿-3-6-6.srt', directory);
  assert.match(srt.toString('utf8'), /00:00:03,000 --> 00:00:09,000/);
  assert.match(srt.toString('utf8'), /00:00:09,000 --> 00:00:15,000/);
  await activate(action(dialog, 'close'));
  await page.waitForURL(url => url.hash === '#intro/1');
}

async function inspectPractice(page, activate, directory) {
  const main = page.locator('main');
  const foot = page.locator('footer');
  const click = (scope, name) => activate(action(scope, name));
  const at = hash => page.waitForURL(url => url.hash === '#intro/' + hash);
  const feedback = main.locator('[data-practice-feedback]');
  const next = action(foot, 'next');
  const choose = n => click(main, 'answer:' + n);
  await click(main, 'practice:1');
  await at('1/practice');
  assert.match(await main.innerText(), /Agent/);
  assert.doesNotMatch(await main.innerText(), /SkillBox|AssetHub|xbentry|exec-gateway/);
  assert.equal(await main.locator('[data-practice-feedback] button').count(), 0);
  const steps = [
    ['1/practice', 1, /CLIP-017.*6 秒/],
    ['1/practice/2', 0, /3、6、6 秒/],
    ['1/practice/3', 2, /原片待取/],
    ['2/practice', 2, /xbentry.*下载权限/],
    ['2/practice/2', 1, /AssetHub.*350/],
    ['2/practice/3', 0, /SkillBox.*挑片/],
    ['2/practice/4', 3, /exec-gateway.*用量/],
    ['2/practice/5', 1, /新款.*付费/]
  ];
  for (const [hash, correct, evidence] of steps) {
    await at(hash);
    assert(await next.isDisabled(), 'wait for a decision at ' + hash);
    const buttons = main.locator('button[data-a^="answer:"]');
    const count = await buttons.count();
    assert(count >= 3);
    if(hash.startsWith('2/') && count===4) {
      assert.doesNotMatch((await buttons.allInnerTexts()).join(''),/SkillBox|AssetHub|xbentry|exec-gateway/);
      assert.equal(await main.locator('.practiceReceipt').count(),0);
    }
    if (hash === '1/practice') {
      await page.keyboard.press('ArrowRight');
      assert.equal(new URL(page.url()).hash, '#intro/1/practice');
    }
    for (let i = 0; i < count; i++) {
      const bounds = await buttons.nth(i).boundingBox();
      assert(bounds && bounds.height >= 44 && bounds.x >= 0 &&
        bounds.x + bounds.width <= page.viewportSize().width + 1, 'choice outside viewport at ' + hash);
      if (i === correct) continue;
      await choose(i);
      assert(await next.isDisabled());
      assert.match(await feedback.innerText(), /再选一次/);
      assert.equal(await feedback.locator('button').count(), 0);
    }
    if (hash === '1/practice/2') assert.equal(await main.locator('.practiceGap').count(), 1);
    await choose(correct);
    assert.match(await feedback.innerText(), evidence);
    if(hash.startsWith('2/') && count===4)assert.match(await main.locator('.practiceReceipt').innerText(),/模拟记录/);
    assert(await next.isEnabled());
    assert(await main.evaluate(el => el.scrollWidth <= el.clientWidth + 1), 'overflow at ' + hash);
    if (hash === '1/practice/2') {
      assert.deepEqual(await main.locator('.practiceTime span').allTextContents(), ['3 秒', '6 秒', '6 秒']);
      await page.goBack();
      await at('1/practice');
      assert(await next.isEnabled());
      await page.goForward();
      await at(hash);
      assert.match(await feedback.innerText(), evidence);
    }
    if(hash==='2/practice/4')assert.match(await feedback.innerText(),/118–130 分钟/);
    if(hash==='2/practice/5')assert.match(await feedback.innerText(),/任务单/);
    if(hash==='1/practice/2'||hash==='2/practice/3'){
      const part=hash[0];
      await click(foot,'intro:'+part);await at(part);
      await click(foot,'resumePractice');await at(hash);
      assert.match(await feedback.innerText(),evidence);
    }
    if (hash === '1/practice/3') {
      assert.match(await feedback.innerText(),/60–78 分钟/);
      const csv = await downloadBytes(page, action(feedback, 'cut:csv'), activate, '通勤杯-B稿-3-6-6.csv', directory);
      assert(csv.toString().includes('"2","3","9"'));
      const srt = await downloadBytes(page, action(feedback, 'cut:srt'), activate, '通勤杯-B稿-3-6-6.srt', directory);
      assert(srt.toString().includes('00:00:09,000 --> 00:00:15,000'));
    }
    if (hash === '2/practice') {
      await page.reload({waitUntil:'load'});
      assert.match(await feedback.innerText(), evidence);
      await click(foot,'prev');
      await at('2/why');
      await page.keyboard.press('PageUp');await at('1/pause');
      await activate(action(foot,'prev'));await at('1/practice/3');
      await click(feedback,'lesson:company');
      await at('2/why');
      await activate(next);
      await at(hash);
      assert.match(await feedback.innerText(), evidence);
    }
    if (hash === '2/practice/5') {
      await activate(next);await at('2/brief');
      const dialog = page.locator('main');
      const fields = dialog.locator('.practiceDraft input');
      const save = dialog.locator('[data-brief-download]');
      assert.equal(await fields.count(), 5);
      const sample=dialog.locator('[data-brief-sample]');
      const role=dialog.locator('.briefRole select');
      for(const name of ['设计','剪辑','投放','编导']){
        await role.selectOption({label:name});
        await activate(sample);
        assert.match(await fields.first().inputValue(),/风扇/);
        assert(await save.isEnabled());
      }
      for(const input of await fields.all())await input.clear();
      await fields.first().fill('写一条耳机广告');
      await role.selectOption({label:'设计'});
      assert(await sample.isDisabled());
      assert.equal(await fields.first().inputValue(),'写一条耳机广告');
      const values = ['写一条耳机广告', '本款耳机说明书', '续航没有依据', '两版带出处的文案', '卖点逐条对应原文'];
      for (const [i, value] of values.entries()) {
        assert(await save.isDisabled());
        await fields.nth(i).fill(value);
      }
      assert(await save.isEnabled());
      await fields.nth(1).fill('资料');
      assert.match(await dialog.locator('.briefCheck').innerText(),/哪个版本/);
      await fields.nth(1).fill(values[1]);
      const brief = await downloadBytes(page, save, activate, '我的任务单.txt', directory);
      assert.equal(brief.toString().trim(), '请帮我写一条耳机广告。请参考本款耳机说明书。如果续航没有依据，先停下来问我。请交给我两版带出处的文案。验收时，我会确认卖点逐条对应原文。');
      await fields.last().press('PageDown');await at('2/discuss');
      assert.equal(await main.locator('.peerDraft').innerText(),brief.toString().trim());
      await click(main,'writeBrief');await at('2/brief');
      assert.deepEqual(await fields.evaluateAll(nodes=>nodes.map(n=>n.value)),values);
      assert(!await page.evaluate(() => [location.href,JSON.stringify(localStorage),JSON.stringify(sessionStorage),JSON.stringify(history.state)].some(v=>v.includes('本款耳机说明书'))));
      await activate(next);await at('2/discuss');
      await activate(next);await at('2/summary');
      assert.match(await main.locator('.fiveRows').innerText(),/本款耳机说明书/);
      const savedAgain=await downloadBytes(page,action(main,'saveBrief'),activate,'我的任务单.txt',directory);
      assert.deepEqual(savedAgain,brief);
      const png=await downloadBytes(page,action(main,'takeaway'),activate,'AI任务五问.png',directory);
      assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a');
      assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1800,1080]);
      await click(foot,'prev');await at('2/discuss');await click(foot,'prev');await at('2/brief');
      await page.reload({waitUntil:'load'});
      assert.deepEqual(await fields.evaluateAll(nodes=>nodes.map(n=>n.value)),['','','','','']);
      await activate(next);await at('2/discuss');await activate(next);await at('2/summary');
    }
    if(hash==='1/practice/3'||hash==='2/practice/4'){
      assert.match(await next.innerText(),/同事演示/);
      if(page.viewportSize().width>700)await page.keyboard.press('PageDown');
      else await activate(next);
      if(hash==='1/practice/3'){
        await at('1/loop');
        await click(page.locator('dialog[open]'),'close');
        await at('1');
        assert.match(await foot.innerText(),/休息 10 分钟/);
      }else{
        await at('2/demo');
        assert.match(await main.innerText(),/同事演示/);
      }
    }
    await activate(next);
    if(hash==='2/practice/4'){
      await at('2/demo/2');
      for(const [i,name] of ['B 款规格表','A 款旧广告'].entries()){
        const doc=await downloadBytes(page,action(main,'fieldFile:'+i),activate,name+'.txt',directory);
        assert.match(doc.toString(),i?/12 小时/:/350 毫升/);
      }
      await activate(next);await at('2/demo/3');
      await click(main,'fieldVote:0');assert.match(await main.innerText(),/客户补证/);
      await activate(next);await at('2/demo/4');
      await click(main,'fieldVote:1');assert.match(await main.innerText(),/原片待授权/);
      await activate(next);await at('2/demo/5');
      assert.match(await main.innerText(),/0.20 元/);
      await activate(next);await at('2/review');
      assert.equal(await main.locator('.claimBoard li').count(),0);
      await click(main,'verdict:0');assert.match(await main.innerText(),/先别签收/);
      await click(main,'reveal:1');assert.match(await main.innerText(),/A 款旧广告/);
      await click(main,'verdict:1');await click(main,'reveal:all');
      assert.deepEqual(await main.locator('.claimBoard li button b').allInnerTexts(),['可用','待核实','仅预览','未完成']);
      await activate(next);await at('2/roles');
      for(const [i,correct] of [1,0,1,0].entries()){
        await at('2/roles'+['','/design','/edit','/ads'][i]);
        if(i===1){
          await page.reload({waitUntil:'load'});
          assert.equal(await main.locator('.cupCompare svg').count(),2);
        }
        if(i===1){
          await activate(main.locator('.zone0').first());
          await activate(main.locator('.zone1').last());
          assert.match(await main.locator('.spotCount').innerText(),/2 \/ 2/);
          assert.match(await feedback.innerText(),/星标/);
          await click(main,'again');assert.match(await main.locator('.spotCount').innerText(),/0 \/ 2/);
          await activate(next);continue;
        }
        if(i===2){
          await click(main,'clipPick:0');await click(main,'checkClip');assert.match(await feedback.innerText(),/编号/);
          for(const j of [0,1,3])await click(main,'clipPick:'+j);
          await click(main,'checkClip');assert.match(await feedback.innerText(),/都能导入/);
          await activate(next);continue;
        }
        if(i===3){
          const nums=main.locator('.adNumbers b');
          assert.deepEqual(await nums.allInnerTexts(),['6% · 600 次','4% · 400 次']);
          await click(main,'vote:0');assert.equal(await nums.count(),4);
          await click(main,'vote:1');assert.deepEqual((await nums.allInnerTexts()).slice(-4),['6 笔','12 笔','90 元','240 元']);
        }
        assert.equal(await main.locator('.jobSwitch [aria-pressed=true]').innerText(),['编导','设计','剪辑','投放'][i]);
        await click(main,'decide:'+(1-correct));assert.match(await feedback.innerText(),/再看一次依据/);
        await click(main,'decide:'+correct);assert.match(await feedback.innerText(),/可以这样交接/);
        await activate(next);
      }
    }
    if(hash==='1/practice/3'){
      await at('1/pause');await activate(next);
      await at('2/why');
      await activate(next);
    }
  }
  await at('0');
  await click(main,'lesson:company');
  await at('2/why');
  await activate(next);
  await at('2/practice');
  await click(foot, 'intro:2');
  await at('2');
  await click(foot, 'resumePractice');
  await at('2/practice');
  await click(foot, 'practiceAgain');await click(page.locator('dialog[open]'),'close');
  assert(await next.isEnabled());
  await click(foot, 'practiceAgain');await click(page.locator('dialog[open]'),'restartPractice');
  await at('1/practice');
  assert(await next.isDisabled());
  assert.equal(await feedback.innerText(), '');
  await click(foot, 'intro:1');await at('1');
  await page.keyboard.press('PageDown');await at('1/practice');
  await click(page.locator('header'),'intro:0');await at('0');
  await click(main,'intro:1');
  await at('1');
  await click(foot, 'next');
  await at('2');
  await click(foot, 'next');
  await at('0');
  for (const part of [1, 2]) {
    await click(page, 'index');
    await click(page.locator('dialog[open]'), 'practice:' + part);
    await at(part + '/practice');
    assert(await next.isDisabled());
    await click(page.locator('header'), 'intro:0');
    await at('0');
  }
}

async function inspect(browser, url, device, expected, directory) {
  const mobile = device === 'phone';
  const context = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1366, height: 768 },
    isMobile: mobile, hasTouch: mobile, acceptDownloads: true
  });
  if (url.startsWith('https:')) context.setDefaultNavigationTimeout(90000);
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    // Chrome's default inspector cache evicts the single-file course with both films.
    // Hash the actual navigation response, without making a second request to the site.
    const network = await context.newCDPSession(page);
    const limit = expected.bytes * 3;
    await network.send('Network.enable', {maxResourceBufferSize: limit, maxTotalBufferSize: limit});
    let requestId;
    network.on('Network.responseReceived', event => {
      if (event.type === 'Document') requestId = event.requestId;
    });
    const response = await page.goto(url, { waitUntil: 'load' });
    assert(response && response.ok(), device + ': homepage HTTP status ' + response?.status());
    const {body, base64Encoded} = await network.send('Network.getResponseBody', {requestId});
    await network.detach();
    assert.equal(sha(Buffer.from(body, base64Encoded ? 'base64' : 'utf8')), expected.html, device + ': homepage SHA-256');
    const home = page.locator('.openingDemo[data-open-step="poster"]');
    const activate = locator => mobile ? locator.tap() : locator.click();
    const dialog = page.locator('dialog[open]');
    const footer = page.locator('footer');
    const clickRoute = async (scope, name, hash) => {
      await activate(action(scope, name));
      await page.waitForURL(url => url.hash === hash);
    };
    await inspectPictures(page, activate, directory, mobile);
    await home.waitFor();
    const task = await home.innerText();
    assert.match(task, /哪一句，你也想问/);
    assert.match(task, /周六看电影/);
    await inspectSkyPost(page, activate, directory, mobile);
    await inspectAstra(page, activate);
    await inspectLessonPlan(page,home,activate);
    await inspectHistory(page,home,activate);
    await activate(home.locator('.historyLead [data-into-movie]'));
    const movieText=await home.innerText();
    assert.match(movieText, /小林/);
    assert.match(movieText, /两张连座/);
    if (mobile) {
      assert(await home.evaluate(el => el.scrollWidth <= el.clientWidth + 1), 'mobile homepage overflows');
      for (const plate of [1, 2]) {
        const box = await action(home, 'intro:' + plate).boundingBox();
        assert(box && box.width >= 44 && box.height >= 44, 'small section target: ' + plate);
      }
    }
    await inspectOpening(page, home, activate, directory);
    await inspectPractice(page, activate, directory);
    await clickRoute(home, 'intro:1', '#intro/1');
    await clickRoute(page.locator('main'), 'intro:3', '#intro/1/concepts');
    await clickRoute(footer, 'prev', '#intro/1');
    await clickRoute(page.locator('main'), 'intro:4', '#intro/1/flow');
    await clickRoute(footer, 'prev', '#intro/1');
    await inspectOuting(page, activate, mobile);
    await inspectExecution(page, activate, directory);
    await clickRoute(footer, 'next', '#intro/2');
    await clickRoute(footer, 'prev', '#intro/1');
    await clickRoute(footer, 'prev', '#intro/0');
    await clickRoute(home, 'intro:2', '#intro/2');
    await clickRoute(mobile?page.locator('main'):footer,'lesson:company','#intro/2/why');
    await page.reload({waitUntil:'load'});
    await page.locator('main .foundation').waitFor();
    await clickRoute(footer,'intro:2','#intro/2');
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
    await clickRoute(footer,'resumePractice','#intro/2/why');
    await clickRoute(page.locator('header'),'intro:0','#intro/0');

    for (const part of [1, 2]) {
      await activate(action(page, 'index'));
      await clickRoute(dialog, 'intro:' + part, '#intro/' + part);
      await page.reload({ waitUntil: 'load' });
      await action(footer, part === 1 ? 'exhibit:loopDemo' : 'path:0').waitFor();
      if (part === 1) await clickRoute(footer, 'prev', '#intro/0');
      else await clickRoute(footer, 'next', '#intro/0');
    }
    await activate(action(page, 'more'));
    await activate(action(dialog,'exhibit:handover'));
    assert.match(await dialog.innerText(),/B 稿确认版/);
    await activate(action(dialog,'close'));
    await activate(action(page,'more'));
    const zip = await downloadBytes(page, action(dialog, 'save:commute-ad.zip'), activate, 'commute-ad.zip', directory);
    assert.equal(sha(zip), expected.zip, device + ': downloaded ZIP SHA-256');
    assert.deepEqual(errors, [], device + ': page errors');
    console.log(device + ': 180-minute plan, company rationale and three comparisons, two presenter handoffs, weather Skill and MCP with three outcomes, three clip roles, interactive business cases, seven live milestones, self-study and return, three rankings of five models and four home AI experiments, two budget decisions, five movie milestones, all three departure choices, approval and no-show branches, ticket TXT/calendar ICS, four concept cases, eight practice decisions and retries, AI delivery review, four job decisions, personal brief TXT, peer review and takeaway PNG, old and new links, both course sections, B-cut CSV/SRT and ZIP passed');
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
  const expected = { html: sha(html), bytes: html.length, zip: sha(await fs.readFile(zipFile)) };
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
    if (!remote) await inspectFirstFrame(browser, html);
    for (const device of ['desktop', 'phone']) await inspect(browser, url, device, expected, directory);
    console.log('HTML SHA-256 ' + expected.html + '\nZIP SHA-256 ' + expected.zip);
  } finally {
    if (browser) await browser.close();
    if (server) await new Promise(resolve => server.close(resolve));
    await fs.rm(directory, { recursive:true, force:true });
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
