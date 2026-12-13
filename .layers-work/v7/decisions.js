// All product records and campaign figures below are classroom examples.
const reviewClaims=[
 ['容量 350 毫升','可用','B 款规格表','容量一栏写明 350 毫升。可以保留，交稿时附上这份规格表。'],
 ['保温 12 小时','待核实','旧广告与新规格表','12 小时来自 A 款旧广告。B 款没有给出保温时长，先删掉这句，请客户补证。'],
 ['装包镜头已找到','仅预览','素材 017 的查询记录','搜到了 6 秒镜头，当前只准预览。请项目负责人协调下载授权，剪辑拿到原片再核对。'],
 ['15 秒广告可直接交付','未完成','剪辑交接单','编导确认了 3、6、6 秒的配时。可以交分镜和字幕，原片还没拿到，成片也没导出。']
];
const jobCases=[
 {slug:'director',role:'编导',title:'客户要结尾放足 7 秒，完整装包动作还留得住吗？',source:'换个条件 · 这次重新配时',
  facts:[['原来确认的 B 稿','拿杯 3 秒，装包 6 秒，工位 6 秒'],['客户新要求','放进侧袋的 6 秒动作必须完整。结尾看清卖点，至少 7 秒。'],['新素材记录','拿杯可缩到 2 秒。工位新补拍了 7 秒。']],
  prompt:'总长仍是 15 秒，不能加速。你批准哪一稿？',
  options:['拿杯 3 秒，装包 5 秒，工位 7 秒','拿杯 2 秒，装包 6 秒，工位 7 秒'],answer:1,
  retry:'两稿都够 15 秒，但剪掉装包的 1 秒就看不全动作了。还能从哪里借 1 秒？',
  pass:'这次用 2、6、7 秒，动作完整，结尾也够长。提醒剪辑把第三镜和字幕一起改到第 8 秒。'},
 {slug:'design',role:'设计',title:'同一款杯子，AI 画错了哪两处？',source:'找不同 · 点击任一张图上的两处差异',
  facts:[['客户确认稿','橙色，杯身保留白色星标'],['AI 生成稿','蓝色，杯身没有星标']],
  pass:'请把杯身修回橙色，恢复白色星标。对照确认稿再核一遍，确认后才外发。'},
 {slug:'edit',role:'剪辑',title:'文件夹里有四样东西，哪几样能直接拿来剪？',source:'换个条件 · 假设这次原片已获授权',
  facts:[['剪辑要做什么？','把拿杯和装包两个实拍镜头剪进广告。'],['交接要求','要有能打开、画幅与时长都对得上的原始视频。']],
  pass:'拿杯和装包的原片都能导入。素材编号用来定位，预览图用于核对画面。'},
 {slug:'ads',role:'投放',title:'哪条广告更值得复测？先投票，再看下一组数',source:'课堂模拟 · 同一天、同一人群，各曝光 1 万次',
  facts:[['广告 A',600,6,90],['广告 B',400,12,240]],
  prompt:'本次按每笔成交花费更少选一条复测。你报哪条？',
  options:['报 A，等负责人批准小额复测','报 B，等负责人批准小额复测'],answer:0,
  retry:'B 成交更多，花费也更高。分别用花费除以成交笔数，再比较每笔成本。',
  pass:'A 每笔 90 ÷ 6 ＝ 15 元，B 每笔 240 ÷ 12 ＝ 20 元。A 的成本较低，先申请小额复测，批准后再花钱。'}
];
const newDecisions=()=>({verdict:null,reveals:[],job:0,picks:[],spots:[],miss:false,files:[],checked:false,votes:[]});
let decisions=newDecisions();

function reviewPage(){
 const shots=frameNames.map((name,i)=>'<div>'+picBox(i)+'<span>'+name+'</span></div>').join('');
 return workshopFrame('课堂模拟 · 验收通勤杯广告','130–134','AI 说“已经做完了”，你签收吗？',`
  <div class="practiceWork reviewDesk">
   <figure>
    <figcaption>最终目标 · 一条能直接投放的 15 秒成片</figcaption>
    <div class="practiceFilm">${shots}</div>
    <blockquote><b>AI 交稿消息</b>“350 毫升，轻巧随行，12 小时持久保温。地铁装包镜头已找到，15 秒广告可以直接交付。”</blockquote><div class="reviewProgress"></div>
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
 $('app').querySelector('.reviewProgress').innerHTML=reveals.length===4?cupTrack(2):'';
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
    <div class="cupDrawing"><svg viewBox="0 0 184 175" role="img" aria-label="${description}">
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
    </svg>${['杯身','中央图案','杯子轮廓'].map((label,k)=>btn('<span>✓</span>','mark:'+k,'cupSpot zone'+k,'aria-label="'+label+' · '+job.facts[i][0]+'"')).join('')}</div></div>`).join('')+'</div>';
 }
 if(job.slug==='ads'){
  const metrics=[['点击率',1,6],['成交笔数',2,12],['实际花费',3,240]];
  return '<div class="adNumbers">'+metrics.slice(0,decisions.votes.length+1).map(([metric,index,top])=>
   '<section><h3>'+metric+'</h3>'+job.facts.map(row=>{
    const value=index===1?row[1]/100:row[index];
    const label=index===1?value+'% · '+row[1]+' 次':value+(index===2?' 笔':' 元');
    return `<div><span>${row[0]}</span><i aria-hidden="true" style="--value:${value/top*100}%"></i><b>${label}</b></div>`;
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
    ${decisionControls(current)}
    <div data-practice-feedback role="status"></div>
   </section>
  </div>`);
}
function showDecision(){
 const slug=jobCases[decisions.job].slug;
 if(slug==='design')return showMarks();
 if(slug==='edit')return showClips();
 if(slug==='ads'&&decisions.votes.length<2)return;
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
 if(op==='again')return retryJob();
 if(op==='mark')return markCup(Number(value));
 if(op==='checkClip'||op==='clipPick')return selectClip(op,Number(value));
 if(op==='vote')return voteAd(Number(value));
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

const clipOptions=[
 ['素材编号 · CLIP-017',false],['原片 · 玄关拿杯.mov · 3 秒',true],
 ['预览图 · 地铁装包.jpg',false],['原片 · 地铁装包.mp4 · 6 秒',true]
];
const ballotLabels=['选 A','选 B','先等等'];
function decisionControls(job){
 const again=btn('重试本题','again','retryJob');
 if(job.slug==='design')return '<h2>找出两处需要修改的地方</h2><p class="jobTip">先看整只杯子，再看杯身中央。点图标记，对照客户确认稿。</p><div class="spotCount"></div>'+again;
 if(job.slug==='edit')return '<h2>勾选要导入的实拍视频</h2><div class="clipList">'+
  clipOptions.map(([file],i)=>btn('<span aria-hidden="true"></span>'+file,'clipPick:'+i,'','aria-pressed="false"')).join('')+'</div>'+
  btn('核对选择','checkClip','primary');
 let poll='';
 if(job.slug==='ads'){
  const n=decisions.votes.length;
  poll='<p class="jobTip">'+(n?decisions.votes.map((vote,i)=>(i?'看成交':'看点击')+'时'+ballotLabels[vote]).join('　→　'):'目标是降低每笔成交的花费。先举手表态，这里只记录本机选择。')+'</p>';
  if(n<2)return poll+'<h2>'+(n?'看到成交数，你改主意吗？':'只看点击，你倾向哪条？')+'</h2><div class="ballot">'+
   ballotLabels.map((label,i)=>btn(label,'vote:'+i)).join('')+'</div><p>投票后揭晓'+(n?'实际花费':'成交笔数')+'。</p>'+(n?again:'');
  poll+=again;
 }
 return poll+'<h2>'+job.prompt+'</h2><div class="practicePicks">'+job.options.map((t,i)=>btn('<span>'+('AB'[i])+'</span><b>'+t+'</b>','decide:'+i)).join('')+'</div>';
}
function retryJob(){
 if(decisions.job===1){decisions.spots=[];decisions.miss=false}
 if(decisions.job===3){decisions.votes=[];decisions.picks[3]=undefined}
 draw(false,false);
 $('app').querySelector('.jobDesk button')?.focus({preventScroll:true});
}
function markCup(i){
 decisions.miss=i===2;
 if(!decisions.miss&&!decisions.spots.includes(i))decisions.spots.push(i);
 showMarks();
}
function showMarks(){
 const {spots,miss}=decisions;
 const count=spots.length;
 $('app').querySelectorAll('.cupSpot').forEach(b=>b.setAttribute('aria-pressed',String(spots.includes(Number(b.dataset.a.split(':')[1])))));
 $('app').querySelector('.spotCount').textContent='已找到 '+count+' / 2　'+spots.map(i=>['颜色','星标'][i]).join('、');
 const box=$('app').querySelector('[data-practice-feedback]');
 box.dataset.solved=String(count===2);
 box.textContent=count===2?jobCases[1].pass:miss?'再看一眼，杯子的形状没变。':count?spots[0]===0?'颜色变了。再找找少了什么。':'星标不见了。再看看杯身。':'';
}
function selectClip(op,i){
 const picks=decisions.files;
 decisions.checked=op==='checkClip';
 if(!decisions.checked)decisions.files=picks.includes(i)?picks.filter(v=>v!==i):[...picks,i];
 showClips();
 if(decisions.checked)$('app').querySelector('[data-practice-feedback]').scrollIntoView({block:'nearest'});
}
function showClips(){
 const {files,checked}=decisions;
 $('app').querySelectorAll('.clipList button').forEach((b,i)=>b.setAttribute('aria-pressed',String(files.includes(i))));
 const box=$('app').querySelector('[data-practice-feedback]');
 const ok=clipOptions.every(([,video],i)=>video===files.includes(i));
 box.dataset.solved=String(checked&&ok);
 box.textContent=!checked?'':ok?jobCases[2].pass:files.includes(0)?'编号能找到文件，不能播放。请重新勾选。':files.includes(2)?'预览图只有一帧，看不到完整动作。请重新勾选。':'拿杯和装包各需要一段实拍视频。还差哪一段？';
}
function voteAd(i){
 if(decisions.votes.length>=2)return;
 decisions.votes.push(i);
 draw(false,false);
 const panel=$('app').querySelector('.jobDesk');
 panel.querySelector('.ballot button,.practicePicks button').focus({preventScroll:true});
 panel.scrollIntoView({block:'nearest'});
}
