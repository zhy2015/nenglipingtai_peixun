// Gallery and classroom share a single set of images and hotspot coordinates.
plates[0].img=$('openingPosterSource').getAttribute('src');

function plateHotspots(p){
 return p.zones.map((q,i)=>{
  const pos='style="left:'+q.x/16+'%;top:'+q.y/8+'%;width:'+q.w/16+'%;height:'+q.h/8+'%"';
  const title=esc(q.source?'查阅'+q.t:'展开'+q.t);
  const attrs=pos+' aria-label="'+title+'" title="'+title+'"';
  if(q.source)return '<a class="hot5" href="'+esc(q.source)+'" target="_blank" rel="noopener noreferrer" '+attrs+'></a>';
  return btn('','spot:'+i,'hot5',attrs+(q.page?'':' aria-haspopup="dialog"'));
 }).join('');
}

// The byte string stays encoded, including its UTF-8 labels.
const skillImage=plates[8].img.split(',');
plates[8].img=skillImage[0]+','+btoa(atob(skillImage[1]).replace('@@storyboard',pic));

const pictureBook=(()=>{
 // Each crop is in source pixels (cover) or SVG viewBox units (diagrams).
 const views=[
  {id:0,slug:'ai',name:'AI 能力全景',focus:[502,6,520,534]},
  {id:1,slug:'agent',name:'Agent 架构',focus:[323,119,475,601]},
  {id:8,slug:'skill',name:'Skill',focus:[26,132,548,525]},
  {id:9,slug:'mcp',name:'MCP',focus:[1098,119,502,677]},
  {id:10,slug:'rag',name:'知识库',focus:[544,120,420,480]},
  {id:5,slug:'company',name:'星邦架构',focus:[1190,245,389,548]},
  {id:11,slug:'task',name:'任务演示',focus:[9,218,500,580]},
  {id:7,slug:'revision',name:'两轮改稿',focus:[1190,187,394,520]}
 ];
 const order=views.map(v=>v.id);
 const comparison={id:6,slug:'tools',name:'本地与飞书',focus:[801,188,778,497],parent:9};
 const view=n=>n===comparison.id?comparison:views.find(v=>v.id===n);
 const path=n=>'pictures/'+view(n).slug;
 const current=()=>location.hash?[...views,comparison].find(v=>location.hash==='#pictures/'+v.slug)?.id??-1:0;
 const icons={
  zoom:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5M7.5 10.5h6m-3-3v6"/>',
  fit:'<path d="M3 9h6V3M21 9h-6V3M3 15h6v6M21 15h-6v6"/>',
  save:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  full:'<path d="M3 9V4h6M21 9V4h-6M3 15v5h6M21 15v5h-6"/>',
  book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  prev:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>'
 };
 const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[name]+'</svg>';
 const attrs=label=>'aria-label="'+label+'" title="'+label+'"';
 const narrow=matchMedia('(max-width: 760px) and (orientation: portrait)');
 let last=0,root,viewport,sheet,overview,zoom,zoomed=false,pending=null;
 const pageTitle=document.title;
 const sourceSize=()=>last===0?[1536,1024]:[1600,800];
 const digits=value=>String(value).padStart(2,'0');
 const observer=new ResizeObserver(()=>{if(root)layout()});

 function mount(){
  root=document.createElement('section');
  root.id='pictureBook';
  root.setAttribute('aria-label','星邦 AI 工作台图集');
  root.innerHTML=`
   <div class="pictureTop">
    <h1><svg viewBox="0 0 30 30" aria-hidden="true"><path d="m2 20 13 7 13-7" stroke="#376caa" stroke-width="2.5"/><path d="m2 14.5 13 7 13-7" stroke="#65a9c6" stroke-width="2.5"/><path d="M2 9 15 2l13 7-13 7z" fill="#1e4777" stroke="#1e4777"/></svg>星邦 <span>AI 工作台</span></h1>
    <button data-picture-parent>${icon('prev')}返回 MCP</button>
    <div class="pictureTools">
     <button data-picture-zoom></button>
     ${btn(icon('save'),'platefile:0:png','pictureSave',attrs('下载当前图 PNG'))}
     ${btn(icon('full'),'full','pictureFull',attrs('切换全屏'))}
     ${btn(icon('book')+'完整课件','intro:0','pictureCourse')}
    </div>
   </div>
   <div class="pictureViewport" tabindex="0" role="region" aria-label="讲解图">
    <div class="pictureSheet" dir="ltr"></div>
   </div>
   <button class="pictureOverview" aria-label="全图定位，点按或拖动蓝框查看局部"><img alt=""><i></i></button>
   <nav class="pictureNav" aria-label="图片翻页">
    <button data-picture-turn="-1" ${attrs('上一张')}>${icon('prev')}</button>
    <div class="pictureTabs">${order.map(i=>`<button data-picture-id="${i}">${view(i).name}</button>`).join('')}</div>
    <label class="picturePicker"><span aria-live="polite"></span>
     <select aria-label="选择图片">${order.map(i=>`<option value="${i}">${view(i).name}</option>`).join('')}</select>
    </label>
    <button data-picture-turn="1" ${attrs('下一张')}>${icon('next')}</button>
   </nav>`;
  if(!$('initialOpening'))$('app').replaceChildren();
  $('app').append(root);
  viewport=root.querySelector('.pictureViewport');
  sheet=root.querySelector('.pictureSheet');
  overview=root.querySelector('.pictureOverview');
  zoom=root.querySelector('[data-picture-zoom]');
  viewport.addEventListener('scroll',mark,{passive:true});
  observer.observe(viewport);
  root.querySelector('select').onchange=e=>go(Number(e.target.value));
  root.onclick=click;
  // Native touch scrolling, plus mouse drag on enlarged diagrams.
  let drag=null,swipe=null;
  viewport.onpointerdown=e=>{
   drag=null;
   if(!zoomed || e.pointerType!=='mouse'||e.button!==0)return;
   drag={x:e.clientX,y:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop};
  };
  viewport.onpointermove=e=>{
   if(!drag||!(e.buttons&1))return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.moved && Math.hypot(dx,dy)<5)return;
   drag.moved=true;
   viewport.setPointerCapture(e.pointerId);
   viewport.scrollTo(drag.left-dx,drag.top-dy);
  };
  viewport.addEventListener('click',e=>{
   if(drag?.moved && e.detail){e.stopPropagation();drag=null}
  },true);
  viewport.ontouchstart=e=>{swipe=!zoomed&&e.touches.length===1?e.touches[0]:null};
  viewport.ontouchend=e=>{
   if(!swipe)return;
   const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;
   swipe=null;
   if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.6)turn(dx<0?1:-1);
  };
  // Move the frame by its grab point, or recenter it when tapping outside.
  let dx=0,dy=0;
  function locate(e){
   const r=overview.getBoundingClientRect();
   center((e.clientX-r.left-dx)/r.width,(e.clientY-r.top-dy)/r.height);
  }
  overview.onpointerdown=e=>{
   const r=overview.querySelector('i').getBoundingClientRect();
   const inside=e.clientX>=r.left && e.clientX<=r.right && e.clientY>=r.top && e.clientY<=r.bottom;
   dx=inside?e.clientX-r.left-r.width/2:0;
   dy=inside?e.clientY-r.top-r.height/2:0;
   overview.setPointerCapture(e.pointerId);
   locate(e);
  };
  overview.onpointermove=e=>{if(overview.hasPointerCapture(e.pointerId))locate(e)};
  overview.onclick=e=>{if(!e.detail)setZoom(false)};
 }
 function center(x,y){
  viewport.scrollLeft=sheet.offsetLeft+x*sheet.offsetWidth-viewport.clientWidth/2;
  viewport.scrollTop=sheet.offsetTop+y*sheet.offsetHeight-viewport.clientHeight/2;
  mark();
 }
 function mark(){
  if(!root||!zoomed||!narrow.matches)return;
  const frame=overview.querySelector('i');
  frame.style.left=100*viewport.scrollLeft/sheet.offsetWidth+'%';
  frame.style.top=100*viewport.scrollTop/sheet.offsetHeight+'%';
  frame.style.width=Math.min(100,100*viewport.clientWidth/sheet.offsetWidth)+'%';
  frame.style.height=Math.min(100,100*viewport.clientHeight/sheet.offsetHeight)+'%';
 }
 function layout(){
  const [w,h]=sourceSize();
  const width=Math.min(viewport.clientWidth,viewport.clientHeight*w/h);
  const enlarged=narrow.matches
   ? viewport.clientWidth*w/view(last).focus[2]
   : Math.max(width*1.65,last===0?1040:1280);
  sheet.style.width=(zoomed?enlarged:width)+'px';
  mark();
 }
 function setZoom(on,x,y){
  const [left,top,w,h]=view(last).focus;
  if(x===undefined){
   const [sw,sh]=sourceSize();
   x=narrow.matches?(left+w/2)/sw:.5;
   y=narrow.matches?(top+h/2)/sh:.5;
  }
  viewport.style.setProperty('--focus-ratio',h/w);
  zoomed=on;
  root.classList.toggle('zoomed',on);
  zoom.innerHTML=icon(on?'fit':'zoom');
  zoom.title=on?'查看全图':'放大图片';
  zoom.setAttribute('aria-label',zoom.title);
  zoom.setAttribute('aria-pressed',String(on));
  layout();
  center(x,y);
 }
 function click(e){
  if(e.target.closest('a'))return;
  const b=e.target.closest('button');
  if(b?.hasAttribute('data-picture-id'))go(+b.dataset.pictureId);
  else if(b?.hasAttribute('data-picture-turn'))turn(+b.dataset.pictureTurn);
  else if(b?.hasAttribute('data-picture-parent'))go(comparison.parent);
  else if(b===zoom)setZoom(!zoomed);
  else if(!b && sheet.contains(e.target)){
   const rect=sheet.getBoundingClientRect();
   setZoom(!zoomed,(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);
  }else if(b?.dataset.a && !earlyEvents.signal.aborted){
   // During a slow transfer, the classroom controls become available after the diagrams.
   if(b.dataset.a==='intro:0')location.hash='intro/0';
   else{pending?.removeAttribute('aria-busy');pending=b;b.setAttribute('aria-busy','true')}
  }
 }
 function go(n){
  if(n===last||!view(n))return;
  if(earlyEvents.signal.aborted)bringLesson('#'+path(n));
  else location.hash=path(n);
 }
 function turn(delta){
  const parent=view(last).parent;
  if(parent && delta<0)go(parent);
  else go(order[order.indexOf(parent??last)+delta]);
 }
 function key(e){
  if(!root||e.defaultPrevented||modal.open||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.target.tagName==='SELECT')return;
  if(e.key===' ' && e.target.tagName==='BUTTON')return;
  if(e.target===overview && e.key.startsWith('Arrow')){
   const delta={ArrowLeft:[-64,0],ArrowRight:[64,0],ArrowUp:[0,-64],ArrowDown:[0,64]};
   viewport.scrollBy(...delta[e.key]);
   e.preventDefault();
   return;
  }
  if(['PageDown','ArrowRight',' '].includes(e.key))turn(1);
  else if(['PageUp','ArrowLeft'].includes(e.key))turn(-1);
  else if(e.key==='Home'||e.key==='0')go(0);
  else if(e.key==='End')go(order.at(-1));
  else if(/^[1-8]$/.test(e.key))go(order[Number(e.key)-1]);
  else if(e.key==='Escape'&&zoomed)setZoom(false);
  else if(e.key==='Escape'&&view(last).parent)go(view(last).parent);
  else if(e.key.toLowerCase()==='f')root.querySelector('.pictureFull').click();
  else return;
  e.preventDefault();
 }
 function render(n){
  if(root&&last===n)return;
  const p=plates[n],selected=view(n).parent??n,index=order.indexOf(selected);
  const showDetail=narrow.matches && (!root||zoomed);
  pending?.removeAttribute('aria-busy');
  pending=null;
  last=n;
  document.body.classList.remove('onOpening');
  document.body.classList.add('onPictures');
  if(!root)mount();
  document.title=view(n).name+' · 星邦 AI 工作台';
  root.dataset.plate=n;
  root.querySelector('.pictureSave').dataset.a='platefile:'+n+':png';
  root.querySelector('[data-picture-turn="-1"]').disabled=index===0;
  root.querySelector('[data-picture-turn="1"]').disabled=index===order.length-1;
  for(const b of root.querySelectorAll('[data-picture-id]')){
   if(+b.dataset.pictureId===selected)b.setAttribute('aria-current','page');
   else b.removeAttribute('aria-current');
  }
  root.querySelector('select').value=selected;
  root.querySelector('.picturePicker span').innerHTML=`<b>${digits(index+1)} / ${digits(order.length)}</b>${view(n).name}`;
  viewport.setAttribute('aria-label',view(n).name);
  sheet.style.aspectRatio=sourceSize().join(' / ');
  const alt=n===0?'AI 能力全景。左边是专用 AI，中间是九种能力，右边是通用人工智能愿景。下方是从目标到交付的八步流程。':p.title+'。'+p.lead;
  sheet.innerHTML='<img draggable="false" alt="'+esc(alt)+'">'+plateHotspots(p);
  sheet.firstChild.src=p.img;
  overview.firstChild.src=p.img;
  overview.style.aspectRatio=sheet.style.aspectRatio;
  setZoom(showDetail);
 }
 function leave(){
  if(!root)return;
  observer.disconnect();
  root.remove();
  root=viewport=sheet=overview=zoom=pending=null;
  document.body.classList.remove('onPictures');
  document.title=pageTitle;
 }
 function earlyRoute(){
  if(current()>=0)render(current());
  else if(root){leave();document.body.classList.add('onOpening')}
 }
 function ready(){
  $('staticAtlas').remove();
  if(pending?.isConnected){
   pending.removeAttribute('aria-busy');
   action(pending.dataset.a);
   pending=null;
  }
 }
 narrow.addEventListener('change',()=>{if(root)setZoom(narrow.matches)});
 document.addEventListener('keydown',key);
 window.addEventListener('popstate',earlyRoute,{signal:earlyEvents.signal});
 earlyRoute();
 return {path,current,render,leave,ready,resume:()=>bringLesson('#'+path(last))};
})();
