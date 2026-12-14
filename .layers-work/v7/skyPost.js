// An optional side trip. Leave the current lesson, form fields and scroll position in place.
const skyPost=(()=>{
 const root='#intro/0/sky-post';
 const paths={story:root,chat:root+'/chat',play:root+'/play',...astraCases.paths};
 const symbols={
  pad:'<path d="M8 6h8c3.1 0 4 2.5 4.9 6.1.8 3.5.9 6-1.3 6.4-2.1.4-3.2-2.8-4.8-2.8H9.2c-1.6 0-2.7 3.2-4.8 2.8-2.2-.4-2.1-2.9-1.3-6.4C4 8.5 4.9 6 8 6Z"/><path d="M6.1 11h4m-2-2v4m6.6-1h.2m2.1-2.4h.2"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  back:'<path d="M20 12H4l7-7m-7 7 7 7"/>',
  zoom:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5M7.5 10.5h6m-3-3v6"/>',
  fit:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  play:'<path fill="currentColor" d="m6 4 13 8-13 8Z"/>'
 };
 const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+symbols[name]+'</svg>';
 const launcher=btn(icon('pad')+'<span>AI 做游戏</span>','sky-post','postLauncher',
  'aria-haspopup="dialog" aria-label="AI 做游戏 · GPT-6.3 Astra 案例" aria-controls="postShelf"');
 const panel=document.createElement('dialog');
 panel.id='postShelf';
 panel.setAttribute('aria-labelledby','postTitle');
 document.body.append(panel);
 const back='<button type="button" data-post="back">'+icon('back')+'返回案例</button>';
 const close='<button type="button" data-post="close" aria-label="回到课件"><span>回到课件</span>'+icon('close')+'</button>';
 const saveGame='<button type="button" data-post="download">'+icon('download')+'下载离线版</button>';
 const heading='<div class="postBar"><h2 id="postTitle">'+icon('pad')+'GPT-6.3 Astra 案例</h2>'+close+'</div>';
 const story='<div class="postStory">'+
   '<section><div class="postLine"><h3><span>01</span>制作过程</h3><span class="postTime">'+icon('clock')+'用时 26 分 44 秒</span></div>'+
    '<p class="postTools">工具 <b>Codex</b>　模型 <b>GPT-6.3 Astra</b></p>'+
    '<blockquote>“你需要做个体现自己审美和<span>模型能力</span>的游戏吗？<span>让我感受下你的水平。”</span></blockquote>'+
    '<button type="button" data-post="chat" class="postSample">'+
     '<img width="1618" height="1782" alt="Codex 制作对话截图">'+
     '<span>我还给了 5 个素材网站。Codex 没用现成素材，选了海岛送信的玩法，用代码造飞机、画海浪、写配乐。'+
     '<strong>'+icon('zoom')+'查看对话原图</strong></span></button>'+
   '</section>'+
   '<section><div class="postLine"><h3><span>02</span>试玩《风屿邮差》</h3>'+saveGame+'</div>'+
    '<button type="button" data-post="play" aria-label="开始试玩风屿邮差"><img width="1080" height="540" alt="红色双翼机飞越海湾和灯塔">'+
     '<span>'+icon('play')+'开始试玩</span></button>'+
    '<p>穿过金环送信，第一关送满 <b>7 封</b>就能收到回信。</p>'+
    '<p class="postHelp">电脑用方向键或 WASD，手机按住画面拖动。</p>'+
   '</section>'+
  '</div>';
 const chat='<div class="postBar">'+back+'<h2 id="postTitle">Codex 对话原图</h2>'+
   '<button type="button" data-post="zoom">'+icon('zoom')+'放大</button>'+close+'</div>'+
   '<div class="postScroll" tabindex="0"><button type="button" data-post="image" aria-label="切换原图大小">'+
    '<img width="1618" height="1782" alt="最初的游戏需求、五个备选素材网站，以及 Codex 给出的风屿邮差成品说明与操作方式"></button>'+
    '<div class="postCaption">点按截图可放大<button type="button" data-post="fly">'+icon('play')+'试玩《风屿邮差》</button></div></div>';
 const play='<div class="postBar">'+back+'<h2 id="postTitle">风屿邮差</h2>'+
   '<span class="postKeys">'+(matchMedia('(pointer:coarse)').matches?'按住画面拖动　·　长按右下角双箭头加速':'方向键或 WASD 控制　·　空格加速　·　Esc 暂停')+'</span>'+close+'</div>'+
   '<div class="postFlight"></div>';

 // Push only the optional views. Back, Forward and direct URLs all use the same viewer.
 let origin=null,readPosition=0;
 function go(view){
  if(!panel.open)origin=location.hash;
  const depth=history.state?.postDepth||0;
  history.pushState({postDepth:panel.open?(depth?depth+1:0):1,fromStory:panel.open},'',paths[view]);
  sync();
 }
 function leave(all){
  if(!all && panel.dataset.view!=='story'){
   if(history.state?.fromStory)return history.back();
   history.replaceState(null,'',root);
  }else{
   if(history.state?.postDepth)return history.go(-history.state.postDepth);
   history.replaceState(null,'','#intro/0');
  }
  sync();
 }
 function sync(){
  const view=Object.keys(paths).find(k=>paths[k]===location.hash);
  if(panel.open)astraCases.stop(panel);
  if(!view){
   if(!panel.open)return false;
   panel.close();
   panel.replaceChildren(); // Destroy the game and its audio on every exit.
   readPosition=0;
   return location.hash===origin;
  }
  const previous=panel.open?panel.dataset.view:null;
  if(previous==='story'&&panel.querySelector('.postStory'))readPosition=panel.querySelector('.postStory').scrollTop;
  const isExample=Object.hasOwn(astraCases.paths,view);
  panel.dataset.view=isExample?'story':view;
  panel.innerHTML=view==='play'?play:view==='chat'?chat:
   heading+astraCases.nav(view)+(isExample?astraCases.page(view):story);
  if(!panel.open)panel.showModal();
  if(isExample){
   astraCases.mount(panel,view);
   panel.querySelector('[data-work="'+view+'"]').focus({preventScroll:true});
  }else if(view==='story'){
   panel.querySelector('.postSample img').src=skyAssets.chat;
   panel.querySelector('[data-post="play"] img').src=skyAssets.cover;
   panel.querySelector('.postStory').scrollTop=readPosition;
   const focus=previous==='story'?'[data-work="story"]':'[data-post="'+(previous||'close')+'"]';
   panel.querySelector(focus).focus({preventScroll:true});
  }else if(view==='chat'){
   panel.querySelector('.postScroll img').src=skyAssets.chat;
   panel.querySelector('[data-post="back"]').focus();
  }else{
   const frame=document.createElement('iframe');
   frame.title='风屿邮差 · 3D 飞行游戏';
   frame.allowFullscreen=true;
   frame.addEventListener('load',()=>{
    if(!frame.isConnected)return;
    if(frame.contentDocument.body.dataset.screen==='boot'){
     frame.parentElement.innerHTML='<div class="postFallback"><p>游戏需要 WebGL 2。请开启浏览器硬件加速，或下载后换台电脑打开。</p>'+saveGame+'</div>';
    }else frame.focus();
   });
   frame.srcdoc=skyAssets.game;
   panel.querySelector('.postFlight').append(frame);
  }
  return true;
 }
 function zoom(e){
  const box=panel.querySelector('.postScroll'),img=box.querySelector('img');
  const rect=img.getBoundingClientRect();
  const point=e.target===img;
  const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
  const large=box.classList.toggle('large');
  panel.querySelector('[data-post="zoom"]').innerHTML=large?icon('fit')+'适应':icon('zoom')+'放大';
  // The first message starts a third of the way across the supplied screenshot.
  if(!point)box.scrollTo(large?img.width*.30:0,0);
  else box.scrollTo(x*img.width-box.clientWidth/2,y*img.height-box.clientHeight/2);
 }
 panel.addEventListener('cancel',e=>{e.preventDefault();leave(false)});
 panel.addEventListener('click',e=>{
  if(e.target===panel && e.clientX<panel.getBoundingClientRect().left)return leave(true);
  const tab=e.target.closest('[data-work]');
  if(tab){
   if(tab.getAttribute('aria-pressed')!=='true')go(tab.dataset.work);
   return;
  }
  switch(e.target.closest('[data-post]')?.dataset.post){
   case 'close':return leave(true);
   case 'back':return leave(false);
   case 'chat':return go('chat');
   case 'play':return go('play');
   case 'fly':history.replaceState(history.state,'',paths.play);return sync();
   case 'zoom':case 'image':return zoom(e);
   case 'download':return download(new Blob([skyAssets.game],{type:'text/html;charset=utf-8'}),'风屿邮差.html');
  }
 });
 return {launcher,open:()=>go('story'),active:()=>panel.open,sync};
})();
