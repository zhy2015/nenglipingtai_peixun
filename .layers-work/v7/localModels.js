// Scores are a dated snapshot, never a claim about a particular quantized build.
const localSources={
 index:['Epoch AI · '+modelScores.snapshot,'https://epoch.ai/eci'],
 indexData:['综合分原表',modelScores.indexSource],
 examData:['分科原表',modelScores.examSource],
 qwen:['千问模型说明','https://huggingface.co/Qwen/Qwen4-35B-A3B'],
 desktop:['单卡实测记录','https://github.com/adeism/qwen4-35b-a3b-rtx4090-audit'],
 precision:['Hugging Face · 量化','https://huggingface.co/docs/transformers/en/quantization/overview'],
 expert:['千问 · 专家数量与选择','https://huggingface.co/Qwen/Qwen4-35B-A3B#model-overview'],
 teacher:['DeepSeek · 小模型训练示范','https://huggingface.co/deepseek-ai/DeepSeek-R1#deepseek-r1-distill-models'],
 pricing:['斯坦福 AI 指数 · 同等成绩下的价格变化','https://hai.stanford.edu/ai-index/2025-ai-index-report/research-and-development']
};
const localLessons=[
 {
  id:'local',year:'2026.12',label:'电脑跑 AI',tab:'比成绩',tag:'千问 Qwen4-35B-A3B',
  question:'换张考卷，谁的成绩更好？',
  story:'2025 年底，GPT-5.2 等四款模型相继发布。一年后，有人在高配家用电脑上跑通了新版千问的压缩版。电脑配有一张 RTX 4090 显卡和 128 GB 内存。',
  principle:'在这五款里，千问能排第几？先看数学，再看科学。',
  limit:'评测时各模型的设置有差异。家用压缩版的成绩也可能不同。',
  refs:['index','indexData','examData','qwen','desktop']
 },
 {
  id:'local/size',label:'省空间',tag:'模型量化',
  question:'怎样把模型装进电脑？',
  story:'给影院上方的天空选颜色。如果只能用黑、白和两种灰色，还能画出从暗到亮的细腻过渡吗？',
  principle:'给每种深浅编个号。颜色少了，编号就能写得更短。模型也能把接近的权重记成同一档，比如把 0.69 和 0.71 都记作 0.7。这样省空间的办法叫量化。',
  limit:'压缩可能丢掉细节。压缩过的模型也要重新测。',
  refs:['precision','desktop']
 },
 {
  id:'local/experts',label:'看分工',tag:'混合专家（MoE）',
  question:'每写一小段，都要全员上场吗？',
  story:'电影社拍短片，收音组每场都来。拍追逐戏就请跑步的同学上，拍舞会就换舞蹈队。',
  principle:'这款千问也会分工。模型里做计算的部件分成了许多组，每组叫一个“专家”。图里这一层每处理一小段文字，就从 256 组里挑出 8 组，另有 1 组始终参与。',
  limit:'只用一部分，能少做计算。没上场的也得存着。',
  refs:['expert']
 },
 {
  id:'local/distill',label:'当学生',tag:'模型蒸馏',
  question:'小模型能跟大模型学什么？',
  story:'假如你要教同学算最晚到场时间，光给他背“18:50”够吗？换个场次就知道了。',
  principle:'DeepSeek 团队让大模型 R1 做示范，挑出合适的解题过程和答案，用来训练更小的模型。这是模型蒸馏的一种做法。',
  limit:'学得怎么样，要拿没练过的新题来考。',
  refs:['teacher']
 },
 {
  id:'local/cost',label:'算成本',tag:'模型回答一次的成本',
  question:'6 元能写几条影片简介？',
  story:'电影社租电脑写影片简介，每小时 6 元。假设每条都合格，电脑连续干满一小时。速度变成 5 倍，每条还要花多少钱？',
  principle:'这里说的“推理成本”，指让模型生成一条简介要花多少钱。就算只写一句话也要花计算时间。写得越快，分摊租金的简介就越多。',
  limit:'这里只算租金。真要选模型，还得算检查和返工的时间。',
  refs:['pricing']
 }
];
function localNav(){
 return `<nav class="localNav" aria-label="家用电脑上的 AI，成绩与四个实验">${localLessons.map((entry,i)=>
  `<button type="button" data-era="${entry.id}" aria-controls="historyStage"><small>${i===0?'公开评测':'实验 0'+i}</small><strong>${['模型成绩','量化','混合专家','模型蒸馏','推理成本'][i]}</strong></button>`).join('')}</nav>`;
}

const modelExams={
 eci:{label:'综合分',hint:'综合分汇总了多项考试。千问和 Claude 成绩很接近，再看看单科。'},
 math:{label:'数学竞赛',hint:'数学竞赛模拟题（OTIS Mock AIME）。千问和 GPT-5.2 只差约半个百分点。'},
 science:{label:'科学难题',hint:'物理、化学和生物题（GPQA Diamond）。千问排第三。谁更强，得看比什么。'}
};
function modelBoard(exam){
 const sorted=[...modelScores.models].sort((a,b)=>b[exam]-a[exam]);
 const rows=sorted.map((model,i)=>{
  const qwen=model.name==='Qwen4-35B-A3B';
  return `<li${qwen?' class="thisQwen"':''}><span>${i+1}</span><span>${qwen?'千问 Qwen4':model.name}</span>
   <b>${model[exam].toFixed(1)}${exam==='eci'?'':'%'}</b></li>`;
 });
 return `<ol class="examList" aria-label="${modelExams[exam].label}排名">${rows.join('')}</ol>
  <p class="labReply">${modelExams[exam].hint}</p>`;
}
function localOptions(group,items){
 return `<div class="trialButtons">${Object.entries(items).map(([key,name],i)=>
  `<button type="button" data-demo="${group}" data-pick="${key}" aria-pressed="${i===0}">${name}</button>`).join('')}</div>`;
}
function showLocalLab(item){
 const caption=title=>`<div class="labHeading"><span>课堂模拟</span>${title}</div>`;
 const results=(id,html)=>`<div data-demo-result="${id}" role="status" aria-live="polite" aria-atomic="true">${html}</div>`;
 switch(item.id){
 case 'local':
  return `<div class="scoreHead"><span>公开评测</span>${localOptions('exam',Object.fromEntries(Object.entries(modelExams).map(([k,v])=>[k,v.label])))}</div>`+
   results('exam',modelBoard('eci'));
 case 'local/size':
  return caption('换一档，看看天空怎么变')+
   results('shade',skyDemo('fine'))+localOptions('shade',{fine:'256 种深浅',medium:'16 种',coarse:'4 种'});
 case 'local/experts':
  return caption('换个词，看看哪些组被选中')+
   localOptions('route',{day:'周六',plan:'去看',film:'电影'})+results('route',expertDemo('day'));
 case 'local/distill':
  return caption('你当学生，每场都要提前 10 分钟到')+studentDemo();
 case 'local/cost':
  return caption('试着加快写简介的速度')+
   localOptions('rent',{one:'每分钟 1 条',two:'每分钟 2 条',five:'每分钟 5 条'})+results('rent',rentDemo('one'));
 }
}

// Quantize only the sky's brightness indices. The illustration is not a model benchmark.
function skyDemo(pick){
 const bits={fine:8,medium:4,coarse:2}[pick],levels=2**bits;
 const shade=level=>Math.round(level*255/(levels-1));
 const sky=levels===256?'<rect width="480" height="100" fill="url(#theaterSky)"/>':
  Array.from({length:levels},(_,i)=>`<rect y="${100*i/levels}" width="480" height="${100/levels+.25}" fill="rgb(${Array(3).fill(shade(i)).join(',')})"/>`).join('');
 const share=bits===8?'全部':bits===4?'一半':'四分之一';
 return `<svg class="nightCinema" viewBox="0 0 480 110" role="img" aria-label="影院夜景，天空用 ${levels} 种灰度来画">
   <defs><linearGradient id="theaterSky" x1="0" x2="0" y1="0" y2="1"><stop stop-color="black"/><stop offset="1" stop-color="white"/></linearGradient></defs>
   ${sky}
   <g fill="#fff"><circle cx="393" cy="24" r="14"/><circle cx="52" cy="18" r="1.8"/><circle cx="223" cy="11" r="1.2"/><circle cx="275" cy="26" r="1.5"/><circle cx="98" cy="8" r="1.1"/><circle cx="430" cy="15" r="1.4"/><path d="M327 12l1 4 4 1-4 1-1 4-1-4-4-1 4-1z"/></g>
   <path fill="#4d4d4d" d="M0 68h15V52h14v25h13V58h39v21h120v5h32V70h35v9h16V60h20v8h14v19h33V68h18v6h22v7h37V48h24v28h28v34H0Z"/>
   <path fill="#181818" d="M0 90h40V77h20V64h155v15h23v17h62v-6h32V79h25v14h60v-9h28V64h35v46H0Z"/>
   <rect x="88" y="35" width="103" height="34" rx="2" fill="#151515" stroke="#eee" stroke-width="2"/>
   <text x="140" y="58" font-size="17" font-weight="650" letter-spacing="4" text-anchor="middle" fill="white">河畔影院</text>
   <path d="M54 72h168M54 78h168" stroke="#fff" stroke-dasharray="3 4" stroke-width="3"/>
   <path d="M88 107V89h16v18m12 0V89h16v18m12 0V89h16v18m12 0V89h16v18" fill="#ccc"/>
  </svg>
  <div class="shadeBudget"><strong>亮度编号用 ${bits} 位</strong><i><i style="width:${bits*12.5}%"></i></i><b>${bits===8?'原始用量':'原来的'+share}</b></div>
  <p class="labReply">${bits===8?'每一位只能填 0 或 1。用 8 位能编出 256 个号。试试只留 4 种深浅。':bits===4?'16 种深浅用 4 位就能记下，天空每个点的亮度编号只占原来一半空间。':'00、01、10、11 就够了。亮度编号省下四分之三的空间，天空却分成了色带。'}</p>`;
}

function expertDemo(pick){
 // Eight illustrative positions, not telemetry or the model's actual token boundaries.
 const [word,active]={
  day:['周六',[3,48,61,84,124,152,181,248]],
  plan:['去看',[5,32,48,87,145,160,222,245]],
  film:['电影',[17,42,64,80,139,152,174,226]]
 }[pick];
 return `<div class="expertDiagram" aria-hidden="true">
   <div><div class="expertDots">${Array.from({length:256},(_,i)=>active.includes(i)?'<b></b>':'<i></i>').join('')}</div><span>256 组选 8 组</span></div>
   <strong>＋</strong><div><div class="expertShared"><b></b></div><span>1 组共享</span></div>
  </div><p class="labReply">处理“${word}”时，亮起的 8 组和共享的 1 组一起算。选组数量来自模型说明，亮灯位置和文字分段是示意。</p>`;
}

function studentDemo(){
 return `<div class="teacherExamples"><b>大模型示范</b><span>18:30 开场　→　最晚 18:20 到</span><span>19:00 开场　→　最晚 18:50 到</span></div>
  <p class="labPrompt">新题　20:05 开场，最晚几点到？</p>
  <div class="trialButtons">${['18:50','19:55','20:15'].map(t=>`<button type="button" data-demo="student" data-pick="${t}">${t}</button>`).join('')}</div>
  <div class="labReply" data-demo-result="student" role="status">你能找出两道示范题都用到的办法吗？</div>`;
}
function studentAnswer(pick){
 return {
  '18:50':'这是上一题的答案，换了场次。试着从 20:05 往前数 10 分钟。',
  '19:55':'对了！先退 5 分钟到 20:00，再退 5 分钟到 19:55。你把同一条规律用到了新题上。',
  '20:15':'这时已经开场 10 分钟了。提前到场，要从开场时间往前算。'
 }[pick];
}
function rentDemo(pick){
 const perMinute={one:1,two:2,five:5}[pick];
 const count=perMinute*60,fen=600/count;
 return `<div class="rentLedger">
   <div><span>一小时写好</span><b>${count} 条</b></div>
   <div><span>每条分摊</span><b>${fen} 分钱</b></div>
  </div>
  <div class="coinLine" aria-hidden="true">${Array.from({length:10},(_,i)=>`<i class="${i<fen?'paid':''}">1</i>`).join('')}</div>
  <p class="labReply">6 元是 600 分。600 分 ÷ ${count} 条 ＝ 每条 ${fen} 分。${perMinute===1?'换个速度，再看看每条花多少钱。':`写得更快，租金不变。`}</p>`;
}

const localDemos={exam:modelBoard,shade:skyDemo,route:expertDemo,student:studentAnswer,rent:rentDemo};
document.addEventListener('click',event=>{
 const button=event.target.closest('#historyStage [data-demo]');
 if(!button)return;
 const lab=button.closest('.eraLab'),{demo,pick}=button.dataset;
 for(const b of lab.querySelectorAll('[data-demo]'))b.setAttribute('aria-pressed',String(b===button));
 lab.querySelector(`[data-demo-result="${demo}"]`).innerHTML=localDemos[demo](pick);
});
