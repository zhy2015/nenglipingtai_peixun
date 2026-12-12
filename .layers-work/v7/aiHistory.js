// Dates refer to selected papers and releases. The exercises are teaching examples.
const historyRefs={
 ...evolutionSources,...localSources,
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
  story:'你说“我想看喜剧”，它就把“看喜剧”填进一句反问。换成“来部好笑的吧”，意思差不多，它还能接上吗？',
  principle:'1956 年，达特茅斯会议讨论机器能否表现出智能。1966 年发表的 ELIZA 论文介绍了怎样用关键词和规则接话。',
  limit:'这个小程序只认“我想”开头的句子。换个说法试试。',
  refs:['dartmouth','eliza']
 },
 {
  id:'learn', year:'1986', label:'从错误中学', tag:'训练神经网络',
  question:'机器答错了，怎么学会改？',
  story:'模型猜小林只会给这部电影打 1 分，他却打了 5 分。猜低了 4 分。点一下，把差距缩小一半。',
  principle:'真实模型里有许多可以调整的数字，叫权重。1986 年的论文展示了怎样从答案往回算，看每个权重改一点会怎样影响误差。这叫反向传播。',
  limit:'练过的题猜准了，还得换部电影再试。',
  refs:['backprop']
 },
 {
  id:'vision', year:'2012', label:'分层识图', tag:'深度学习与 AlexNet',
  question:'一堆像素里，怎么认出一张票？',
  story:'先看几段线，再把它们拼起来。看见两侧的缺口和中间的虚线时，你能猜出这是什么吗？',
  principle:'2012 年，AlexNet 在图片分类比赛中大幅降低了错误率。它用多层网络学着认图，前几层能找出边缘，后面几层再把线索组合起来。',
  limit:'看出像电影票，还得验票才知道能不能入场。',
  refs:['alexnet','layers']
 },
 {
  id:'language', year:'2017–2019', label:'预测下文', tag:'Transformer 与 GPT-2',
  question:'同样是“买两张”，后面接什么？',
  story:'“买两张”只说了数量。要猜是哪种票，“影院”这个词就很有用。模型也会给前文的线索分轻重，这叫注意力。',
  principle:'2017 年，研究者提出了用到注意力的 Transformer 结构。2019 年公布的 GPT-2 用它来续写，每次预测一小段文字，再接着往下写。',
  limit:'能把句子接得很顺，也可能写错事实。',
  refs:['attention','writing']
 },
 {
  id:'chat', year:'2022', label:'按要求对话', tag:'ChatGPT 与人类反馈',
  question:'怎样让回答更符合你的要求？',
  story:'你只想先看一眼草稿，它却说“已经通知小林了”。写得再客气，这条回答也没按你的要求做。',
  principle:'2022 年，ChatGPT 开放试用。训练时，人们写示范，还会比较几种回答。系统从这些选择中学着给回答打分，再用评分改进模型。',
  limit:'你追问时，它能参照前面的对话改稿，无须重新训练。',
  refs:['feedback']
 },
 {
  id:'reason', year:'2023–2024', label:'看图与推理', tag:'GPT-4 与 o1-preview',
  question:'读出场次，就知道能赶上哪场吗？',
  story:'18:30 到影院，能看 18:30 那场吗？要答对，除了读出图上的场次，还得记住你要提前 10 分钟到。',
  principle:'2023 年，GPT-4 展示了结合图片和文字回答问题的能力，这叫多模态。2024 年，o1-preview 展示了怎样花更多时间推理，逐项核对条件。',
  limit:'图上有票价。想知道有没有连座，还得查余座。',
  refs:['vision','reason']
 },
 {
  id:'agent', year:'2025–2026', label:'自主办事', tag:'ChatGPT agent 与 OpenClaw',
  question:'会推荐电影，怎样才能把票买好？',
  story:'你定时间和预算。助手查票、算总价，条件有冲突就停下来问你。这种能用工具分步办事的助手叫 Agent。',
  principle:'2025 年，ChatGPT agent 展示了操作网页完成任务的能力。2026 年定名的 OpenClaw 让人们能从聊天软件给助手派活。',
  limit:'助手可以提建议。加预算和下单，得由你拍板。',
  refs:['agent','openclaw','loop']
 },
 localLessons[0]
];
const historyPages=[...aiMilestones,...localLessons.slice(1)];
const eraIndex=()=>Math.max(0,historyPages.findIndex(item=>location.hash==='#intro/0/history/'+item.id));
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
 const item=historyPages[index],next=historyPages[index+1],prev=historyPages[index-1];
 const part=localLessons.indexOf(item);
 const counter=part>0?('实验 '+part+' / '+(localLessons.length-1)):((index+1)+' / '+aiMilestones.length);
 return `<div class="eraSpread">
   <article class="eraReading">
    <div class="eraByline">${item.year||'动手试一试'}　${item.tag}</div>
    <h2 tabindex="-1" id="eraQuestion">${item.question}</h2>
    <p>${item.story}</p><p>${item.principle}</p>
    <p class="eraLimit">${item.limit}</p>
    ${part<0?'':localNav(item)}
   </article>
   <div class="eraLab" data-lab="${item.id}">${part<0?eraExperiment(item.id):showLocalLab(item)}</div>
  </div>
  <div class="eraBelow">
   <div class="eraSources"><b>出处</b> ${item.refs.map(k=>introSource(...historyRefs[k])).join(' ')}</div>
   <nav class="eraTurns" aria-label="按时间前后翻阅">
    ${prev?`<button data-era="${prev.id}">← 上一步</button>`:''}
    <span>${counter}</span>
    ${next?`<button data-era="${next.id}">${part===0?'做实验':'下一步'} · ${next.label} →</button>`:'<button data-era="rules">回顾第一步 ↺</button>'}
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
 if(panel.dataset.eraId===historyPages[index].id)return;
 panel.dataset.eraId=historyPages[index].id;
 const marker=Math.min(index,aiMilestones.length-1);
 host.querySelectorAll('.eraStrip button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===marker)));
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
