const skillRunSteps = [
 {tab:'接到需求', title:'编导把一单广告交给工作台', from:'编导', to:'工作台', item:'广告需求',
  line:'“给橙色 B 款通勤杯做一条 15 秒短片。想先看看开头，再给剪辑分镜表和字幕。”',
  evidence:'本单需求', kind:'任务单', read:()=>'商品　橙色 B 款通勤杯\n成片　15 秒，先比较开场口播\n交付　分镜表 CSV、字幕 SRT'},
 {tab:'匹配技能', title:'模型先看简介，挑出适用的方法', from:'工作台', to:'模型', item:'技能简介',
  line:'工作台把可用技能的名称和简介交给模型。模型看到“15 秒”“比较口播”“分镜表和 SRT”，选中 commute-ad。',
  evidence:'SKILL.md · 文件开头', kind:'技能索引', read:()=>specimenFiles['SKILL.md'].split('---')[1].trim()},
 {tab:'读说明', title:'工作台读取正文，模型按说明安排工作', from:'技能目录', to:'模型', item:'SKILL.md 正文',
  line:'正文交代了先核商品事实、怎样写口播，以及什么时候等编导选稿。此时才用到这几条具体规则。',
  evidence:'SKILL.md · 选稿规则', kind:'原文', read:()=>specimenFiles['SKILL.md'].split('\n').find(line=>line.startsWith('2. '))},
 {tab:'取资料', title:'写台词时查事实，排镜头时读模板', from:'参考资料与模板', to:'工作台', item:'规格与三镜配时',
  line:'工作台按说明读取当前商品的参考资料和三镜模板。模型可以写“350 毫升”，旧广告的保温时长留给编导核实。',
  evidence:'references/style.md · assets/shots.csv', kind:'文件摘录', read:()=>{
   const fact=specimenFiles['references/style.md'].split('\n').find(line=>line.includes('B 款规格表第 1 行'));
   const shots=specimenFiles['assets/shots.csv'].trim().split(/\r?\n/).slice(1);
   return fact.split('|')[1].trim()+'\n\n'+shots.map(line=>{
    const [start,end,picture]=line.split(',');
    return start+'–'+end+' 秒　'+picture;
   }).join('\n');
  }},
 {tab:'选开场', title:'编导先看哪个开场？', from:'工作台', to:'编导', item:'两句候选开场',
  line:'两版都用“到工位，先喝口水。”收尾。你可以替课堂里的编导挑一句。连续播放时，演示会按标出的首看版本继续。',
  evidence:'assets/openings.txt · 开场候选', kind:'课堂选稿示范'},
 {tab:'写文件', title:'工作台调用本地 Python 脚本', from:'工作台', to:'本地程序', item:'写文件请求',
  line:'本例假设任务目录已获写入权限。Python 组合 3 个开场和 2 个收尾，逐版写出分镜、字幕、版本索引和待核清单。',
  evidence:'scripts/build.py', kind:'命令示意', read:()=>'python3 scripts/build.py\n\n输入　assets/\n输出　output/　6 份分镜表、6 份字幕\n　　　 summary.csv、review.csv'},
 {tab:'核对交付', title:'剪辑打开首看版本，核对三镜时间', from:'本地草稿', to:'剪辑', item:'分镜表与字幕',
  line:'打开同名 CSV 和 SRT。这份技能包按模板给玄关 3 秒、装包 8 秒、工位 4 秒。末条字幕在第 15 秒结束。“保温 12 小时”留在 review.csv，等编导核实。',
  kind:'包内原件'}
];
const skillRunSamplePick='A1-B1';

function skillRunOutput(name){
 const bytes=Uint8Array.from(atob(files[name]),char=>char.charCodeAt(0));
 return new TextDecoder().decode(bytes).trim();
}

function skillRunScene(index,picked){
 const step=skillRunSteps[index];
 let evidence=step.evidence, body;
 if(index===4){
  const choices=['A1-B1','A3-B1'].map(version=>{
   const opening=skillRunOutput(version+'.srt').split(/\r?\n/)[2];
   const featured=version===(picked||skillRunSamplePick);
   return '<button type="button" data-skr-pick="'+version+'" aria-pressed="'+(picked===version)+'"><b>'+version+'</b><span>'+esc(opening)+'</span><em>'+(featured?'示范首看 · 用这句 →':'改用这句 →')+'</em></button>';
  }).join('');
  body='<div class="sk-run-choices">'+choices+'</div>';
 }else if(index===6){
  evidence='output/'+picked+'.srt';
  body='<pre>'+esc(skillRunOutput(picked+'.srt'))+'</pre>';
 }else{
  body='<pre>'+esc(step.read())+'</pre>';
 }
 return '<div class="sk-run-caption"><span>教学模拟</span><span>'+String(index+1).padStart(2,'0')+' / 07</span></div>'+
  '<h3 tabindex="-1">'+esc(step.title)+'</h3><div class="sk-run-flow" aria-label="'+esc(step.from+'把'+step.item+'交给'+step.to)+'">'+
  '<b>'+esc(step.from)+'</b><span class="sk-run-wire"><span>'+esc(step.item)+'</span><i class="sk-run-packet" aria-hidden="true"></i></span><b>'+esc(step.to)+'</b></div>'+
  '<p class="sk-run-copy">'+esc(step.line)+'</p><div class="sk-run-proof"><div><span>'+esc(step.kind)+'</span><code>'+esc(evidence)+'</code></div>'+body+'</div>';
}

function renderSkillRun(){
 const steps=skillRunSteps.map((step,i)=>'<button type="button" data-skr-step="'+i+'"'+(i===0?' aria-current="step"':'')+'>'+step.tab+'</button>').join('');
 return '<section class="sk-run" data-step="0" data-playing="false" data-picked="" aria-label="Skill 执行过程">'+
  '<nav class="sk-run-steps" aria-label="选择演示步骤">'+steps+'</nav>'+
  '<div class="sk-run-scene">'+skillRunScene(0,'')+'</div>'+
  '<div class="sk-run-controls"><button type="button" data-skr-action="play">播放过程</button>'+
  '<button type="button" data-skr-action="prev" disabled>上一步</button><button type="button" data-skr-action="next">下一步</button>'+
  '<span class="sk-run-status" role="status">1 / 7 · 接到需求</span></div></section>';
}

function mountSkillRun(root){
 const run=root.matches('.sk-run')?root:root.querySelector('.sk-run');
 const scene=run.querySelector('.sk-run-scene');
 const play=run.querySelector('[data-skr-action="play"]'),prev=run.querySelector('[data-skr-action="prev"]'),next=run.querySelector('[data-skr-action="next"]');
 const status=run.querySelector('.sk-run-status'), jumps=[...run.querySelectorAll('[data-skr-step]')];
 const modal=run.closest('dialog');
 const gate=4, last=skillRunSteps.length-1;
 let index=0, picked='', playing=false, timer=null;

 function updateControls(){
  run.dataset.playing=String(playing);
  run.dataset.step=String(index);
  run.dataset.picked=picked;
  play.textContent=index===last?'重新播放':playing?'暂停':'播放过程';
  prev.disabled=index===0;
  next.disabled=index===last;
  next.textContent=index===gate?'下一步 · '+(picked||skillRunSamplePick):'下一步';
  status.textContent=(index+1)+' / '+skillRunSteps.length+' · '+skillRunSteps[index].tab;
  jumps.forEach((button,i)=>{
   if(i===index)button.setAttribute('aria-current','step');
   else button.removeAttribute('aria-current');
  });
 }
 function pause(){
  clearTimeout(timer);
  timer=null;
  playing=false;
  updateControls();
 }
 function schedule(){
  clearTimeout(timer);
  if(!playing)return;
  timer=setTimeout(()=>{
   if(document.hidden||!run.isConnected||run.getClientRects().length===0 || (modal&&!modal.open))pause();
   else move(index+1);
  },5200);
 }
 function move(target){
  if(target<0||target>last)return;
  if(target>gate&&!picked)picked=skillRunSamplePick;
  index=target;
  scene.innerHTML=skillRunScene(index,picked);
  if(index===last)pause();
  else{updateControls();schedule()}
 }
 function click(event){
  const button=event.target.closest('button');
  if(!button||!run.contains(button)||button.disabled)return;
  if(button.hasAttribute('data-skr-pick')){
   picked=button.dataset.skrPick;
   move(gate+1);
   scene.querySelector('h3').focus({preventScroll:true});
   return;
  }
  if(button.dataset.skrAction==='play'){
   if(playing){pause();return}
   if(index===last){picked='';move(0)}
   playing=true;
   updateControls();
   schedule();
   return;
  }
  pause();
  if(button.hasAttribute('data-skr-step'))move(Number(button.dataset.skrStep));
  else if(button.dataset.skrAction==='next')move(index+1);
  else if(button.dataset.skrAction==='prev')move(index-1);
 }
 const onHide=()=>{if(document.hidden)pause()};
 run.addEventListener('click',click);
 root.addEventListener('skillviewhide',pause);
 document.addEventListener('visibilitychange',onHide);
 modal?.addEventListener('close',pause);
 return ()=>{
  pause();
  run.removeEventListener('click',click);
  root.removeEventListener('skillviewhide',pause);
  document.removeEventListener('visibilitychange',onHide);
  modal?.removeEventListener('close',pause);
 };
}
