
// Keep the original exercise and its deep links independently usable.
function enterCinema(departure,budget=80){
 const host=document.querySelector('#app .movieChapter');
 movieChoice.departure=departure??movieNight.departures[1];
 movieChoice.budget=budget;
 movieChoice.confirmed=false;
 const active=host.querySelector('[data-evolution-step][aria-expanded="true"]');
 if(active)setInlineCase(active,false);
 refreshMoviePlan(host.querySelector('[data-evolution-map]'));
 history.pushState({...cinemaState(),eraOrigin:historyPages[eraIndex()].id},'',departure==null?evolutionOverviewHash:evolutionOverviewHash+'/openclaw');
 showOpeningEntry();
 if(departure!=null)return openEvolutionDetail('openclaw',host.querySelector('[data-evolution-step="openclaw"]'),true);
 host.querySelector('h1').focus({preventScroll:true});
 window.scrollTo(0,0);
}

// The illustration, labels and controls are HTML/SVG so they work offline at projector and phone sizes.
function labButton(id,copy,on=false){
 return `<button type="button" data-trial="${id}"${on?' aria-pressed="true"':''}>${copy}</button>`;
}
function eraExperiment(id){
 const caption=text=>`<div class="labHeading"><span>课堂模拟</span>${text}${teachingButton(id)}</div>`;
 const reply='<div class="labReply" role="status" aria-live="polite"></div>';
 switch(id){
 case 'rules':
  return caption('换个说法，看看程序怎么回')+`
   <div class="ruleMachine"><div class="ruleScreen">
    <div><span>你说</span><b data-question>我想看喜剧。</b></div>
    <div><span>程序</span><strong role="status">你为什么想看喜剧？</strong></div>
   </div><div class="terminalBase" aria-hidden="true"><i></i><i></i><i></i></div></div>
   <div class="trialButtons ruleOptions">${labButton('match','我想看喜剧',true)}${labButton('also','我也想看喜剧')}${labButton('meaning','我想你误会了')}${labButton('miss','来部好笑的吧')}<button type="button" data-custom-rule>自己写</button></div>
   <form class="customRule" hidden autocomplete="off">
    <input type="text" aria-label="试一句自己的话" placeholder="写一句话，如我想去爬山" maxlength="18" required pattern=".*\\S.*">
    <button type="submit">试试</button><button type="button" data-custom-rule>返回</button>
   </form>
   <div class="labReply" data-match>点一句话试试，也可以自己写。</div>`;
 case 'learn':return gradeLab();
 case 'vision':return caption('一只猫，一只狗。哪张是猫？')+animalLab();
 case 'language':return caption('换一个地点，下一段会怎么写？')+wordLab();
 case 'chat':
  return caption('帮 AI 挑出更合要求的回答')+`
   <div class="labPrompt">“约小林周六看电影。只写邀请，先别发。”</div>
   <div class="trialButtons stacked">${labButton('sent','好，我已经通知小林了。')}${labButton('draft','小林，周六一起去看场电影吗？')}</div>
   ${reply}`;
 case 'reason':
  return caption('根据截图和行程，哪句话有依据？')+`
   <div class="labSlip"><b>河畔影院　·　周六</b>${movieNight.shows.map(s=>`<span>${cinemaTime(s.start)}　¥${s.price}</span>`).join('')}</div>
   <div class="labPrompt">18:10 出门，路上 20 分钟，至少提前 10 分钟到。</div>
   <div class="trialButtons">${labButton('early','赶得上 18:30')}${labButton('late','赶得上 19:00')}${labButton('seats','一定有连座')}</div>
   ${reply}`;
 case 'agent':
  return caption('你和小林要坐一起，两张票最多花 75 元')+`
   <div class="agentTrial">
    <p>18:10 出门，路上 20 分钟，至少提前 10 分钟到。小林两场都行，你来决定预算。</p>
    <div class="trialButtons">${labButton('lookup','让助手查票价和余座 →')}</div>
   </div>${reply}`;
 }
}

function ticketChallenge(host,action){
 const trial=host.querySelector('.agentTrial');
 const reply=host.querySelector('.labReply');
 const [early,late]=movieNight.shows;
 const total=late.price*movieNight.people;
 if(action==='lookup'){
  trial.innerHTML=`<div class="checkSeats"><b>查票回执</b>
   <span>${cinemaTime(early.start)} 场 · ${early.price*2} 元，有连座，到场时刚好开演。</span>
   <span>${cinemaTime(late.start)} 场 · ${total} 元，有连座，超过预算 ${total-75} 元。</span></div>
   <div class="trialButtons">${labButton('buy','直接订晚场')}${labButton('ask','暂停，请我决定')}</div>`;
  reply.textContent='两场都有连座。现在助手可以直接订票吗？';
 }else if(action==='buy'){
  reply.textContent='还没获得加预算的同意。即使只差 5 元，助手也应该停下来问。';
  return;
 }else if(action==='ask'){
  trial.innerHTML=`<div class="checkSeats"><b>助手暂停了，尚未下单</b>
   <span>想省钱可以提前出门。想按原计划出门，需要提高预算。你愿意改哪一项？</span></div>
   <div class="trialButtons">${labButton('earlier','改到 17:50 出门')}${labButton('raise','把预算调到 80 元')}</div>`;
  reply.textContent='调整条件后会重新选场。你还可以在订单页核对、确认或离开。';
 }else if(action==='earlier'||action==='raise'){
  return action==='earlier'?enterCinema(movieNight.departures[0],75):enterCinema(movieNight.departures[1],80);
 }
 trial.querySelector('button').focus({preventScroll:true});
}

function runRule(host,sentence){
 const phrase=sentence.trim().replace(/[。，！？,.!?]+$/u,'');
 const part=/^我想(.+)/u.exec(phrase)?.[1]?.trim();
 host.querySelector('[data-question]').textContent=sentence;
 host.querySelector('.ruleScreen strong').textContent=part?'你为什么想'+part+'？':'请再说一遍。';
 const reading=host.closest('.eraSpread').querySelector('.eraReading');
 const initial=aiMilestones[0];
 let {story,principle,limit}=initial;
 let reply='点一句话试试，也可以自己写。';
 if(phrase==='我想你误会了'){
  story='“我想看喜剧”里的“我想”是“我想要”，这一次是“我觉得”。程序把两句当成了同一个意思。';
  principle='这个程序只认句首的“我想”，再把后面的话填进“你为什么想＿＿？”里。这就叫手写规则。';
  limit='试着换一种说法，看看这条规则还管不管用。';
  reply='1956 年，达特茅斯会议探讨机器智能。1966 年的 ELIZA 论文介绍了用关键词和规则接话的方法。';
 }else if(phrase==='我也想看喜剧'||phrase==='来部好笑的吧'){
  story=phrase==='我也想看喜剧'?'只多了一个“也”，咱们都知道要看喜剧，它却接不上了。':'你听得出他想看喜剧。换个说法，程序却接不上了。';
  principle='再试一句“我想你误会了”。这次开头又是“我想”，它会道歉吗？';
  limit='猜一猜，谁能一字不差地说出它的回答？';
  reply='下一句试试“我想你误会了”。';
 }else if(phrase!=='我想看喜剧'){
  story='再换一种说法。意思不变，开头换两个字，回答会变吗？';
  principle='把两次回答放在一起看，你能猜出这条规则吗？';
  limit='试试“我想你误会了”，看看它怎样接这句话。';
  reply=part?'程序把“'+part+'”填进问句。':'这条规则只接以“我想”开头的完整句子。';
 }
 reading.querySelector('.eraStory').textContent=story;
 reading.querySelector('.eraPrinciple').textContent=principle;
 reading.querySelector('.eraLimit').textContent=limit;
 host.querySelector('.labReply').textContent=reply;
}
document.addEventListener('submit',event=>{
 const form=event.target;
 if(!form.matches('.customRule'))return;
 event.preventDefault();
 runRule(form.closest('.eraLab'),form.querySelector('input').value.trim());
});

function tryExperiment(button){
 const host=button.closest('[data-lab]'),action=button.dataset.trial;
 const reply=host.querySelector('.labReply');
 if(host.dataset.lab==='rules'){
  const turns=host.closest('#historyStage').querySelector('.eraTurns');
  turns.querySelector('[data-rule-prev]').textContent=action==='match'?'← 问题墙':'← 上一句';
  const next=turns.querySelector('[data-rule-next],[data-era="learn"]');
  if(action==='meaning'){
   next.removeAttribute('data-rule-next');
   next.dataset.era='learn';
   next.textContent='下一步 · 从错误中学 →';
  }else{
   next.removeAttribute('data-era');
   next.dataset.ruleNext='';
   next.textContent=action==='match'?'加一个“也” →':'换个意思 →';
  }
 }
 if(host.dataset.lab==='agent')return ticketChallenge(host,action);
 if(host.dataset.lab==='learn')return updateGrade(host,action);
 if(host.dataset.lab==='vision')return updateAnimal(host,action);
 if(host.dataset.lab==='language')return updateWords(host,action);
 host.querySelectorAll('[data-trial]').forEach(b=>b.setAttribute('aria-pressed',String(button===b)));
 switch(host.dataset.lab){
 case 'rules':return runRule(host,button.textContent+'。');
 case 'chat':
  reply.textContent=action==='draft'?'它写了邀请草稿，等你决定发不发。训练时，人们也会选出更符合要求的回答。':'你说了“先别发”。它却说已经发了，还没给你看草稿。再选一次。';
  break;
 case 'reason':
  reply.textContent=({early:'18:10 出门，20 分钟后刚好 18:30。电影已经开场，没留出提前到的 10 分钟。',late:'18:10 出门，18:30 到。再留 10 分钟，最早能看 18:40 开场的电影。19:00 场符合要求。',seats:'截图只写了时间和单价。下一步要请售票系统查询余座。'})[action];
  break;
 }
}

document.addEventListener('click',e=>{
 const jump=e.target.closest('#app [data-wall-jump]');
 if(jump){
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  return openWallLesson(jump);
 }
 const b=e.target.closest('#app button');
 if(!b)return;
 if(b.matches('[data-wall-note],[data-wall-reset]'))return focusWall(b.closest('.questionWall'),b.hasAttribute('data-wall-note')?b:null);
 if(b.hasAttribute('data-rule-prev'))return stepHistory(false);
 if(b.hasAttribute('data-rule-next'))return stepHistory(true);
 if(b.hasAttribute('data-into-movie'))return enterCinema();
 if(b.hasAttribute('data-custom-rule')){
  const host=b.closest('.eraLab'),form=host.querySelector('form'),options=host.querySelector('.ruleOptions');
  options.hidden=form.hidden;
  form.hidden=!form.hidden;
  if(form.hidden){
   const active=options.querySelector('[aria-pressed="true"]');
   runRule(host,active.textContent+'。');
   active.focus();
  }else form.querySelector('input').focus();
  return;
 }
 if(b.dataset.trial)return tryExperiment(b);
 if(b.dataset.era || b.dataset.backHistory){
  const item=historyPages.find(m=>m.id===(b.dataset.era || b.dataset.backHistory));
  if(item)turnEra(item,!b.closest('.eraStrip,.localNav'));
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!e.isComposing&&!document.querySelector('dialog[open]')){
  const wall=document.querySelector('#app .aiHistory:not([hidden]) .questionWall.isSolo:not([hidden])');
  if(wall)return focusWall(wall,null);
 }
 if(e.isComposing || e.target.tagName==='INPUT' || e.altKey || e.metaKey || e.ctrlKey || !e.target.closest?.('.aiHistory') || !['ArrowRight','ArrowLeft'].includes(e.key))return;
 e.preventDefault();
 stepHistory(e.key==='ArrowRight',!!e.target.closest('.eraStrip,.localNav'));
});
