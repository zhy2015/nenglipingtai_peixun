// Two views of one classroom exercise. Weather replies are fixtures, never network requests.
const outingForecasts=[
 {city:'杭州',weather:'rain',reply:'小雨'},
 {city:'南京',weather:'sun',reply:'晴天'},
 {city:'苏州',weather:'missing',reply:'没有收到预报'}
];
const outingIcons={
 rain:'<path d="M3 14C3 7 8 4 14 4s11 3 11 10l-4-1-3 1-4-1-4 1-3-1-4 1ZM14 2v2m0 9v10a3 3 0 0 0 6 0M10 14c0-5 1-8 4-10 3 2 4 5 4 10"/>',
 sun:'<path d="M4 17v-3a9 9 0 0 1 18 0v3m-18 0c4-2 11-3 18 0l4 3c-4 3-8 2-13 0l-9-3ZM13 5c-3 3-4 6-4 10m3-11h2"/>',
 missing:'<circle cx="11" cy="11" r="8"/><path d="m17 17 8 8M9 9a2.3 2.3 0 1 1 3.8 1.8L11 12m0 2.5h.01"/>'
};
function outingLandscape(weather){
 const rain=weather==='rain',sun=weather==='sun';
 const sky=sun?'#ffe5ae':rain?'#c0ddeb':'#e0e9eb';
 const tree='<path d="M0 0v34" stroke="#734328" stroke-width="4"/><path d="M0-31-19 7h10l-14 19H22L10 7h8Z" fill="#164f45"/>';
 return `<svg viewBox="0 0 380 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <rect width="380" height="190" fill="${sky}"/>
  ${sun?'<circle cx="294" cy="64" r="35" fill="#f69b37"/><circle cx="294" cy="64" r="43" stroke="#fff6d8" stroke-width="3" fill="none"/>':''}
  <g fill="${rain?'#799fb5':'white'}"><path d="M28 55q3-19 22-17c9-25 42-22 47 0q19-7 26 17Z"/>
   <path transform="translate(${sun?86:200} -2)" d="M20 61q5-28 31-24c6-29 52-39 62 0q22-5 31 24Z"/></g>
  <path fill="#78a8a0" d="M0 122 76 74l21 13 46-28 102 66 93-43 42 24v84H0Z"/>
  <path fill="#518e79" d="M0 100q74-9 157 26l60-28q17-10 44 4l119 43v45H0Z"/>
  <path fill="#bdd89b" d="M0 133q150-38 380 35v22H0Z"/>
  <path fill="#f9edc0" d="M148 119c-107 13 125 30 12 71h73c55-45-151-57-70-71Z"/>
  <path fill="#42825d" d="M380 115q-89 3-166 40l166 30Z"/>
  <g transform="translate(53 118)">${tree}</g><g transform="translate(92 128) scale(.65)">${tree}</g>
  <g transform="translate(345 122) scale(1.5)">${tree}</g>
  <g transform="translate(288 116)"><path d="m-60 41 30-50L4 41Z" fill="#ffca65"/><path d="M-30-9 0-6l30 47H4Z" fill="#dd763d"/><path d="m-45 41 15-26 16 26Z" fill="#70442e"/></g>
  ${rain?'<g stroke="#f8fdff" stroke-width="2.7" stroke-linecap="round">'+Array.from({length:32},(_,i)=>`<path d="M${(i*59)%380} ${60+(i*29)%106}l-4 10"/>`).join('')+'</g>':''}
 </svg>`;
}
// The transfer check uses the film the class has already seen.
const clipRoles=[
 {name:'Skill',question:'团队希望 AI 每次都先看动作，再核对时长。可以把这套做法写成什么？',reason:'Skill 能保存反复使用的做法，和班长的郊游清单一样。'},
 {name:'MCP',question:'工作台和素材服务按同一种协议发请求、收结果。本例用的协议叫什么？',reason:'MCP 约定两边怎样收发消息。用它可以接天气服务，也可以接素材服务。'},
 {name:'素材工具',question:'工作台显示“017 号镜头长 6 秒”。这个数字是谁读文件量出来的？',reason:'素材工具读取文件，量出时长。和天气服务提供预报是同一个道理。'}
];
function clipRoleCheck(){
 return `<details class="outingCheck">
   <summary>换成剪辑，你能分清这三件事吗？</summary>
   ${clipRoles.map(({question},i)=>`<div class="outingQuestion" data-role-check="${i}">
    <p id="clip-check-${i}">${i+1}. ${question}</p>
    <div role="group" aria-labelledby="clip-check-${i}">${clipRoles.map(({name},j)=>`<button type="button" data-role-answer="${j}" aria-pressed="false">${name}</button>`).join('')}</div>
    <p role="status"></p>
   </div>`).join('')}
  </details>`;
}
function showOuting(initial){
 const picker=(key,labels)=>labels.map((label,i)=>`<button type="button" data-${key}="${i}">${label}</button>`).join('');
 const choices=['带雨伞','带帽子','先查天气'].map((label,i)=>{
  const icon=outingIcons[outingForecasts[i].weather];
  return `<button type="button" data-pack="${i}"><svg viewBox="0 0 28 28" aria-hidden="true">${icon}</svg>${label}</button>`;
 }).join('');
 show('郊游带伞还是带帽子？',`<section class="outingLab">
  <nav aria-label="郊游的两个问题">
   <button type="button" data-outing="skill"><b>Skill</b> 怎么选</button>
   <button type="button" data-outing="mcp"><b>MCP</b> 怎么查</button>
   <span>课堂模拟</span>
  </nav>
  <div class="outingTask">
   <figure class="outingScene">
    <div class="outingPicture"></div>
    <figcaption><span data-report-source></span><strong data-report aria-live="polite"></strong></figcaption>
    <div class="outingPick" data-given role="group" aria-label="换一份已知条件">${picker('forecast',['小雨','晴天','没给预报'])}</div>
    <div class="outingPick" data-cities role="group" aria-label="换一个目的地">${picker('city',outingForecasts.map(c=>c.city))}</div>
   </figure>
   <div class="outingLesson" data-how="skill">
    <h3>班长写了一份郊游清单</h3>
    <p>下雨带伞，晴天带帽子。没给预报，先查天气。</p>
    <p>把这套做法写成一份 <b>Skill（技能）</b>，AI 助手下次遇到同样的任务，还能照着做。</p>
    <h4>按这份清单，你会怎么提醒全班？</h4>
    <div class="outingPacks" role="group" aria-label="选择提醒">${choices}</div>
    <div class="outingFeedback" role="status" data-reminder></div>
   </div>
   <div class="outingLesson" data-how="mcp" hidden>
    <h3>没给预报，AI 去哪儿查？</h3>
    <p><b>MCP</b> 是 AI 工作台连接外部服务的一种通用协议。这里，天气工具要求填城市和日期。工作台按约定发出查询，接收结果。</p>
    <div class="outingRoute">
     <b>AI 工作台</b><div><span data-request></span><i aria-hidden="true"></i><span data-reply></span></div><b>天气服务</b>
    </div>
    <button type="button" class="outingQuery" data-query></button>
    <div class="outingFeedback" role="status" data-result></div>
   </div>
  </div>
  <div class="outingBridge">
   ${clipRoleCheck()}
   <button type="button" data-swap></button>
  </div>
  <div class="outingNotes">
   <span>天气为虚构数据，查询不联网</span>
   <div>${introSource('Agent Skills 官方说明','https://agentskills.io/home')} ${introSource('MCP 官方天气示例','https://modelcontextprotocol.io/docs/develop/build-server')}</div>
  </div>
 </section>`);
 const lab=modal.querySelector('.outingLab'),find=s=>lab.querySelector(s);
 let view=initial,given=0,city=0,queried=false,answer=null,fromService=false;
 const press=(key,n)=>lab.querySelectorAll('[data-'+key+']').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset[key]===String(n))));
 function paint(){
  const skill=view==='skill',place=outingForecasts[city],data=skill?outingForecasts[given]:queried?place:null;
  lab.dataset.view=view;
  press('outing',view);
  find('[data-how="skill"]').hidden=!skill;
  find('[data-how="mcp"]').hidden=skill;
  find('[data-given]').hidden=!skill;
  find('[data-cities]').hidden=skill;
  find('.outingPicture').innerHTML=outingLandscape(data?.weather);
  find('[data-report-source]').textContent=skill&&!fromService?'明天的预报':place.city+' · 明天';
  find('[data-report]').textContent=!data?'还没查':skill&&given===2&&!fromService?'没给预报':data.reply;
  press('forecast',given);press('city',city);press('pack',answer);
  const response=find('[data-reminder]');
  response.dataset.retry=String(answer!==null&&answer!==given);
  const reasons=['预报有雨，按清单提醒大家带伞。','预报是晴天，按同一份清单提醒大家带帽子。','没有天气信息，先查预报，再决定带什么。'];
  const hints=['预报说有小雨，清单上雨天对应哪一件？','已经知道是晴天了，再看一眼晴天那条。','没给预报，既可能晴也可能下雨。先弄清哪件事？'];
  const prompt=fromService
   ? (given===2?'刚才没查到预报，能直接判断晴雨吗？':'刚查到的预报已填好。试着按原来的清单选一次。')
   : '先选一次，再换个天气试试同一份清单。';
  response.textContent=answer===null?prompt:answer===given?'选对了。'+reasons[given]:hints[given];
  find('[data-request]').textContent='问　'+place.city+' · 明天';
  find('[data-reply]').textContent=!queried?'等待查询':city===2?'未收到回复':'回　'+place.reply;
  find('.outingRoute').dataset.sent=String(queried&&city!==2);
  find('[data-query]').textContent=(queried?'再查一次':'模拟查询')+' · '+place.city+'明天的天气';
  find('[data-result]').textContent=!queried?'先查一次。再换个城市，看预报会不会跟着变。':
   city===2?'没有收到预报。不能当成晴天，得重试或问班长要预报。':
   '“'+place.reply+'”来自天气服务。MCP 约定消息怎么传，Skill 说明拿到预报后怎么选。试试苏州。';
  find('[data-swap]').textContent=skill?'没预报？看 MCP 怎么查 →':queried&&city!==2?'用这份预报试试 Skill →':'看 Skill 怎么选 →';
 }
 find('.outingCheck').addEventListener('toggle',event=>{
  if(event.target.open)find('.outingQuestion').scrollIntoView({block:'center'});
 });
 lab.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const d=button.dataset;
  if(d.a)return;
  if('roleAnswer' in d){
   const row=button.closest('[data-role-check]'),status=row.querySelector('[role=status]');
   const chosen=Number(d.roleAnswer),expected=Number(row.dataset.roleCheck);
   row.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
   status.dataset.correct=String(chosen===expected);
   status.textContent=(chosen===expected?'选对了。':'再想想。')+clipRoles[chosen].reason;
   status.scrollIntoView({block:'nearest'});
   return;
  }
  if(d.outing||'swap' in d){
   const next=d.outing||(view==='skill'?'mcp':'skill');
   if(next===view)return;
   view=next;
   bookmarkArchPanel(view==='skill'?'skillStructure':'mcpTool');
   if(view==='skill'){
    // Carry only the current city's reply. No request means the forecast is unknown.
    given=queried?city:2;
    answer=null;
    fromService=queried;
   }
   paint();
   if('swap' in d)find('[data-outing="'+view+'"]').focus({preventScroll:true});
   modal.scrollTop=0;
   return;
  }
  if('forecast' in d){given=Number(d.forecast);answer=null;fromService=false;queried=false}
  if('pack' in d)answer=Number(d.pack);
  if('city' in d){city=Number(d.city);queried=false}
  if('query' in d)queried=true;
  paint();
 });
 paint();
 const bridge=find('.outingBridge');
 bridge.insertAdjacentHTML('beforeend',btn('进阶 · 拆开广告技能包','exhibit:skillPack','outingAdvanced skillMore primary')+btn('进阶 · 追踪镜头查询','exhibit:mcpExamples','outingAdvanced mcpMore primary'));
}
