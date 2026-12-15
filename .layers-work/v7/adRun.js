// The six steps run entirely in the current dialog. No tool calls or saved state.
function showAdRun(index=0){
 const stages=[
  ['mcp','MCP','查投放','助手通过 MCP 查询昨天的广告消耗'],
  ['rag','知识库','核规格','助手检索 B 款规格表，核对能写进广告的卖点'],
  ['skill','Skill','套模板','用 commute-ad 把 15 秒分成三个镜头'],
  ['model','模型','写三稿','模型给出三条 15 秒脚本'],
  ['mcp','MCP','存飞书','助手通过 MCP 调用已授权的飞书工具'],
  ['director','编导','选一稿','你是编导，选一条交给剪辑']
 ];
 const shots=[['0–3 秒','动作开场'],['3–11 秒','展示'],['11–15 秒','收尾']];
 const scripts=[
  {id:'A',lines:[['伸手拿钥匙','喝水了吗？'],['把橙色杯子装进侧袋','这杯水，350 毫升，带在路上。'],['到工位，拧开盖','先喝一口。']]},
  {id:'B',lines:[['摸摸空侧袋','水杯带了吗？'],['回身拿杯，放进通勤包','350 毫升，刚好放进我的侧袋。'],['背上包，带上门','这回带上了。']]},
  {id:'C',lines:[['停下打字','今天喝了几口水？'],['取出杯子，放在键盘旁','我的 350 毫升通勤杯，就放手边。'],['端起杯子喝一口','这一口，算上。']]}
 ];
 const last=stages.length-1;
 let step=0,playing=false,timer,pick='';
 const saveButton='<button data-run="save">下载三条脚本 TXT</button>';
 function save(){
  const lines=['B 款通勤杯 · 15 秒广告脚本','课堂模拟 · 飞书草稿 D17 · 未发布、未投放',
   '容量依据为教学用 B 款规格表第 1 行，350 mL。',pick?'编导选中 '+pick+' 稿':'待编导审核'];
  for(const script of scripts){
   lines.push('',script.id+' 稿');
   script.lines.forEach(([action,voice],i)=>lines.push(shots[i].join('　')+'　'+action+'。口播“'+voice+'”'));
  }
  download(new Blob(['\uFEFF'+lines.join('\n')],{type:'text/plain;charset=utf-8'}),'通勤杯-三条15秒脚本-D17.txt');
 }
 function detail(at=step){
  switch(at){
   case 0:return `
    <div class="adRunPair"><div>昨日消耗第 1 名<b>A17 · 3,280 元</b></div>
     <div>原片开头<b>“出门又忘带水了？”</b></div></div>
    <p>消耗最高不代表效果最好。只借鉴开头的问句，商品信息另外核对。</p>`;
   case 1:return `
    <div class="adRunPair"><div>B 款规格表 · 第 1 行<b>容量 350 mL</b></div>
     <div>规格表查无依据<del>保温 12 小时</del></div></div>
    <p>脚本只写容量，保温时长留给商品负责人核实。</p>`;
   case 2:return `
    <div class="adRunShots">${shots.map(([time,label],i)=>`
     <div><span>${time}</span><b>${label}</b>${['摸摸空侧袋','把杯子放进包','背上包出门'][i]}</div>`).join('')}</div>
    <p>团队模板规定节奏。模型再根据素材和规格，写出不同的画面与口播。</p>`;
   case 3:return `
    <div class="adRunScripts">${shots.map(([time])=>`<b>${time}</b>`).join('')}
     ${scripts.map(({id,lines})=>`<strong>${id}</strong>`+lines.map(([action,voice],i)=>
      `<div data-time="${shots[i][0]}">${action}<span>“${voice}”</span></div>`).join('')).join('')}</div>`;
   case 4:return `
    <div class="adRunPair"><div>飞书保存回执 · 课堂模拟<button data-run="document" aria-expanded="false">打开模拟文档 D17</button></div>
     <div>同一份草稿里有<b>A、B、C 三条脚本</b></div></div>
    <div class="adRunEnd"><p>已保存，等编导选稿。未发布、未投放。</p>${saveButton}</div>`;
   case 5:return `
    <div class="adRunOptions">${scripts.map(({id,lines})=>
     `<button data-run-pick="${id}" aria-pressed="false"><b>${id} 稿</b>${lines[0][1]}</button>`).join('')}</div>
    <div class="adRunEnd"><p class="adRunReceipt" role="status"></p>${saveButton}</div>`;
  }
 }
 show('一次完整的业务任务',`
  <section class="adRun">
   <p class="adRunBrief"><b>编导</b>　查昨天消耗最高的广告，借鉴开头，按团队模板给 B 款通勤杯写三条 15 秒脚本，存飞书给我审核。</p>
   <div class="adRunTrack" role="group" aria-label="六步任务">${stages.map(([tone,role,label],i)=>
    `<button data-run-step="${i}" data-tone="${tone}"><span>${i+1} · ${role}</span>${label}</button>`).join('')}</div>
   <div class="adRunBar">
    <span>课堂模拟 · 不连接真实系统</span>
    <div><button data-run="prev">上一步</button><button data-run="play">播放</button><button data-run="next">下一步</button></div>
   </div>
   <div class="adRunDetail" aria-live="polite"></div>
  </section>`);
 const root=modal.querySelector('.adRun'),panel=root.querySelector('.adRunDetail');
 const nodes=root.querySelectorAll('[data-run-step]');
 const [prev,play,next]=root.querySelectorAll('[data-run]');
 function updateChoice(){
  root.dataset.pick=pick;
  root.querySelectorAll('[data-run-pick]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.runPick===pick));
  root.querySelector('.adRunReceipt').textContent=pick
   ?'模拟回执 · D17 选中 '+pick+' 稿。未发布、未投放。'
   :'D17 等待审核。选稿只在本次演示中生效。';
 }
 function playback(on){
  clearTimeout(timer);
  playing=on && step<last;
  root.dataset.playing=String(playing);
  play.textContent=playing?'暂停':step===last?'重播':'播放';
  if(playing)timer=setTimeout(()=>go(step+1,true),step===3?10000:5000);
 }
 function go(i,auto=false){
  step=Math.max(0,Math.min(last,i));
  root.dataset.step=step;
  nodes.forEach((b,n)=>{
   b.setAttribute('aria-current',n===step?'step':'false');
   b.classList.toggle('adRunDone',n<step);
  });
  prev.disabled=step===0;
  next.disabled=step===last;
  panel.dataset.tone=stages[step][0];
  panel.innerHTML='<h3>'+stages[step][3]+'</h3>'+detail();
  if(step===last)updateChoice();
  playback(auto);
 }
 const session=new AbortController();
 root.addEventListener('click',event=>{
  const b=event.target.closest('button');
  if(!b)return;
  if(b===prev)go(step-1);
  else if(b===next)go(step+1);
  else if(b===play){
   if(step===last){pick='';root.dataset.pick='';go(0,true)}
   else playback(!playing);
  }else if(b.dataset.runStep!==undefined)go(+b.dataset.runStep);
  else if(b.dataset.runPick){
   pick=b.dataset.runPick;
   updateChoice();
   root.querySelector('.adRunReceipt').scrollIntoView({block:'nearest'});
  }
  else if(b.dataset.run==='document'){
   playback(false);
   const preview=panel.querySelector('.adRunScripts');
   if(preview)preview.remove();
   else panel.insertAdjacentHTML('beforeend',detail(3));
   b.setAttribute('aria-expanded',String(!preview));
   b.textContent=preview?'打开模拟文档 D17':'收起模拟文档 D17';
  }
  else if(b.dataset.run==='save'){playback(false);save()}
 },{signal:session.signal});
 modal.addEventListener('keydown',event=>{
  if(event.altKey||event.ctrlKey||event.metaKey)return;
  if(['ArrowLeft','PageUp'].includes(event.key))go(step-1);
  else if(['ArrowRight','PageDown'].includes(event.key))go(step+1);
  else return;
  event.preventDefault();
 },{signal:session.signal});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)playback(false);
 },{signal:session.signal});
 // show() replaces the dialog's children without necessarily firing a close event.
 const lifecycle=new MutationObserver(()=>{
  if(modal.open && root.isConnected)return;
  playback(false);
  session.abort();
  lifecycle.disconnect();
 });
 lifecycle.observe(modal,{attributes:true,attributeFilter:['open'],childList:true});
 go(Number.isInteger(index)?index:0);
}
