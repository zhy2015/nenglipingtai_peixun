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
   proof = artifact.shots.map(([shot])=>'<span class="evMapShot">'+picBox(shot)+'<b>'+['A 取杯','B 装包'][shot]+'</b></span>').join('');
   break;
  case 'tool':
   proof = '<span class="evMapLineLabel">'+esc(artifact.clip)+' · 需要 '+artifact.planned+' 秒</span>'+
    '<span class="evMapDuration" style="--available:'+100*artifact.usable/artifact.planned+'%"><b>可用 '+artifact.usable+' 秒</b><span>差'+(artifact.planned-artifact.usable)+'秒</span></span>';
   break;
  case 'reason':
   proof = '<span class="evMapLineLabel">B 稿配时</span><span class="evMapCut">'+artifact.proposal.map(t=>'<b style="flex-grow:'+Number(t)+'">'+Number(t)+' 秒</b>').join('')+'</span>';
   break;
  case 'coding':
   proof = '<span class="evMapLineLabel">第三句字幕入点</span><span class="evMapTime"><s>'+esc(artifact.before.slice(3,8))+'</s> → <b>'+esc(artifact.after.slice(3,8))+'</b></span>';
   break;
  case 'openclaw':
   proof = artifact.files.map(([format])=>'<span class="evMapFile"><b>'+esc(format)+'</b>'+({CSV:'分镜',SRT:'字幕'}[format]||'')+'</span>').join('');
   break;
 }
 return '<span class="evMapProof evMapProof-'+id+'" data-evolution-preview="'+id+'">'+proof+'</span>';
}

function evolutionFigure() {
 const lanes = [
  {title:'写稿与选镜',scope:'语言模型与多模态模型',ids:['writing','fewshot','chat','vision']},
  {title:'查证与交付',scope:'工具、推理模型与 Agent',ids:['tool','reason','coding','openclaw']}
 ];
 const rows = lanes.map(({title,scope,ids}, i)=>{
  const nodes = ids.map(id=>{
   const step = evolutionSteps[id];
   return '<li><button type="button" class="evMapNode" data-evolution-step="'+id+'" aria-haspopup="dialog">'+
    '<span class="evMapMeta"><time datetime="'+step.date+'">'+step.date.slice(0,7)+'</time><span>'+esc(step.name)+'</span></span>'+
    '<strong class="evMapAction">'+esc(step.action)+'</strong>'+evolutionMapPreview(id,step.artifact)+'</button></li>';
  }).join('');
  return '<section class="evMapLane '+(i?'evMapDelivery':'evMapDraft')+'"><div class="evMapLead">'+
   '<h2>'+title+'</h2><p>'+scope+'</p>'+(i?'':'<small class="evMapHint">点节点读案例 →</small>')+'</div><ol class="evMapRail">'+nodes+'</ol></section>';
 }).join('');
 const sources = Object.values(evolutionSources).map(([label,url])=>'<li>'+introSource(label,url)+'</li>').join('');
 return '<figure class="evMap" data-evolution-map aria-label="用一条通勤杯广告看模型与 Agent 的八个发展节点">'+
  '<div class="evMapSheet">'+rows+'</div><figcaption><details class="evoSources"><summary>查看日期与项目出处</summary>'+
  '<ul class="evoSourceList">'+sources+'</ul></details><aside class="evMapBranch" aria-label="从 OpenClaw 延伸的项目">'+
  '<b>OpenClaw 的生态</b><span><strong>nanobot</strong> 受它启发</span><span><strong>NemoClaw</strong> 为它提供隔离运行环境</span>'+
  '</aside></figcaption></figure>';
}
