// All product records and campaign figures below are classroom examples.
const reviewClaims=[
 ['容量 350 毫升','可用','B 款规格表','容量一栏写明 350 毫升。可以保留，交稿时附上这份规格表。'],
 ['保温 12 小时','待核实','旧广告与新规格表','12 小时来自 A 款旧广告。B 款没有给出保温时长，先删掉这句，请客户补证。'],
 ['装包镜头已找到','仅预览','素材 017 的查询记录','搜到了 6 秒镜头，当前只准预览。请项目负责人协调下载授权，剪辑拿到原片再核对。'],
 ['15 秒广告可直接交付','未完成','剪辑交接单','编导确认了 3、6、6 秒的配时。可以交分镜和字幕，原片还没拿到，成片也没导出。']
];
const jobCases=[
 {slug:'director',role:'编导',title:'装包镜头短了两秒，怎么改？',source:'分镜与素材记录',
  facts:[['原计划','拿杯 3 秒，装包 8 秒，落杯 4 秒'],['查到的素材','装包只有 6 秒，落杯可用 6 秒']],
  prompt:'总时长保持 15 秒，制片预算不增加。你批准哪一稿？',
  options:['装包改 6 秒，落杯仍为 4 秒','装包改 6 秒，落杯延至 6 秒'],answer:1,
  retry:'3 加 6 加 4 只有 13 秒。再看哪一镜还有两秒可用。',pass:'编导确认 3、6、6 秒。请剪辑核对分镜和字幕是否都在第 9 秒换镜。'},
 {slug:'design',role:'设计',title:'同一款杯子，AI 画错了哪两处？',source:'客户确认稿与 AI 生成稿 · 课堂示意',
  facts:[['客户确认稿','橙色，杯身保留品牌标志'],['AI 生成稿','蓝色，杯身没有品牌标志']],
  prompt:'新图要给客户看，产品外观必须和确认稿一致。你怎么处理？',
  options:['标出两处差异，退回修改再核对','构图好看，直接交给客户'],answer:0,
  retry:'再看一下杯身颜色和品牌标志。这两处都跟客户确认的版本不同。',pass:'设计标出颜色和标志，要求修回橙色、恢复标志。对照客户确认稿复核后再交。'},
 {slug:'edit',role:'剪辑',title:'预览能播放，就可以开剪吗？',source:'017 号镜头 · 素材记录',
  facts:[['当前权限','可搜索、可预览，原片下载未授权'],['手上已有','确认版分镜表、字幕文件']],
  prompt:'编导来问进度。你可以承诺什么？',
  options:['原片已收齐，可以导出成片','能先排时间线，原片还需授权'],answer:1,
  retry:'能播放的是预览。剪辑软件里能打开的原片还没拿到。',pass:'先按分镜排好时间线，申请原片。拿到后核对编号、时长和画幅，再替换预览。'},
 {slug:'ads',role:'投放',title:'A 的点击率更高，要给它加预算吗？',source:'同一天、同一人群 · 每条曝光 1 万次',
  facts:[['广告 A',600,6],['广告 B',400,12]],
  prompt:'这次目标是成交。现在只有点击和成交数据，下一步怎么做？',
  options:['先查花费和成交成本，复测前报批','直接给点击率更高的 A 加预算'],answer:0,
  retry:'A 多了 200 次点击，成交却少了 6 笔。再想想这次考核的目标。',pass:'B 的成交更多，但还缺实际花费。先用各自花费除以成交笔数，再给负责人看复测建议，等批准后调预算。'}
];
const newDecisions=()=>({verdict:null,reveals:[],job:0,picks:[]});
let decisions=newDecisions();

function reviewPage(){
 const shots=frameNames.map((name,i)=>'<div>'+picBox(i)+'<span>'+name+'</span></div>').join('');
 return workshopFrame('课堂模拟 · 验收通勤杯广告','130–134','AI 说“已经做完了”，你签收吗？',`
  <div class="practiceWork reviewDesk">
   <figure>
    <figcaption>编导要的是一条能直接投放的 15 秒成片。</figcaption>
    <div class="practiceFilm">${shots}</div>
    <blockquote><b>AI 交稿消息</b>“350 毫升，轻巧随行，12 小时持久保温。地铁装包镜头已找到，15 秒广告可以直接交付。”</blockquote>
   </figure>
   <section class="verdict">
    <h2>只看这条消息，你会怎样回复？</h2>
    <div class="verdictChoice">${btn('可以，直接交给投放','verdict:0')}${btn('先让我看看依据','verdict:1')}</div>
    <div class="claimBoard" aria-live="polite"></div>
   </section>
  </div>`);
}
function showClaims(){
 const {verdict,reveals}=decisions;
 const board=$('app').querySelector('.claimBoard');
 for(const [i,b] of $('app').querySelectorAll('.verdictChoice button').entries())b.setAttribute('aria-pressed',String(i===verdict));
 if(verdict===null){
  board.innerHTML='<p>先做判断，再把这条回复拆成四句话逐句核对。</p>';
  return;
 }
 const rows=reviewClaims.map(([claim,status,record,reason],i)=>{
  const shown=reveals.includes(i);
  return '<li>'+btn('<span>'+claim+'</span><b>'+(shown?status:'看依据 ＋')+'</b>','reveal:'+i,'','aria-expanded="'+shown+'"')+
   (shown?'<p><b>'+record+'</b>　'+reason+'</p>':'')+'</li>';
 }).join('');
 board.innerHTML='<p>'+(verdict?'判断得对。要看到证据才能签收。':'先别签收。AI 的话里藏着几处缺口。')+'</p>'+
  '<ol>'+rows+'</ol>'+(reveals.length===4?'<strong>退回修改。保留容量，删去未核卖点，拿到原片并验收成片后再交。</strong>':btn('展开全部依据','reveal:all'));
}
function jobRoute(i){
 return '#intro/2/roles'+(i?'/'+jobCases[i].slug:'');
}
function jobEvidence(job){
 if(job.slug==='design'){
  return '<div class="cupCompare">'+job.facts.map(([label,description],i)=>
   `<div><strong>${label}</strong>
    <svg viewBox="0 0 184 175" role="img" aria-label="${description}">
     <ellipse cx="91" cy="159" rx="52" ry="5" fill="#143938" opacity=".09"/>
     <g fill="${i?'#165997':'#d76416'}">
      <path d="M128 33q18 0 18 15v33q0 14-18 12" fill="none" stroke="${i?'#165997':'#d76416'}" stroke-width="7"/>
      <rect x="50" y="26" width="82" height="25" rx="7"/>
      <rect x="63" y="16" width="33" height="15" rx="5"/>
      <path d="M53 50h76l-6 98q-1 10-11 10H70q-10 0-11-10Z"/>
     </g>
     <path fill="${i?'#277aca':'#f48a2b'}" d="M53 51h67l-6 96q-.5 10-11 10H71q-10 0-11-10Z"/>
     <path d="M53 47h77" stroke="#193339" opacity=".5" stroke-width="3"/>
     <path d="M64 60l4 74" stroke="#fff" opacity=".23" stroke-width="5" stroke-linecap="round"/>
     ${i?'':'<path fill="white" d="M90 78l5 12 13 1-10 9 3 13-11-7-12 7 4-13-10-9 13-1Z"/>'}
    </svg></div>`).join('')+'</div>';
 }
 if(job.slug==='ads'){
  return '<div class="adNumbers">'+[['点击率',1,6],['成交笔数',2,12]].map(([metric,index,top])=>
   '<section><h3>'+metric+'</h3>'+job.facts.map(row=>{
    const value=index===1?row[1]/100:row[2];
    return `<div><span>${row[0]}</span><i aria-hidden="true" style="--value:${value/top*100}%"></i><b>${index===1?value+'% · '+row[1]+' 次':value+' 笔'}</b></div>`;
   }).join('')+'</section>').join('')+'</div>';
 }
 return '<dl class="practiceBrief">'+job.facts.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>';
}
function jobPage(){
 const current=jobCases[decisions.job];
 return workshopFrame('课堂模拟 · 四个岗位各做一个决定','134–138',current.title,`
  <nav class="jobSwitch" aria-label="换一个岗位">${jobCases.map((job,i)=>btn(job.role,'job:'+i,'','aria-pressed="'+(i===decisions.job)+'"')).join('')}</nav>
  <div class="practiceWork jobDesk">
   <figure><figcaption>${current.source}</figcaption>
    ${jobEvidence(current)}
   </figure>
   <section class="practiceTask">
    <h2>${current.prompt}</h2>
    <div class="practicePicks">${current.options.map((option,i)=>btn('<span>'+('AB'[i])+'</span><b>'+option+'</b>','decide:'+i)).join('')}</div>
    <div data-practice-feedback role="status"></div>
   </section>
  </div>`);
}
function showDecision(){
 const job=jobCases[decisions.job],choice=decisions.picks[decisions.job];
 const solved=choice===job.answer;
 const feedback=$('app').querySelector('[data-practice-feedback]');
 for(const [i,b] of $('app').querySelectorAll('.practicePicks button').entries())b.setAttribute('aria-pressed',String(choice===i));
 feedback.dataset.solved=String(solved);
 feedback.innerHTML=choice==null?'':'<strong>'+(solved?'可以这样交接':'再看一次依据')+'</strong><p>'+(solved?job.pass:job.retry)+'</p>';
}
function changeJob(index){
 bringLesson(jobRoute(index));
}
function discussDecision(op,value){
 if(op==='job')return changeJob(Number(value));
 if(op==='verdict')decisions.verdict=Number(value);
 if(op==='reveal'){
  const i=Number(value),list=decisions.reveals;
  decisions.reveals=value==='all'?reviewClaims.map((_,idx)=>idx):list.includes(i)?list.filter(n=>n!==i):[...list,i];
 }
 if(op==='decide'){
  decisions.picks[decisions.job]=Number(value);
  showDecision();
  $('app').querySelector('[data-practice-feedback]').scrollIntoView({block:'nearest'});
 }else{
  showClaims();
  if(op==='reveal'){
   const target=$('app').querySelector('[data-a="reveal:'+value+'"]')||$('app').querySelector('[data-a="reveal:3"]');
   target.focus({preventScroll:true});
   target.closest('li').scrollIntoView({block:'nearest'});
  }
 }
}
