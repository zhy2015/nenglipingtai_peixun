// Hand-drawn scenes in the same coordinate system, rearranged for a phone.
function openingConceptMap(){
 const scenes=[
  {name:'语音识别',result:'一段录音 → 带时间码的文字',color:'#236987',pale:'#deeff4',
   art:`<path d="M3 35h5m5-9v18m7-29v41m7-34v26m7-20v15m7-23v32m7-21v9"/>
    <path d="M57 34h15m-5-5 5 5-5 5"/>
    <path class="cmPaper" d="M82 7h48l12 12v38H82z"/><path d="M130 7v13h12m-50 8h11m6 0h21m-38 9h11m6 0h15m-32 9h10"/> `},
  {name:'生成式模型',result:'一份纪要 → 按事项列出的清单',color:'#9c5c20',pale:'#fbefda',
   art:`<path class="cmPaper" d="M8 11h41v44H8z"/><path d="M16 22h25m-25 8h19m-19 8h24m-24 8h15m29-11h14m-5-5 5 5-5 5"/>
    <path class="cmPaper" d="M88 8h52v49H88z"/><path d="m96 23 3 3 6-7m4 5h20m-33 13 3 3 6-7m4 5h15m-28 9h8"/> `},
  {name:'Agent 工作台',result:'群里提问 → 查过原文的交接单',color:'#287458',pale:'#e0f1e7',
   art:`<path class="cmPaper" d="M4 17h26l6 6h23v30H4z"/><path d="M11 32h28m-28 8h20"/>
    <path d="M68 28h17m-5-5 5 5-5 5m5 10H68m5-5-5 5 5 5"/>
    <path class="cmPaper" d="M95 12h48v36h-21l-10 9v-9H95z"/><path d="m103 30 5 5 9-11m6 3h13m-13 8h9"/> `}
 ];
 function svg(narrow){
  const width=narrow?324:900, height=narrow?243:167;
  const groups=scenes.map((s,i)=>{
   const x=narrow?0:i*303, y=narrow?i*82:0;
   const illustration=narrow?'translate(9 11) scale(.82)':'translate(66 10)';
   return `<g transform="translate(${x} ${y})" style="--cm-color:${s.color};--cm-paper:${s.pale}">
    <rect width="${narrow?324:291}" height="${narrow?75:167}" rx="10" fill="${s.pale}" fill-opacity=".55"/>
    <g class="cmArt" transform="${illustration}">${s.art}</g>
    <g text-anchor="${narrow?'start':'middle'}"><text class="cmTitle" x="${narrow?138:145}" y="${narrow?31:106}">${s.name}</text>
    <text class="cmResult" x="${narrow?138:145}" y="${narrow?55:137}">${s.result}</text></g></g>`;
  }).join('');
  return `<svg data-concept-map="${narrow?'phone':'wide'}" viewBox="0 0 ${width} ${height}" role="img" aria-label="三种可交付的结果。语音识别生成带时间码的文字，生成式模型提炼修改清单，Agent 工作台接收群消息、查纪要，再交回有依据的答复。">${groups}</svg>`;
 }
 return '<figure class="cmFigure">'+svg(false)+svg(true)+'</figure>';
}
