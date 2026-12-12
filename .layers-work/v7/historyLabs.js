
// Keep the original exercise and its deep links independently usable.
function enterCinema(departure,budget=80){
 const host=document.querySelector('#app .movieChapter');
 movieChoice.departure=departure??movieNight.departures[1];
 movieChoice.budget=budget;
 movieChoice.confirmed=false;
 const active=host.querySelector('[data-evolution-step][aria-expanded="true"]');
 if(active)setInlineCase(active,false);
 refreshMoviePlan(host.querySelector('[data-evolution-map]'));
 history.pushState({eraOrigin:historyPages[eraIndex()].id},'',departure==null?evolutionOverviewHash:evolutionOverviewHash+'/openclaw');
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
   <div class="trialButtons ruleOptions">${labButton('match','我想看喜剧',true)}${labButton('miss','来部好笑的吧')}<button type="button" data-custom-rule>自己写</button></div>
   <form class="customRule" hidden autocomplete="off">
    <input type="text" aria-label="试一句自己的话" placeholder="写一句话，如我想去爬山" maxlength="18" required pattern=".*\\S.*">
    <button type="submit">试试</button><button type="button" data-custom-rule>返回</button>
   </form>
   <div class="labReply" data-match>匹配到“我想”，把“看喜剧”填进问句。</div>`;
 case 'learn':
  return caption('试着预测小林给一部喜剧打几分')+`
   <div class="rating" data-score="1">
    <div><span>模型预测</span><i><em style="width:20%"></em></i><b>1 分</b></div>
    <div><span>实际评分</span><i><em style="width:100%"></em></i><b>5 分</b></div>
   </div>
   <div class="trialButtons">${labButton('train','按误差调整一次')}${labButton('reset','重来')}</div>
   <div class="labReply" role="status">先猜一猜，1 分往 5 分走一半，会到几分？这里只练一个数字。</div>`;
 case 'vision':
  return caption('层层组合，看看画面里有什么')+`
   <div class="featureDiagram" data-level="1">
   <svg role="img" aria-label="从边缘到形状，再组合成电影票的简化示意图" viewBox="0 0 330 83" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
    <g transform="translate(11 16)"><path d="M0 5h21M0 20v21M51 5h19M69 31v12M42 46H18M51 25v8M51 13v4M32 15l6 6M14 31l6-5M58 44h8"/><path d="M69 16q-9 5 0 10M1 14q8 6 0 11"/></g>
    <path d="M96 40h13l-5-5m5 5-5 5"/>
    <g class="shapeLayer" transform="translate(129 16)"><path d="M1 5h41M50 5h22v11q-10 5 0 10v20H45M31 46H1V26q10-4 0-10Z" stroke-dasharray="28 6"/><path d="M50 6v40" stroke-dasharray="3 5"/><path d="M22 16l14 8-14 8Z"/></g>
    <path class="shapeLayer" d="M217 40h13l-5-5m5 5-5 5"/>
    <g class="ticketLayer" transform="translate(247 16)"><path d="M1 5H72v11a6 6 0 0 0 0 12v18H1V28a6 6 0 0 0 0-12Z" fill="#fed68e"/><path d="M50 6v40" stroke-dasharray="3 5"/><path d="M22 16l14 8-14 8Z" fill="currentColor"/><path d="M57 17h8m-8 6h8m-8 6h6"/></g>
   </svg></div>
   <div class="trialButtons">${labButton('edge','1　边缘',true)}${labButton('shape','2　形状')}${labButton('ticket','3　整体')}</div>
   <div class="labReply" role="status">横线、竖线、弧线……单看这些局部线索，你能猜到是什么吗？</div>`;
 case 'language':
  return caption('只改前半句，比较接下来的文字')+`
   <div class="trialButtons">${labButton('cinema','去影院',true)}${labButton('station','去火车站')}</div>
   <div class="sentence">我们要去<b>影院</b>，先买两张<span>……</span></div>
   <div class="tokenBars" role="status"></div>
   <div class="labReply">百分比是为了演示而设的。试着换个地点，看哪个词更可能接在后面。</div>`;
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

function predictWords(host,station){
 host.querySelector('.sentence b').textContent=station?'火车站':'影院';
 host.querySelector('.tokenBars').innerHTML=['电影票','火车票'].map((word,i)=>{
  const n=(station?i===1:i===0)?85:15;
  return `<div><span>${word}</span><i><em style="width:${n}%"></em></i><b>${n}%</b></div>`;
 }).join('');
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
 host.querySelector('.labReply').textContent=part?'匹配到“我想”，把“'+part+'”填进问句。':'找不到“我想”开头的完整句子，规则接不上了。';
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
 if(host.dataset.lab==='agent')return ticketChallenge(host,action);
 if(host.dataset.lab!=='learn'){
  host.querySelectorAll('[data-trial]').forEach(b=>b.setAttribute('aria-pressed',String(button===b)));
 }
 switch(host.dataset.lab){
 case 'rules':{
  runRule(host,button.textContent+'。');
  break;
 }
 case 'learn':{
  const bar=host.querySelector('.rating');
  const score=action==='reset'?1:(Number(bar.dataset.score)+5)/2;
  bar.dataset.score=score;
  bar.querySelector('em').style.width=score*20+'%';
  bar.querySelector('b').textContent=score+' 分';
  reply.textContent=`与实际评分相差 ${5-score} 分。`+(score>=4.75?'换一部喜剧，小林也会打高分吗？还得用更多样本验证。':'再把差距缩小一半，观察预测值。');
  const update=host.querySelector('[data-trial="train"]');
  update.disabled=score>=4.75;
  if(update.disabled)host.querySelector('[data-trial="reset"]').focus({preventScroll:true});
  break;
 }
 case 'vision':{
  const level=['edge','shape','ticket'].indexOf(action)+1;
  host.querySelector('[data-level]').dataset.level=level;
  reply.textContent=['单看边缘，你能猜到是什么吗？','线段组成三角形、虚线和缺口。它们常在哪里一起出现？','组合起来像一张电影票。这是分层识别的示意图，网络实际学到的特征更复杂。'][level-1];
  break;
 }
 case 'language':return predictWords(host,action==='station');
 case 'chat':
  reply.textContent=action==='draft'?'这句给了你草稿，保留了由你发送的决定。训练时会收集许多这样的比较。':'要求是“先别发”。它还声称做了没有证据的事。再选一次。';
  break;
 case 'reason':
  reply.textContent=({early:'18:30 刚到，少了提前进场的 10 分钟。',late:'18:30 到，开场要在 18:40 或之后。19:00 场符合要求。',seats:'截图只写了时间和单价。下一步要请售票系统查询余座。'})[action];
  break;
 }
}

document.addEventListener('click',e=>{
 const b=e.target.closest('#app button');
 if(!b)return;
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
  if(item)turnEra(item,!b.closest('.eraStrip'));
 }
});
document.addEventListener('keydown',e=>{
 if(e.isComposing || e.target.tagName==='INPUT' || e.altKey || e.metaKey || e.ctrlKey || !e.target.closest?.('.aiHistory') || !['ArrowRight','ArrowLeft'].includes(e.key))return;
 e.preventDefault();
 const strip=e.target.closest('.eraStrip');
 const i=strip?Math.min(eraIndex(),aiMilestones.length-1):eraIndex();
 const item=(strip?aiMilestones:historyPages)[i+(e.key==='ArrowRight'?1:-1)];
 if(item)turnEra(item,!e.target.closest('.eraStrip'));
});
