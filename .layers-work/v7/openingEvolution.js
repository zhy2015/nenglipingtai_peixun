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
  content = '<div class="evoStills">'+a.shots.map(([shot,label])=>picBox(shot,label)).join('')+'</div>'+
   '<p class="evSelect"><b>'+esc(a.chosen)+'</b><span>'+esc(a.reason)+'</span></p>';
  break;
 case 'tool':
  content = '<div class="evClipRecord" data-case-clip>'+picBox(1)+
   '<div><strong>'+esc(a.scene)+'</strong><small>原片编号 '+esc(a.clip)+'</small>'+
   '<p>可用 <b>'+a.usable+' 秒</b></p></div></div>';
  break;
 case 'reason':
  content = '<div class="evCutOptions">'+a.options.map(option=>
   '<div data-cut-option>'+picBox(option.shot)+'<div><strong>'+esc(option.title)+'</strong><p><q>'+esc(option.line)+'</q></p>'+
   '<small>'+esc(option.effect)+'</small></div></div>'
  ).join('')+'</div>';
  break;
 case 'coding': {
  const times=time(approvedCut), captions=spoken(approvedCut);
  content = '<table class="evCaptionExport" data-caption-export><thead><tr><th scope="col">定稿分镜</th>'+
   '<th scope="col">这一镜的字幕</th></tr></thead><tbody>'+
   a.shots.map((shot,i)=>'<tr><th scope="row">'+esc(shot)+'<small>'+times[i]+'–'+times[i+1]+' 秒</small></th>'+
    '<td>'+esc(captions[i])+'</td></tr>').join('')+'</tbody></table>';
  break;
 }
 case 'openclaw':
  content = '<ol class="evGroupChat"><li><b>助手</b><p>'+esc(a.reply)+'</p></li>'+
   '<li data-case-approval><b>编导</b><p>'+esc(a.approval)+'</p></li>'+
   '<li><b>助手用导出工具做好文件，发回群里</b><div class="evFiles">'+
   a.files.map(([format,name])=>btn('<strong>'+(format==='CSV'?'分镜表':'字幕文件')+'</strong><span>'+format+'</span><small>下载 ↓</small>',
     'cut:'+format.toLowerCase(),'evFile','title="'+esc(name)+'"')).join('')+'</div></li></ol>';
  break;
 }
 return '<figure class="evEvidence" data-case-artifact><figcaption>'+esc(item.caption)+'</figcaption>'+content+'</figure>';
}

function caseHistory(item) {
 return '<details class="evHistory" data-case-history><summary>产品背景与出处</summary><p><time datetime="'+item.date+'">'+item.date+'</time> · '+esc(item.fact)+'</p><div>'+
  item.refs.map(key=>introSource(...evolutionSources[key])).join(' ')+'</div></details>';
}

function caseNavigation(id) {
 const steps=['writing','fewshot','chat','vision'], position=steps.indexOf(id);
 function link(target,label,side) {
  return '<button type="button" data-case-nav="'+target+'" class="evReadLink '+side+'"><small>'+label+'</small><strong>'+esc(evolutionSteps[target].action)+'</strong></button>';
 }
 return '<nav class="evCaseNav" aria-label="按时间阅读案例">'+
  (position>0?link(steps[position-1],'← 上一个案例','evPrev'):'')+
  '<span class="evPageCount">'+(position+1)+' / 3</span>'+
  link(steps[position+1],id==='chat'?'接着看画面 →':'下一个案例 →','evNext')+'</nav>';
}

function currentEvolutionStep(){
 const match=/^#intro\/0\/evolution\/([a-z]+)$/.exec(location.hash);
 return match && Object.hasOwn(evolutionSteps,match[1]) ? match[1] : null;
}

function setInlineCase(button, expanded) {
 const panel=document.getElementById(button.getAttribute('aria-controls'));
 const label=button.querySelector('[data-case-toggle-label]');
 if(label){
  if(!label.dataset.original)label.dataset.original=label.textContent;
  label.textContent=expanded?'收起案例':label.dataset.original;
 }
 button.setAttribute('aria-expanded',String(expanded));
 panel.hidden=!expanded;
 if(!expanded)panel.replaceChildren();
 return panel;
}

function collapseEvolutionCase(button) {
 setInlineCase(button,false);
 if(currentEvolutionStep())history.pushState(null,'','#intro/0');
 button.focus({preventScroll:true});
 button.scrollIntoView({block:'nearest'});
}

function openEvolutionDetail(id, opener, restore=false) {
 const item=evolutionSteps[id];
 if(!item||!opener)return;
 const previous=document.querySelector('.openingDemo [data-evolution-step][aria-expanded="true"]');
 if(previous && previous!==opener)setInlineCase(previous,false);
 if(modal.open)modal.close();
 const hash='#intro/0/evolution/'+id;
 if(opener.hasAttribute('aria-controls')){
  if(!restore && location.hash!==hash)history.pushState(null,'',hash);
  const panel=setInlineCase(opener,true);
  const more=id==='openclaw'?'<button type="button" data-evolution-claw>看 OpenClaw 架构图 →</button>':'';
  panel.innerHTML='<article class="evInlineReader" data-evolution-detail="'+id+'" tabindex="-1">'+
   '<p class="evByline">'+esc(item.name)+' · '+esc(item.speaker)+'的提问 · 课堂模拟</p><h3 class="evSpokenRequest" data-case-request><q>'+esc(item.request)+'</q></h3>'+
   caseArtifact(id,item)+(item.body?'<p class="evOutcome">'+esc(item.body)+'</p>':'')+more+caseHistory(item)+
   '<button type="button" data-case-collapse>收起案例 ↑</button></article>';
  panel.firstElementChild.focus({preventScroll:true});
  panel.scrollIntoView({block:'start'});
  return;
 }
 opener.focus({preventScroll:true});
 if(location.hash!==hash)history.replaceState(null,'',hash);
 show(esc(item.name)+' <span class="evHeaderDate">'+item.date.slice(0,7)+'</span>',
  '<article class="evReader" data-evolution-detail="'+id+'"><p class="evByline">15 秒通勤杯广告 · 课堂模拟</p>'+
  '<h3 id="evCaseTitle" tabindex="-1">'+esc(item.question)+'</h3>'+
  '<blockquote class="evBrief" data-case-request><cite>'+esc(item.speaker)+'</cite><q>'+esc(item.request)+'</q></blockquote>'+
  caseArtifact(id,item)+'<p class="evOutcome">'+esc(item.body)+'</p>'+caseHistory(item)+caseNavigation(id)+'</article>');
 modal.setAttribute('aria-labelledby','evCaseTitle');
 modal.querySelector('#evCaseTitle').focus({preventScroll:true});
}
