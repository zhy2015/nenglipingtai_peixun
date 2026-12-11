let bad=[];
for(let p of plates){
 if(p.img.startsWith('data:image/png;base64,')){
  const header=atob(p.img.split(',')[1].slice(0,32));
  const bytes=new DataView(Uint8Array.from(header,c=>c.charCodeAt(0)).buffer);
  if(p!==plates[0]||bytes.getUint32(0)!==0x89504e47||header.slice(12,16)!=='IHDR'||bytes.getUint32(16)!==1536||bytes.getUint32(20)!==1024)bad.push(['Invalid original poster']);
  continue;
 }
 const z=new DOMParser().parseFromString(new TextDecoder().decode(Uint8Array.from(atob(p.img.split(',')[1]),c=>c.charCodeAt(0))),'image/svg+xml').documentElement;
 document.body.appendChild(z);for(let t of z.querySelectorAll('text')){let w=t.getComputedTextLength(),m=Number(t.dataset.limit);if(w>m)bad.push([t.textContent,w,m])}
 z.remove()
}
return bad
