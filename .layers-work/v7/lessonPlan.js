// One clock for the opening, exercises, presenter cues and the run of show.
// Times are elapsed minutes from the start of the session.
const lessonPlan=[
 {id:'history',minutes:20,role:'主讲',title:'AI 怎么学会认图和接话？',
  cue:'让大家先看看问题墙，带着自己想问的那句话往下听。只加一个“也”，请大家猜程序怎么接话。再猜成绩占比怎么影响总评。再认猫狗、换地点续写，看看哪条线索让答案变了。',
  link:'从问题墙开始',path:'intro/0'},
 {id:'movie',minutes:15,role:'主讲',title:'两张电影票，谁能加预算？',
  cue:'先挑邀请草稿，再看影院截图。点「AI 实测」读回放，核对它有没有凭空保证连座。两张票超了 5 元，等谁同意才能下单？',
  link:'进入订票情境',path:'intro/0/history/chat'},
 {id:'ad',minutes:25,role:'主讲',title:'通勤杯广告，少掉两秒怎么办？',
  cue:'前 3 分钟用订票讲清模型、工具和人。再当编导，计划要 8 秒，工具只查到 6 秒。回到全景图找出谁提议、谁查证、谁拍板。分不清 Skill 和 MCP 时，点「郊游带什么」。',
  link:'谁来拍板',path:'intro/1/team'},
 {id:'cut',minutes:18,role:'同事演示',title:'把编导确认的 B 稿交给剪辑',
  cue:'演示同事走完两轮，停在确认处等大家表态。下载分镜表和字幕，核对第 9 秒是否一起换镜。结尾留个问题，剪辑拿到原片了吗？',
  link:'看两轮执行',path:'intro/1/loop'},
 {id:'break',minutes:10,role:'休息',title:'中场休息',
  cue:'带着交接单回来。剪辑能看到 017，为什么还缺原片？',link:'看交接进度',path:'intro/1/pause'},
 {id:'company',minutes:30,openingMinutes:3,role:'主讲',title:'通用 Agent 已经够用，星邦还要建什么？',
  cue:'前 3 分钟讲当初为什么想自研、现在为什么用通用助手。切换“只给需求”和“接入星邦底座”，看 Skill、MCP 和知识库各补了什么。接着帮剪辑取原片、查规格、挑片、核对补图费用。',
  link:'讲建设选择',path:'intro/2/why'},
 {id:'evidence',minutes:12,role:'同事演示',title:'从打开工作台到检查交付',
  cue:'用项目批准的工作台和脱敏材料，2 分钟选账号、3 分钟交任务、3 分钟查依据、2 分钟处理权限、2 分钟核对文件和费用。未接入时用课内模拟。',
  link:'跟做一单',path:'intro/2/demo'},
 {id:'fan',minutes:20,role:'主讲',title:'验收通勤杯广告，再给风扇广告布置任务',
  cue:'先用 4 分钟验收 AI 交稿，4 分钟轮流当编导、设计、剪辑和投放。再用 12 分钟判断风扇卖点，写明天的任务单。',
  link:'先验收交稿',path:'intro/2/review'},
 {id:'discuss',minutes:30,role:'分组讨论',title:'交换任务单，找出还缺的一条信息',
  cue:'两人互读任务单，找一条缺失依据和一个审批点。分享改写并答疑，最后 3 分钟带走 AI 任务五问卡。',
  link:'进入同桌互评',path:'intro/2/discuss'}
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
 return '<nav class="trackSwitch" aria-label="学习路线">'+choice('live','resumeClass','现场主线')+choice('study','explore','课后探索')+skyPost.launcher+'</nav>';
}
function setTrack(study){
 const coach=$('foot').querySelector('[data-a="coach"]');
 if(coach)coach.textContent=study?'自学提示':'主讲提示';
 const step=$('foot').querySelector('.classForward');
 if(step){
  const movie=currentEvolutionStep()||location.hash===evolutionOverviewHash||history.state?.fromEvolutionCase;
  step.hidden=!study&&!movie;
  step.dataset.a=study?'resumeClass':'lesson:ad';
  step.textContent=study?'← 回到现场主线':'从订票到广告 · 谁拍板 →';
  const prompt=$('foot').querySelector('.nextQuestion');
  if(prompt)prompt.textContent=study||movie||atQuestionWall()?'':nextQuestion[eraIndex()]||'';
 }
 document.querySelectorAll('[data-track-option]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.trackOption==='study')===study)));
}
function agendaButton(){
 return btn('演示分工','handoff','agendaButton','aria-haspopup="dialog"');
}
// Remember which demo the presenter entered, without changing regular diagram navigation.
let presenting=null, mapReturn=null;
// A diagram can be opened on its own, from a question, or as part of a timed demo.
// Keep the route in the history entry, never in the saved learner answers.
function lessonContext(){
 return {presenting,mapReturn};
}
function practiceReturnLabel(){
 if(!mapReturn)return '';
 if(mapReturn.endsWith('/team'))return '回到角色分工';
 if(mapReturn.endsWith('/practice/5'))return '回到风扇挑战';
 if(mapReturn.startsWith('#intro/2/demo'))return '回到现场操作';
 if(mapReturn.endsWith('/why'))return '回到建设选择';
 return '回到练习第 '+(mapReturn.match(/practice\/(\d+)$/)?.[1]||1)+' 题';
}
function openSegment(id){
 const item=segments[id];
 if(item?.action)return action(item.action);
 if(item?.path)bringLesson('#'+item.path,id==='cut'?{presenting:id}:null);
}
function bringLesson(hash,state=null){
 // Keep the wall shortcut when switching roles or steps within the selected exercise.
 if(!state && history.state?.fromWall){
  const section=location.hash.match(/^#intro\/2\/(?:roles|demo)(?=\/|$)/)?.[0];
  if(section && (hash===section||hash.startsWith(section+'/')))state={fromWall:true};
 }
 if(location.hash!==hash)history.pushState(state,'',hash);
 else history.replaceState(state,'',hash);
 readHash(state);
 draw(false);
 openArchPermalink();
 const heading=$('app').querySelector('.aiHistory:not([hidden]) > div:not([hidden]) h1,.practice h1');
 if(!modal.open)heading?.focus({preventScroll:true});
}
// Some embedded readers keep hash changes but do not expose history.state.
let classBookmark={classRoute:'#intro/0'};
function exploreCourse(){
 if(studyPath(location.hash)&&document.querySelector('.aiHistory:not([hidden])'))return;
 if(!studyPath(location.hash))classBookmark={
  classRoute:location.hash||'#intro/0',
  classState:{...lessonContext(),cinema:history.state?.cinema,eraOrigin:history.state?.eraOrigin}
 };
 bringLesson(studyHash,history.state?.classRoute?history.state:classBookmark);
}
function resumeClass(){
 if(!studyPath(location.hash)&&document.querySelector('.aiHistory:not([hidden])'))return;
 const {classRoute:before,classState}=history.state?.classRoute?history.state:classBookmark;
 if(before?.startsWith('#intro/')&&!studyPath(before)&&before!==agendaHash)return bringLesson(before,classState);
 bringLesson('#intro/0');
}
function currentSegment(){
 if(S.mode==='bridge')return S.bridge==='team'?'ad':'break';
 if(presenting)return presenting;
 if(S.mode==='workshop'&&S.workshop==='demo'||mapReturn?.startsWith('#intro/2/demo'))return 'evidence';
 if(S.mode==='workshop')return ['discuss','summary'].includes(S.workshop)?'discuss':'fan';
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
  <div class="planExtra"><p><b>练习直达</b></p><div>${btn('风扇广告','workshop:practice/5')}${btn('我的任务单','writeBrief')}${btn('AI 任务五问','workshop:summary')}</div></div>
  <div class="planExtra"><p><b>选讲</b>　有时间再对照其他 AI 回答，或拆开看一次工具调用。模型排行、四个实验和详细架构留到课后。</p><div>${btn('郊游带什么 · Skill 和 MCP','exhibit:skillStructure')}${btn('课后探索 →','explore')}</div></div>
 </div>`);
}
function segmentCue(id){
 const cues={
  cut:'回到确认 B 稿之前，看助手怎么查到这 6 秒。两轮演示后核对第 9 秒的换镜点，再休息 10 分钟。',
  evidence:'从工作台发起任务，核对规格和回执。请用已授权的脱敏材料，或跟做课内样例。',
 };
 const item=segments[id];
 return `<aside class="segmentCue">
  <b>接下来 · ${item.range} 分钟　${item.role}</b>
  <p>${cues[id]}</p>
  ${btn(item.link+' →','lesson:'+id)+btn('自学跳过演示','lesson:'+(id==='cut'?'company':'fan'))}
 </aside>`;
}
