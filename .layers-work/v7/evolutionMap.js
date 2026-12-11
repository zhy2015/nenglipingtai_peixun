function milestoneDate(id, yearOnly=false) {
 const {date}=evolutionSteps[id];
 return '<time datetime="'+date+'">'+date.slice(0,yearOnly?4:7).replace('-','.')+'</time>';
}

function earlyWritingStrip() {
 const samples=[
  ['writing','续写半句话','…一回头，水杯还在玄关。'],
  ['fewshot','照着旧稿写','学两条旧稿，也用问句开头。'],
  ['chat','接着上一稿改','“出门前，你也要找水杯吗？”']
 ];
 return '<section class="earlyStrip" aria-label="早期模型如何帮编导写口播"><h2>先从写口播开始</h2>'+
  samples.map(([id,label,preview])=>'<button type="button" data-evolution-step="'+id+'" aria-haspopup="dialog">'+
   '<span class="evMeta">'+milestoneDate(id,true)+' · '+esc(evolutionSteps[id].name)+'</span><strong>'+label+'</strong>'+
   '<span class="earlyExample" data-evolution-preview="'+id+'">'+esc(preview)+'</span></button>').join('')+'</section>';
}

function storyPreview(id) {
 const a=evolutionSteps[id].artifact;
 let proof;
 switch(id) {
  case 'vision':
   proof='<span class="storyStills"><span>'+picBox(0)+'<small>杯子还在桌上</small></span>'+
    '<span>'+picBox(1)+'<small>选这张 · 正在装包</small></span></span>';
   break;
  case 'tool':
   proof='<span class="storyReceipt"><span>素材库返回的原片记录</span><strong>地铁装包 <small>'+esc(a.clip)+'</small></strong>'+
    '<span>想剪 '+a.planned+' 秒 <b>可用 '+a.usable+' 秒</b></span></span>';
   break;
  case 'openclaw':
   proof='<span class="storyHandoff"><span><small>编导</small>“'+esc(a.approval)+'”</span>'+
    '<span><small>剪辑收到</small><b>分镜表</b><b>字幕文件</b></span></span>';
   break;
 }
 return '<span class="storyProof" data-evolution-preview="'+id+'">'+proof+'</span>';
}

function storyCard(id, title, request, label, column, primary) {
 const step=evolutionSteps[id];
 const region='evolution-'+id;
 return '<section class="storyCard" style="--story-col:'+column+'" data-evolution-card="'+id+'">'+
  '<button type="button" class="storyFront" data-evolution-step="'+id+'" aria-expanded="false" aria-controls="'+region+'">'+
  '<span class="evMeta">'+milestoneDate(id)+' · '+esc(step.name)+(id==='openclaw'?' 定名':'')+'</span>'+
  '<strong class="storyTitle">'+esc(title)+'</strong>'+
  (primary?'<span class="storyRequest">'+esc(request)+'</span>'+storyPreview(id):'<span class="sideExample" data-evolution-preview="'+id+'">'+esc(request)+'</span>')+
  '<span class="storyToggle"><span data-case-toggle-label>'+esc(label)+'</span><span class="storyChevron" aria-hidden="true"></span></span></button>'+
  '<div id="'+region+'" class="inlineStoryBody" data-inline-case="'+id+'" hidden></div></section>';
}

function evolutionFigure() {
 const main=[
  ['vision','看截图，帮我挑镜头','“哪张能看清杯子装进包？”','看选图理由'],
  ['tool','查原片，告诉我能剪几秒','“就这条，够剪 8 秒吗？”','看素材库回了什么'],
  ['openclaw','等我拍板，再发给剪辑','“镜头不够先问我，定了发给剪辑。”','看群聊，下载文件']
 ];
 const others=[
  ['reason','先演出门找杯，还是直接装包？','同一批素材，试两种开场。','看两版开头'],
  ['coding','改了分镜，字幕怎么跟着改？','分镜一改，字幕也跟着更新。','看导出结果']
 ];
 const sources=Object.values(evolutionSources).map(([label,url])=>'<li>'+introSource(label,url)+'</li>').join('');
 return '<figure class="evMap" data-evolution-map aria-label="用一条通勤杯广告看模型和助手怎样发展">'+earlyWritingStrip()+
  '<h2 class="storyHeading">同一条广告，可以把哪些事交给 AI？</h2>'+
  '<div class="storyGrid" data-story-main>'+main.map((args,i)=>storyCard(...args,i+1,true)).join('')+'</div>'+
  '<div class="storyAside"><h2>改稿的两种帮手</h2><div class="storyGrid storySides">'+
  others.map((args,i)=>storyCard(...args,i+1,false)).join('')+'</div></div>'+
  '<figcaption><details class="evoSources"><summary>查看日期与项目出处</summary><ul class="evoSourceList">'+sources+'</ul></details>'+
  '<details class="evMapBranch"'+(printing?' open':'')+'><summary>从 OpenClaw 延伸的项目</summary>'+
  '<p><strong>nanobot</strong> 受它启发，做了一个轻量的个人助手。</p><p><strong>NemoClaw</strong> 为它提供独立的运行环境，可以限制助手访问哪些资源。</p>'+
  '</details></figcaption></figure>';
}
