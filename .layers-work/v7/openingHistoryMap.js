// Each scene illustrates the work product at the time of its public milestone.
const historyArt={
 chatgpt:'<path class="ht-paper" d="M6 7h66a7 7 0 0 1 7 7v18a7 7 0 0 1-7 7H28l-12 8v-8h-4a7 7 0 0 1-7-7V14a7 7 0 0 1 7-7Z"/><path d="M18 18h44m-44 9h29"/><path class="ht-tint" d="M50 33h42a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6h-2v6l-10-6H50a6 6 0 0 1-6-6V39a6 6 0 0 1 6-6Z"/><path d="M55 45h28"/>',
 claude:'<rect class="ht-paper" x="5" y="7" width="84" height="48" rx="5"/><path d="M6 19h82m-72-6h2m5 0h2m-8 16 6 5-6 5m13-1h17"/><rect class="ht-tint" x="61" y="38" width="36" height="20" rx="4"/><path d="m69 48 4 4 7-9m4 6h5"/>',
 openclaw:'<rect class="ht-paper" x="5" y="5" width="28" height="53" rx="5"/><path d="M16 11h6m-6 41h6"/><path class="ht-tint" d="M10 21h18v12h-8l-5 4v-4h-5z"/><path d="M36 24h22m-5-5 5 5-5 5m5 12H36m5-5-5 5 5 5"/><rect class="ht-paper" x="65" y="12" width="35" height="16" rx="3"/><rect class="ht-paper" x="65" y="33" width="35" height="16" rx="3"/><path d="M72 20h2m6 0h11m-19 21h2m6 0h11"/>',
 workbuddy:'<path class="ht-tint" d="M3 22h36l6 6h14v26H3z"/><path class="ht-paper" d="M9 17h15l5 5h24v7H9z"/><rect class="ht-paper" x="44" y="7" width="52" height="48" rx="3"/><path d="M45 20h50M58 21v33m-13-23h49M45 43h49"/><path class="ht-mark" d="M52 14h16"/>',
 doubao:'<path class="ht-paper" d="M5 13h32v19H20l-7 5v-5H5z"/><path d="M11 20h18m-18 5h10"/><path class="ht-tint" d="M10 42h26v17H10z"/><path d="M15 48h14m-14 5h8m15-27 9 6v7m-9 9 9-7h7m-5-5 5 5-5 5"/><path class="ht-paper" d="M59 5h27l12 12v43H59z"/><path d="M85 6v12h12m-29 9h19m-19 9h22m-22 6h13m-13 7h18"/>'
};
const historyPhases=['OpenClaw 出现前','OpenClaw 起步与定名','OpenClaw 定名后'];
const historyMonth=date=>date.slice(0,7).replace('-','.');
const historyProducts=openingTimeline.filter(event=>event.showcase);
const historyRelay=openingTimeline.find(event=>event.milestone==='relay');

function historyAxis(narrow){
 if(narrow){
  return '<path class="ht-axis" d="M16 31v396m-4-7 4 7 4-7"/>'+
   [18,177,275].map((y,i)=>'<g class="ht-phase"><path d="M33 '+(y-4)+'h13"/><text x="53" y="'+y+'">'+historyPhases[i]+'</text></g>').join('');
 }
 return '<path class="ht-axis" d="M10 175h939m-8-5 8 5-8 5"/>'+
  [[17,367,192],[384,576,480],[593,943,768]].map(([x,right,mid],i)=>{
   const gap=i===1?90:77;
   return '<g class="ht-phase"><path d="M'+x+' 28v-5H'+(mid-gap)+'M'+(mid+gap)+' 23H'+right+'v5"/><text x="'+mid+'" y="28" text-anchor="middle">'+historyPhases[i]+'</text></g>';
  }).join('');
}

function historyTimeLabel(event){
 const month=historyMonth(event.date);
 if(event.showcase.id==='openclaw'){
  return [historyMonth(historyRelay.date)+' 起步',month+' 定名'];
 }
 return [month,event.phase];
}

function historyDrawing(narrow,selected){
 const width=narrow?340:960,height=narrow?439:244;
 const rowY=[26,94,185,282,350];
 const products=historyProducts.map((event,i)=>{
  const item=event.showcase, dates=historyTimeLabel(event);
  const center=96+i*192, y=rowY[i],active=item.id===selected;
  const color=item.id==='openclaw'?'#a24c27':i<2?'#275979':'#226954';
  const accent=item.id==='openclaw'?'#f9e6d8':i<2?'#e0edf5':'#dceee3';
  const box=narrow?[23,y,313,64]:[center-88,38,176,199];
  const [x,top,w,h]=box;
  const art=narrow?'translate(33 '+(y+5)+') scale(.69)':'translate('+(center-48)+' 45) scale(.96)';
  const dotX=narrow?16:center, dotY=narrow?y+31:175;
  const pivot=item.id==='openclaw';
  const texts=narrow?
   '<text class="ht-name" x="115" y="'+(y+23)+'">'+esc(item.name)+'</text>'+
   '<text class="ht-action" x="115" y="'+(y+(pivot?55:48))+'">'+esc(item.action)+'</text>'+
   '<text class="ht-date" x="327" y="'+(y+(pivot?14:21))+'" text-anchor="end">'+esc(pivot?dates[0]:dates[0]+' '+item.dateTag)+'</text>'+
   (pivot?'<text class="ht-date" x="327" y="'+(y+35)+'" text-anchor="end">'+esc(dates[1])+'</text>':''):
   '<g text-anchor="middle"><text class="ht-name" x="'+center+'" y="132">'+esc(item.name)+'</text>'+
   '<text class="ht-action" x="'+center+'" y="160">'+esc(item.action)+'</text>'+
   '<text class="ht-date" x="'+center+'" y="202">'+esc(dates[0])+'</text>'+
   '<text class="ht-phase-note" x="'+center+'" y="222">'+esc(dates[1])+'</text></g>';
  const node='<g data-timeline-node="'+item.id+'" data-active="'+active+'" style="--ht-color:'+color+';--ht-tint:'+accent+'">'+
   '<rect class="ht-focus-bg" x="'+x+'" y="'+top+'" width="'+w+'" height="'+h+'" rx="10"/>'+
   '<g class="ht-art" transform="'+art+'">'+historyArt[item.id]+'</g>'+texts+
   '<circle class="ht-dot" cx="'+dotX+'" cy="'+dotY+'" r="'+(narrow?4.5:6.2)+'"/></g>';
  const control='<button type="button" role="tab" id="history-tab-'+item.id+'" data-timeline-product="'+item.id+'" aria-controls="history-case-'+item.id+'" aria-selected="'+active+'" tabindex="'+(active?0:-1)+'" aria-label="'+esc(item.name+'，'+item.action)+'" style="left:'+x/width*100+'%;top:'+top/height*100+'%;width:'+w/width*100+'%;height:'+h/height*100+'%"></button>';
  return {node,control};
 });
 return '<svg data-product-timeline="'+(narrow?'vertical':'horizontal')+'" viewBox="0 0 '+width+' '+height+'" role="img" aria-labelledby="history-map-title history-map-desc">'+
  '<title id="history-map-title">AI 从回答问题到动手交付的产品时间线</title><desc id="history-map-desc">'+
  esc(historyProducts.map(e=>historyMonth(e.date)+' '+e.showcase.name+'，'+e.showcase.action).join('。')+'。OpenClaw 前身在 2025 年 11 月起步，2026 年 1 月正式定名。')+'</desc>'+
  historyAxis(narrow)+products.map(p=>p.node).join('')+'</svg>'+
  '<div class="ht-targets" role="tablist" aria-label="选择产品案例" aria-orientation="'+(narrow?'vertical':'horizontal')+'">'+products.map(p=>p.control).join('')+'</div>';
}

function historyCases(){
 return historyProducts.map(event=>{
  const item=event.showcase;
  return '<section class="ht-case" data-timeline-case="'+item.id+'" role="tabpanel" id="history-case-'+item.id+'" aria-labelledby="history-tab-'+item.id+'" tabindex="0"'+(item.id==='openclaw'?'':' hidden')+'>'+
   '<div class="ht-case-head"><span>课堂模拟 · '+esc(item.name)+'</span><small>'+esc(item.context)+'</small><h4>“'+esc(item.request)+'”</h4></div>'+
   '<dl><div><dt>它怎么做</dt><dd>'+esc(item.execution)+'</dd></div><div><dt>你拿到什么</dt><dd>'+esc(item.result)+'</dd></div></dl></section>';
 }).join('');
}

function mountHistoryMap(panel){
 const figure=panel.querySelector('.ht-drawing');
 const layout=window.matchMedia('(max-width:800px)');
 let selected='openclaw';
 function draw(){
  const hasFocus=figure.contains(document.activeElement);
  figure.innerHTML=historyDrawing(layout.matches,selected);
  if(hasFocus)figure.querySelector('[aria-selected=true]').focus({preventScroll:true});
 }
 function choose(tab){
  selected=tab.dataset.timelineProduct;
  for(const button of figure.querySelectorAll('[data-timeline-product]')){
   const active=button===tab;
   button.setAttribute('aria-selected',String(active));
   button.tabIndex=active?0:-1;
  }
  for(const node of figure.querySelectorAll('[data-timeline-node]'))node.dataset.active=String(node.dataset.timelineNode===selected);
  for(const detail of panel.querySelectorAll('[data-timeline-case]'))detail.hidden=detail.dataset.timelineCase!==selected;
 }
 const events=new AbortController();
 figure.addEventListener('click',event=>{
  const tab=event.target.closest('[data-timeline-product]');
  if(tab)choose(tab);
 },{signal:events.signal});
 figure.addEventListener('keydown',event=>{
  const tabs=[...figure.querySelectorAll('[data-timeline-product]')],i=tabs.indexOf(event.target);
  if(i<0||event.altKey||event.ctrlKey||event.metaKey)return;
  const directions=layout.matches?['ArrowUp','ArrowDown']:['ArrowLeft','ArrowRight'];
  let next;
  if(event.key===directions[0])next=(i+tabs.length-1)%tabs.length;
  else if(event.key===directions[1])next=(i+1)%tabs.length;
  else if(event.key==='Home')next=0;
  else if(event.key==='End')next=tabs.length-1;
  else return;
  event.preventDefault();
  choose(tabs[next]);
  tabs[next].focus({preventScroll:true});
 },{signal:events.signal});
 layout.addEventListener('change',draw,{signal:events.signal});
 draw();
 return ()=>events.abort();
}
