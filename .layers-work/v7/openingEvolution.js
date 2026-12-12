function caseArtifact(id, item) {
 const a = item.artifact;
 let content;
 switch (id) {
 case 'writing':
  content = '<p class="evDraft"><span>'+esc(a.lead)+'</span><ins>'+esc(a.continuation)+'</ins></p>';
  break;
 case 'fewshot':
  content = '<table class="evExamples"><thead><tr><th scope="col">排期表</th><th scope="col">群预告</th></tr></thead><tbody>'+
   a.examples.map(([scene,line])=>'<tr><td>'+esc(scene)+'</td><td>'+esc(line)+'</td></tr>').join('')+
   '<tr class="evNewLine"><td><small>本次新稿</small>'+esc(a.input)+'</td><td>'+esc(a.answer)+'</td></tr></tbody></table>';
  break;
 case 'chat':
  content = '<div class="evRevision"><p><span>原稿</span><del>'+esc(a.before)+'</del></p><p><span>改稿</span><ins>'+esc(a.after)+'</ins></p></div>';
  break;
 case 'vision':
  content = comparedMaterials()+'<p class="evSelect"><b>核对结果</b><span>'+esc(a.difference)+'</span></p>';
  break;
 case 'call':
 case 'mcp':
 case 'skill':
  content = '<dl class="evRecord">'+a.fields.map(([key,value])=>
   '<div><dt>'+esc(key)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>';
  break;
 case 'tool':
  content = '<p class="lookupRequest">工作台执行查表工具，筛选 <strong>'+esc(a.event)+' · '+esc(a.status)+'</strong></p>'+
   '<table class="evTable" data-case-schedule><caption>'+esc(a.table)+'</caption><thead><tr><th>活动</th><th>开播时间</th><th>状态</th></tr></thead>'+
   '<tbody><tr><td>'+esc(a.event)+'</td><td>'+esc(a.start)+'</td><td>'+esc(a.status)+'</td></tr></tbody></table>';
  break;
 case 'reason':
  content = '<ol class="workTimes">'+a.tasks.map(([task,start,end,offset,minutes])=>
   '<li><strong>'+esc(task)+'</strong><span>'+start+'–'+end+'</span><span class="workTrack" aria-hidden="true"><i style="left:'+offset/30*100+'%;width:'+minutes/30*100+'%"></i></span></li>'
  ).join('')+'</ol>';
  break;
 case 'coding':
  content = '<table class="evTable" data-template-test><thead><tr><th>生成的材料</th><th>修复前</th><th>修复后</th></tr></thead><tbody>'+
   a.rows.map(([name,before,after])=>'<tr><th scope="row">'+esc(name)+'</th><td>'+esc(before)+'</td><td>'+esc(after)+'</td></tr>').join('')+'</tbody></table>';
  break;
 case 'openclaw':
  content = '<ol class="evGroupChat"><li><b>助手查到的排期</b><p>通勤杯直播 · 周六 20:00 · 已确认</p></li>'+
   '<li><b>给编导看的通知草稿</b><p>'+esc(a.notice)+'</p></li>'+
   '<li><b>随通知附上的换稿清单</b><ul class="changeList">'+a.changes.map(([owner,place])=>'<li>'+esc(owner)+'换'+esc(place)+'</li>').join('')+'</ul></li>'+
   '<li data-case-approval><b>等编导确认</b><p><button type="button" data-approve-notice>'+esc(a.approval)+'</button></p></li></ol>';
  break;
 }
 return '<figure class="evEvidence" data-case-artifact><figcaption>'+esc(item.caption)+'</figcaption>'+content+'</figure>';
}

function caseHistory(item) {
 const label=item===evolutionSteps.tool?'工具的早期用例':'发布背景与出处';
 return '<details class="evHistory" data-case-history><summary>'+label+' · <time datetime="'+item.date+'">'+item.date+'</time></summary><p>'+esc(item.fact)+'</p><div>'+
  item.refs.map(key=>introSource(...evolutionSources[key])).join(' ')+'</div></details>';
}

function inlineNavigation(id) {
 const years=evolutionYears.some(item=>item.id===id);
 const cards=years?evolutionYears:scheduleConcepts;
 const index=cards.findIndex(item=>item.id===id);
 function neighbor(card,previous){
  if(!card)return '';
  const label=years?evolutionSteps[card.id].date.slice(0,4)+' 年':card.name;
  return '<button type="button" data-case-nav="'+card.id+'">'+(previous?'← ':'')+esc(label)+(previous?'':' →')+'</button>';
 }
 return '<nav class="evInlineNav" aria-label="'+(years?'按年份翻阅':'查看相邻分工')+'">'+
  neighbor(cards[index-1],true)+'<button type="button" data-case-collapse>收起案例 ↑</button>'+neighbor(cards[index+1],false)+'</nav>';
}

function caseNavigation(id) {
 const steps=['writing','fewshot','chat','vision'], position=steps.indexOf(id);
 function link(target,label,side) {
  return '<button type="button" data-case-nav="'+target+'" class="evReadLink '+side+'"><small>'+label+'</small><strong>'+esc(evolutionSteps[target].action)+'</strong></button>';
 }
 return '<nav class="evCaseNav" aria-label="按时间阅读案例">'+
  (position>0?link(steps[position-1],'← 上一个案例','evPrev'):'')+
  '<span class="evPageCount">'+(position+1)+' / 3</span>'+
  link(steps[position+1],id==='chat'?'接着核对海报 →':'下一个案例 →','evNext')+'</nav>';
}

function currentEvolutionStep(){
 const match=/^#intro\/0\/evolution\/([a-z]+)$/.exec(location.hash);
 return match && Object.hasOwn(evolutionSteps,match[1]) ? match[1] : null;
}

function evolutionReturnHash(){
 return location.hash===evolutionOverviewHash || history.state?.evolutionReturn===evolutionOverviewHash ? evolutionOverviewHash : '#intro/0';
}

function setInlineCase(button, expanded) {
 const panel=document.getElementById(button.getAttribute('aria-controls'));
 button.setAttribute('aria-expanded',String(expanded));
 panel.hidden=!expanded;
 if(!expanded)panel.replaceChildren();
 return panel;
}

function collapseEvolutionCase(button) {
 setInlineCase(button,false);
 if(currentEvolutionStep())history.pushState(null,'',evolutionReturnHash());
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
  if(!restore && location.hash!==hash){
   history.pushState({evolutionReturn:evolutionReturnHash()},'',hash);
  }
  const panel=setInlineCase(opener,true);
  let more='';
  if(id==='vision')more='<button type="button" class="caseRelated" data-case-nav="call">接着看助手怎样查正式排期 →</button>';
  if(id==='openclaw')more='<a class="caseRelated" href="#intro/0/openclaw" data-evolution-claw>看 OpenClaw 架构图 →</a>';
  panel.innerHTML='<article class="evInlineReader" data-evolution-detail="'+id+'" tabindex="-1">'+
   '<p class="evByline">'+esc(item.name)+' · '+esc(item.speaker)+'的提问 · 课堂模拟</p><h3 class="evSpokenRequest" data-case-request><q>'+esc(item.request)+'</q></h3>'+
   caseArtifact(id,item)+(item.body?'<p class="evOutcome">'+esc(item.body)+'</p>':'')+more+caseHistory(item)+
   inlineNavigation(id)+'</article>';
  panel.firstElementChild.focus({preventScroll:true});
  panel.scrollIntoView({block:'start'});
  return;
 }
 opener.closest('[data-early-writing]').open=true;
 opener.focus({preventScroll:true});
 if(location.hash!==hash)history.replaceState({evolutionReturn:evolutionReturnHash()},'',hash);
 show(esc(item.name)+' <span class="evHeaderDate">'+item.date.slice(0,7)+'</span>',
  '<article class="evReader" data-evolution-detail="'+id+'"><p class="evByline">通勤杯直播预告 · 课堂模拟</p>'+
  '<h3 id="evCaseTitle" tabindex="-1">'+esc(item.question)+'</h3>'+
  '<blockquote class="evBrief" data-case-request><cite>'+esc(item.speaker)+'</cite><q>'+esc(item.request)+'</q></blockquote>'+
  caseArtifact(id,item)+'<p class="evOutcome">'+esc(item.body)+'</p>'+caseHistory(item)+caseNavigation(id)+'</article>');
 modal.setAttribute('aria-labelledby','evCaseTitle');
 modal.querySelector('#evCaseTitle').focus({preventScroll:true});
}

function deliverNotice(button) {
 const a=evolutionSteps.openclaw.artifact;
 const csv=[['负责人','要换的材料','修改内容'],...a.changes].map(row=>row.join(',')).join('\r\n')+'\r\n';
 const contents={txt:a.notice+'\n',csv};
 const links=a.files.map(([ext,label])=>{
  const type=ext==='csv'?'text/csv':'text/plain';
  const href='data:'+type+';charset=utf-8,'+encodeURIComponent((ext==='csv'?'\uFEFF':'')+contents[ext]);
  return '<a class="evFile" href="'+href+'" download="通勤杯直播-'+label+'.'+ext+'"><strong>'+label+'</strong><span>'+ext.toUpperCase()+'</span><small>下载 ↓</small></a>';
 }).join('');
 const receipt=button.closest('[data-case-approval]');
 receipt.innerHTML='<b>编导已确认 · 项目群已收到（课堂模拟）</b><p>开播时间为周六晚8点。项目组收到以下两份文件。</p><div class="evFiles">'+links+'</div>';
 receipt.tabIndex=-1;
 receipt.focus({preventScroll:true});
}

document.addEventListener('click',event=>{
 const target=event.target;
 const approve=target.closest('[data-approve-notice]');
 if(approve)return deliverNotice(approve);
 const collapse=target.closest('[data-case-collapse]');
 if(collapse)return collapseEvolutionCase(collapse.closest('[data-evolution-card]').querySelector('[data-evolution-step]'));
 const caseLink=target.closest('[data-case-nav]');
 if(caseLink){
  return openEvolutionDetail(caseLink.dataset.caseNav,document.querySelector('.openingDemo [data-evolution-step="'+caseLink.dataset.caseNav+'"]'));
 }
 const entry=target.closest('.openingDemo [data-evolution-step]');
 if(entry){
  if(entry.getAttribute('aria-expanded')==='true')return collapseEvolutionCase(entry);
  return openEvolutionDetail(entry.dataset.evolutionStep,entry);
 }
});
