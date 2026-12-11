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
   '<p class="evSelect"><b>AI 选'+esc(a.chosen)+'</b>'+esc(a.reason)+'</p>';
  break;
 case 'tool': {
  const missing = a.planned-a.usable;
  content = '<div class="evLookup"><dl><div><dt>AI 问素材库</dt><dd>这条装包镜头够剪 '+a.planned+' 秒吗？</dd></div>'+
   '<div><dt>素材库回复</dt><dd>找到原片了。装包动作可以用 <strong>'+a.usable+' 秒</strong>。</dd></div></dl>'+
   '<div class="evMeter" style="grid-template-columns:'+a.usable+'fr '+missing+'fr"><span>已有 '+a.usable+' 秒</span><span>差 '+missing+' 秒</span></div>'+
   '<small>原片编号 '+esc(a.clip)+'</small></div>';
  break;
 }
 case 'reason': {
  const extra=a.proposal[2]-a.original[2];
  content = '<div class="evOptions"><div><strong>补拍一个特写</strong><span>还得再拍 '+extra+' 秒，今天来不及。</span></div>'+
   '<div><strong>多留一会儿结尾</strong><span>工位镜头从 '+a.original[2]+' 秒留到 '+a.proposal[2]+' 秒，用手头的素材就够。</span></div></div>'+
   '<div class="evProposal"><b>AI 建议用现有镜头</b><p>'+a.shots.map((shot,i)=>esc(shot)+' '+a.proposal[i]+' 秒').join(' ＋ ')+' ＝ 15 秒</p></div>';
  break;
 }
 case 'coding':
  content = '<div class="evCueCompare"><div class="evCueModes" role="group" aria-label="对照第 9 秒的字幕">'+
   '<button type="button" data-cue-mode="before" aria-pressed="false">修之前</button><button type="button" data-cue-mode="after" aria-pressed="true">修好后</button></div>'+
   '<div class="evCueScreen" data-cue-screen>'+picBox(2)+'<b class="evStillAt">第 9 秒 · 工位</b>'+
   '<div class="evFilmCaption" aria-live="polite"><span data-cue-version="before" hidden>'+esc(spoken(approvedCut)[1])+'</span>'+
   '<span data-cue-version="after">'+esc(a.line)+'</span></div></div>'+
   '<p class="evCueNote" aria-live="polite"><span data-cue-version="before" hidden>画面已经切到工位，字幕还停在上一句。再等 2 秒才会换。</span>'+
   '<span data-cue-version="after">前面两镜一共 9 秒。画面一切到工位，对应的字幕就出现了。</span></p>'+
   '<details data-cue-source><summary>看字幕文件里的这一行</summary><pre>3\n'+esc(a.after)+' --&gt; '+esc(a.end)+'\n'+esc(a.line)+'</pre></details></div>';
  break;
 case 'openclaw':
  content = '<ol class="evGroupChat"><li><b>助手查完原片，回群里问</b><p>装包只有 6 秒。把剩下的 2 秒给结尾，可以吗？</p></li>'+
   '<li><b>编导拍板</b><p>'+esc(a.approval)+'</p></li>'+
   '<li><b>助手调用导出工具，把文件交回群里</b><div class="evFiles">'+
   a.files.map(([format,name])=>btn('<strong>'+(format==='CSV'?'分镜表':'字幕文件')+'</strong><span>'+(format==='CSV'?'每个镜头剪几秒':'每句话何时出现')+'</span><small>下载 ↓</small>',
     'cut:'+format.toLowerCase(),'evFile','title="'+esc(name)+'"')).join('')+'</div></li></ol>';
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
 const more=id==='openclaw'?'<button type="button" data-evolution-claw>看群里的助手怎样查资料 →</button>':'';
 const opening=item.takeaway?
  '<p class="evByline">15 秒通勤杯广告 · 课堂模拟</p><div data-case-request class="evSpokenRequest"><b>'+esc(item.speaker)+'说</b>'+
  '<h3 id="evCaseTitle" tabindex="-1"><q>'+esc(item.request)+'</q></h3></div>':
  '<p class="evByline">15 秒通勤杯广告 · 课堂模拟</p><h3 id="evCaseTitle" tabindex="-1">'+esc(item.question)+'</h3>'+
  '<blockquote class="evBrief" data-case-request><cite>'+esc(item.speaker)+'</cite><q>'+esc(item.request)+'</q></blockquote>';
 show(esc(item.name)+' <span class="evHeaderDate">'+item.date.slice(0,7)+'</span>',
  '<article class="evReader" data-evolution-detail="'+id+'">'+opening+caseArtifact(id,item)+
  (item.takeaway?'<p class="evTakeaway">'+esc(item.takeaway)+'</p>':'')+'<p class="evOutcome">'+esc(item.body)+'</p>'+more+
  '<details class="evHistory" data-case-history><summary>产品背景与出处</summary><p><time datetime="'+item.date+'">'+item.date+'</time> · '+esc(item.fact)+'</p><div>'+
  item.refs.map(key=>introSource(...evolutionSources[key])).join(' ')+'</div></details>'+caseNavigation(id)+'</article>');
 modal.setAttribute('aria-labelledby','evCaseTitle');
 modal.querySelector('#evCaseTitle').focus({preventScroll:true});
}
function currentEvolutionStep(){
 const match=/^#intro\/0\/evolution\/([a-z]+)$/.exec(location.hash);
 return match && Object.hasOwn(evolutionSteps,match[1]) ? match[1] : null;
}
