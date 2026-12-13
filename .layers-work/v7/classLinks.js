// The same job moves from a proposed plan to a hand-off. A preview never counts as the original.
function cupTrack(phase){
 const labels=['交需求','定分镜','取原片','剪成片','验收'];
 return '<ol class="cupTrack" aria-label="通勤杯交付进度">'+labels.map((label,i)=>{
  const done=i<phase,active=i===phase;
  return `<li ${active?'aria-current="step"':''} class="${done?'done':''}"><span>${done?'✓':i+1}</span>${active&&i===2?'待取原片':label}</li>`;
 }).join('')+'</ol>';
}
function cupCheckpoint(){
 if(S.plate===2)return 2;
 return S.exercise===0&&!practiceSolved()?0:S.exercise===2||S.exercise===1&&practiceSolved()?2:1;
}
function pausePage(){
 const rows=[
  ['分镜表','已交','拿杯 3 秒，装包 6 秒，落杯 6 秒。'],
  ['字幕','已交','第 9 秒和分镜一起切到工位。'],
  ['017 原片','等授权','只能预览，剪辑还不能下载。'],
  ['15 秒成片','未完成','还要取片、剪辑、导出，再交给人验收。']
 ];
 return `<section class="frame practice classPause" data-practice="1">
  <div class="practiceTop"><b>通勤杯广告 · 中场休息 10 分钟</b><span>现场主线　78–88 分钟</span></div>
  <h1 tabindex="-1">剪辑说“收到两份文件”，就能交片了吗？</h1>
  ${cupTrack(2)}
  <div class="practiceWork">
   <div><div class="pausePhoto">${picBox(1)}<b>017　/　地铁装包　·　教学预览</b></div></div>
   <div class="handoverState">${rows.map(([name,state,detail])=>`<div><b>${name}</b><strong>${state}</strong><p>${detail}</p></div>`).join('')}</div>
  </div>
  <p class="returnQuestion"><b>休息回来想一想</b>　分镜和字幕都有了。要让助手帮剪辑取原片，它还缺什么？</p>
 </section>`;
}
const teamRoles=[
 ['模型','想办法','算出 19 点那场赶得上，提议查连座和票价。','想找 8 秒装包镜头，提议先查素材库。'],
 ['工具','查事实','查售票系统，两张连座共 80 元。','查素材库，017 只有 6 秒，只能预览。'],
 ['人','做决定','你决定是否把预算从 75 元调到 80 元。','差 2 秒，编导决定能否改分镜。花钱另问。']
];
const teamSupport=[
 ['上下文','这次判断能用的线索','18:10 出门，最多 75 元。','总长 15 秒，原计划装包占 8 秒。'],
 ['Skill','下回能照做的步骤','查时间、查连座、算总价，再等确认。','按挑片清单看场景、动作、画幅和时长。'],
 ['MCP','工作台和工具传消息的一种约定','约定怎么问场次、收余座信息。','约定怎么发镜头编号、收时长结果。'],
 ['Harness','安排执行、等人批准的程序','安排查票，超预算就停下来。','调工具查时长，等编导定稿后再导出。']
];
let teamAd=false,teamFocus=-1;
function teamPage(){
 const side=teamAd?3:2;
 const example=teamFocus<0?'先记住三个分工。再点一个词，看看工作台怎样帮它们配合。':teamSupport[teamFocus][1]+'。'+teamSupport[teamFocus][side];
 return `<section class="frame practice teamPage" data-practice="1">
  <div class="practiceTop"><b>第一部分 · 用订票认识 Agent</b><span>现场主线　35–38 分钟</span></div>
  <h1 tabindex="-1">多花 5 元要问你，少了 2 秒要问谁？</h1>
  <p class="practiceLead">Agent 是能按目标办事的 AI 助手。它用模型想办法，按权限用工具查证，重要决定交给你。</p>
  <div class="teamSwitch">${['订电影票','换成通勤杯广告'].map((t,i)=>btn(t,'teamCase:'+i,'','aria-pressed="'+(i===Number(teamAd))+'"')).join('')}</div>
  <div class="teamRoles" aria-live="polite">${teamRoles.map((r,i)=>`<section><span>0${i+1}</span><h2>${r[0]}　${r[1]}</h2><p>${r[side]}</p></section>`).join('')}</div>
  <div class="teamMore"><div>${teamSupport.map((r,i)=>btn(r[0],'teamDetail:'+i,'','aria-pressed="'+(teamFocus===i)+'"')).join('')}</div><p aria-live="polite">${example}</p></div>
 </section>`;
}
function classLinkFoot(){
 const pause=S.bridge==='pause';
 return '<div class="practiceNav">'+(pause?agendaButton():btn('看 Agent 全景图','teamMap'))+'</div><div class="practiceNav">'+
 btn(pause?'← 回交接单':'← 订票','prev')+btn(pause?'为什么建底座 →':'当编导 →','next','primary')+'</div>';
}
function turnLink(forward){
 if(S.bridge==='pause')return bringLesson(forward?'#intro/2/why':'#intro/1/practice/3');
 return bringLesson(forward?'#intro/1/practice':'#intro/0/history/agent');
}
function updateTeam(op,b){
 if(op==='teamCase')teamAd=b==='1';
 else teamFocus=teamFocus===Number(b)?-1:Number(b);
 $('app').innerHTML=teamPage();
 $('app').querySelector('[data-a="'+op+':'+b+'"]').focus({preventScroll:true});
 if(teamFocus>=0)$('app').querySelector('.teamMore').scrollIntoView({block:'nearest'});
}
