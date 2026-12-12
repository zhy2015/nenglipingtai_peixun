// The course notes and examples are bundled with the poster for offline use.
function introConcepts(){
 const concepts=[
  ['专用 AI','把录音转成带时间码的文字','语音识别解决的是一项具体任务。剪辑可以回听那一秒，核对人名和数字。'],
  ['生成式模型','从会议文字里起草修改清单','模型能提炼、改写和翻译。没有录音依据的意见应标为待确认。'],
  ['Agent（智能体）','找到纪要，把清单交给下一位同事','工作台为模型提供会话和工具。模型提出读文件的请求，工具取回原文，工作台按约定核对结果；向群里发清单还需要发送权限。'],
  ['AGI（通用人工智能）','换一个陌生任务，还能学会并完成吗？','AGI 关注跨任务迁移、长期规划和纠错。一次成功的交稿只能说明这项任务做成了。怎样可靠衡量广泛的通用能力，仍是研究问题。']
 ];
 return '<div class="igLead"><h3>同一场审片会，AI 能交付什么？</h3></div>'+
  openingConceptMap()+
  '<aside class="cmAgi"><strong>AGI（通用人工智能）</strong><p>今天能整理纪要，明天换个从没见过的任务，还能自己学会、检查结果、改正错误吗？原图右侧画的是这个研究目标。</p></aside>'+
  '<details class="cmNotes"><summary>展开四个概念的讲解</summary><dl class="igConcepts">'+concepts.map(([term,task,detail])=>
   '<div><dt>'+esc(term)+'</dt><dd><strong>'+esc(task)+'</strong><p>'+esc(detail)+'</p></dd></div>'
  ).join('')+'</dl></details>'+
  '<div class="igRead"><h4>读原文</h4><p>了解机器学习、深度学习和生活里的 AI 应用。 '+
  introSource('菜鸟教程 · AI 简介','https://www.runoob.com/ai/ai-into.html')+'</p>'+
  '<p>结合原图右侧，继续看通用性、可靠性和长期规划。 '+
  introSource('菜鸟教程 · AGI（通用人工智能）','https://www.runoob.com/ai/agi-intro.html')+'</p></div>';
}

function introHistory(){
 const events=openingTimeline.map(event=>{
  return (event.period?'<h4 class="igPhase">'+esc(event.period)+'</h4>':'')+
   '<div class="igEvent"><div class="igEventWhen"><time class="igDate" datetime="'+esc(event.date)+'">'+esc(event.date)+'</time><small>'+esc(event.phase)+'</small></div><div>'+
   '<h5>'+esc(event.title)+'</h5><p>'+esc(event.body)+'</p>'+
   introSource(event.source,event.url)+'</div></div>';
 }).join('');
 return '<div class="igLead"><h3>AI 怎样从回答问题，走到动手交付？</h3></div>'+
  '<figure class="ht-figure"><div class="ht-drawing"></div><figcaption>点一个产品，看团队交给它什么、最后能拿回什么。</figcaption></figure>'+
  historyCases()+'<details class="ht-dates" data-timeline-sources><summary>查看 '+openingTimeline.length+
  ' 条时间记录与出处</summary><div class="igTimeline">'+events+'</div></details>';
}

function openClawFromPoster(opener=document.querySelector('[data-open-claw-map]')){
 opener?.focus({preventScroll:true});
 if(location.hash!=='#intro/0/openclaw'){
  if(opener?.hasAttribute('data-evolution-claw'))history.pushState({...cinemaState(),fromEvolutionCase:true,evolutionReturn:evolutionReturnHash()},'','#intro/0/openclaw');
  else history.replaceState({...history.state,openingReturn:location.hash||studyHash},'','#intro/0/openclaw');
 }
 showOpeningGuide('claw');
}

function showOpeningGuide(initialView='concepts'){
 const baseHash=['#intro/0/openclaw','#intro/0/timeline'].includes(location.hash)?(history.state?.openingReturn||studyHash):location.hash;
 const topics=[
  ['concepts','概念入门',introConcepts],
  ['timeline','产品时间线',introHistory,mountHistoryMap],
  ['claw','OpenClaw 架构',openingClawView,mountOpeningClaw]
 ];
 showTeachingStudio({
  kind:'intro',initialView,title:'从 AI 到 OpenClaw',
  summaryText:'',
  hero:'',footer:'',
  onSelect:id=>{
   const hash=({claw:'#intro/0/openclaw',timeline:'#intro/0/timeline'})[id]??baseHash;
   if(location.hash!==hash)history.replaceState({openingReturn:baseHash||'#intro/0',...history.state},'',location.pathname+location.search+hash);
  },
  views:topics.map(([id,label,render,mount])=>({
   id,label,mount,render:()=>'<article class="igPanel" data-intro-panel="'+id+'">'+render()+'</article>'
  }))
 });
}
