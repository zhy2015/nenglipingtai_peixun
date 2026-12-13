// The company's choice and the classroom example are separate from the product references.
const foundationSteps=[
 ['当初','担心通用助手做不了','查公司的素材库，按团队标准挑片，花钱前还要等编导批准。当初我们以为这套流程得靠自研助手。'],
 ['现在','通用 Agent 已经够用','把做法写清楚，接好工具和资料，通用助手就能按步骤办事、等人确认，满足星邦当前的需求。'],
 ['往后','厂商在升级，还有开源框架','大厂持续改进助手。需要定制时，开发同事也能用 GitHub（开源项目协作平台）上的 Agent 框架，少写一部分通用程序。']
];
const foundationAssets=[
 {name:'Skill',use:'把经验写成步骤',person:'编导',question:'怎样挑装包镜头？',
  icon:'<rect x="5" y="4" width="16" height="18" rx="2"/><path d="M10 4V2h6v2m-7 6 1.5 1.5L13 8m2 2h3M9 16l1.5 1.5L13 14m2 2h3"/>',
  alone:'我可以建议拍装包动作。你们认为什么样的镜头才合格？',
  connected:'按团队清单，要看清杯子放进侧袋的全过程。手挡住杯子的那段先排除。'},
 {name:'MCP',use:'按权限接入工具',person:'剪辑',question:'017 能拿来剪吗？',
  icon:'<path d="M11 7H8a5 5 0 0 0 0 10h3m4 0h3a5 5 0 0 0 0-10h-3M8 12h10"/>',
  alone:'只有编号，我看不到文件。能发来镜头时长和下载权限吗？',
  connected:'通过 MCP 调用素材工具，查到 017 长 6 秒。这个账号目前只能预览。'},
 {name:'知识库',use:'让资料有出处',person:'投放',question:'能写保温 12 小时吗？',
  icon:'<path d="M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15M5 9l4 1m6 0 4-1M5 13l4 1m6 0 4-1"/>',
  alone:'旧广告写的是 A 款。这次卖的是 B 款，有这款杯子的规格表吗？',
  connected:'B 款规格表写了容量 350 毫升，没写保温时长。保留容量，先删掉“12 小时”。'}
];
const foundationRefs=[
 ['WorkBuddy 更新日志','https://www.codebuddy.cn/docs/workbuddy/Changelog'],
 ['Codex 版本记录','https://github.com/openai/codex/releases'],
 ['LangGraph','https://github.com/langchain-ai/langgraph'],
 ['Google ADK','https://github.com/google/adk-python']
];
function startFoundation(){
 S.mode='foundation';
 S.plate=2;
}
function foundationPage(){
 const timeline=foundationSteps.map(([when,title,text])=>`<li>
   <h2><span>${when}</span>${title}</h2><p>${text}</p>
  </li>`).join('');
 const assets=foundationAssets.map(({name,use,person,question,icon,connected})=>`<li>
   <div class="foundationMethod">
    <svg viewBox="0 0 26 24" aria-hidden="true">${icon}</svg>
    <div><b>${name}</b><span>${use}</span></div>
   </div>
   <div class="foundationQuestion"><span>${person}</span><b>${question}</b></div>
   <p>${connected}</p>
  </li>`).join('');
 const compare=printing?'':`<div class="foundationSwitch" role="group" aria-label="同一个通用助手能用什么">
  ${btn('只给需求','foundationCase:alone','','aria-pressed="false"')}
  ${btn('接入星邦底座','foundationCase:connected','','aria-pressed="true"')}
 </div>`;
 const refs=foundationRefs.map(([label,url])=>introSource(label,url));
 return `<section class="frame practice foundation" data-practice="2">
  <div class="practiceTop"><b>第二部分 · 星邦 AI 底座</b>${printing?'':cupTrack(2)}<span>主讲　${segments.company.start}–${companyPracticeStart} 分钟</span></div>
  <h1 tabindex="-1">星邦为什么不自研一套 Agent？</h1>
  <ol class="foundationSteps">${timeline}</ol>
  <figure class="foundationFigure" data-access="connected">
   <figcaption>
    <div><h2>星邦把精力放在这三件事上</h2>
    <p>课堂模拟 · 同一条通勤杯广告，试试助手接入前后怎么答</p></div>
    ${compare}
   </figcaption>
   <ul aria-live="polite" aria-atomic="true">${assets}</ul>
  </figure>
  <p class="foundationTakeaway"><b>为什么优先建底座？</b>　自研整套助手要长期维护和升级。星邦积累的方法、工具和资料，换助手后只要适配好、核对权限，还能继续用。</p>
  <div class="foundationSources"><span>厂商更新　${refs[0]} ${refs[1]}</span><span>GitHub 开源框架　${refs[2]} ${refs[3]}</span></div>
 </section>`;
}
function switchFoundation(access){
 const figure=$('app').querySelector('.foundationFigure');
 if(!figure||!['alone','connected'].includes(access)||figure.dataset.access===access)return;
 figure.dataset.access=access;
 figure.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.a==='foundationCase:'+access)));
 figure.querySelectorAll('li p').forEach((p,i)=>p.textContent=foundationAssets[i][access]);
}
function foundationFoot(){
 return '<div class="practiceNav">'+btn('主讲提示','coach')+btn('看星邦底座图','intro:2')+'</div>'+
  '<div class="practiceNav">'+btn('← 中场回顾','prev')+btn('帮剪辑取原片 →','next','primary')+'</div>';
}
function foundationCoach(){
 show('为什么把力气花在底座上？',
  block('先问剪辑同事','我们有自己的审片标准，就得自己开发一套剪辑软件吗？换了剪辑软件，评判好镜头的标准会跟着变吗？')+
  block('讲清当初的顾虑','当初我们想自研 Agent，担心通用助手做不了星邦的特殊流程。今天，它已经能按我们的步骤、用授权的工具办事。这些通用功能，厂商还在继续升级。')+
  block('点一次「只给需求」，再接回底座','同一个助手，为什么刚才还在追问，现在就能说清哪段能用、原片缺什么权限、卖点有没有出处？挑片经验要由编导写成 Skill，技术同事通过 MCP 接入素材工具，业务同事把最新规格表放进知识库。')+
  block('最后回到 017','自己做整套助手，就得一直跟着维护和升级。我们把时间花在换助手也用得上的三件事上。开源框架能帮开发同事少写一些程序，具体业务规则仍要我们来定。现在剪辑能看到 017，谁能让他拿到原片？')+
  wrap(btn('回到对照图','close','primary')+btn('练习取片','practice:2')));
}
