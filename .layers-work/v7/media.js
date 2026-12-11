// Keep the original three-panel PNG embedded in the document. An object URL is
// reused by every shot, including print frames. Never pass image data via var().
const filmSource=(()=>{
 try{
  const data=atob(pic.slice(pic.indexOf(',')+1)),bytes=new Uint8Array(data.length);
  for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes],{type:'image/png'}))
 }catch{return pic}
})();
const filmAlts=['玄关里，女子伸手拿桌上的橙色水杯','地铁上，女子把橙色水杯放进包的侧袋','到达工位，橙色水杯立在电脑边'];
function picBox(p,caption='',cl=''){
 const all=p==='all',alt=all?filmAlts.join('。'):filmAlts[p];
 const label=['教学示意','教学分镜'].includes(caption)?'':caption;
 return '<span class="photo '+(all?'trip':'crop pic'+p)+' '+cl+'"><span class="shot"><img alt="'+esc(alt)+'" src="'+filmSource+'" draggable="false"></span>'+(label?'<span class="mediaLegend">'+esc(label)+'</span>':'')+'</span>'
}
document.addEventListener('error',e=>{
 const el=e.target;if(!el?.matches?.('.shot img'))return;
 if(el.getAttribute('src')!==pic){el.src=pic;return}
 const fallback=document.createElement('span');fallback.className='mediaError';
 fallback.textContent='示意图未能显示。'+el.alt+'。请用浏览器重新打开完整的 HTML 文件。';
 el.replaceWith(fallback)
},true);
// Mirror object-fit and the visible portion of each panel in the PNG export.
function paintMedia(ctx,img,x,y,w,h,style){
 const fit=style.objectFit;
 if((fit!=='cover'&&fit!=='contain')||!img.naturalWidth){ctx.drawImage(img,x,y,w,h);return}
 const scale=(fit==='cover'?Math.max:Math.min)(w/img.naturalWidth,h/img.naturalHeight);
 const dw=img.naturalWidth*scale,dh=img.naturalHeight*scale;
 const [px,py]=style.objectPosition.split(/\s+/).map(v=>Number.isFinite(parseFloat(v))?parseFloat(v)/100:.5);
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
 ctx.drawImage(img,x+(w-dw)*px,y+(h-dh)*(py??.5),dw,dh);ctx.restore()
}
