const check = (value, note) => {
  if (!value) throw Error(note);
  checks++;
};
let checks = 0;
function clickVisible(action, scope = document) {
  clickButton('button[data-a="'+action+'"]', scope);
}
function clickButton(selector, scope = modal) {
  const button = [...scope.querySelectorAll(selector)].find(el =>
    !el.disabled && el.getClientRects().length &&
    el.getBoundingClientRect().width > 0
  );
  check(button, 'No visible control for ' + selector);
  function reachable() {
    const r = button.getBoundingClientRect();
    return [0.5,0.2,0.8].some(f => {
      const hit = document.elementFromPoint(r.left+r.width/2, r.top+r.height*f);
      return hit?.closest('button,summary')===button;
    });
  }
  for (const block of ['nearest','center','start','end']) {
    if (reachable()) break;
    button.scrollIntoView({block});
  }
  check(reachable(), 'Button obscured: '+selector);
  button.click();
}
function follow(hash) {
  history.replaceState(null, '', '#' + hash);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
const openingMilestones = [
  ['writing','2019-02-14'], ['fewshot','2020-05-28'], ['chat','2022-11-30'], ['vision','2023-03-14'],
  ['reason','2024-09-12'], ['booking','2025-07-17'], ['openclaw','2026-01-29'],
  ['call','2023-06-13'], ['tool','2021-12-16'], ['mcp','2024-11-25'], ['skill','2025-10-16']
];
function verifyEvolution(home) {
  const map = home.querySelector('[data-evolution-map]');
  check(map?.getBoundingClientRect().width > 250, 'Evolution diagram visible at the opening');
  const mainIds = ['chat','vision','reason','booking','openclaw'];
  const termIds = ['call','tool','mcp','skill'];
  const mainSteps = [...map.querySelectorAll('[data-story-main] [data-evolution-step]')];
  check(mainSteps.map(el=>el.dataset.evolutionStep).join() === mainIds.join() &&
    mainSteps.map(el=>el.querySelector('time').innerText).join()==='2022,2023,2024,2025,2026', 'Five consecutive years appear in reading order');
  check([...map.querySelectorAll('[data-schedule-concepts] [data-evolution-step]')].map(el=>el.dataset.evolutionStep).join()===termIds.join(),
    'Each of the four roles has a separate case');
  const trend=map.querySelector('.yearTakeaway').innerText;
  check(['年份标记产品事件','更早出现','课堂模拟'].every(term=>trend.includes(term)), 'Product dates and classroom simulation are distinguished from firsts');
  const preview = id=>map.querySelector('[data-evolution-preview="'+id+'"]');
  const glossary=map.querySelector('[data-movie-glossary]');
  check(!glossary.open,'Technical vocabulary starts folded');
  clickButton('[data-movie-glossary] summary',map);
  for(const id of [...mainIds,...termIds]){
    const proof = preview(id);
    check(proof?.getBoundingClientRect().width > 0 && proof.innerText.trim(), 'Readable evidence before opening '+id);
  }
  check(['18:30','19:00'].every(term=>preview('vision').innerText.includes(term)), 'The screenshot has two distinct showtimes');
  check(preview('booking').innerText.includes('80 元') && preview('openclaw').innerText.includes('18:50'), 'The selected departure drives the order and meeting');
  const stages = openingMilestones.map(([id])=>id);
  check(map.querySelectorAll('button[data-evolution-step]').length === stages.length, 'All historical and concept cases have an entry');
  clickButton('[data-early-writing] summary',map);
  for(const [index,[stage,date]] of openingMilestones.entries()){
    const selector = '[data-evolution-step="'+stage+'"]';
    const button = map.querySelector(selector);
    const inline = index >= 2;
    check(button, 'Case entry '+stage);
    if(inline)check(button.getAttribute('aria-expanded') === 'false', 'Inline case starts folded '+stage);
    clickButton(selector,map);
    const detail = (inline ? home : modal).querySelector('[data-evolution-detail="'+stage+'"]');
    check(modal.open === !inline && detail?.getClientRects().length, 'Case opens in its reading surface '+stage);
    check(location.hash === '#intro/0/evolution/'+stage, 'Shareable evolution milestone '+stage);
    if(inline)check(button.getAttribute('aria-expanded') === 'true', 'Expanded case announced '+stage);
    check((inline ? home : modal).innerText.includes('课堂模拟'), 'Example identified as a classroom simulation '+stage);
    const request = detail.querySelector('[data-case-request]');
    const artifact = detail.querySelector('[data-case-artifact]');
    const history = detail.querySelector('details[data-case-history]');
    check(history?.querySelector('time[datetime="'+date+'"]'), 'Case has a dated source '+stage);
    check(request?.innerText.trim() && artifact?.getClientRects().length &&
      (request.compareDocumentPosition(artifact) & Node.DOCUMENT_POSITION_FOLLOWING), 'Request leads into evidence '+stage);
    if(stage==='vision'){
      const listing=artifact.querySelector('[data-movie-listing]');
      check(['18:30','35 元','19:00','40 元'].every(term=>listing?.innerText.includes(term)) && !listing.innerText.includes('连座'),
        'A screenshot supplies prices but a seat lookup is still needed');
    }
    if(stage==='tool'){
      const receipt = artifact.querySelector('[data-movie-listing]')?.innerText || '';
      check(['票务系统查询回执','5 排 7、8 座','6 排 7、8 座'].every(term=>receipt.includes(term)), 'The cinema tool returns the seats for both showtimes');
    }
    if(stage==='call' || stage==='mcp' || stage==='skill'){
      const expected={
        call:['查影院场次和余座','周末奇遇','两张'],
        mcp:['tools/list','tools/call','余座'],
        skill:['SKILL.md','提前进场','等我确认']
      };
      check(expected[stage].every(term=>artifact.innerText.includes(term)), 'The concept shows its part in this reschedule '+stage);
    }
    if(stage==='reason'){
      check(['18:10 出门','18:30 到','18:40','19:00 场'].every(term=>artifact.innerText.includes(term)),'Travel and the arrival buffer are both included');
    }
    if(stage==='booking'){
      const order=artifact.querySelector('[data-movie-draft]');
      check(['待你确认','19:00','6 排 7、8 座','80 元'].every(term=>order?.innerText.includes(term)) && !artifact.querySelector('[download]'),
        'The selected seats and total are shown in a draft');
    }
    if(stage==='openclaw'){
      check(!artifact.querySelector('[download]'),'The cinema and friend do not have receipts before approval');
      clickButton('[data-confirm-movie]',detail);
      const receipt=detail.querySelector('[data-movie-receipt]');
      check(['DEMO-1900','18:50','已发给小林'].every(term=>receipt?.innerText.includes(term)) &&
        ['txt','ics'].every(ext=>receipt.querySelector('[download$=".'+ext+'"]')?.getClientRects().length),'Approval produces both receipts and downloadable files');
    }
    check(history && !history.open && (detail.querySelector('[data-case-artifact]').compareDocumentPosition(history) & Node.DOCUMENT_POSITION_FOLLOWING),
      'Historical context follows the case '+stage);
    clickButton('[data-case-history] summary',detail);
    const source=history.querySelector('a[href^="https://"]');
    check(history.open && source?.getClientRects().length && source.innerText.trim(), 'Primary source for '+stage);
    if(inline)clickButton('[data-case-collapse]',detail);
    else clickVisible('close',modal);
    check(!modal.open && location.hash === '#intro/0/evolution' && button === document.activeElement, 'Return to '+stage);
  }
  clickButton('[data-evolution-step="writing"]',map);
  for(const stage of ['fewshot','chat']){
    clickButton('[data-case-nav="'+stage+'"]',modal);
    const host = stage === 'chat' ? home : modal;
    check(host.querySelector('[data-evolution-detail="'+stage+'"]')?.getClientRects().length && location.hash==='#intro/0/evolution/'+stage,
      'Continue from text examples into the illustrated story '+stage);
  }
  clickButton('[data-evolution-step="chat"]',map);
  check(!modal.open && location.hash==='#intro/0/evolution' && document.activeElement.dataset.evolutionStep==='chat',
    'Using the open entry again collapses the case and returns to the diagram');
  const evidence=map.querySelector('figcaption details');
  clickButton('figcaption summary',map);
  const links=[...evidence.querySelectorAll('a')];
  check(links.some(a=>a.hostname==='github.com' && a.href.includes('HKUDS/nanobot')) &&
    links.some(a=>a.hostname==='nvidianews.nvidia.com' && a.href.includes('nemoclaw')),
    'Sources for projects that cite or extend OpenClaw');
  clickButton('figcaption summary',map);
}
function verifyOpeningGuide(posterPage){
  const opener=posterPage.querySelector('[data-opening-guide]');
  check(opener && !modal.open && !posterPage.querySelector('[data-intro-panel]'),'Guide must start collapsed');
  clickButton('[data-opening-guide]',posterPage);
  check(modal.open,'Guide must open over the original poster');
  const tabs=['concepts','timeline','claw'];
  check(Array.from(modal.querySelectorAll('[role="tab"][data-intro-tab]'),el=>el.dataset.introTab).join()===tabs.join(),'Missing opening guide tabs');
  function panel(id){
    const tab=modal.querySelector('[data-intro-tab="'+id+'"]'), region=document.getElementById(tab.getAttribute('aria-controls'));
    const article=region?.querySelector('[data-intro-panel="'+id+'"]');
    check(tab.getAttribute('aria-selected')==='true' && !region.hidden && article?.getClientRects().length,'Hidden guide panel '+id);
    return article;
  }
  const concepts=panel('concepts');
  check([...concepts.querySelectorAll('svg[data-concept-map]')].filter(el=>el.getBoundingClientRect().width>0).length===1,'One readable concept diagram per viewport');
  for(const name of ['ai-into','agi-intro']){
    const link=concepts.querySelector('a[href="https://www.runoob.com/ai/'+name+'.html"]');
    check(link?.getClientRects().length && link.innerText.trim(),'Missing original article '+name);
  }
  clickButton('[data-intro-tab="timeline"]');
  const timeline=panel('timeline');
  check(location.hash==='#intro/0/timeline','Timeline is shareable from its normal tab');
  const chart=timeline.querySelector('svg[data-product-timeline]');
  check(chart?.getBoundingClientRect().width>250,'Timeline must draw a readable figure');
  for(const node of chart.querySelectorAll('[data-timeline-node]')){
    const labels=[...node.querySelectorAll('text')].map(label=>label.getBoundingClientRect());
    const art=node.querySelector('.ht-art').getBoundingClientRect();
    for(const [i,a] of labels.entries()){
      for(const b of [art,...labels.slice(i+1)]){
        check(a.right<=b.left || b.right<=a.left || a.bottom<=b.top || b.bottom<=a.top,'Timeline label overlaps in '+node.dataset.timelineNode);
      }
    }
  }
  const products=['chatgpt','claude','openclaw','workbuddy','doubao'];
  for(const id of products){
    clickButton('[data-timeline-product="'+id+'"]',timeline);
    check(timeline.querySelector('[data-timeline-node="'+id+'"]').dataset.active==='true','Selected product highlighted on the timeline '+id);
    const selected=timeline.querySelector('[data-timeline-case]:not([hidden])');
    check(selected?.dataset.timelineCase===id && selected.querySelector('dd')?.innerText,'Missing worked example '+id);
  }
  clickButton('[data-timeline-sources] summary',timeline);
  const events=timeline.querySelectorAll('.igEvent');
  check(events.length===openingTimeline.length && events.length>=5,'Missing timeline entries');
  for(const [i,event] of openingTimeline.entries()){
    const row=events[i], link=row.querySelector('a');
    check(!i || event.date>=openingTimeline[i-1].date,'Timeline is out of chronological order');
    check([event.date,event.title,event.body].every(value=>row.innerText.includes(value)),'Incomplete product milestone '+event.date);
    check(link?.getAttribute('href')===event.url && link.innerText.includes(event.source),'Missing published evidence '+event.date);
  }
  clickButton('[data-intro-tab="claw"]');
  const claw=panel('claw');
  const diagram=claw.querySelector('svg.clawMapSvg');
  check(diagram?.getBoundingClientRect().width>250,'OpenClaw diagram is visible in the course');
  for(const step of ['entry','gateway','agent','tool','reply']){
    clickButton('[data-claw-stage="'+step+'"]',claw);
    const selected=claw.querySelector('[data-claw-stage="'+step+'"]');
    check(diagram.querySelector('[data-claw-edge][data-active="true"]'),'Selected stage must light its path');
    check(selected.getAttribute('aria-selected')==='true' && claw.querySelector('[data-claw-panel="'+step+'"]')?.getClientRects().length,'Claw role '+step);
  }
  check(claw.querySelector('.clawSupport') && claw.querySelectorAll('a[href^="https://"]').length>=3,'Missing OpenClaw supporting evidence');
  clickVisible('close',modal);
  check(!modal.open && posterPage.isConnected,'Closing guide lost original poster');
  clickButton('[data-open-claw-map]',posterPage);
  check(location.hash==='#intro/0/openclaw' && panel('claw'),'Direct route opens the architecture');
  clickVisible('close',modal);
  check(location.hash===studyHash && document.activeElement===posterPage.querySelector('[data-open-claw-map]'),'Closing architecture restores the opening button');
  follow('intro/0/timeline');
  check(modal.open && panel('timeline'),'Timeline deep link opens on the chart');
  clickVisible('close',modal);
  check(location.hash===studyHash && document.activeElement?.hasAttribute('data-opening-guide'),'Closing timeline restores the opening guide button');
}
function verifyOpening() {
  const expected = ['钥匙、手机，还有我的水。','出门前，你也要找水杯吗？','赶地铁，顺手带杯水。'];
  const stage = id => {
    const el = $('app').querySelector('.openingDemo[data-open-step="'+id+'"]');
    check(el && !modal.open && S.mode==='intro' && S.plate===0, 'Opening stage '+id);
    return el;
  };
  const files = [];
  const realDownload = download;
  const workshopChoices = () => JSON.stringify([S.open,S.end,S.clip,S.plan]);
  const previous = workshopChoices();
  download = (blob,name) => files.push([name,blob.size]);
  try {
    follow('intro/0');
    clickButton('.historyLead [data-into-movie]',stage('poster'));
    verifyEvolution(stage('poster'));
    follow('intro/0/explore');
    verifyOpeningGuide(stage('poster'));
    const home=stage('poster');
    const atlas=home.querySelector('details[data-original-atlas]');
    check(atlas && !atlas.open,'The historical capability poster starts collapsed');
    clickButton('[data-original-atlas] > summary', home);
    const poster=atlas.querySelector('img.openingPoster');
    check(poster && poster.naturalWidth===1536 && poster.naturalHeight===1024 && poster.getAttribute('src')===plates[0].img,'Wrong opening artwork');
    for(const section of posterSections){
      clickButton('[data-poster-section="'+section.id+'"]',stage('poster'));
      const detail=modal.querySelector('.posterDetail[data-poster-section-id="'+section.id+'"]');
      check(modal.open && detail,'Missing poster detail '+section.id);
      const crops=detail.querySelectorAll('.posterCrop'), labels=detail.querySelectorAll('.posterLabels');
      check(crops.length===section.panels.length && labels.length===section.panels.length,'Incorrect crop or label sections '+section.id);
      section.panels.forEach((panel,i)=>{
        check(crops[i].querySelector('img')?.getAttribute('src')===poster.getAttribute('src'),'Crop uses different artwork '+panel.title);
        check(detail.innerText.includes(panel.title) && panel.labels.every(label=>labels[i].innerText.includes(label)),'Missing original label in '+panel.title);
      });
      clickVisible('close',modal);
    }
    clickButton('[data-poster-section="full"]',stage('poster'));
    check(modal.querySelector('.posterZoomViewport > img')?.getAttribute('src')===poster.getAttribute('src'),'Enlarged view uses different artwork');
    clickVisible('close',modal);
    clickButton('[data-open-action="catalog"]',stage('poster'));
    const groups=[['search','read','organize','analyze'],['plan','write','media','code'],['operate','workflow','monitor','handoff']];
    const overview=stage('overview');
    check(overview.querySelector('h1')?.textContent==='12 个业务例子','Business examples title');
    const actual=Array.from(overview.querySelectorAll('.capGroup'),group=>
      Array.from(group.querySelectorAll('[data-capability]'),button=>button.dataset.capability));
    check(JSON.stringify(actual)===JSON.stringify(groups),'Capability groups or ordering have changed');
    const examples=new Set();
    for(const id of groups.flat()){
      clickButton('[data-capability="'+id+'"]',stage('overview'));
      const example=stage('example');
      check(example.dataset.capId===id && location.hash===studyHash,'Wrong inline example for '+id);
      const item=capabilityGroups.flatMap(group=>group.items).find(item=>item.id===id);
      check(item && [item.request,item.resultTitle,...item.results,item.condition].every(text=>example.innerText.includes(text)),'Incomplete business example for '+id);
      check(!examples.has(example.innerText),'Duplicate example for '+id);
      examples.add(example.innerText);
      const {answer,why}=item.challenge;
      const response=example.querySelector('.caseDecision [role=status]');
      check(response && !response.innerText && example.querySelectorAll('[data-case-choice]').length===2,'A fresh decision for '+id);
      clickButton('[data-case-choice="'+(1-answer)+'"]',example);
      check(response.dataset.pass==='false' && response.innerText.includes(why),'Explain the wrong answer in '+id);
      clickButton('[data-case-choice="'+answer+'"]',example);
      check(response.dataset.pass==='true' && response.innerText.includes(why),'Explain the correct answer in '+id);
      check(example.scrollWidth<=example.clientWidth+2,'Example width '+id);
      clickButton('[data-open-action="overview"]',example);
      check(document.activeElement?.dataset.capability===id,'Return focus missing for '+id);
    }
    clickButton('[data-capability="write"]',stage('overview'));
    clickButton('[data-open-action="brief"]',stage('example'));
    clickButton('[data-open-action="choose"]', stage('brief'));
    expected.forEach((line,i)=>{
      const choose = stage('choose'), id='A'+(i+1);
      check(choose.querySelectorAll('[data-open-pick]').length===3,'Opening choice count');
      const selected=choose.querySelector('[data-open-pick][aria-pressed="true"]');
      check(i ? selected?.dataset.openPick==='A'+i : !selected,'Incorrect selection after reopening choices');
      clickButton('[data-open-pick="'+id+'"]',choose);
      for(const [format,view] of [['csv','.openingShots'],['srt','.openingCues']]){
        if(!stage('deliver').querySelector(view)?.getClientRects().length)
          clickButton('[data-open-format="'+format+'"]',stage('deliver'));
        const preview=stage('deliver').querySelector(view);
        check(preview && preview.getClientRects().length && preview.innerText.includes(line),'Incorrect '+id+' '+format+' preview');
        clickButton('[data-open-action="download"]',stage('deliver'));
        const saved=files[files.length-1];
        check(saved && saved[0]==='通勤杯-'+id+'-3-6-6.'+format && saved[1]>0,'Incorrect opening download '+id);
      }
      clickButton('[data-open-action="'+(i===2?'restart':'reselect')+'"]',stage('deliver'));
    });
    stage('brief');
    clickButton('[data-open-action="overview"]',stage('brief'));
    clickButton('[data-open-action="poster"]',stage('overview'));
    stage('poster');
    check(files.length===6,'Six opening file downloads expected');
    check(workshopChoices()===previous,'Opening exercise changed workshop selections');
  } finally {
    download=realDownload;
  }
}
verifyOpening();
const groups = [
  {id:'control', key:'runtime', count:3, frame:'.harnessProof', before:'talk/agent/3', after:'talk/recover/0'},
  {id:'cap', key:'model', count:4, frame:'.modelProof', before:'talk/deliver', after:'talk/video'}
];
const expectedText = {
  control:[['0 元','订单'],['872','2 元'],['872','metro.png']],
  cap:[['商品图','350'],['SVG','PNG'],['3 秒','MP4'],['生成服务','任务编号']]
};
const pageTitles = [];
for (const group of groups) {
  const {id, key, count, frame, before, after} = group;
  const hash = n => 'talk/'+id+'/'+n;
  function assertPage(n) {
    const el = document.querySelector('#app '+frame);
    check(el && route()===hash(n) && location.hash==='#'+hash(n), 'Incorrect page or address for '+hash(n));
    check(el.querySelectorAll('button[data-a^="'+id+':"]').length===count,'Incomplete tab set '+hash(n));
    check(el.querySelector('button[aria-pressed="true"]')?.dataset.a===id+':'+n,'Tab selection '+hash(n));
    for (const phrase of expectedText[id][n]) check(el.innerText.includes(phrase),'Missing '+phrase+' at '+hash(n));
    check(document.documentElement.scrollWidth<=innerWidth+1,'Horizontal overflow on '+hash(n));
    return el;
  }
  follow('intro/1');
  const spot = plates[1].zones.findIndex(z => z.k===key);
  check(spot>=0,'Missing diagram zone '+key);
  clickVisible('spot:'+spot, $('app'));
  check(modal.open, 'Zone did not open '+key);
  clickVisible(id+':0', modal);
  assertPage(0);

  clickVisible('index', $('foot'));
  for(const section of modal.querySelectorAll('details')){
    if(!section.open && section.querySelector('[data-a="jump:'+id+'"]'))clickButton(':scope > summary',section);
  }
  clickVisible('jump:'+id, modal);
  assertPage(0);
  for (let n=count-1; n>=0; n--) {
    clickVisible(id+':'+n, $('app'));
    assertPage(n);
  }

  for (let n=0; n<count; n++) {
    follow(hash(n));
    const el=assertPage(n);
    pageTitles.push(el.querySelector('h1').textContent);
    clickVisible('next', $('foot'));
    check(route()===(n+1<count?hash(n+1):after), 'Forward from '+hash(n));
    clickVisible('prev', $('foot'));
    assertPage(n);
  }
  follow(hash(0));
  clickVisible('prev',$('foot'));
  check(route()===before,'Preceding screen of '+id);
  clickVisible('next',$('foot'));
  assertPage(0);
  follow('talk/'+id+'/999');
  check(route()===hash(0),'Fallback for invalid '+id+' index');
}
for (const [title, page] of [['写作与编程',1],['图像、视频与声音',3]]) {
  follow('intro/1');
  const spot=plates[1].zones.findIndex(z=>z.exhibit==='modelReply');
  check(spot>=0,'Missing model output examples');
  clickVisible('spot:'+spot,$('app'));
  check(modal.innerText.includes(title),'Missing model example: '+title);
  clickVisible('cap:'+page,modal);
  check(route()==='talk/cap/'+page,'Wrong example for '+title);
}
function openArchitectureExample(id, path) {
  follow('intro/1');
  const spot = plates[1].zones.findIndex(z => z.exhibit === id);
  check(spot >= 0, 'Missing architecture example '+id);
  clickVisible('spot:'+spot, $('app'));
  check(modal.open && location.hash === '#intro/1/'+path, 'Opening '+id);
  const title = modal.querySelector('h2').textContent;
  follow('intro/1/'+path);
  check(modal.open && modal.querySelector('h2').textContent === title, 'Bookmark '+path);
}
openArchitectureExample('modelReply','model');
check(modal.querySelector('.modelTurnFigure svg')?.getBoundingClientRect().width>200,'Model view includes the illustrated tool round trip');
const modelResources=[
  ['Artificial Analysis 模型排行榜','https://artificialanalysis.ai/zh/leaderboards/models'],
  ['菜鸟教程《大模型相关概念》','https://www.runoob.com/ai/llm-intro.html'],
  ['菜鸟教程《大语言模型基础（LLM）》','https://www.runoob.com/ai-agent/ai-agent-llm.html']
];
const modelLinks=modal.querySelectorAll('nav.modelReadingList > a');
check(modelLinks.length===3,'Model external reading list');
for(const [index,[title,href]] of modelResources.entries()){
  const a=modelLinks[index], note=a.querySelector('.modelReadingNote');
  check(a.href===href && a.querySelector('strong')?.textContent===title,'Model resource URL or order '+index);
  check(a.getClientRects().length && note?.getClientRects().length && note.innerText.trim().length>5,'Missing visible model resource description '+index);
  check(a.target==='_blank' && a.relList.contains('noopener'),'External model link target');
}
function finishPlayback(root, playControl, lastStep) {
  // Advance the timers created by the actual play button, preserving clearTimeout.
  const originalSet = window.setTimeout, originalClear = window.clearTimeout;
  // wkqa has no host window. Expose the classroom as visible only for this test.
  const priorVisibility = Object.getOwnPropertyDescriptor(document,'hidden');
  let background = false;
  const pending = new Map();
  let nextId = -1;
  window.setTimeout = (callback,ms,...args)=>{
    const id = nextId--;
    pending.set(id,()=>callback(...args));
    return id;
  };
  window.clearTimeout = id=>{if (!pending.delete(id))originalClear(id)};
  try {
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>background});
    check(root.dataset.step==='0','Unexpected initial playback step');
    clickButton(playControl);
    background=true;
    document.dispatchEvent(new Event('visibilitychange'));
    check(root.dataset.playing==='false' && !pending.size,'Hidden classroom kept playing');
    background=false;
    document.dispatchEvent(new Event('visibilitychange'));
    clickButton(playControl);
    for (let step=1;step<=lastStep;step++) {
      check(root.dataset.playing==='true' && pending.size===1,'Playback did not schedule step '+step);
      const [id,callback] = pending.entries().next().value;
      pending.delete(id);
      callback();
      check(root.dataset.step===String(step),'Skipped or blocked playback at step '+step);
    }
    check(root.dataset.playing==='false' && !pending.size,'Playback failed to stop at the end');
  } finally {
    if(priorVisibility)Object.defineProperty(document,'hidden',priorVisibility);
    else delete document.hidden;
    window.setTimeout=originalSet;
    window.clearTimeout=originalClear;
  }
}
openArchitectureExample('mcpExamples','mcp/clip');
check(!/星邦|SkillBox|xbentry/.test(modal.innerText),'Company-specific MCP example on the general diagram');
const trace=modal.querySelector('.mcp-trace');
check(trace,'Missing MCP trace');
finishPlayback(trace,'[data-mct-action="play"]',9);
check(/6\s*秒/.test(trace.innerText) && /2\s*秒/.test(trace.innerText),'Missing duration and shortfall at the end');
for(const [step,sender,receiver] of [[5,'MCP客户端','MCP服务端'],[7,'MCP服务端','MCP客户端'],[8,'运行程序','模型']]){
  clickButton('[data-mct-step="'+step+'"]');
  const roles=Array.from(trace.querySelectorAll('.mct-transfer b'),el=>el.textContent);
  check(roles[0]===sender && roles[1]===receiver,'Wrong message direction at step '+step);
}
clickButton('[data-mcp-tab="roles"]');
for (const role of ['host','model','client','server']) clickButton('[data-mcp-role="'+role+'"]');
clickButton('[data-mcp-tab="wire"]');
for (const exchange of ['list','call']){
  clickButton('[data-mcp-exchange="'+exchange+'"]');
  const request=JSON.parse(modal.querySelector('pre[data-mcp-json="request"]').textContent);
  const reply=JSON.parse(modal.querySelector('pre[data-mcp-json="response"]').textContent);
  check(request.method==='tools/'+exchange && reply.id===request.id && request.jsonrpc==='2.0' && reply.jsonrpc==='2.0','Invalid JSON-RPC '+exchange+' exchange');
  if(exchange==='list'){
    const tool=reply.result.tools.find(item=>item.name==='probe_clip');
    check(tool?.inputSchema?.properties?.clip_id,'Discovered tool must describe clip_id');
  }else{
    check(request.params?.name==='probe_clip' && request.params.arguments.clip_id==='CLIP-017','Missing tool call arguments');
    check(reply.result.content?.length && reply.result.structuredContent?.duration_s===6,'Missing duration from server');
  }
}
openArchitectureExample('skillStructure','skill');
check(modal.querySelector('[data-view=skill]') && !modal.innerText.includes('YAML'),'Everyday skill first');
clickVisible('exhibit:skillPack',modal);
check(location.hash==='#intro/1/skill/pack','Skill pack bookmark');
const skill = modal.querySelector('.skillStructure');
check(skill,'Missing Skill structure');
for (const term of ['SKILL.md','必需','可选','assets/','references/','scripts/','name:','description:']) {
  check(skill.innerText.includes(term),'Missing Skill example content: '+term);
}
check(modal.scrollWidth <= modal.clientWidth+1,'Skill layout overflows the dialog');
function skillTab(tab) {
  clickButton('[data-skill-tab="'+tab+'"]');
  check(modal.querySelector('[role="tab"][aria-selected="true"]')?.dataset.skillTab===tab,'Skill tab selection: '+tab);
  check(modal.scrollWidth <= modal.clientWidth+1,'Skill dialog overflow: '+tab);
}
check(skill.querySelector('.sf-note').innerText.includes('YAML'),'Missing metadata explanation');
clickButton('.sf-questions details:nth-child(2) summary');
check(modal.querySelector('.sf-questions details[open]')?.textContent.includes('工具回执'),'Wrong media duration explanation');
const originalNote = skill.querySelector('.sf-note').innerText;
clickButton('[data-sf-part="method"]');
check(skill.querySelector('.sf-note').innerText !== originalNote,'Method annotation did not change');
clickButton('[data-sf-dir="assets"]');
clickButton('[data-sf-file="assets/shots.csv"]');
check(modal.innerText.includes('画面') && modal.innerText.includes('口播'),'Missing shot template');
skillTab('run');
let run = modal.querySelector('.sk-run');
finishPlayback(run,'[data-skr-action="play"]',6);
check(run.dataset.picked==='A1-B1' && run.innerText.includes('A1-B1.srt'),'Autoplay did not deliver its default draft');
follow('intro/1/skill/pack');
skillTab('run');
run=modal.querySelector('.sk-run');
for (let n=1;n<=4;n++) {
  clickButton('[data-skr-action="next"]');
  check(run.dataset.step===String(n),'Run failed to reach step '+n);
}
check(!modal.querySelector('[data-skr-action="next"]').disabled,'Default sample cannot advance');
clickButton('[data-skr-pick="A3-B1"]');
check(run.dataset.picked==='A3-B1' && run.dataset.step==='5','Approval failed to resume selected draft');
clickButton('[data-skr-action="next"]');
check(run.dataset.step==='6' && run.innerText.includes('A3-B1.srt'),'Manual run did not deliver selected draft');
skillTab('compare');
clickButton('[data-skill-open="3"]');
clickButton('[data-skill-end="2"]');
clickButton('[data-skill-preview="srt"]');
check(modal.innerText.includes('赶地铁，顺手带杯水。') && modal.innerText.includes('今天，你带水了吗？'),'A3-B2 subtitles disagree with selections');
check(modal.innerText.includes('00:00:03,000 --> 00:00:11,000'),'Incorrect sample timing');
check(modal.querySelector('[data-a="save:A3-B2.srt"]') && modal.querySelector('[data-a="save:A3-B2.csv"]'),'Wrong files for selected sample');
skillTab('files');
clickVisible('exhibit:skillFile',modal);
check(modal.querySelector('pre')?.textContent.includes('name: commute-ad'),'Wrong SKILL.md opened');
check(modal.querySelector('[data-a="save:commute-ad.zip"]'),'Missing Skill download');
follow('read/1.1.1');
check(S.mode==='deep' && document.querySelector('#app').innerText.includes('metro.png'),'Dotted detail permalink');
const prior = JSON.stringify(S);
const printPages = printFrames().map(html => new DOMParser().parseFromString(html,'text/html'));
check(JSON.stringify(S)===prior, 'Printing changed the active example');
const printedStages=Array.from(printPages[0].querySelectorAll('[data-evolution-step]'), el=>el.dataset.evolutionStep);
check(printedStages.sort().join()===openingMilestones.map(([id])=>id).sort().join(),'Printed cover must contain all year and concept cases');
const original=printPages[1].querySelector('.openingPrintPlate img');
check(original?.getAttribute('src')===plates[0].img,'Second printed page must contain the original poster');
const printedCases = printPages.filter(p => p.querySelector('.harnessProof,.modelProof'));
check(printedCases.length===pageTitles.length,'Printed case count');
for (let i=0; i<pageTitles.length; i++) {
  const doc=printedCases[i];
  check(doc.querySelector('h1').textContent===pageTitles[i],'Printed order '+i);
  check(!doc.querySelector('[data-a]'),'Live control in printed case '+i);
}
return {checks,diagramLinks:7,casePages:pageTitles.length,printedPages:printPages.length};
