// Public examples supplement the local game. Their source pages open only on request.
const astraCases=(()=>{
 const paths={city:'#intro/0/astra/city',aftershock:'#intro/0/astra/aftershock',garden:'#intro/0/astra/garden'};
 const labels={story:'风屿邮差',city:'城市漫游',aftershock:'Aftershock',garden:'圆明园'};
 const nav=view=>'<nav class="astraTabs" aria-label="选择作品">'+Object.entries(labels).map(([key,label])=>
  '<button type="button" data-work="'+key+'" aria-pressed="'+(view===key)+'">'+label+'</button>').join('')+'</nav>';
 const source=(text,url,primary=false)=>'<a'+(primary?' class="astraGo"':'')+' target="_blank" rel="noopener noreferrer" href="'+url+'">'+text+' <span aria-hidden="true">↗</span></a>';
 const repo='https://github.com/zhanglunet/gpt-6-3-playground';
 const cityPost='https://x.com/xikhar/status/2131710174582960467';
 const mattPost='https://x.com/mattshumer_/status/2131474253505573013';
 const spawn='https://www.spawn.co/@mattshumer/aftershock';
 const buttons=items=>'<div class="astraChoices">'+items.map(([value,text])=>
  '<button type="button" data-cue="'+value+'">'+text+'</button>').join('')+'</div>';
 const movie=label=>'<div class="astraScreen"><video playsinline controls preload="metadata" aria-label="'+label+'"></video>'+
  '<p role="status">视频正在载入，可以先看其他作品。</p></div>';
 const works={
  city:'<div class="astraCredit">游戏早期预览　·　@xikhar <time>01:24</time></div>'+
   '<h3>换个机位，速度感会变吗？</h3>'+movie('城市漫游，街头、跟车与车内视角')+
   buttons([[0,'街头步行 <time>00:00</time>'],[20,'跟车拍 <time>00:20</time>'],[74,'坐进车里 <time>01:14</time>']])+
   '<p class="astraTry">点「跟车拍」，再点「坐进车里」。同样是开车，哪个镜头更适合做一条赛车广告的开头？</p>'+
   '<p>作者说，这版预览花了 12 小时，除了 GPT-6.3 Astra，还用到了 Unreal、fal 和 Blender。</p>'+
   '<div class="astraLinks">'+source('看 @xikhar 原帖',cityPost)+'<small>完整视频 · 课件压缩版</small></div>',
  aftershock:'<div class="astraCredit">Aftershock · Matt Shumer <time>Spawn 预告节选 · 7 秒</time></div>'+
   '<h3>这排楼是同时倒下的吗？</h3>'+movie('Aftershock 游戏预告中的街区变化，7 秒节选')+
   buttons([[1,'原速重播'],[0.5,'半速重播']])+
   '<p class="astraTry">先看前排的矮楼，再放慢一半，盯住右侧的白色高楼。烟尘升起来时，哪一栋还站着？</p>'+
   '<p>Matt Shumer 说，他给 GPT-6.3 Astra 一次指令就做出了初版。游戏上线后又更新了很多次。</p>'+
   '<div class="astraLinks">'+source('去 Spawn 试玩',spawn,true)+source('看作者原帖',mattPost)+'</div>',
  garden:'<div class="astraCredit">圆明园 · 上下天光　/　zhanglunet</div>'+
   '<h3>同一个镜头，哪里更像真的？</h3>'+
   '<div class="astraReveal">'+
    '<div><img alt="第二版，水面和屋顶像画中的色块"></div><div><img alt="第三版，屋檐下有阴影，湖面能看见倒影"></div>'+
    '<span class="astraSplit" aria-hidden="true"><i>‹　›</i></span>'+
    '<input type="range" min="0" max="100" value="50" aria-label="拖动比较第二版和第三版">'+
   '</div>'+buttons([[100,'第二版'],[50,'左右对比'],[0,'第三版']])+
   '<p class="astraTry">左右拖动分界线，看看屋檐下的阴影和水里的倒影。拍摄位置相同，光线和材质变了。</p>'+
   '<p>作者用 GPT-6.3 和三维软件 Blender，照着清代画册搭出楼阁和曲桥。画里看不清的细节，比如台阶有几级，是作者推想的。</p>'+
   '<div class="astraLinks">'+source('看 10 秒同步对照','https://astra-atlas-zhanglunet.pages.dev/#shangxia',true)+
    source('制作手记',repo+'/blob/main/video/006-shangxia/v3/PROCESS.md')+source('GitHub 项目',repo)+'</div>'+
   '<small>对照图来自 '+source('Astra Atlas 范例库','https://astra-atlas-zhanglunet.pages.dev/')+'，还可以按关键词查找更多作品。</small>'
 };
 function page(view){
  return '<div class="astraPage" data-example="'+view+'">'+works[view]+'</div>';
 }
 function compare(el){
  const box=el.querySelector('.astraReveal'),slide=box.querySelector('input');
  // The author's original image stacks two aligned frames and their headings.
  box.querySelectorAll('img').forEach(img=>img.src=astraStills.garden);
  function show(){
   box.style.setProperty('--cut',slide.value+'%');
   slide.setAttribute('aria-valuetext','第二版占 '+slide.value+'%，第三版占 '+(100-slide.value)+'%');
   el.querySelectorAll('[data-cue]').forEach(b=>b.setAttribute('aria-pressed',String(slide.value===b.dataset.cue)));
  }
  slide.oninput=show;
  for(const b of el.querySelectorAll('[data-cue]'))b.onclick=()=>{slide.value=b.dataset.cue;show()};
  show();
 }
 const films={};
 function attach(el,view){
  const video=el.querySelector('video'),state=el.querySelector('[role="status"]');
  const controls=el.querySelectorAll('[data-cue]');
  video.poster=astraStills[view];
  controls.forEach(b=>b.disabled=!films[view]);
  if(!films[view])return;
  state.hidden=true;
  video.onerror=()=>{
   state.textContent='此浏览器无法播放，请打开下方原帖。';
   state.hidden=false;
   controls.forEach(b=>b.disabled=true);
  };
  video.src='data:video/mp4;base64,'+films[view];
  for(const b of controls)b.onclick=()=>{
   const value=Number(b.dataset.cue);
   video.currentTime=view==='city'?value:0;
   video.playbackRate=view==='city'?1:value;
   video.play().catch(()=>{
    if(!el.isConnected || video.error)return;
    state.textContent='请点视频上的播放键。';
    state.hidden=false;
   });
  };
  video.onplay=()=>{state.hidden=true};
 }
 function receive(view,data){
  films[view]=data;
  const el=document.querySelector('#postShelf [data-example="'+view+'"]');
  if(el)attach(el,view);
 }
 function mount(panel,view){
  const el=panel.querySelector('.astraPage');
  if(view==='garden')compare(el);
  else attach(el,view);
 }
 function stop(panel){
  const video=panel.querySelector('video');
  if(!video)return;
  video.pause();
  video.removeAttribute('src');
  video.load();
 }
 return {paths,nav,page,mount,receive,stop};
})();
