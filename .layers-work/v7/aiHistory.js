// Dates refer to selected papers and releases. The exercises are teaching examples.
const historyRefs={
 ...evolutionSources,
 dartmouth:['达特茅斯学院 · 1956 年夏季研究项目','https://home.dartmouth.edu/about/artificial-intelligence-ai-coined-dartmouth'],
 eliza:['ELIZA 原论文 · 1966','https://courses.cs.umbc.edu/331/papers/eliza.january1966.html'],
 backprop:['《自然》· 反向传播论文','https://www.nature.com/articles/323533a0'],
 alexnet:['AlexNet 论文 · 2012','https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html'],
 layers:['网络各层的可视化研究','https://arxiv.org/abs/1311.2901'],
 attention:['Transformer 原论文 · 2017','https://arxiv.org/abs/1706.03762'],
 feedback:['OpenAI · ChatGPT 的训练方法','https://openai.com/index/chatgpt/']
};
const aiMilestones=[
 {
  id:'rules', year:'1956–1966', label:'手写规则', tag:'达特茅斯会议与 ELIZA',
  question:'会接话，就听懂了吗？',
  story:'1956 年，达特茅斯会议探讨机器能否表现出智能。1966 年，研究者发表论文，介绍能按关键词接话的程序 ELIZA。',
  principle:'这个小程序只认一句话的开头。看见“我想”，就把后面的内容填进“你为什么想……？”里。',
  limit:'同一个意思，换个说法，规则就可能失效。',
  refs:['dartmouth','eliza']
 },
 {
  id:'learn', year:'1986', label:'从错误中学', tag:'神经网络与反向传播',
  question:'机器答错了，怎么学会改？',
  story:'机器学习让程序从许多例子中学出规律。1986 年的论文展示了怎样训练一种由多层计算单元连成的模型，叫神经网络。',
  principle:'模型先预测，再对答案。反向传播算出各个连接对误差的影响，训练程序据此调整连接的强弱，也就是“权重”。',
  limit:'在一道题上越猜越准，还得换新题检验。',
  refs:['backprop']
 },
 {
  id:'vision', year:'2012', label:'分层识图', tag:'深度学习与 AlexNet',
  question:'一堆像素里，怎么认出一张票？',
  story:'2012 年，AlexNet 在 ImageNet 图像分类比赛中大幅降低了错误率。它用大量带标签的图片训练了多层神经网络。',
  principle:'前几层能学到边缘等简单特征，后面的层把线索组合起来，帮助判断画面中有什么。这种层层学习的方式叫深度学习。',
  limit:'认出一张票，还不能证明这张票能入场。',
  refs:['alexnet','layers']
 },
 {
  id:'language', year:'2017–2019', label:'预测下文', tag:'Transformer 与 GPT-2',
  question:'同样是“买两张”，后面接什么？',
  story:'2017 年，研究者提出 Transformer 架构。2019 年公布的语言模型 GPT-2 用它从大量文本里学习怎样接着写。',
  principle:'注意力机制让模型结合前文里相关的线索。生成时，它预测下一个文字片段，接在原文后，再继续预测。',
  limit:'读起来很顺的答案，仍然可能写错事实。',
  refs:['attention','writing']
 },
 {
  id:'chat', year:'2022', label:'按要求对话', tag:'ChatGPT 与人类反馈',
  question:'怎样让回答更符合你的要求？',
  story:'2022 年，ChatGPT 开放研究预览。训练人员示范怎样回答，还把同一问题的多个回答排出好坏。',
  principle:'训练时，系统从这些比较中学会给回答打分，再用评分改进模型。使用时，你的追问会作为本轮上下文，帮助它接着改。',
  limit:'一次追问能改变眼前的回答，不等于当场重训模型。',
  refs:['feedback']
 },
 {
  id:'reason', year:'2023–2024', label:'看图与推理', tag:'GPT-4 与 o1-preview',
  question:'读出场次，就知道能赶上哪场吗？',
  story:'2023 年，GPT-4 展示了结合图像和文字的能力。2024 年，o1-preview 展示了在复杂问题上花更多时间推理的方法。',
  principle:'多模态模型能把图片里的信息和文字要求联系起来。再把场次、路程和提前量放在一起，逐项检查条件。',
  limit:'截图能证明当时的票价。现在还有没有连座要另查。',
  refs:['vision','reason']
 },
 {
  id:'agent', year:'2025–2026', label:'自主办事', tag:'ChatGPT agent 与 OpenClaw',
  question:'会推荐电影，怎样才能把票买好？',
  story:'2025 年，ChatGPT agent 展示了操作网页完成多步任务的能力。2026 年定名的 OpenClaw 展示了从聊天软件接任务的另一种方式。',
  principle:'Agent 是能围绕目标办事的助手。模型提出下一步，程序按权限调用工具，把结果交回模型。情况变了，就调整计划或请人决定。',
  limit:'筛票可以靠固定规则。这里还让模型根据结果决定下一步。',
  refs:['agent','openclaw','loop']
 }
];
const eraIndex=()=>Math.max(0,aiMilestones.findIndex(item=>location.hash==='#intro/0/history/'+item.id));
const eraDiagram=[
 '<rect x="3" y="3" width="22" height="15" rx="2"/><path d="M8 8l3 3-3 3m6 0h5M14 18v5M8 23h12"/>',
 '<path d="M3 4v20h22M7 20L23 6"/><circle cx="8" cy="11" r="2"/><circle cx="17" cy="16" r="2"/><circle cx="18" cy="5" r="2"/>',
 '<path d="M2 9l12-6 12 6-12 6zM2 14l12 6 12-6M2 19l12 6 12-6"/>',
 '<rect x="2" y="16" width="6" height="8" rx="1"/><rect x="11" y="16" width="6" height="8" rx="1"/><path d="M21 16h5v8h-5M5 12C5 1 23 1 23 12M14 12q4-8 9 0"/>',
 '<path d="M4 3h14q2 0 2 2v10H9l-6 4V5q0-2 1-2zM22 9h3v4m0 1v11l-5-4h-8v-3M8 8h7m-7 3h4"/>',
 '<rect x="2" y="4" width="24" height="20" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M3 21l7-6 4 4 5-7 6 7"/>',
 '<path d="M3 5h15l-3-3m3 3-3 3M3 5v14q0 4 5 4h5M23 9v4M11 16l5 5 10-10"/>'
];

function eraStrip(print=false){
 return aiMilestones.map((item,i)=>{
  const icon=`<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">${eraDiagram[i]}</svg>`;
  const face=`<span class="eraYear">${item.year}</span><span class="eraPoint">${icon}</span><strong>${item.label}</strong>`;
  return print?`<div>${face}</div>`:`<button type="button" data-era="${item.id}" aria-controls="historyStage">${face}</button>`;
 }).join('');
}
function historyOverview(){
 return `<section class="aiHistory" aria-label="AI 发展历程与原理">
   ${historyLead}
   <nav class="eraStrip" aria-label="选择一个技术节点">${eraStrip()}</nav>
   <div id="historyStage"></div>
  </section>
  <section class="movieChapter" hidden>${openingLead}${evolutionFigure()}</section>`;
}
function historyPanel(index){
 const item=aiMilestones[index],next=aiMilestones[index+1],prev=aiMilestones[index-1];
 return `<div class="eraSpread">
   <article class="eraReading">
    <div class="eraByline">${item.year}　${item.tag}</div>
    <h2 tabindex="-1" id="eraQuestion">${item.question}</h2>
    <p>${item.story}</p><p>${item.principle}</p>
    <p class="eraLimit">${item.limit}</p>
   </article>
   <div class="eraLab" data-lab="${item.id}">${eraExperiment(item.id)}</div>
  </div>
  <div class="eraBelow">
   <div class="eraSources"><b>出处</b> ${item.refs.map(k=>introSource(...historyRefs[k])).join(' ')}</div>
   <nav class="eraTurns" aria-label="按时间前后翻阅">
    ${prev?`<button data-era="${prev.id}">← 上一步</button>`:''}
    <span>${index+1} / ${aiMilestones.length}</span>
    ${next?`<button data-era="${next.id}">下一步 · ${next.label} →</button>`:'<button data-era="rules">回顾第一步 ↺</button>'}
   </nav>
  </div>`;
}
function showOpeningEntry(){
 const host=document.querySelector('#app .aiHistory');
 if(!host)return;
 const movie=Boolean(currentEvolutionStep() || location.hash===evolutionOverviewHash || history.state?.fromEvolutionCase);
 host.hidden=movie;
 host.nextElementSibling.hidden=!movie;
 if(movie)host.nextElementSibling.querySelector('[data-back-history]').dataset.backHistory=history.state?.eraOrigin||'agent';
 if(movie)return;
 const index=eraIndex();
 const panel=host.querySelector('#historyStage');
 if(panel.dataset.eraId===aiMilestones[index].id)return;
 panel.dataset.eraId=aiMilestones[index].id;
 host.querySelectorAll('.eraStrip button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
 panel.innerHTML=historyPanel(index);
 if(panel.dataset.eraId==='language')predictWords(panel,false);
}
function turnEra(item,focusPanel){
 const hash='#intro/0/history/'+item.id;
 if(location.hash!==hash)history.pushState(null,'',hash);
 showOpeningEntry();
 const target=document.querySelector(focusPanel?'#eraQuestion':'.eraStrip [aria-pressed="true"]');
 target.focus({preventScroll:true});
 const panel=$('historyStage');
 if(innerWidth<=760){
  (focusPanel?panel:document.querySelector('.eraStrip')).scrollIntoView({block:'start'});
 }else if(panel.getBoundingClientRect().bottom>innerHeight || target.getBoundingClientRect().top<0){
  document.querySelector('.aiHistory').scrollIntoView({block:'start'});
 }
}
