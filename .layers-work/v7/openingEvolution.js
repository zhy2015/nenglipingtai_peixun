function caseArtifact(id, item) {
 const a = item.artifact;
 let content;
 switch (id) {
 case 'writing':
  content = '<p class="evDraft"><span>'+esc(a.lead)+'</span><ins>'+esc(a.continuation)+'</ins></p>';
  break;
 case 'fewshot':
  content = '<table class="evExamples"><thead><tr><th>画面动作</th><th>对应口播</th></tr></thead><tbody>'+
   a.examples.map(([scene,line])=>'<tr><td>'+esc(scene)+'</td><td>'+esc(line)+'</td></tr>').join('')+
   '<tr class="evNewLine"><td><small>本次新稿</small>'+esc(a.input)+'</td><td>'+esc(a.answer)+'</td></tr></tbody></table>';
  break;
 case 'chat':
  content = '<div class="evRevision"><p><span>原稿</span><del>'+esc(a.before)+'</del></p><p><span>改稿</span><ins>'+esc(a.after)+'</ins></p></div>';
  break;
 case 'vision':
  content = '<div class="evoStills">'+a.shots.map(([i,label])=>picBox(i,label)).join('')+'</div>'+
   '<p class="evSelect"><b>选 '+esc(a.chosen)+'</b>'+esc(a.reason)+'</p>';
  break;
 case 'tool': {
  const missing = a.planned-a.usable;
  content = '<div class="evProbe"><p><b>'+esc(a.clip)+'</b>地铁装包动作</p>'+
   '<div class="evMeter" style="grid-template-columns:'+a.usable+'fr '+missing+'fr"><span>可用 '+a.usable+' 秒</span><span>缺 '+missing+' 秒</span></div>'+
   '<div class="evScale"><span>入点 · 0 秒</span><span>分镜要求 · '+a.planned+' 秒</span></div></div>';
  break;
 }
 case 'reason': {
  const cut = (label,times)=>'<div class="evCut"><b>'+label+'</b><div style="grid-template-columns:'+times.map(n=>n+'fr').join(' ')+'">'+
   times.map((n,i)=>'<span>'+esc(a.shots[i])+' <b>'+n+' 秒</b></span>').join('')+'</div></div>';
  content = '<div class="evCutSheet">'+cut('原稿',a.original)+cut('B 稿建议',a.proposal)+'</div>';
  break;
 }
 case 'coding':
  content = '<div class="evSubtitle"><p class="evTestTime">第三条字幕的入点 <del>'+esc(a.before)+'</del> → <b>'+esc(a.after)+'</b></p>'+
   '<div class="evCue"><span>3</span><code>'+esc(a.after)+' --&gt; '+esc(a.end)+'</code><strong>'+esc(a.line)+'</strong></div></div>';
  break;
 case 'openclaw':
  content = '<div class="evApproval"><b>定稿记录</b><span>'+esc(a.approval)+'</span></div><div class="evFiles">'+
   a.files.map(([format,name])=>btn('<span>'+esc(format)+'</span><strong>'+esc(name)+'</strong><small>下载 ↓</small>',
     'cut:'+format.toLowerCase(),'evFile')).join('')+'</div>';
  break;
 }
 return '<figure class="evEvidence" data-case-artifact><figcaption>'+esc(item.caption)+'</figcaption>'+content+'</figure>';
}

function caseNavigation(id) {
 const steps=Object.keys(evolutionSteps), position=steps.indexOf(id);
 function link(target,label,side) {
  return '<button type="button" data-case-nav="'+target+'" class="evReadLink '+side+'"><small>'+label+'</small><strong>'+esc(evolutionSteps[target].action)+'</strong></button>';
 }
 return '<nav class="evCaseNav" aria-label="按时间阅读案例">'+
  (position>0?link(steps[position-1],'← 上一个案例','evPrev'):'')+
  '<span class="evPageCount">'+(position+1)+' / '+steps.length+'</span>'+
  (position+1<steps.length?link(steps[position+1],'下一个案例 →','evNext'):'')+'</nav>';
}

function openEvolutionDetail(id, opener) {
 if (!Object.hasOwn(evolutionSteps,id)) return;
 const item=evolutionSteps[id];
 // Let the native dialog remember the current timeline node as its return target.
 if(modal.open)modal.close();
 opener?.focus({preventScroll:true});
 history.replaceState(null,'','#intro/0/evolution/'+id);
 const more=id==='openclaw'?'<button type="button" data-evolution-claw>看 OpenClaw 怎样调工具 →</button>':'';
 show(esc(item.name)+' <span class="evHeaderDate">'+item.date.slice(0,7)+'</span>',
  '<article class="evReader" data-evolution-detail="'+id+'">'+
  '<p class="evByline">15 秒通勤杯广告 · 课堂模拟</p><h3 id="evCaseTitle" tabindex="-1">'+esc(item.question)+'</h3>'+
  '<blockquote class="evBrief" data-case-request><cite>'+esc(item.speaker)+'</cite><q>'+esc(item.request)+'</q></blockquote>'+
  caseArtifact(id,item)+'<p class="evOutcome">'+esc(item.body)+'</p>'+more+
  '<details class="evHistory" data-case-history><summary>产品背景与出处</summary><p><time datetime="'+item.date+'">'+item.date+'</time> · '+esc(item.fact)+'</p><div>'+
  item.refs.map(key=>introSource(...evolutionSources[key])).join(' ')+'</div></details>'+caseNavigation(id)+'</article>');
 modal.setAttribute('aria-labelledby','evCaseTitle');
 modal.querySelector('#evCaseTitle').focus({preventScroll:true});
}
function currentEvolutionStep(){
 const match=/^#intro\/0\/evolution\/([a-z]+)$/.exec(location.hash);
 return match && Object.hasOwn(evolutionSteps,match[1]) ? match[1] : null;
}
