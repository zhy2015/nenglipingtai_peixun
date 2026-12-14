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
  story:'“照旧款来”，人听了都可能会错意。那一个能跟你聊天的程序，听懂了多少？',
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
function openingQuestionsRow(){
 return '<aside class="jobOpener" aria-label="开场一分钟">'+
  '<div><b>想想你手上的活</b><span>今天带走一张 AI 任务单</span></div>'+
  openingQuestions.map(([role,ask])=>'<div><b>'+role+'</b><span>'+ask+'</span></div>').join('')+
  '</aside>';
}
// The short opening comes before the seven dated examples. The product and copy are fictional.
function fanArtwork(){
 const repeat=(n,shape)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${i*360/n})">${shape}</g>`).join('');
 return `<svg class="fanArt" viewBox="0 0 640 360" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
  <defs>
   <linearGradient id="fanSky" x2=".86" y2="1"><stop stop-color="#8bd2bf"/><stop offset=".68" stop-color="#e5efd0"/><stop offset="1" stop-color="#fbebbb"/></linearGradient>
   <linearGradient id="fanCase"><stop stop-color="#31857a"/><stop offset=".18" stop-color="#93d6c0"/><stop offset=".43" stop-color="#d7f4d7"/><stop offset=".82" stop-color="#7ec5ad"/><stop offset="1" stop-color="#378f82"/></linearGradient>
   <linearGradient id="fanRim" x1=".2" y1="0" x2=".65" y2="1"><stop stop-color="#fdffe8"/><stop offset=".6" stop-color="#bee9cc"/><stop offset="1" stop-color="#68bda8"/></linearGradient>
   <linearGradient id="fanBlade" x2=".7" y2="1"><stop stop-color="#d2f6d3"/><stop offset="1" stop-color="#4ea997"/></linearGradient>
   <linearGradient id="fanLeaf" x2="1" y2=".5"><stop stop-color="#8fc26b"/><stop offset="1" stop-color="#187561"/></linearGradient>
   <radialGradient id="fanShadow"><stop stop-color="#204938" stop-opacity=".4"/><stop offset="1" stop-color="#194f44" stop-opacity="0"/></radialGradient>
  </defs>
  <path fill="url(#fanSky)" d="M0 0h640v360H0z"/>
  <circle cx="519" cy="73" r="134" fill="#ffdf8e"/><circle cx="519" cy="73" r="118" fill="#ffe9ab"/>
  <path fill="#80be99" d="M0 170Q73 130 190 203T434 186Q536 119 640 140V360H0Z"/>
  <path fill="#489e89" d="M0 187Q62 172 176 228T492 220Q590 170 640 177V360H0Z"/>
  <path fill="#267a6a" d="M0 245Q242 169 470 258Q564 296 640 228V360H0Z"/>
  <ellipse cx="317" cy="342" rx="290" ry="85" fill="#f6d59a"/><ellipse cx="355" cy="284" rx="117" ry="14" fill="url(#fanShadow)"/>
  <g stroke="#fffdeb" fill="none" stroke-width="3" stroke-linecap="round" opacity=".86">
   <path d="M5 142Q83 87 165 121T306 104M71 152Q129 129 190 149T318 130M132 185Q177 165 239 177"/>
   <path d="M411 154Q478 130 529 151T660 114M410 173Q464 155 521 172T625 161"/>
  </g>
  <g fill="url(#fanLeaf)">
   <path d="M129 81Q157 94 184 56Q138 52 129 81M442 208Q505 220 524 185Q475 177 442 208M534 111Q553 64 589 75Q582 110 534 111"/>
  </g>
  <path d="M131 80L172 61M449 207l63-18M537 109l43-29" fill="none" stroke="#d2e4a5" stroke-width="2"/>
  <g transform="translate(329 129) rotate(-14)">
   <rect x="-25" y="53" width="50" height="111" rx="18" fill="#287d71"/>
   <rect x="-25" y="60" width="47" height="101" rx="17" fill="url(#fanCase)"/>
   <circle cy="122" r="10" fill="#3a8975"/><circle cy="121" r="9" fill="#fff5c9"/>
   <path d="M-3 118a4 4 0 1 0 6 0M0 116v4" stroke="#307665" fill="none" stroke-width="1.5"/>
   <path d="M-5 142h10" stroke="#478e76" stroke-linecap="round" stroke-width="3"/>
   <circle cx="7" cy="4" r="102" fill="#479484"/>
   <circle r="103" fill="url(#fanRim)" stroke="#f3ffe5" stroke-width="2"/>
   <circle r="93" fill="#22665f"/>
   ${repeat(5,'<path d="M-10 4Q-47-52-13-89Q30-96 52-70Q70-45 9 4Z" fill="url(#fanBlade)"/>')}
   <g fill="none" stroke="#e3f7d9">${repeat(38,'<path d="M0 -31Q-6 -62 0 -95" stroke-width="3.2"/>')}<circle r="94" stroke-width="5"/><circle r="74" stroke-width="1.5"/></g>
   <circle r="36" fill="url(#fanRim)"/><circle r="29" fill="#e6a74f"/><circle r="27" cy="-1" fill="#ffdc85"/>
   <path d="M-13-4H5a4 4 0 1 0-4-4M-14 2H12M-8 8H3a3.5 3.5 0 1 1-3.5 3.5" stroke="#94591e" stroke-width="2.7" fill="none" stroke-linecap="round"/>
  </g>
 </svg>`;
}

const fanBeats=['vote','compare','answer'];
function atFanOpening(){
 return eraIndex()===0 && location.hash!=='#intro/0/history/rules';
}
function fanOpening(){
 return `<section class="fanStage" data-beat="vote" aria-label="新款风扇广告审稿">
  <div class="fanScene">
   <figure class="fanShot">${fanArtwork()}
    <span class="fanTake">新款便携风扇<span>15 秒广告</span></span>
    <figcaption><span>三档风速</span><i>，</i><span>续航 8 小时</span></figcaption>
   </figure>
   <div class="fanDesk">
    <div class="fanKicker">课堂模拟　/　新款风扇审片</div>
    <div aria-live="polite" aria-atomic="true" class="fanCopy"></div>
    <nav class="fanActions" aria-label="开场翻页">
     <button type="button" data-fan="prev">← 上一步</button>
     <button type="button" data-fan="next"></button>
    </nav>
   </div>
  </div>
  <div class="fanRail"><span>开场 1 分钟</span><ol>${['审字幕','查资料','改任务'].map(t=>'<li>'+t+'</li>').join('')}</ol>
   <button type="button" data-era="rules">跳到对话实验 →</button>
  </div>
  ${openingQuestionsRow()}
 </section>`;
}
function showFanBeat(stage,beat,choice){
 const index=fanBeats.indexOf(beat);
 stage.dataset.beat=beat;
 if(beat==='vote')delete stage.dataset.pick;
 if(choice)stage.dataset.pick=choice;
 const pick=stage.dataset.pick;
 const copy=stage.querySelector('.fanCopy');
 const title=stage.closest('.aiHistory').querySelector('.liveIntro h1');
 title.textContent=['AI 写的这句字幕，能直接用吗？','核对完资料，你会留下哪半句？','“照旧款来”，AI 该学什么？'][index];
 const vote=pick==='pass'?'你选了“直接用”。':pick==='hold'?'你选了“先等等”。':'';
 if(beat==='vote'){
  copy.innerHTML=`<h2>离交片只剩 5 分钟</h2>
   <p>客户只说了句“照旧款来”，AI 就交了这句字幕。现在轮到你拍板。</p>
   <div class="fanVotes"><button type="button" data-fan="pass">A　直接用</button><button type="button" data-fan="hold">B　先等等</button></div>
   <p class="fanAside">如果只能追问一句，你会问什么？</p>`;
 }else if(beat==='compare'){
  copy.innerHTML=`<h2>找到了两份产品资料</h2>
   <dl><div><dt>旧款广告</dt><dd>续航 8 小时</dd></div><div><dt>新款规格表</dt><dd>三档风速，未标续航</dd></div></dl>
   <p class="fanAside">${vote}“8 小时”这个数字是从哪儿来的？</p>`;
 }else{
  copy.innerHTML=`<h2>节奏可以借，卖点要查。</h2>
   <p>新款的风速有依据。“续航 8 小时”只在旧广告里出现过，先删掉这半句。</p>
   <blockquote><b>把“照旧款来”说清楚</b>写 15 秒风扇广告。节奏仿旧稿，卖点只用新款规格表。花钱先问我，交分镜和字幕。</blockquote>`;
 }
 const next=stage.querySelector('[data-fan="next"]');
 stage.querySelector('.fanRail button').hidden=beat==='answer';
 next.textContent=['看两份资料 →','揭晓怎么改 →','试试程序怎么接话 →'][index];
 stage.querySelector('[data-fan="prev"]').hidden=index===0;
 stage.querySelectorAll('.fanRail li').forEach((el,i)=>el.setAttribute('aria-current',i===index?'step':'false'));
}
function advanceFan(stage,action){
 const index=fanBeats.indexOf(stage.dataset.beat)+(action==='prev'?-1:1);
 if(index<0)return;
 if(index===fanBeats.length)return turnEra(aiMilestones[0],true);
 showFanBeat(stage,fanBeats[index],['pass','hold'].includes(action)?action:null);
 if(!stage.contains(document.activeElement)||document.activeElement.hidden)
  stage.querySelector('[data-fan="next"]').focus({preventScroll:true});
 if(innerWidth<=760)stage.closest('.aiHistory').scrollIntoView({block:'start'});
}
function returnToFan(){
 history.pushState(null,'','#intro/0');
 showOpeningEntry();
 const stage=document.querySelector('#app .fanStage');
 showFanBeat(stage,'answer');
 stage.querySelector('[data-fan="next"]').focus({preventScroll:true});
 window.scrollTo(0,0);
}

function historyOverview(){
 return `<section class="aiHistory" aria-label="AI 发展历程与原理">
   <div class="liveIntro">${historyLead}${fanOpening()}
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
    ${item.id==='rules'?'<button type="button" data-rule-prev>← 审广告</button>':''}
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
 const fan=host.querySelector('.fanStage');
 const opening=atFanOpening();
 const scene=opening?'fan':item.id;
 if(panel.dataset.eraId===scene)return;
 panel.dataset.eraId=scene;
 fan.hidden=!opening;
 fan.querySelector('.jobOpener').hidden=!opening;
 host.querySelector('.eraStrip').hidden=opening;
 panel.hidden=opening;
 if(!study){
  const intro=index<4;
  host.querySelector('.liveIntro .historyLead p').textContent=`现场主线　/　${segments[intro?'history':'movie'].range} 分钟　·　${intro?'人工智能发展史':'订票与 AI 实测'}`;
  host.querySelector('.liveIntro h1').textContent=intro?openingHeading:'从写邀请到买票，哪步要你点头？';
 }
 host.querySelectorAll('.eraStrip button,.localNav button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.era===item.id)));
 if(opening){
  panel.replaceChildren();
  showFanBeat(fan,'vote');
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
  const fan=document.querySelector('#app .fanStage:not([hidden])');
  if(fan)return advanceFan(fan,forward?'next':'prev');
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
   if(!forward)return returnToFan();
  }
 }
 const list=localLessons.includes(current)?localLessons:aiMilestones;
 const next=list[list.indexOf(current)+(forward?1:-1)];
 if(next)turnEra(next,!fromStrip);
 else if(forward&&list===aiMilestones)$('historyStage').querySelector('.toPractice')?.click();
}
