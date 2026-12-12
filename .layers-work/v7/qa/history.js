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
  const ids=['rules','learn','vision','language','chat','reason','agent'];
  const strip=home.querySelector('.eraStrip'),panel=home.querySelector('#historyStage');
  check([...strip.querySelectorAll('[data-era]')].map(b=>b.dataset.era).join()===ids.join(),'Seven milestones on the opening timeline');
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
    }
  }
}
verifyHistory(document.querySelector('.openingDemo'));
return {checks};
