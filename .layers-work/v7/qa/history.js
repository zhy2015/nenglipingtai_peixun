let checks=0;
function check(value,message){
  if(!value)throw Error(message);
  checks++;
}
function clickButton(selector,root){
  const button=root.querySelector(selector);
  check(button && !button.disabled && button.getClientRects().length, 'Hidden '+selector);
  button.scrollIntoView({block:'center'});
  const box=button.getBoundingClientRect();
  check(document.elementFromPoint(box.left+box.width/2,box.top+box.height/2)?.closest('button')===button,'Obscured '+selector);
  button.click();
}
function verifyHistory(home){
  const ids=['rules','learn','vision','language','chat','reason','agent','local'];
  const strip=home.querySelector('.eraStrip'),panel=home.querySelector('#historyStage');
  check([...strip.querySelectorAll('[data-era]')].map(b=>b.dataset.era).join()===ids.join(),'Eight milestones on the opening timeline');
  const trigger=name=>clickButton('[data-trial="'+name+'"]',panel);
  for(const id of ids){
    clickButton('[data-era="'+id+'"]',strip);
    check(location.hash==='#intro/0/history/'+id && panel.dataset.eraId===id,'Correct chapter '+id);
    check(panel.querySelector('.eraSources a[href^="https://"]') && panel.innerText.includes(id==='local'?'公开评测':'课堂模拟'),'Dated history and simulation '+id);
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
      trigger('match');check(panel.innerText.includes('你为什么想看喜剧'),'Rule matches again');
    }
    if(id==='learn'){
      trigger('train');check(panel.querySelector('.rating').dataset.score==='3','Model corrects the error');
      trigger('reset');check(panel.querySelector('.rating').dataset.score==='1','Training reset');
    }
    if(id==='vision'){
      trigger('shape');trigger('ticket');check(panel.querySelector('[data-level="3"]'),'Layered image');
    }
    if(id==='language'){
      trigger('station');check(panel.querySelector('.tokenBars div:last-child b').innerText==='85%','Predictions follow the prompt');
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
    if(id==='local')verifyComputer(home,panel);
  }
}
function verifyComputer(home,panel){
  const pick=value=>clickButton('[data-pick="'+value+'"]',panel);
  const exercise=slug=>{
    clickButton('.localNav [data-era="local/'+slug+'"]',panel);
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
verifyHistory(document.querySelector('.openingDemo'));
return {checks};
