let count=0;const ok=(v,t)=>{if(!v)throw Error(t);count++};
const key=k=>document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));
const click=a=>{let el=document.querySelector('button[data-a="'+a+'"]');ok(!!el,'missing '+a);el.click()};
ok(S.mode==='pictures'&&S.plate===0,'Open on the capability picture');
click('intro:0');
ok(S.mode==='intro'&&S.plate===0,'open');
ok(document.querySelector('.openingDemo[data-open-step="poster"] [data-evolution-map]'),'evolution diagram opens the course');
for(const n of [0,1,3,4,2]){
 action('intro:'+n);
 ok(S.plate===n&&S.mode==='intro','page'+n);click('coach');ok(modal.open,'coach');modal.close();
 let buttons=Array.from(document.querySelectorAll('.hot5'));
 for(let i=0;i<buttons.length;i++){
  const b=buttons[i],r=b.getBoundingClientRect(),el=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
  ok(el?.closest('button')===b,'hit '+n+'/'+i);
  b.click();ok(modal.open&&modal.innerText.length>60,'open '+n+'/'+i);
  const views=Array.from(modal.querySelectorAll('[role="tablist"] [role="tab"]'));
  if(views.length){
   const selected=views.find(tab=>tab.getAttribute('aria-selected')==='true');
   const current=selected&&document.getElementById(selected.getAttribute('aria-controls'));
   ok(current&&!current.hidden,'current tab '+n+'/'+i);
   const other=views.find(tab=>tab!==selected && !tab.disabled);
   ok(other,'switchable views '+n+'/'+i);
   other.click();
   const panel=document.getElementById(other.getAttribute('aria-controls'));
   ok(other.getAttribute('aria-selected')==='true'&&panel&&!panel.hidden&&panel.innerText.length>30,'view panel '+n+'/'+i);
  }else{
   const d=modal.querySelector('.primary')?.dataset.a;
   ok(d&&!d.includes('undefined'),'link '+n+'/'+i);
   if(d.startsWith('detail:')){let [a,b,c]=d.split(':')[1].split('.').map(Number);ok(!!D[a]?.[b]?.[4]?.[c],d)}
  }
  modal.close();
 }
}
for(const extra of [3,4]){
 action('intro:'+extra);key('PageUp');ok(S.mode==='intro'&&S.plate===1,'Additional diagram returns to Agent');
 action('intro:'+extra);key('PageDown');ok(S.mode==='intro'&&S.plate===2,'Additional diagram leads to company');
}
key('0');click('more');click('artwork');ok(modal.innerText.includes('SVG'),'save');modal.close();
let files5=[];download=(b,n)=>files5.push([b.size,n]);window.out5=files5;
action('platefile:0:svg');action('platefile:0:png');action('platefile:1:png');
return count
