let err=[],count=0;
for(let i=0;i<10;i++){action('layer:'+i);action('explain');if(!modal.open||!modal.innerText.includes(meaning4[i][0]))err.push(['definition',i]);modal.close()}
action('atlasIndex');if(!modal.open)err.push('index');modal.close();
for(let scene of [true,false]){
 S.scene=scene;action('mode:map');let buttons=[...document.querySelectorAll('.levelRow [data-a],.oversight [data-a]')].map(e=>e.dataset.a).filter(a=>a!=='scene');
 for(let a of buttons){action('mode:map');action(a);count++;if(S.mode==='map'||!document.querySelector('.frame h1'))err.push(a)}
}
action('detail:1.1.1');return {err,count,topics:flat4.length,variants:D.flat().reduce((s,d)=>s+d[4].length,0)}
