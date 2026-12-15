let checks=0;
function check(value,message){
  if(!value)throw Error(message);
  checks++;
}
function clickButton(selector,root=modal){
  const button=[...root.querySelectorAll(selector)].find(el=>el.getClientRects().length);
  check(button && !button.disabled && button.getClientRects().length, 'Hidden '+selector);
  button.scrollIntoView({block:'center'});
  const box=button.getBoundingClientRect();
  check(document.elementFromPoint(box.left+box.width/2,box.top+box.height/2)?.closest('button')===button,'Obscured '+selector);
  button.click();
}
function verifyHistory(home){
  const strip=home.querySelector('.eraStrip'),panel=home.querySelector('#historyStage');
  const wall=home.querySelector('.questionWall');
  const notes=[...wall.querySelectorAll('[data-wall-note]')];
  const visibleNotes=()=>notes.filter(el=>el.getClientRects().length);
  check(visibleNotes().length===6&&strip.hidden&&panel.hidden,'Start with six questions alone');
  const jump=wall.querySelector('[data-wall-jump]');
  const targets=['0/history/rules','2/demo/2','2/review','0/history/agent','1/team','2/roles'];
  const startHash=location.hash;
  for(const [index,path] of targets.entries()){
    check(!jump.getClientRects().length,'No chapter jump before enlarging');
    clickButton('[data-wall-note="'+index+'"]',wall);
    check(visibleNotes().length===1 && visibleNotes()[0]===notes[index] && location.hash===startHash,'Only enlarge on first click');
    check(jump.getClientRects().length && jump.hash==='#intro/'+path && jump.innerText.includes('看这段'),'Related lesson '+path);
    check(!wall.querySelector('[data-era="rules"]').getClientRects().length,'Avoid two competing actions');
    clickButton('[data-wall-reset]',wall);
  }
  check(visibleNotes().length===6,'Restore all questions');
  clickButton('[data-era="rules"]',wall);
  check(wall.hidden&&!panel.hidden,'Enter the rule experiment without answering');
  clickButton('[data-rule-prev]',panel);
  check(visibleNotes().length===6&&panel.hidden,'Back to the full wall');
  clickButton('[data-era="rules"]',wall);
  clickButton('[data-rule-next]',panel);
  check(panel.querySelector('.ruleScreen').innerText.includes('请再说一遍'),'A single character breaks the rule');
  clickButton('[data-rule-prev]',panel);
  check(panel.querySelector('.ruleScreen').innerText.includes('你为什么想看喜剧'),'Replay original reply');
  const ids=['rules','learn','vision','language','chat','reason','agent'];
  check([...strip.querySelectorAll('[data-era]')].map(b=>b.dataset.era).join()===ids.join(),'Seven milestones on the live timeline');
  const trigger=name=>clickButton('[data-trial="'+name+'"]',panel);
  for(const id of ids){
    clickButton('[data-era="'+id+'"]',strip);
    check(location.hash==='#intro/0/history/'+id && panel.dataset.eraId===id,'Correct chapter '+id);
    check(panel.querySelector('.eraSources a[href^="https://"]') && panel.innerText.includes('课堂模拟'),'Dated history and simulation '+id);
    check(home.scrollWidth<=home.clientWidth+2,'Readable history '+id);
    if(['rules','language','chat','reason','agent'].includes(id)){
      clickButton('[data-teaching="'+id+'"]',panel);
      const reader=document.querySelector('#modal[open]');
      check(reader && reader.querySelectorAll('.aiAnswer').length===2,'Two recorded answers for '+id);
      check(reader.innerText.includes('实测回放') && reader.innerText.includes('一起核对'),'Human checks for '+id);
      check(reader.scrollWidth<=reader.clientWidth+2,'No horizontal scrolling in '+id);
      if(id==='reason')check(reader.querySelector('.aiSlip').src.startsWith('data:image/png;base64,'),'Actual cinema screenshot');
      clickButton('[data-a="close"]',reader);
      check(!reader.open && panel.dataset.eraId===id,'Back to same exercise '+id);
    }
    if(id==='rules'){
      trigger('miss');check(panel.innerText.includes('请再说一遍'),'Rule misses a synonym');
      trigger('meaning');check(panel.innerText.includes('我觉得'),'Same words can have a different meaning');
      trigger('match');check(panel.innerText.includes('你为什么想看喜剧'),'Rule matches again');
    }
    if(id==='learn'){
      const total=()=>panel.querySelector('[data-total]').textContent;
      const weight=panel.querySelector('.gradeSlide input');
      check(total()==='80 分' && weight.value==='50','Equal grade weights');
      trigger('train');check(total()==='76 分' && weight.value==='60','First adjustment');
      trigger('train');check(total()==='72 分' && weight.value==='70','Second adjustment');
      trigger('swap');check(total()==='88 分' && weight.value==='70','Same weights for a new pupil');
      check(panel.querySelector('#eraQuestion').textContent.includes('小夏') && panel.querySelector('.eraStory').textContent.includes('88 分'),'Swapping pupils replaces the problem too');
      trigger('reset');check(total()==='80 分' && panel.querySelector('#eraQuestion').textContent.includes('72 分'),'Reset both example and weights');
      weight.value='100';weight.dispatchEvent(new Event('input',{bubbles:true}));
      check(total()==='60 分','The exam alone determines the total at 100 percent');
      trigger('train');check(total()==='64 分' && weight.value==='90','Correct an underestimate');
    }
    if(id==='vision'){
      const pair=panel.querySelector('.animalLab');
      check(pair.dataset.view==='ear' && pair.querySelectorAll('image[href^="data:image/jpeg;base64,"]').length===2,'Two offline photos');
      trigger('nose');check(pair.dataset.view==='nose','Second clue');
      trigger('guessB');check(pair.dataset.view==='whole' && pair.innerText.includes('猜对了'),'Reveal the faces');
      trigger('edges');check(pair.querySelectorAll('image[filter]').length===2,'Edge illustration');
      trigger('whole');trigger('again');trigger('guessA');
      check(pair.innerText.includes('猜对了') && pair.querySelector('figcaption').textContent==='A · 橘猫','Retry with swapped pictures');
    }
    if(id==='language'){
      const sentence=()=>panel.querySelector('.sentence').textContent;
      trigger('station');check(sentence().endsWith('火车…'),'First phrase follows the place');
      trigger('continue');check(sentence().endsWith('火车票。'),'Previous phrase becomes context');
      trigger('cinema');check(sentence().endsWith('电影票。'),'A new location changes the ending');
    }
    if(id==='chat'){
      trigger('sent');trigger('draft');check(panel.innerText.includes('草稿'),'Separate proposing and sending');
    }
    if(id==='reason'){
      trigger('seats');check(panel.innerText.includes('查询余座'),'No seats in screenshot');
      trigger('late');check(panel.innerText.includes('18:40'),'Combine constraints');
    }
    if(id==='agent'){
      trigger('lookup');trigger('buy');check(panel.innerText.includes('停下来问'),'No silent budget overrun');
      trigger('ask');trigger('raise');
      check(home.querySelector('[data-movie-draft]').innerText.includes('80 元') && !home.querySelector('[data-movie-receipt]'),'Changing the budget cannot confirm a booking');
      clickButton('[data-case-collapse]',home);
      clickButton('[data-back-history]',home);
    }
  }
  check(!!panel.querySelector('.toPractice')&&!panel.querySelector('[data-era="local"]'),'Live sequence goes straight to the ad');
  check(!home.querySelector('.evoResources').getClientRects().length,'Optional resources are off the live route');
  clickButton('[data-track-option="study"]',document);
  const study=document.querySelector('.openingDemo');
  check(location.hash===studyHash && study.querySelectorAll('.localNav button').length===5,'Five independent topics');
  check(study.scrollWidth<=study.clientWidth+2 && study.innerText.includes('公开评测'),'Readable scores and resources');
  check(!study.querySelector('.liveIntro').getClientRects().length && !!study.querySelector('.evoResources').getClientRects().length,'Self-study material and resources');
  verifyComputer(study,study.querySelector('#historyStage'));
  clickButton('[data-track-option="live"]',document);
  check(location.hash==='#intro/0/history/agent','Resume the live problem');
  clickButton('#nav [data-a="handoff"]',document);
  const rows=modal.querySelectorAll('.planRow');
  check(rows.length===9 && modal.querySelectorAll('.planRow button').length===9,'Every teaching slot has a link');
  check(Array.from(rows,r=>r.querySelector('.planTime b').textContent).join()==='00–20,20–35,35–60,60–78,78–88,88–118,118–130,130–150,150–180','A full 3-hour class');
  check(modal.innerText.includes('110 分钟') && modal.scrollWidth<=modal.clientWidth+2,'Readable live plan');
  clickButton('[data-period="ad"] button',modal);
  check(location.hash==='#intro/1/team' && !modal.open,'Start with the three roles');
  clickButton('#foot [data-a="next"]',document);
  check(location.hash==='#intro/1/practice','Continue to the ad');
  clickButton('#nav [data-a="intro:0"]',document);
}
function verifyComputer(home,panel){
  const pick=value=>clickButton('[data-pick="'+value+'"]',panel);
  const exercise=slug=>{
    clickButton('.localNav [data-era="local/'+slug+'"]',home);
    check(location.hash==='#intro/0/history/local/'+slug && panel.dataset.eraId==='local/'+slug,'Experiment URL '+slug);
    check(panel.querySelector('.eraSources a[href^="https://"]') && panel.innerText.includes('课堂模拟'),'Simulation and source '+slug);
    check(home.scrollWidth<=home.clientWidth+2 && panel.scrollWidth<=panel.clientWidth+2,'Readable '+slug);
  };
  for(const [exam,rank,score] of [['math','1','96.7%'],['science','3','87.5%'],['eci','4','151.3']]){
    pick(exam);
    const row=panel.querySelector('.thisQwen');
    check(row.querySelector('span').textContent===rank && row.querySelector('b').textContent===score,'Published ranking '+exam);
    check(panel.querySelectorAll('.examList li').length===5 && !panel.querySelector('[data-ask]'),'Five public scores, no AI calls');
  }
  exercise('size');
  for(const [level,bits] of [['medium','4'],['coarse','2'],['fine','8']]){
    pick(level);
    check(panel.querySelector('.shadeBudget strong').innerText.includes(bits+' 位'),'Bits for '+level);
  }
  exercise('experts');
  const routed=panel.querySelector('.expertDots').innerHTML;
  pick('film');
  check(routed!==panel.querySelector('.expertDots').innerHTML,'Different routing');
  check(panel.querySelectorAll('.expertDots > *').length===256 && panel.querySelectorAll('.expertDots b').length===8 && panel.querySelectorAll('.expertShared b').length===1,'8 routed plus 1 shared');
  exercise('distill');
  for(const [time,reply] of [['18:50','上一题'],['20:15','往前算'],['19:55','规律']]){
    pick(time);check(panel.querySelector('.labReply').innerText.includes(reply),'Teacher feedback '+time);
  }
  exercise('cost');
  pick('five');
  check(panel.innerText.includes('300 条') && panel.querySelectorAll('.coinLine .paid').length===2,'Same hourly rent, two cents per film');
  pick('one');
  check(panel.innerText.includes('60 条') && panel.querySelectorAll('.coinLine .paid').length===10,'Ten cents per film');
}
clickButton('[data-a="intro:0"]',document.getElementById('pictureBook'));
verifyHistory(document.querySelector('.openingDemo'));
clickButton('[data-a="intro:1"]',document.querySelector('.posterParts'));
const node=plates[1].zones.findIndex(z=>z.exhibit==='mcpTool');
clickButton('[data-a="spot:'+node+'"]',document.querySelector('#app'));
check(location.hash==='#intro/1/mcp','Bookmark for the weather tool');
check(modal.querySelector('[data-view=mcp]') && modal.innerText.includes('课堂模拟'),'Start with a simulated forecast');
clickButton('[data-query]');
check(modal.querySelector('[data-report]').innerText==='小雨','Weather reply');
clickButton('[data-city="2"]');
check(modal.querySelector('[data-report]').innerText==='还没查','A new city clears the last result');
clickButton('[data-swap]');
check(modal.querySelector('[data-report]').innerText==='没给预报','The packing list cannot infer a forecast for a new destination');
clickButton('[data-swap]');
clickButton('[data-query]');
check(modal.innerText.includes('没有收到预报'),'Do not make up missing weather');
clickButton('[data-swap]');
check(location.hash==='#intro/1/skill' && modal.querySelector('[data-view=skill]'),'Compare both parts');
clickButton('[data-pack="1"]');
check(modal.querySelector('[data-reminder]').dataset.retry==='true','Missing weather cannot be treated as sunny');
clickButton('[data-pack="2"]');
check(modal.innerText.includes('选对了'),'Check first');
clickButton('[data-forecast="1"]');
clickButton('[data-pack="1"]');
check(modal.innerText.includes('选对了'),'Same instructions on a sunny day');
clickButton('[data-a="close"]');
clickButton('#nav [data-a="handoff"]',document);
clickButton('[data-period="company"] button');
const choice=document.querySelector('.foundation');
check(location.hash==='#intro/2/why' && choice && currentSegment()==='company','Open company rationale from agenda');
check(choice.querySelectorAll('.foundationSources a[href^="https://"]').length===4,'Two product and two project sources');
check(choice.innerText.includes('GitHub')&&choice.innerText.includes('自研')&&choice.innerText.includes('课堂模拟'),'Reasons and simulation label');
clickButton('[data-a="foundationCase:alone"]',choice);
check(choice.innerText.includes('只有编号') && !choice.innerText.includes('017 长 6 秒'),'A request alone does not reveal the duration');
clickButton('[data-a="foundationCase:connected"]',choice);
check(choice.innerText.includes('017 长 6 秒') && choice.innerText.includes('350 毫升'),'Connected tools and sources');
clickButton('[data-a="next"]',$('foot'));
check(location.hash==='#intro/2/practice','First company exercise');
clickButton('[data-a="prev"]',$('foot'));
check(location.hash==='#intro/2/why','Step back to company choice');
return {checks};
