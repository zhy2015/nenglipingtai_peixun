// The same case supplies the short proofs on the map and the full examples in the reader.
function evolutionMapPreview(id, artifact) {
 let proof;
 switch (id) {
  case 'writing':
   proof = '<span class="evMapLineLabel">续写稿</span><span>…'+esc(artifact.continuation)+'</span>';
   break;
  case 'fewshot':
   proof = [['旧稿',artifact.examples[0][1]],['新稿',artifact.answer]].map(([label,line])=>
    '<span class="evMapSample"><small>'+label+'</small><span>'+esc(line.split('你也')[0])+'<b>你也</b>…</span></span>').join('');
   break;
  case 'chat':
   proof = '<s>'+esc(artifact.before.split('，')[0])+'</s><span>'+esc(artifact.after)+'</span>';
   break;
  case 'vision':
   proof = artifact.shots.map(([shot],i)=>'<span class="evMapShot'+(i===1?' evMapPicked':'')+'">'+picBox(shot)+'<b>'+['左图','AI 选右图'][i]+'</b></span>').join('');
   break;
  case 'tool':
   proof = '<span class="evMapLineLabel">想用 '+artifact.planned+' 秒</span>'+
    '<strong>素材库查到 '+artifact.usable+' 秒</strong><span class="evMapDuration" aria-hidden="true" style="--available:'+100*artifact.usable/artifact.planned+'%"></span>';
   break;
  case 'reason': {
   const short = artifact.original[1]-artifact.proposal[1];
   const extra = artifact.proposal[2]-artifact.original[2];
   proof = '<span class="evMapLineLabel">装包少 '+short+' 秒</span><strong>→ 结尾多留 '+extra+' 秒</strong>';
   break;
  }
  case 'coding':
   proof = '<span class="evMapLineLabel">画面已到工位</span><span>字幕晚 2 秒 → <b>跟上画面</b></span>';
   break;
  case 'openclaw':
   proof = '<span class="evMapLineLabel">群里交代 → 等你点头</span><strong>收到分镜表和字幕</strong>';
   break;
 }
 return '<span class="evMapProof evMapProof-'+id+'" data-evolution-preview="'+id+'">'+proof+'</span>';
}

function evolutionFigure() {
 const lanes = [
  {title:'写口播、挑画面',scope:'这句话配什么画面？',ids:['writing','fewshot','chat','vision']},
  {title:'查素材、交文件',scope:'镜头少了两秒，怎么办？',ids:['tool','reason','coding','openclaw']}
 ];
 const rows = lanes.map(({title,scope,ids}, i)=>{
  const nodes = ids.map(id=>{
   const step = evolutionSteps[id];
   return '<li><button type="button" class="evMapNode" data-evolution-step="'+id+'" aria-haspopup="dialog">'+
    '<span class="evMapMeta"><time datetime="'+step.date+'">'+step.date.slice(0,7)+'</time><span>'+esc(step.name)+'</span></span>'+
    '<strong class="evMapAction">'+esc(step.action)+'</strong>'+evolutionMapPreview(id,step.artifact)+'</button></li>';
  }).join('');
  return '<section class="evMapLane '+(i?'evMapDelivery':'evMapDraft')+'"><div class="evMapLead">'+
   '<h2>'+title+'</h2><p>'+scope+'</p>'+(i?'':'<small class="evMapHint">点一格看例子 →</small>')+'</div><ol class="evMapRail">'+nodes+'</ol></section>';
 }).join('');
 const sources = Object.values(evolutionSources).map(([label,url])=>'<li>'+introSource(label,url)+'</li>').join('');
 return '<figure class="evMap" data-evolution-map aria-label="用一条通勤杯广告看模型与 Agent 的八个发展节点">'+
  '<div class="evMapSheet">'+rows+'</div><figcaption><details class="evoSources"><summary>查看日期与项目出处</summary>'+
  '<ul class="evoSourceList">'+sources+'</ul></details><details class="evMapBranch"'+(printing?' open':'')+'><summary>从 OpenClaw 延伸的项目</summary>'+
  '<p><strong>nanobot</strong> 受它启发，做了一个轻量的个人助手。</p><p><strong>NemoClaw</strong> 为它提供独立的运行环境，可以限制助手访问哪些资源。</p>'+
  '</details></figcaption></figure>';
}
