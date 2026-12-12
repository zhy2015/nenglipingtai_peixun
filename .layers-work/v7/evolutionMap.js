const evolutionOverviewHash='#intro/0/evolution';

function milestoneYear(id) {
 const date=evolutionSteps[id].date;
 return '<time datetime="'+date+'">'+date.slice(0,4)+'</time>';
}

function earlyWritingStrip() {
 const samples=[
  ['writing','接半句话','“小林，周六你有空的话……”'],
  ['fewshot','照样写一句','给两条旧消息，照这个口气约电影。']
 ];
 return '<details class="earlyHistory" data-early-writing'+(printing?' open':'')+'><summary>更早的 AI 怎么写邀请？</summary>'+
  '<div class="earlyStrip">'+samples.map(([id,label,preview])=>'<button type="button" data-evolution-step="'+id+'" aria-haspopup="dialog">'+
   '<span class="evMeta">'+milestoneYear(id)+' · '+esc(evolutionSteps[id].name)+'</span><strong>'+label+'</strong>'+
   '<span class="earlyExample" data-evolution-preview="'+id+'">'+esc(preview)+'</span></button>').join('')+'</div></details>';
}

const evolutionYears=[
 {id:'chat', title:'帮你写一句话', result:()=>
  ['“小林，周六一起看场电影？”','你来发邀请、查场次。']},
 {id:'vision', title:'读懂你发来的图', result:()=>
  ['截图上有 18:30 和 19:00 两场。','哪场赶得上，还要算路程。']},
 {id:'reason', title:'按你的条件挑一场', result:plan=>plan.show?
  ['最早能看 '+cinemaTime(plan.show.start)+' 场。','你还得去购票页选座。']:
  plan.overBudget?['晚场要 80 元，超预算 5 元。','要提前出门还是调预算？']:
  ['两场都来不及提前进场。','你可以改个出门时间。']},
 {id:'booking', title:'选座，等你确认', result:plan=>plan.show?
  [cinemaTime(plan.show.start)+' · 两张连座 · 共 '+plan.show.price*movieNight.people+' 元。','订单是草稿，等你确认。']:
  ['没有合适的场次。','助手停在选场，没有填单。']},
 {id:'openclaw', title:'确认后订票、通知', result:plan=>{
  if(!plan.show)return ['没有订票，也没有发消息。',plan.overBudget?'等你调整条件。':'换个出门时间再试。'];
  if(movieChoice.confirmed)return ['模拟出票，约小林的消息已发。','你可以保存票根和集合提醒。'];
  return ['等你点头，再约小林 '+cinemaTime(plan.show.start-movieNight.early)+' 见。','点开模拟订票，拿到票号。'];
 }}
];

const scheduleConcepts=[
 {id:'call', name:'函数调用', role:'把你的话变成查询', result:'查周六的场次，要两张连座。'},
 {id:'tool', name:'Tool', role:'真正去查票', result:'影院返回每场的余座和单价。'},
 {id:'mcp', name:'MCP', role:'让不同助手接入影院', result:'按同一套约定找到查票工具、拿回结果。'},
 {id:'skill', name:'Skill', role:'复用订票步骤', result:'提前到、坐一起，订票前找你确认。'}
];

function evolutionCard(id,column,face) {
 const region=(printing?'print-':'')+'evolution-'+id;
 return '<li class="storyCard" style="--story-col:'+column+'" data-evolution-card="'+id+'">'+
  '<button type="button" class="storyFront" data-evolution-step="'+id+'" aria-expanded="false" aria-controls="'+region+'">'+face+
  '<span class="storyChevron" aria-hidden="true"></span></button>'+
  '<div id="'+region+'" class="inlineStoryBody" data-inline-case="'+id+'" hidden></div></li>';
}

function yearResult(year,plan) {
 const [result,decision]=year.result(plan);
 return '<b>'+esc(result)+'</b><span>'+esc(decision)+'</span>';
}

function yearCard(year,index,plan) {
 return evolutionCard(year.id,index+1,'<span class="yearMark">'+milestoneYear(year.id)+'<small>'+esc(evolutionSteps[year.id].name)+'</small></span><strong class="yearTitle">'+esc(year.title)+'</strong>'+
  '<span class="yearExample" data-evolution-preview="'+year.id+'">'+yearResult(year,plan)+'</span>');
}

function conceptCard(term,index) {
 return evolutionCard(term.id,index+1,'<span class="termTitle"><b>'+esc(term.name)+'</b><strong>'+esc(term.role)+'</strong></span>'+
  '<span class="termResult" data-evolution-preview="'+term.id+'">'+esc(term.result)+'</span>');
}

function departureOutcome(plan) {
 const arrival=cinemaTime(plan.arrival)+' 到影院';
 if(plan.overBudget)return arrival+'，早场赶不上，晚场超预算 5 元。';
 return plan.show?arrival+'，最早能看 '+cinemaTime(plan.show.start)+' 场。':arrival+'，两场都无法提前 10 分钟到。';
}

function movieControls(plan) {
 const buttons=movieNight.departures.map(time=>'<button type="button" data-movie-departure="'+time+
  '" aria-pressed="'+(time===plan.departure)+'">'+cinemaTime(time)+'</button>').join('');
 const budgets=[75,80].map(n=>'<button type="button" data-movie-budget="'+n+'" aria-pressed="'+(n===plan.budget)+'">'+n+' 元</button>').join('');
 return '<div class="movieSetup"><div><strong>'+(printing?cinemaTime(plan.departure)+' 出门，预算 '+plan.budget+' 元':'你几点出门？')+'</strong><span>路上 20 分钟，至少提前 10 分钟到。</span></div>'+
  '<div class="departureChoices screenOnly" role="group" aria-label="选择出门时间">'+buttons+'</div>'+
  '<div class="departureChoices screenOnly" role="group" aria-label="两张票预算"><strong>两张票预算</strong>'+budgets+'</div>'+
  '<output data-movie-outcome aria-live="polite">'+esc(departureOutcome(plan))+'</output></div>';
}

function evolutionFigure() {
 const plan=moviePlan();
 const sources=Object.values(evolutionSources).map(([label,url])=>'<li>'+introSource(label,url)+'</li>').join('');
 return '<figure class="evMap" data-evolution-map aria-label="用周六看电影理解 AI 能力的变化">'+
  '<h2 class="storyHeading"'+(printing?'':' id="intro/0/evolution" tabindex="-1"')+'>课堂模拟 · 从写邀请到拿到票</h2>'+
  movieControls(plan)+
  '<ol class="storyGrid yearLine" data-story-main aria-label="2022 至 2026 年的能力进展">'+evolutionYears.map((year,i)=>yearCard(year,i,plan)).join('')+'</ol>'+
  '<p class="yearTakeaway">上图用各年的代表产品演示一次订票。<strong>年份标记产品事件</strong>，同一项能力可能更早出现。选座、出票和通知均为课堂模拟。</p>'+
  '<details class="movieGlossary" data-movie-glossary'+(printing?' open':'')+'><summary>查票工具怎么接入？订票步骤怎样复用？</summary>'+
  '<ul class="storyGrid termGrid" data-schedule-concepts aria-label="订电影票时的四项分工">'+scheduleConcepts.map(conceptCard).join('')+'</ul></details>'+
  '<figcaption><details class="evoSources"><summary>年份、产品与一手出处</summary>'+
  '<p><b>问答助手何时多起来？</b> 2023 年 2 月新版 Bing 开放搜索问答预览，11 月用户可以自建 GPT。2024 年 1 月 GPT Store 披露，用户已创建超过 300 万个定制 GPT，统计涵盖问答等多种用途。</p>'+
  '<p><b>任务型 Agent 何时多起来？</b> 2023 年春已有 Auto-GPT 实验原型，2024 年有电脑操作公开测试，2025 年多款任务产品相继开放。2025 AI Agent Index 追踪的 30 个代表性 Agent 中，有 24 个在 2024 至 2025 年推出或加入重要的自主执行能力。图中年份取各产品的公开节点，影院操作是课堂模拟。</p>'+
  '<ul class="evoSourceList">'+sources+'</ul></details>'+earlyWritingStrip()+
  '<details class="evMapBranch"'+(printing?' open':'')+'><summary>从 OpenClaw 延伸的项目</summary>'+
  '<p><strong>nanobot</strong> 受它启发，做了一个轻量的个人助手。</p><p><strong>NemoClaw</strong> 为它提供独立的运行环境，可以限制助手访问哪些资源。</p>'+
  '</details></figcaption></figure>';
}
