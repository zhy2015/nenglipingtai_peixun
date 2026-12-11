// Shared dialog navigation, keyboard controls and playback lifecycle for classroom demonstrations.
let teachingStudioSession = null;

function releaseTeachingStudio(){
 const session = teachingStudioSession;
 if(!session) return;
 teachingStudioSession = null;
 session.events.abort();
 for(const cleanup of session.cleanups) cleanup();
 modal.removeAttribute('aria-labelledby');
}

function showTeachingStudio({kind, title, summaryText, hero, footer, views, bindLinks, initialView, onSelect}){
 const tabAttribute = "data-"+kind+"-tab";
 releaseTeachingStudio();
 const tabs = views.map(({id,label},i)=>
  '<button type="button" role="tab" '+tabAttribute+'="'+id+'" id="'+kind+'-tab-'+id+'" aria-controls="'+kind+'-panel-'+id+'" aria-selected="'+(i===0)+'" tabindex="'+(i===0?0:-1)+'">'+
  '<span class="skTabIcon skIcon-'+id+'" aria-hidden="true"></span>'+label+'</button>'
 ).join('');
 const panels = views.map(({id})=>
  '<section role="tabpanel" id="'+kind+'-panel-'+id+'" aria-labelledby="'+kind+'-tab-'+id+'" tabindex="0" hidden></section>'
 ).join('');
 show(title,'<div class="skStudio" data-lesson="'+kind+'"><div class="skNav" role="tablist" aria-label="'+esc(title)+'">'+tabs+'</div>'+
  '<div class="skViewport">'+panels+'</div><div class="skFoot">'+footer+'</div></div>');
 const heading = modal.querySelector('h2');
 heading.id = kind+'-studio-title';
 modal.setAttribute('aria-labelledby',heading.id);
 const intro = document.createElement('div');
 intro.className = 'skIntroduction';
 heading.replaceWith(intro);
 intro.append(heading);
 const summary = document.createElement('p');
 summary.textContent = summaryText;
 intro.append(summary);
 intro.insertAdjacentHTML('afterend',hero);
 const studio = modal.querySelector('.skStudio');
 const nav = studio.querySelector('.skNav');
 const viewport = studio.querySelector('.skViewport');
 const session = {events:new AbortController(),cleanups:[],mounted:new Set(),scroll:new Map(),active:null};
 teachingStudioSession = session;
 function selectView(view){
  if(session.active===view.id) return;
  if(session.active){
   const leaving = studio.querySelector('#'+kind+'-panel-'+session.active);
   session.scroll.set(session.active,viewport.scrollTop);
   leaving.dispatchEvent(new Event(kind+'viewhide'));
   leaving.hidden = true;
  }
  const panel = studio.querySelector('#'+kind+'-panel-'+view.id);
  panel.hidden = false;
  if(!session.mounted.has(view.id)){
   panel.innerHTML = view.render();
   const cleanup = view.mount?.(panel);
   if(typeof cleanup==='function') session.cleanups.push(cleanup);
   session.mounted.add(view.id);
  }
  session.active = view.id;
  for(const tab of nav.querySelectorAll('['+tabAttribute+']')){
   const active = tab.getAttribute(tabAttribute)===view.id;
   tab.setAttribute('aria-selected',String(active));
   tab.tabIndex = active?0:-1;
  }
  viewport.scrollTop = session.scroll.get(view.id)||0;
  onSelect?.(view.id);
 }
 nav.addEventListener('click',event=>{
  const tab = event.target.closest('['+tabAttribute+']');
  if(tab) selectView(views.find(view=>view.id===tab.getAttribute(tabAttribute)));
 },{signal:session.events.signal});
 nav.addEventListener('keydown',event=>{
  const keys = ['ArrowLeft','ArrowRight','Home','End'];
  if(!keys.includes(event.key)) return;
  event.preventDefault();
  const buttons = [...nav.querySelectorAll('[role=tab]')];
  const current = buttons.indexOf(event.target);
  if(current<0) return;
  let next = (current+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;
  if(event.key==='Home') next=0;
  if(event.key==='End') next=buttons.length-1;
  buttons[next].focus();
  selectView(views[next]);
 },{signal:session.events.signal});
 selectView(views.find(view=>view.id===initialView)||views[0]);
 if(bindLinks) bindLinks(studio,id=>selectView(views.find(view=>view.id===id)),session.events.signal);
}

