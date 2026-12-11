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
 return '<section class="earlyStrip" aria-label="早期模型怎样帮人写预告"><h2>最早怎样写预告</h2>'+
  samples.map(([id,label,preview])=>'<button type="button" data-evolution-step="'+id+'" aria-haspopup="dialog">'+
   '<span class="evMeta">'+milestoneDate(id,true)+' · '+esc(evolutionSteps[id].name)+'</span><strong>'+label+'</strong>'+
   '<span class="earlyExample" data-evolution-preview="'+id+'">'+esc(preview)+'</span></button>').join('')+'</section>';
}

function comparedMaterials() {
 const a=evolutionSteps.vision.artifact;
 return '<span class="compareMaterials"><span class="livePoster"><small>待发海报 · 通勤杯直播</small><strong>'+esc(a.poster)+' <b>20:00</b></strong></span>'+
  '<span class="liveMessage"><small>运营发来的消息</small><span>“'+esc(a.message)+'”</span></span></span>';
}

function storyPreview(id) {
 const a=evolutionSteps[id].artifact;
 let proof;
 if(id==='vision'){
  proof=comparedMaterials()+'<span class="caseFinding">差了一天，先圈出海报上的“周五”。</span>';
 } else if(id==='tool'){
  proof='<span class="storyReceipt"><small>'+esc(a.table)+' · '+esc(a.event)+'</small><strong>'+esc(a.start)+'</strong><span>'+esc(a.status)+'</span></span>';
 } else {
  proof='<span class="storyHandoff"><span><small>编导拍板</small>“就按周六晚8点发。”</span>'+
   '<span><small>助手发到项目群</small><b>改期通知</b><b>换稿清单</b></span></span>';
 }
 return '<span class="storyProof" data-evolution-preview="'+id+'">'+proof+'</span>';
}

function storyCard(column, id, title, label, example='') {
 const step=evolutionSteps[id];
 const region='evolution-'+id;
 return '<section class="storyCard" style="--story-col:'+column+'" data-evolution-card="'+id+'">'+
  '<button type="button" class="storyFront" data-evolution-step="'+id+'" aria-expanded="false" aria-controls="'+region+'">'+
  '<span class="evMeta">'+milestoneDate(id)+' · '+esc(step.name)+(id==='openclaw'?' 定名':'')+'</span>'+
  '<strong class="storyTitle">'+esc(title)+'</strong>'+
  (example?'<span class="sideExample" data-evolution-preview="'+id+'">'+esc(example)+'</span>':storyPreview(id))+
  '<span class="storyToggle"><span data-case-toggle-label>'+esc(label)+'</span><span class="storyChevron" aria-hidden="true"></span></span></button>'+
  '<div id="'+region+'" class="inlineStoryBody" data-inline-case="'+id+'" hidden></div></section>';
}

function evolutionFigure() {
 const main=[
  ['vision','设计核稿，两边的日子对得上吗？','对照两份原稿'],
  ['tool','运营查排期，到底哪天播？','看查询和返回的那一行'],
  ['openclaw','编导点头后，谁把通知发出去？','试着确认并领取文件']
 ];
 const others=[
  ['reason','19:25 来得及发预告吗？','看三个人的时间表','两人同时改，改完一起审。最快要到 19:30。'],
  ['coding','为什么海报总留着旧日期？','看修复前后','改一次生成工具，让海报和群通知都读同一行排期。']
 ];
 const sources=Object.values(evolutionSources).map(([label,url])=>'<li>'+introSource(label,url)+'</li>').join('');
 return '<figure class="evMap" data-evolution-map aria-label="用直播改期理解模型、工具和助手的分工">'+
  '<h2 class="storyHeading">从核稿到发群，三步怎么走？</h2>'+
  '<div class="storyGrid" data-story-main>'+main.map((args,i)=>storyCard(i+1,...args)).join('')+'</div>'+
  earlyWritingStrip()+
  '<div class="storyAside"><h2>排时间与修工具</h2><div class="storyGrid storySides">'+
  others.map((args,i)=>storyCard(i+1,...args)).join('')+'</div></div>'+
  '<figcaption><details class="evoSources"><summary>查看日期与项目出处</summary><ul class="evoSourceList">'+sources+'</ul></details>'+
  '<details class="evMapBranch"'+(printing?' open':'')+'><summary>从 OpenClaw 延伸的项目</summary>'+
  '<p><strong>nanobot</strong> 受它启发，做了一个轻量的个人助手。</p><p><strong>NemoClaw</strong> 为它提供独立的运行环境，可以限制助手访问哪些资源。</p>'+
  '</details></figcaption></figure>';
}
