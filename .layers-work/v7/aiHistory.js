// Dates refer to selected papers and releases. The exercises are teaching examples.
const historyRefs={
 ...evolutionSources,...localSources,
 dartmouth:['达特茅斯学院 · 1956 年夏季研究项目','https://home.dartmouth.edu/about/artificial-intelligence-ai-coined-dartmouth'],
 eliza:['ELIZA 原论文 · 1966','https://courses.cs.umbc.edu/331/papers/eliza.january1966.html'],
 backprop:['《自然》· 反向传播论文','https://www.nature.com/articles/323533a0'],
 weights:['权重怎么算','https://developers.google.com/machine-learning/crash-course/linear-regression?hl=zh-cn'],
 tabby:['橘猫 · Roc0ast3r','https://commons.wikimedia.org/wiki/File:Red_tabby_staring_at_camera_%282023-08-27%29.jpg'],
 shiba:['柴犬 · Picography','https://commons.wikimedia.org/wiki/File:Picography-curious-dog-animal-pet-house-home-sm-1.jpg'],
 alexnet:['AlexNet 论文 · 2012','https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html'],
 layers:['网络各层的可视化研究','https://arxiv.org/abs/1311.2901'],
 attention:['Transformer 原论文 · 2017','https://arxiv.org/abs/1706.03762'],
 feedback:['OpenAI · ChatGPT 的训练方法','https://openai.com/index/chatgpt/']
};
const aiMilestones=[
 {
  id:'rules', year:'1956–1966', label:'手写规则', tag:'达特茅斯会议与 ELIZA',
  question:'会接话，就听懂了吗？',
  story:'先试一个只会接话的小程序。你能用一句话让它露馅吗？',
  principle:'你说“我想看喜剧”，它问“你为什么想看喜剧？”现在只加一个“也”。',
  limit:'“我也想看喜剧。”你猜，它还能接上吗？',
  refs:['dartmouth','eliza']
 },
 {
  id:'learn', year:'1986', label:'从错误中学', tag:'权重与学习',
  question:'总评是 72 分，期末占几成？',
  story:'老师没公布算分办法。小林平时 100 分，期末 60 分。这两项各占几成，就是它们的权重。先猜各占一半，算出 80 分，猜高了 8 分。',
  principle:'这个小模型就是一个算式。期末分数低，让它多占一点，总评就会降。实际训练时，可以从预测误差往回算，找出该往哪儿调。1986 年的论文讲了这种办法，叫反向传播。',
  limit:'权重是乘在输入上的数。在其他模型里，它可以为负，也不必凑成 100%。',
  refs:['backprop','weights']
 },
 {
  id:'vision', year:'2012', label:'分层识图', tag:'深度学习与 AlexNet',
  question:'只看尖耳朵，能分清猫和狗吗？',
  story:'橘猫和柴犬都有尖耳朵。先猜一猜，再看它们的鼻子和嘴。哪条线索让你更有把握了？',
  principle:'2012 年，AlexNet 赢得图像分类比赛。训练时，它用大量标好类别的图片来调整权重。前几层学着找边缘，后几层把线索组合成复杂的形状，最后判断类别。',
  limit:'我们遮住照片让你猜。模型看到的是整张图，判断时会组合许多线索。',
  refs:['alexnet','layers','tabby','shiba']
 },
 {
  id:'language', year:'2017–2019', label:'预测下文', tag:'Transformer 与 GPT-2',
  question:'同样是“买两张”，后面接什么？',
  story:'只说“买两张”，你能猜出买什么吗？加上“影院”或“火车站”，你会换答案吗？',
  principle:'猜票种时，“影院”比“两张”更有用。2017 年提出的 Transformer 用注意力机制，让模型在不同位置用上不同的线索。2019 年公布的 GPT-2 就用它来续写。',
  limit:'写出一段，就把它也算进前文，再猜下一段。',
  refs:['attention','writing']
 },
 {
  id:'chat', year:'2022', label:'按要求对话', tag:'ChatGPT 与人类反馈',
  question:'两条回答，你更满意哪一条？',
  story:'你想先看一眼邀请消息，满意了再自己发。两位助手各给了一个回答，你会选哪个？',
  principle:'2022 年，ChatGPT 开放试用。训练时，人们也会这样比较回答。系统从许多次选择中学会给回答打分，再用评分改进模型。',
  limit:'一次选择只是一条反馈。这里点选不会训练真实模型。',
  refs:['feedback']
 },
 {
  id:'reason', year:'2023–2024', label:'看图与推理', tag:'GPT-4 与 o1-preview',
  question:'读出场次，就知道能赶上哪场吗？',
  story:'小林发来一张影院截图。你要挑一场赶得上的，还想知道有没有连座。哪些能直接读出来，哪些要算，哪些得另外查？',
  principle:'2023 年，GPT-4 展示了把图和文字放在一起处理的能力，叫多模态。2024 年，o1-preview 展示了怎样花更多时间，分步骤想问题。',
  limit:'能读到开场时间，能算出到达时间。还有什么信息要查？',
  refs:['vision','reason']
 },
 {
  id:'agent', year:'2025–2026', label:'自主办事', tag:'ChatGPT agent 与 OpenClaw',
  question:'预算只差 5 元，助手能做主吗？',
  story:'你交代时间和预算，让助手挑两张连座票。它得先查场次和余座，再算总价。要是便宜的场次赶不上，赶得上的又超预算呢？',
  principle:'能用工具一步步办事的助手叫 Agent。2025 年，ChatGPT agent 展示了怎样操作网页。2026 年定名的 OpenClaw 可以从聊天软件接任务。',
  limit:'你让助手查票，等于同意它多花 5 元吗？',
  refs:['agent','openclaw','loop']
 }
];
const historyPages=[...aiMilestones,...localLessons];
function eraIndex(){
 const hash=studyTopic();
 if(hash===studyHash)return aiMilestones.length;
 return Math.max(0,historyPages.findIndex(item=>hash==='#intro/0/history/'+item.id));
}
const eraDiagram=[
 '<rect x="3" y="3" width="22" height="15" rx="2"/><path d="M8 8l3 3-3 3m6 0h5M14 18v5M8 23h12"/>',
 '<path d="M3 4v20h22M7 20L23 6"/><circle cx="8" cy="11" r="2"/><circle cx="17" cy="16" r="2"/><circle cx="18" cy="5" r="2"/>',
 '<path d="M2 9l12-6 12 6-12 6zM2 14l12 6 12-6M2 19l12 6 12-6"/>',
 '<rect x="2" y="16" width="6" height="8" rx="1"/><rect x="11" y="16" width="6" height="8" rx="1"/><path d="M21 16h5v8h-5M5 12C5 1 23 1 23 12M14 12q4-8 9 0"/>',
 '<path d="M4 3h14q2 0 2 2v10H9l-6 4V5q0-2 1-2zM22 9h3v4m0 1v11l-5-4h-8v-3M8 8h7m-7 3h4"/>',
 '<rect x="2" y="4" width="24" height="20" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M3 21l7-6 4 4 5-7 6 7"/>',
 '<path d="M3 5h15l-3-3m3 3-3 3M3 5v14q0 4 5 4h5M23 9v4M11 16l5 5 10-10"/>',
 '<rect x="2" y="4" width="24" height="16" rx="2"/><path d="M10 25h8m-4-5v5M7 15v-3m5 3V8m5 7v-5m5 5V7"/>'
];

function eraStrip(print=false){
 return (print?[...aiMilestones,localLessons[0]]:aiMilestones).map((item,i)=>{
  const icon=`<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">${eraDiagram[i]}</svg>`;
  const face=`<span class="eraYear">${item.year}</span><span class="eraPoint">${icon}</span><strong>${item.label}</strong>`;
  return print?`<div>${face}</div>`:`<button type="button" data-era="${item.id}" aria-controls="historyStage">${face}</button>`;
 }).join('');
}
const openingQuestions=[
 ['编导','创意能变成分镜吗？'],
 ['设计','产品画错怎么查？'],
 ['剪辑','找到镜头就能剪吗？'],
 ['投放','点击率高就加钱吗？']
];
const nextQuestion=[
 '说法那么多，能让机器从错题里自己找规律吗？',
 '成绩有分数可比，换成一张照片，机器该学着看什么？',
 '认猫要看几条线索，读懂一句话要看哪些词？',
 '会接下半句，就能按你说的“先别发”办吗？',
 '助手能写邀请了。小林发来一张截图，它能看懂吗？',
 '能算出赶不赶得上，余座要去哪里查？',
 '加 5 元要你点头。换成广告少了 2 秒，谁来拍板？'
];
const wallHeading='哪一句，<span class="wallMark">你也想问<svg aria-hidden="true" viewBox="0 0 310 26" preserveAspectRatio="none"><path pathLength="1" d="M5 17Q146 1 300 7 Q202 10 100 21"/></svg></span>？';
const wallQuestions=[
 {lines:['我就用大白话说，','AI 能听懂吗？'],topic:'对话实验',hash:'#intro/0/history/rules'},
 {lines:['说好能省时间，','怎么比自己做还慢？'],topic:'交代任务',hash:'#intro/2/demo/2'},
 {lines:['它明明在瞎编，','怎么比我还肯定？'],topic:'核对交稿',hash:'#intro/2/review'},
 {lines:['我让它帮我做，','它怎么教起我来了？'],topic:'让助手查票',hash:'#intro/0/history/agent'},
 {lines:['AI 还没弄明白，','怎么又来个 Agent？'],topic:'谁来做什么',hash:'#intro/1/team'},
 {lines:['哪些活儿我能撒手，','哪些还得自己盯？'],topic:'四个岗位',hash:'#intro/2/roles'}
];
const wallSketches=[
 'M6 32Q8 14 22 14C32 14 29 29 21 28C11 25 31 5 46 7M36 3L48 7L42 18',
 'M27 8C4 5 1 39 25 38C48 41 52 6 27 8ZM26 12L26 24L35 28M21 3L32 3M9 10L5 6',
 'M4 17Q25-2 50 19Q28 42 4 17ZM27 11C18 10 16 28 26 28C39 30 39 11 27 11ZM12 30L8 36M41 30L46 36',
 'M4 28Q13 11 18 13T14 31Q26 13 30 18T25 32Q37 26 47 26M9 39Q22 33 41 34',
 'M4 20L15 19L19 6L23 18L36 20L24 24L20 38L16 25ZM38 3L38 13M33 8L44 8M44 24L44 34M39 29L49 29',
 'M13 12Q16 1 28 3C43 4 43 16 31 21Q24 23 25 29M25 36L25 38M5 13L2 8M44 7L49 3'
];
const wallDoodle=i=>'<svg class="wallDoodle" viewBox="0 0 53 42" aria-hidden="true"><path d="'+wallSketches[i]+'"/></svg>';

function atQuestionWall(){
 return eraIndex()===0 && location.hash!=='#intro/0/history/rules';
}
function questionOpening(){
 const notes=wallQuestions.map(({lines},i)=>`<button type="button" class="qnote paper-${i}" style="--i:${i}" data-wall-note="${i}" aria-pressed="false">
   <b class="number" aria-hidden="true">0${i+1}</b>${wallDoodle(i)}<span>${lines.join('<br>')}</span>
  </button>`).join('');
 return `<section class="questionWall" aria-label="开场问题墙">
  <div class="wallBoard">${notes}</div>
  <div class="wallActions">
   <button type="button" data-wall-reset hidden>← 回问题墙</button>
   <a data-wall-jump hidden></a>
   <button type="button" data-era="rules" aria-controls="historyStage">带着问题，开始 →</button>
  </div>
 </section>`;
}
// Enlarging a question is optional. No response is requested or stored.
function focusWall(wall,button){
 const current=wall.querySelector('[data-wall-note][aria-pressed="true"]');
 const next=button===current?null:button;
 if(current)current.setAttribute('aria-pressed','false');
 if(next)next.setAttribute('aria-pressed','true');
 wall.classList.toggle('isSolo',!!next);
 wall.querySelector('[data-wall-reset]').hidden=!next;
 wall.querySelector('[data-era="rules"]').hidden=!!next;
 const jump=wall.querySelector('[data-wall-jump]');
 jump.hidden=!next;
 jump.removeAttribute('aria-busy');
 if(next){
  const {topic,hash}=wallQuestions[next.dataset.wallNote];
  jump.href=hash;
  jump.textContent='看这段 · '+topic+' →';
 }
 (next||current)?.focus({preventScroll:true});
}
function openWallLesson(link){
 const state={fromWall:true};
 if(!$('initialOpening'))return bringLesson(link.hash,state);
 // During a slow first load the history labs are ready before the rest of the course.
 if(link.hash.startsWith('#intro/0/history/')){
  history.pushState(state,'',link.hash);
  showOpeningEntry();
  $('eraQuestion').focus({preventScroll:true});
  window.scrollTo(0,0);
 }else{
  // Keep the note open and cancellable while its destination is still loading.
  link.setAttribute('aria-busy','true');
  link.textContent='正在打开这段课…';
 }
}
function returnToWall(){
 if($('nav').querySelector('.wallBack'))return bringLesson('#intro/0');
 history.pushState(null,'','#intro/0');
 showOpeningEntry();
 document.querySelector('#app .questionWall [data-era="rules"]').focus({preventScroll:true});
 window.scrollTo(0,0);
}

function historyOverview(){
 return `<section class="aiHistory" aria-label="AI 发展历程与原理">
   <div class="liveIntro">${historyLead}${questionOpening()}
    <nav class="eraStrip" aria-label="现场主线的七个问题">${eraStrip()}</nav>
   </div>
   <div class="studyIntro" hidden>
    <div class="historyLead"><div><p>课后探索　/　公开评测与四个自选实验</p>
     <h1 class="openingTitle" tabindex="-1">家里的电脑，能跑多强的 AI？</h1></div>
     ${btn('← 返回现场主线','resumeClass')}</div>
    ${localNav()}
   </div>
   <div id="historyStage"></div>
  </section>
  <section class="movieChapter" hidden>${openingLead}${evolutionFigure()}</section>`;
}
function historyPanel(index){
 const item=historyPages[index],part=localLessons.indexOf(item),study=part!==-1;
 const list=study?localLessons:aiMilestones;
 const position=list.indexOf(item),next=list[position+1],prev=list[position-1];
 const category=['learn','vision','reason','agent'].includes(item.id)?'互动':'必讲';
 const turn=item.id==='rules'?'<button type="button" data-rule-next>加一个“也” →</button>':next?`<button data-era="${next.id}">下一步 · ${next.label} →</button>`:
  study?'<button data-era="local">再比一次 ↺</button>':btn('从订票到广告 · 谁拍板 →','lesson:ad','toPractice');
 return `<div class="eraSpread">
   <article class="eraReading">
    <div class="eraByline">${study?'':'<span>'+category+'</span>'}${item.year||'实验 0'+part}　${item.tag}</div>
    <h2 tabindex="-1" id="eraQuestion">${item.question}</h2>
    <p class="eraStory">${item.story}</p><p class="eraPrinciple">${item.principle}</p>
    <p class="eraLimit">${item.limit}</p>
   </article>
   <div class="eraLab" data-lab="${item.id}">${study?showLocalLab(item):eraExperiment(item.id)}</div>
  </div>
  ${study?'':'<p class="nextQuestion phoneQuestion">'+nextQuestion[position]+'</p>'}
  <div class="eraBelow">
   <div class="eraSources"><b>出处</b> ${item.refs.map(k=>introSource(...historyRefs[k])).join(' ')}</div>
   <nav class="eraTurns" aria-label="${study?'自选实验':'现场讲课'}翻页">
    ${item.id==='rules'?'<button type="button" data-rule-prev>← 问题墙</button>':''}
    ${prev?`<button data-era="${prev.id}">← 上一步</button>`:''}
    <span>${position+1} / ${list.length}</span>${turn}
   </nav>
  </div>`;
}
function showOpeningEntry(){
 const host=document.querySelector('#app .aiHistory');
 if(!host)return;
 const movie=Boolean(currentEvolutionStep() || location.hash===evolutionOverviewHash || history.state?.fromEvolutionCase);
 const index=eraIndex(),item=historyPages[index],study=!movie&&localLessons.includes(item);
 host.closest('.posterLayout').dataset.track=study?'study':'live';
 setTrack(study);
 host.hidden=movie;
 host.nextElementSibling.hidden=!movie;
 if(movie){
  host.nextElementSibling.querySelector('[data-back-history]').dataset.backHistory=history.state?.eraOrigin||'agent';
  return;
 }
 host.querySelector('.liveIntro').hidden=study;
 host.querySelector('.studyIntro').hidden=!study;
 const panel=host.querySelector('#historyStage');
 const wall=host.querySelector('.questionWall');
 const opening=atQuestionWall();
 const scene=opening?'wall':item.id;
 if(panel.dataset.eraId===scene)return;
 panel.dataset.eraId=scene;
 wall.hidden=!opening;
 host.querySelector('.eraStrip').hidden=opening;
 panel.hidden=opening;
 if(!study){
  const intro=index<4;
  host.querySelector('.liveIntro .historyLead p').textContent=`现场主线　/　${segments[intro?'history':'movie'].range} 分钟　·　${intro?'人工智能发展史':'订票与 AI 实测'}`;
  const title=host.querySelector('.liveIntro h1');
  if(opening)title.innerHTML=wallHeading;
  else title.textContent=intro?openingHeading:'从写邀请到买票，哪步要你点头？';
 }
 host.querySelectorAll('.eraStrip button,.localNav button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.era===item.id)));
 if(opening){
  panel.replaceChildren();
  focusWall(wall,null);
  return;
 }
 panel.innerHTML=historyPanel(index);
 if(item.id==='learn')updateGrade(panel,'reset');
 if(item.id==='vision')updateAnimal(panel,'ear');
 if(item.id==='language')updateWords(panel);
}
function turnEra(item,focusPanel){
 const hash='#intro/0/history/'+item.id;
 const study=localLessons.includes(item);
 if(location.hash!==hash)history.pushState(study?history.state:null,'',hash);
 showOpeningEntry();
 const strip=document.querySelector(study?'.localNav':'.eraStrip');
 const target=focusPanel?$('eraQuestion'):strip.querySelector('[aria-pressed="true"]');
 target.focus({preventScroll:true});
 const panel=$('historyStage');
 if(item.id==='rules' && focusPanel && innerWidth>760)window.scrollTo(0,0);
 else if(innerWidth<=760){
  (focusPanel?panel:strip).scrollIntoView({block:'start'});
 }else if(panel.getBoundingClientRect().bottom>innerHeight || target.getBoundingClientRect().top<0){
  document.querySelector('.aiHistory').scrollIntoView({block:'start'});
 }
}
function stepHistory(forward,fromStrip=false){
 const current=historyPages[eraIndex()];
 if(current.id==='rules'&&!fromStrip){
  const wall=document.querySelector('#app .questionWall:not([hidden])');
  if(wall)return forward?turnEra(aiMilestones[0],true):focusWall(wall,null);
  const lab=document.querySelector('#historyStage [data-lab="rules"]');
  if(lab){
   if(!lab.querySelector('form').hidden)lab.querySelector('form [data-custom-rule]').click();
   const selected=lab.querySelector('[aria-pressed=true][data-trial]')?.dataset.trial;
   const step=selected==='match'?0:selected==='meaning'?2:1;
   const trial=['match','also','meaning'][step+(forward?1:-1)];
   if(trial){
    lab.querySelector('[data-trial="'+trial+'"]').click();
    if(innerWidth<=760)$('historyStage').scrollIntoView({block:'start'});
    return;
   }
   if(!forward)return returnToWall();
  }
 }
 const list=localLessons.includes(current)?localLessons:aiMilestones;
 const next=list[list.indexOf(current)+(forward?1:-1)];
 if(next)turnEra(next,!fromStrip);
 else if(forward&&list===aiMilestones)$('historyStage').querySelector('.toPractice')?.click();
}
