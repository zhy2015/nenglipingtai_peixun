function milestoneDate(id, yearOnly=false) {
 const {date}=evolutionSteps[id];
 return '<time datetime="'+date+'">'+date.slice(0,yearOnly?4:7).replace('-','.')+'</time>';
}

function earlyWritingStrip() {
 const samples=[
  ['writing','接半句话','侧袋这么窄，…杯子放得下吗？'],
  ['fewshot','照两条旧稿写','把一行排期写成一句群预告。'],
  ['chat','接着上一稿改','把周五的预告改成改期提醒。']
 ];
 return '<details class="earlyHistory" data-early-writing'+(printing?' open':'')+'><summary>回看 2019–2022 的写稿案例</summary>'+
  '<div class="earlyStrip">'+
  samples.map(([id,label,preview])=>'<button type="button" data-evolution-step="'+id+'" aria-haspopup="dialog">'+
   '<span class="evMeta">'+milestoneDate(id,true)+' · '+esc(evolutionSteps[id].name)+'</span><strong>'+label+'</strong>'+
   '<span class="earlyExample" data-evolution-preview="'+id+'">'+esc(preview)+'</span></button>').join('')+'</div></details>';
}

function comparedMaterials() {
 const a=evolutionSteps.vision.artifact;
 return '<span class="compareMaterials"><span class="livePoster"><small>待发海报 · 通勤杯直播</small><strong>'+esc(a.poster)+' <b>20:00</b></strong></span>'+
  '<span class="liveMessage"><small>运营发来的消息</small><span>“'+esc(a.message)+'”</span></span></span>';
}

const evolutionOverviewHash='#intro/0/evolution';

const evolutionYears=[
 {id:'vision', title:'查资料，带着依据回答', context:'新版 Bing 能搜索并给出处。GPT-4 展示了对照图片和文字的能力。',
  example:'GPT-4 核稿', result:'海报写周五，群消息写周六。'},
 {id:'reason', title:'排工时、试着操作电脑', context:'1 月，用户自建的 GPT 已超 300 万个。10 月，Claude 开始公开测试看屏幕、点按钮。',
  example:'o1 排工时', result:'19:25 赶不上，最快 19:30 发。'},
 {id:'coding', title:'接手改文件，跑测试', context:'2 月 Claude Code 能改项目文件。7 月 ChatGPT agent 能操作浏览器完成任务。',
  example:'Claude Code 修模板', result:'修好后，海报和群通知都用新时间。'},
 {id:'openclaw', title:'在聊天里接单、交稿', context:'2025 年 11 月起步的个人助手，次年 1 月定名 OpenClaw。',
  example:'OpenClaw 发项目群', result:'编导确认后发改期通知和换稿清单。'}
];

const scheduleConcepts=[
 {id:'call', name:'函数调用', role:'模型提出请求', result:'请查“通勤杯直播”，只取已确认记录。'},
 {id:'tool', name:'Tool', role:'程序执行查询', result:'直播排期表返回“周六 20:00，已确认”。'},
 {id:'mcp', name:'MCP', role:'工作台接入工具', result:'两个工作台按同一协议找到并调用查表工具。'},
 {id:'skill', name:'Skill', role:'团队留下做法', result:'先核时间，再列换稿清单，发群前请编导确认。'}
];

function evolutionCard(id,column,face) {
 const region=(printing?'print-':'')+'evolution-'+id;
 return '<li class="storyCard" style="--story-col:'+column+'" data-evolution-card="'+id+'">'+
  '<button type="button" class="storyFront" data-evolution-step="'+id+'" aria-expanded="false" aria-controls="'+region+'">'+face+
  '<span class="storyChevron" aria-hidden="true"></span></button>'+
  '<div id="'+region+'" class="inlineStoryBody" data-inline-case="'+id+'" hidden></div></li>';
}

function yearCard(year,index) {
 const face='<span class="yearMark">'+milestoneDate(year.id,true)+'</span><strong class="yearTitle">'+esc(year.title)+'</strong>'+
  '<span class="yearContext">'+esc(year.context)+'</span>'+
  '<span class="yearExample" data-evolution-preview="'+year.id+'"><b>'+esc(year.example)+'</b>'+esc(year.result)+'</span>';
 return evolutionCard(year.id,index+1,face);
}

function conceptCard(term,index) {
 const face='<span class="termTitle"><b>'+esc(term.name)+'</b><strong>'+esc(term.role)+'</strong></span>'+
  '<span class="termResult" data-evolution-preview="'+term.id+'">'+esc(term.result)+'</span>';
 return evolutionCard(term.id,index+1,face);
}

function evolutionFigure() {
 const sources=Object.values(evolutionSources).map(([label,url])=>'<li>'+introSource(label,url)+'</li>').join('');
 return '<figure class="evMap" data-evolution-map aria-label="从 GPT-4 到 OpenClaw 的年份和直播改期分工">'+
  '<h2 class="storyHeading"'+(printing?'':' id="intro/0/evolution" tabindex="-1"')+'>从 GPT-4 到 OpenClaw，助手能接什么活？</h2>'+
  '<p class="yearTakeaway"><strong>2023 年至 2024 年初</strong>，自己查依据、给答案的问答型 Agent 多起来。'+
  '<strong>2025 年</strong>，能改文件、交结果的任务型 Agent 集中推出。</p>'+
  '<ol class="storyGrid yearLine" data-story-main aria-label="2023 至 2026 年的能力进展">'+evolutionYears.map(yearCard).join('')+'</ol>'+
  '<h3 class="conceptHeading">同一场直播改期，四个概念各管什么？</h3>'+
  '<ul class="storyGrid termGrid" data-schedule-concepts aria-label="直播改期的四项分工">'+scheduleConcepts.map(conceptCard).join('')+'</ul>'+
  '<figcaption><details class="evoSources"><summary>查看年份、趋势与一手出处</summary>'+
  '<p><b>问答助手何时多起来？</b> 2023 年 2 月新版 Bing 开放搜索问答预览，11 月用户可以自建 GPT。2024 年 1 月 GPT Store 披露，用户已创建超过 300 万个定制 GPT，统计涵盖问答等多种用途。</p>'+
  '<p><b>任务型 Agent 何时多起来？</b> 2023 年春已有 Auto-GPT 实验原型，2024 年有电脑操作公开测试，2025 年多款任务产品相继开放。2025 AI Agent Index 追踪的 30 个代表性 Agent 中，有 24 个在 2024 至 2025 年推出或加入重要的自主执行能力。</p>'+
  '<ul class="evoSourceList">'+sources+'</ul></details>'+earlyWritingStrip()+
  '<details class="evMapBranch"'+(printing?' open':'')+'><summary>从 OpenClaw 延伸的项目</summary>'+
  '<p><strong>nanobot</strong> 受它启发，做了一个轻量的个人助手。</p><p><strong>NemoClaw</strong> 为它提供独立的运行环境，可以限制助手访问哪些资源。</p>'+
  '</details></figcaption></figure>';
}
