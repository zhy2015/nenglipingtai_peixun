function cinemaListing(withSeats) {
 return '<table class="evTable cinemaListing" data-movie-listing><caption>'+esc(movieNight.venue)+' · 《'+esc(movieNight.film)+'》'+
  '<small>'+movieNight.day+'（周六） · '+(withSeats?'票务系统查询回执':'小林发来的截图')+'</small></caption>'+
  '<thead><tr><th scope="col">开场</th><th scope="col">每张票</th>'+(withSeats?'<th scope="col">可选连座</th>':'')+'</tr></thead><tbody>'+
  movieNight.shows.map(slot=>'<tr><th scope="row">'+cinemaTime(slot.start)+'</th><td>'+slot.price+' 元</td>'+
   (withSeats?'<td>'+esc(slot.seats)+'</td>':'')+'</tr>').join('')+'</tbody></table>';
}

function orderDraft(show) {
 return '<div class="movieOrder" data-movie-draft><div class="orderTop"><strong>'+esc(movieNight.venue)+'</strong><b>待你确认</b></div>'+
  '<p>《'+esc(movieNight.film)+'》 · 周六 '+cinemaTime(show.start)+'</p><p>'+esc(show.seats)+' · '+movieNight.people+' 张连座</p>'+
  '<p>'+cinemaTime(movieChoice.departure)+' 出门 · 两张票预算 '+movieChoice.budget+' 元</p>'+
  '<p class="moviePrice">'+show.price+' 元 × '+movieNight.people+' 张 <strong>共 '+show.price*movieNight.people+' 元</strong></p></div>';
}

function movieDelivery(show) {
 const links=movieDownloads(show).map(([label,ext,type,contents])=>
  '<a class="evFile" href="data:'+type+';charset=utf-8,'+encodeURIComponent(contents)+'" download="周六看电影-'+label+'.'+ext+'">'+
  '<strong>'+label+'</strong><span>'+ext.toUpperCase()+'</span><small>下载 ↓</small></a>').join('');
 return '<div class="movieDelivery" data-movie-receipt tabindex="-1"><div class="movieStub"><small>影院回执 · 模拟出票</small>'+
  '<strong>订单号 '+movieReceiptId(show)+'</strong><span>周六 '+cinemaTime(show.start)+' · '+esc(show.seats)+' · 2 张</span></div>'+
  '<p><b>消息回执 · 已发给小林（模拟）</b><br>'+esc(movieMeeting(show))+'</p><div class="evFiles">'+links+'</div>'+
  '<details class="movieTransfer"><summary>换成订餐，怎样知道桌子订好了？</summary>'+
  '<p>助手可以先写好订桌要求。等餐厅返回预约号、用餐时间和人数，你才有能核对的订座凭据。</p></details>'+
  '<button type="button" class="caseRelated" data-replay-movie>重新演示确认</button> '+btn('当编导 · 处理缺的 2 秒 →','practice:1','primary')+'</div>';
}

function caseArtifact(id,item,plan=moviePlan()) {
 const a=item.artifact;
 let content;
 switch(id){
 case 'writing':
  content='<p class="evDraft"><span>'+esc(a.lead)+'</span><ins>'+esc(a.continuation)+'</ins></p>';
  break;
 case 'fewshot':
  content='<table class="evExamples"><thead><tr><th>想做什么</th><th>怎么邀请</th></tr></thead><tbody>'+
   a.examples.map(([scene,line])=>'<tr><td>'+esc(scene)+'</td><td>'+esc(line)+'</td></tr>').join('')+
   '<tr class="evNewLine"><td><small>这次要写的</small>'+esc(a.input)+'</td><td>'+esc(a.answer)+'</td></tr></tbody></table>';
  break;
 case 'chat':
  content='<div class="evRevision"><p><span>第一版</span><del>'+esc(a.before)+'</del></p><p><span>改口气后</span><ins>'+esc(a.after)+'</ins></p></div>';
  break;
 case 'vision':
  content=cinemaListing(false)+'<p class="evSelect"><b>读图结果</b><span>18:30 场每张 35 元，19:00 场每张 40 元。截图里只写了时间和票价。</span></p>';
  break;
 case 'call':
 case 'mcp':
 case 'skill':
  content='<dl class="evRecord">'+a.fields.map(([key,value])=>
   '<div><dt>'+esc(key)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>';
  break;
 case 'tool':
  content=cinemaListing(true);
  break;
 case 'reason':
  content='<dl class="evRecord" data-movie-calculation><div><dt>到影院</dt><dd>'+cinemaTime(plan.departure)+' 出门，加 20 分钟路程，'+cinemaTime(plan.arrival)+' 到。</dd></div>'+
   '<div><dt>最早可看</dt><dd>至少要提前 10 分钟到，所以开场要在 '+cinemaTime(plan.earliest)+' 或之后。</dd></div>'+
   '<div><dt>两张票预算</dt><dd>'+plan.budget+' 元。</dd></div><div><dt>挑场次</dt><dd>'+esc(departureOutcome(plan))+'</dd></div></dl>';
  break;
 case 'booking':
 case 'openclaw':
  if(plan.overBudget){
   content='<div class="moviePause" data-movie-paused><strong>先停下来，晚场要 80 元，超过预算 5 元</strong><p>你 18:30 才到，早场已开演。提前出门或调高预算后，请重新核对订单。</p>'+
    '<button type="button" class="caseRelated" data-change-departure>调整出门时间或预算 ↑</button></div>';
  }else if(!plan.show){
   content='<div class="moviePause" data-movie-paused><strong>先停下来，两场都不合适</strong><p>'+cinemaTime(plan.arrival)+
    ' 才能到，最早可看 '+cinemaTime(plan.earliest)+' 开场的电影。助手没有选座、订票或通知小林。</p>'+
    '<button type="button" class="caseRelated" data-change-departure>换个出门时间 ↑</button></div>';
  }else if(id==='booking'){
   content=orderDraft(plan.show)+'<p class="evSelect"><b>当前结果</b><span>页面填好了，你还要核对并决定要不要订。</span></p>';
  }else if(movieChoice.confirmed){
   content=movieDelivery(plan.show);
  }else{
   content=orderDraft(plan.show)+'<div class="movieApproval" data-movie-approval><p>你点头后，助手会模拟订这两张票，并把集合消息发给小林。</p>'+
    '<button type="button" data-confirm-movie>确认模拟订票并通知小林</button></div>';
  }
  break;
 }
 return '<figure class="evEvidence" data-case-artifact><figcaption>'+esc(item.caption)+'</figcaption>'+content+'</figure>';
}

function caseHistory(item) {
 const label=item===evolutionSteps.tool?'工具的早期用例':'发布背景与出处';
 return '<details class="evHistory" data-case-history><summary>'+label+' · <time datetime="'+item.date+'">'+item.date+'</time></summary><p>'+esc(item.fact)+'</p><div>'+
  item.refs.map(key=>introSource(...evolutionSources[key])).join(' ')+'</div></details>';
}

function inlineNavigation(id) {
 const years=evolutionYears.some(item=>item.id===id);
 const cards=years?evolutionYears:scheduleConcepts;
 const index=cards.findIndex(item=>item.id===id);
 function neighbor(card,previous){
  if(!card)return '';
  const label=years?evolutionSteps[card.id].date.slice(0,4)+' 年':card.name;
  return '<button type="button" data-case-nav="'+card.id+'">'+(previous?'← ':'')+esc(label)+(previous?'':' →')+'</button>';
 }
 return '<nav class="evInlineNav" aria-label="'+(years?'按年份翻阅':'查看相邻分工')+'">'+
  neighbor(cards[index-1],true)+'<button type="button" data-case-collapse>收起案例 ↑</button>'+neighbor(cards[index+1],false)+'</nav>';
}

function caseNavigation(id) {
 const steps=['writing','fewshot','chat'],position=steps.indexOf(id);
 function link(target,label,side) {
  return '<button type="button" data-case-nav="'+target+'" class="evReadLink '+side+'"><small>'+label+'</small><strong>'+esc(evolutionSteps[target].action)+'</strong></button>';
 }
 return '<nav class="evCaseNav" aria-label="按时间阅读案例">'+
  (position>0?link(steps[position-1],'← 上一个案例','evPrev'):'')+
  '<span class="evPageCount">'+(position+1)+' / 2</span>'+
  link(steps[position+1],id==='fewshot'?'接着看对话邀请 →':'下一个案例 →','evNext')+'</nav>';
}

function currentEvolutionStep(){
 const match=/^#intro\/0\/evolution\/([a-z]+)$/.exec(location.hash);
 if(!match)return null;
 const id=match[1]==='coding'?'booking':match[1];
 return Object.hasOwn(evolutionSteps,id)?id:null;
}

function evolutionReturnHash(){
 return evolutionOverviewHash;
}

function setInlineCase(button,expanded) {
 const panel=document.getElementById(button.getAttribute('aria-controls'));
 button.setAttribute('aria-expanded',String(expanded));
 panel.hidden=!expanded;
 if(!expanded)panel.replaceChildren();
 return panel;
}

function collapseEvolutionCase(button) {
 setInlineCase(button,false);
 if(currentEvolutionStep())history.pushState(cinemaState(),'',evolutionReturnHash());
 button.focus({preventScroll:true});
 button.scrollIntoView({block:'nearest'});
}

function openEvolutionDetail(id,opener,restore=false) {
 const item=evolutionSteps[id];
 if(!item||!opener)return;
 const previous=document.querySelector('.openingDemo [data-evolution-step][aria-expanded="true"]');
 if(previous && previous!==opener)setInlineCase(previous,false);
 if(modal.open)modal.close();
 const hash='#intro/0/evolution/'+id;
 const fold=opener.closest('details');
 if(fold)fold.open=true;
 if(location.hash==='#intro/0/evolution/coding' && id==='booking')history.replaceState(history.state,'',hash);
 if(opener.hasAttribute('aria-controls')){
  if(!restore && location.hash!==hash)history.pushState({...cinemaState(),evolutionReturn:evolutionReturnHash()},'',hash);
  const panel=setInlineCase(opener,true);
  let more='';
  if(id==='vision')more='<button type="button" class="caseRelated" data-case-nav="call">看助手怎么查影院余座 →</button>';
  if(id==='openclaw')more='<a class="caseRelated" href="#intro/0/openclaw" data-evolution-claw>看 OpenClaw 架构图 →</a>';
  panel.innerHTML='<article class="evInlineReader" data-evolution-detail="'+id+'" tabindex="-1">'+
   '<p class="evByline">'+esc(item.name)+' · 你对助手说 · 课堂模拟</p><h3 class="evSpokenRequest" data-case-request><q>'+esc(item.request)+'</q></h3>'+
   caseArtifact(id,item)+'<p class="evOutcome">'+esc(item.body)+'</p>'+more+caseHistory(item)+inlineNavigation(id)+'</article>';
  panel.firstElementChild.focus({preventScroll:true});
  panel.scrollIntoView({block:'start'});
  return;
 }
 opener.focus({preventScroll:true});
 if(location.hash!==hash)history.replaceState({...cinemaState(),evolutionReturn:evolutionReturnHash()},'',hash);
 show(esc(item.name)+' <span class="evHeaderDate">'+item.date.slice(0,7)+'</span>',
  '<article class="evReader" data-evolution-detail="'+id+'"><p class="evByline">约朋友看电影 · 课堂模拟</p>'+
  '<h3 id="evCaseTitle" tabindex="-1">'+esc(item.question)+'</h3>'+
  '<blockquote class="evBrief" data-case-request><cite>'+esc(item.speaker)+'</cite><q>'+esc(item.request)+'</q></blockquote>'+
  caseArtifact(id,item)+'<p class="evOutcome">'+esc(item.body)+'</p>'+caseHistory(item)+caseNavigation(id)+'</article>');
 modal.setAttribute('aria-labelledby','evCaseTitle');
 modal.querySelector('#evCaseTitle').focus({preventScroll:true});
}

function refreshMoviePlan(map) {
 const plan=moviePlan();
 $('printArea').replaceChildren();
 for(const button of map.querySelectorAll('[data-movie-departure]')){
  button.setAttribute('aria-pressed',String(Number(button.dataset.movieDeparture)===plan.departure));
 }
 for(const button of map.querySelectorAll('[data-movie-budget]')){
  button.setAttribute('aria-pressed',String(Number(button.dataset.movieBudget)===plan.budget));
 }
 map.querySelector('[data-movie-outcome]').textContent=departureOutcome(plan);
 for(const year of evolutionYears){
  map.querySelector('[data-evolution-preview="'+year.id+'"]').innerHTML=yearResult(year,plan);
 }
 const detail=map.querySelector('[data-evolution-detail]');
 if(detail){
  const id=detail.dataset.evolutionDetail;
  detail.querySelector('[data-case-artifact]').outerHTML=caseArtifact(id,evolutionSteps[id],plan);
 }
}

document.addEventListener('click',event=>{
 const target=event.target;
 const map=target.closest('.openingDemo [data-evolution-map]');
 const budget=target.closest('[data-movie-budget]');
 if(map && budget){
  const limit=Number(budget.dataset.movieBudget);
  if(limit!==movieChoice.budget && [75,80].includes(limit)){
   movieChoice.budget=limit;
   movieChoice.confirmed=false;
   history.replaceState({...history.state,...cinemaState()},'');
   refreshMoviePlan(map);
  }
  return;
 }
 const departure=target.closest('[data-movie-departure]');
 if(map && departure){
  const time=Number(departure.dataset.movieDeparture);
  if(time!==movieChoice.departure && movieNight.departures.includes(time)){
   movieChoice.departure=time;
   movieChoice.confirmed=false;
   history.replaceState({...history.state,...cinemaState()},'');
   refreshMoviePlan(map);
  }
  return;
 }
 if(map && target.closest('[data-change-departure]')){
  const selected=map.querySelector('[data-movie-departure][aria-pressed="true"]');
  selected.focus({preventScroll:true});
  selected.scrollIntoView({block:'center'});
  return;
 }
 if(map && target.closest('[data-confirm-movie]')){
  if(moviePlan().show && !movieChoice.confirmed){
   movieChoice.confirmed=true;
   refreshMoviePlan(map);
   map.querySelector('[data-movie-receipt]').focus();
  }
  return;
 }
 if(map && target.closest('[data-replay-movie]')){
  movieChoice.confirmed=false;
  refreshMoviePlan(map);
  map.querySelector('[data-confirm-movie]').focus();
  return;
 }
 const collapse=target.closest('[data-case-collapse]');
 if(collapse)return collapseEvolutionCase(collapse.closest('[data-evolution-card]').querySelector('[data-evolution-step]'));
 const caseLink=target.closest('[data-case-nav]');
 if(caseLink)return openEvolutionDetail(caseLink.dataset.caseNav,document.querySelector('.openingDemo [data-evolution-step="'+caseLink.dataset.caseNav+'"]'));
 const entry=target.closest('.openingDemo [data-evolution-step]');
 if(entry){
  if(entry.getAttribute('aria-expanded')==='true')return collapseEvolutionCase(entry);
  return openEvolutionDetail(entry.dataset.evolutionStep,entry);
 }
});

// Folding the optional vocabulary also closes its case and keeps the share link in sync.
document.addEventListener('toggle',event=>{
 const fold=event.target;
 if(!fold.matches?.('.openingDemo [data-movie-glossary]') || fold.open)return;
 const active=fold.querySelector('[data-evolution-step][aria-expanded="true"]');
 if(active){
  setInlineCase(active,false);
  if(currentEvolutionStep()===active.dataset.evolutionStep)history.pushState(cinemaState(),'',evolutionReturnHash());
 }
},true);
