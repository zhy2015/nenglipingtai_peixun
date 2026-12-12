// One clock for the opening, exercises, presenter cues and the run of show.
// Times are elapsed minutes from the start of the session.
const lessonPlan=[
 {id:'history',minutes:20,role:'主讲',title:'AI 怎么学会认图和接话？',
  cue:'试一句“我想你误会了”。调成绩占比时，先猜总评会升还是降。再认猫狗、换地点续写，看看哪条线索让答案变了。',
  link:'从第一站开始',path:'intro/0/history/rules'},
 {id:'movie',minutes:15,role:'主讲',title:'两张电影票，谁能加预算？',
  cue:'先挑邀请草稿，再看影院截图。点「AI 实测」读回放，核对它有没有凭空保证连座。两张票超了 5 元，等谁同意才能下单？',
  link:'进入订票情境',path:'intro/0/history/chat'},
 {id:'ad',minutes:25,role:'主讲',title:'通勤杯广告，少掉两秒怎么办？',
  cue:'请大家当编导。计划要 8 秒，工具只查到 6 秒。回到全景图找出谁提议、谁查证、谁拍板。分不清 Skill 和 MCP 时，点「郊游带什么」。',
  link:'当一回编导',path:'intro/1/practice'},
 {id:'cut',minutes:18,role:'同事演示',title:'把编导确认的 B 稿交给剪辑',
  cue:'演示同事走完两轮，停在确认处等大家表态。下载分镜表和字幕，核对第 9 秒是否一起换镜。结尾留个问题，剪辑拿到原片了吗？',
  link:'看两轮执行',path:'intro/1/loop'},
 {id:'break',minutes:10,role:'休息',title:'中场休息',
  cue:'回来后先问一句，既然能用通用助手，星邦还要自己建什么？'},
 {id:'company',minutes:30,openingMinutes:3,role:'主讲',title:'通用 Agent 已经够用，星邦还要建什么？',
  cue:'前 3 分钟讲当初为什么想自研、现在为什么用通用助手。切换“只给需求”和“接入星邦底座”，看 Skill、MCP 和知识库各补了什么。接着帮剪辑取原片、查规格、挑片、核对补图费用。',
  link:'讲建设选择',path:'intro/2/why'},
 {id:'evidence',minutes:12,role:'同事演示',title:'在星邦查一遍，给大家看依据',
  cue:'组内同事用已授权、脱敏的材料，展示一次取片回执、一条商品规格、一份挑片方法和一笔模型用量。请大家指出哪个卖点可以写。',
  link:'看星邦底座',path:'intro/2'},
 {id:'fan',minutes:20,role:'主讲',title:'换成风扇广告，自己给 AI 布置任务',
  cue:'先独立判断旧款的“续航 8 小时”能否沿用。答完打开「我的任务单」，用明天的工作写清目标、依据、交付物和要先请示的情况。',
  link:'换一单试试',path:'intro/2/practice/5'},
 {id:'discuss',minutes:30,role:'分组讨论',title:'交换任务单，找出还缺的一条信息',
  cue:'两人互读任务单，指出一处缺少的依据和一个要停下来问的决定。各组分享一处改写，最后集中答疑。',
  link:'打开任务单',action:'writeBrief'}
];
const segments=Object.fromEntries(lessonPlan.map((item,i)=>{
 const start=lessonPlan.slice(0,i).reduce((t,row)=>t+row.minutes,0);
 return [item.id,{...item,start,end:start+item.minutes,range:String(start).padStart(2,'0')+'–'+(start+item.minutes)}];
}));
const companyPracticeStart=segments.company.start+segments.company.openingMinutes;
const studyHash='#intro/0/explore',agendaHash='#intro/0/agenda';
const studyPath=hash=>hash===studyHash || /^#intro\/0\/history\/local(?:\/|$)/.test(hash);
function studyTopic(){
 if(['#intro/0/openclaw','#intro/0/timeline'].includes(location.hash)){
  return history.state?.openingReturn||studyHash;
 }
 return location.hash;
}
const trackIcon={
 live:'<rect x="3" y="3" width="18" height="13" rx="2"/><path d="M12 16v5m-4 0h8M7 12l3-3 3 2 4-4"/>',
 study:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5Z"/>'
};
function trackSwitch(){
 const choice=(kind,action,title)=>btn(
  `<svg viewBox="0 0 24 24" aria-hidden="true">${trackIcon[kind]}</svg>${title}`,action,'',`data-track-option="${kind}"`);
 return '<nav class="trackSwitch" aria-label="学习路线">'+choice('live','resumeClass','现场主线')+choice('study','explore','课后探索')+'</nav>';
}
function setTrack(study){
 const coach=$('foot').querySelector('[data-a="coach"]');
 if(coach)coach.textContent=study?'自学提示':'主讲提示';
 const step=$('foot').querySelector('.classForward');
 if(step){
  step.dataset.a=study?'resumeClass':'practice:1';
  step.textContent=study?'← 回到现场主线':'跟着做 · 进入第一部分 →';
 }
 document.querySelectorAll('[data-track-option]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.trackOption==='study')===study)));
}
function agendaButton(){
 return btn('演示分工','handoff','agendaButton','aria-haspopup="dialog"');
}
// Remember which demo the presenter entered, without changing regular diagram navigation.
let presenting=null;
function openSegment(id){
 const item=segments[id];
 if(item?.action)return action(item.action);
 if(item?.path)bringLesson('#'+item.path,id==='cut'||id==='evidence'?{presenting:id}:null);
}
function bringLesson(hash,state=null){
 if(location.hash!==hash)history.pushState(state,'',hash);
 else history.replaceState(state,'',hash);
 readHash(state);
 draw(false);
 openArchPermalink();
 const heading=$('app').querySelector('.aiHistory:not([hidden]) > div:not([hidden]) h1,.practice h1');
 if(!modal.open)heading?.focus({preventScroll:true});
}
// Some embedded readers keep hash changes but do not expose history.state.
let classBookmark='#intro/0';
function exploreCourse(){
 if(studyPath(location.hash)&&document.querySelector('.aiHistory:not([hidden])'))return;
 if(!studyPath(location.hash))classBookmark=location.hash||'#intro/0';
 bringLesson(studyHash,{classRoute:history.state?.classRoute||classBookmark});
}
function resumeClass(){
 if(!studyPath(location.hash)&&document.querySelector('.aiHistory:not([hidden])'))return;
 const before=history.state?.classRoute||classBookmark;
 bringLesson(before?.startsWith('#intro/')&&!studyPath(before)&&before!==agendaHash?before:'#intro/0');
}
function currentSegment(){
 if(presenting)return presenting;
 if(S.mode==='foundation')return 'company';
 if(S.mode==='practice')return S.plate===1?'ad':S.exercise===4?'fan':'company';
 if(S.mode!=='intro')return '';
 if(S.plate===2)return 'company';
 if(S.plate)return 'ad';
 if(studyPath(studyTopic()))return '';
 return currentEvolutionStep()||location.hash===evolutionOverviewHash||eraIndex()>=4?'movie':'history';
}
function handoff(){
 const current=currentSegment();
 const totals={};
 for(const {role,minutes} of lessonPlan)totals[role]=(totals[role]||0)+minutes;
 const rows=Object.values(segments).map(({id,range,minutes,role,title,cue,link})=>
  `<li class="planRow" data-period="${id}" ${current===id?'aria-current="step"':''}>
    <div class="planTime"><b>${range}</b><span>${minutes} 分钟</span></div>
    <div class="planContent"><h3><span>${role}</span>${title}</h3><p>${cue}</p></div>
    ${link?btn(link+' →','lesson:'+id):''}
   </li>`).join('');
 show('演示分工 · 3 小时',`<div class="lessonAgenda">
  <div class="planTotals">${Object.entries(totals).map(([who,time])=>`<span>${who} <b>${time}</b> 分钟</span>`).join('')}</div>
  <p class="planHint">时间从开讲算起。点各段的按钮，可以直接进入对应练习或演示。</p>
  <ol>${rows}</ol>
  <div class="planExtra"><p><b>选讲</b>　有时间再对照其他 AI 回答，或拆开看一次工具调用。模型排行、四个实验和详细架构留到课后。</p><div>${btn('郊游带什么 · Skill 和 MCP','exhibit:skillStructure')}${btn('课后探索 →','explore')}</div></div>
 </div>`);
}
function segmentCue(id){
 const cues={
  cut:'打开两轮执行，等编导确认 B 稿。一起核对第 9 秒的换镜点，再休息 10 分钟。',
  evidence:'请同事展示脱敏的取片回执、商品规格、挑片方法和模型用量。',
  discuss:'互换任务单，找出一条还缺的依据和一个要先问人的决定。'
 };
 const item=segments[id];
 return `<aside class="segmentCue">
  <b>接下来 · ${item.range} 分钟　${item.role}</b>
  <p>${cues[id]}</p>
  ${id==='discuss'?'':btn(item.link+' →','lesson:'+id)+btn('自学跳过演示','lesson:'+(id==='cut'?'company':'fan'))}
 </aside>`;
}
