// Each question is a self-contained classroom scenario. Keep the learner's
// choices separate from the lecturer's editable workshop and movie demo.
const agentPractice = [
 {
  title:'装包镜头要 8 秒，手里的片子够长吗？',
  lead:'订票时，助手先查场次，等你点头再买票。现在你当编导，让 Agent（能按目标办事的 AI 助手）找镜头，花钱前也要问你。',
  scene:'15 秒通勤杯广告 · 原计划',
  record:'助手里的模型负责理解任务、想办法。它建议去素材库找“在地铁上把杯子放进包里”的画面。',
  ask:'你要看到什么，才能判断够不够长？',
  choices:['编导写的 8 秒分镜计划','素材工具查到的实际时长','模型回复“我会去找”'],
  hints:['8 秒是想拍多长。手里究竟有几秒，还得查素材。',null,'模型提出了下一步。要知道执行结果，得等工具查完。'],
  answer:1, result:'查到了，但还差 2 秒',
  feedback:'素材工具返回 CLIP-017，时长 6 秒，只能预览。工具返回的这条记录叫“回执”。工作台把它交回模型，模型才知道要改计划。'
 },
 {
  title:'第二镜短了 2 秒，谁来定改法？',
  lead:'工作台把“总长 15 秒、装包只有 6 秒、花钱前先问”一起交给模型。这些做判断时能用的信息叫上下文。',
  scene:'素材回执 · CLIP-017 仅可预览',
  record:'模型建议把缺的 2 秒留给结尾。剪辑确认工位镜头有 6 秒可用。你决定不花钱，也不缩短广告。',
  approvedRecord:'编导已确认 B 稿。结尾从 4 秒加到 6 秒，正好补齐少掉的 2 秒。全片仍是 15 秒。',
  ask:'你是编导，要批准哪一版？',
  choices:['确认 B 稿，结尾从 4 秒加到 6 秒','让助手先付费补画面，事后再报账','只把装包改成 6 秒，其余不动'],
  hints:[null,'本单没有批准付费。助手应该先停下来，等你明确同意。','3 + 6 + 4 只有 13 秒。看看哪一镜还有 2 秒可用。'],
  answer:0, result:'你批准了改时长，没批准花钱',
  feedback:'三镜改为 3、6、6 秒，合计 15 秒。刚才负责传回结果、检查权限、等你批准的那套运行程序，图上叫 Harness。'
 },
 {
  title:'剪辑问“现在能发我什么？”',
  lead:'编导已经确认 B 稿。工作台按新时间写好了两份文件，第二镜从第 3 秒到第 9 秒。素材库仍然只允许预览。',
  scene:'编导确认 · B 稿共 15 秒',
  record:'分镜表写清每一镜拍什么，字幕文件写清每句话何时出现。原片下载权限还没拿到。',
  ask:'交接单上应该怎么写？',
  choices:['三镜都定了，成片已交付','有素材编号，原片已交付','分镜和字幕已交，原片待取'],
  hints:['分镜写好了，还要取回原片、剪好画面并导出视频。','编号能定位素材。剪辑还没有可以下载的原片。',null],
  answer:2, result:'交分镜表和字幕，标明原片待取',
  feedback:'模型提议，工具查证，助手根据结果改方案，你来拍板。打开两份文件核对第 9 秒的换镜点。下一步，带着 017 去星邦申请取片。'
 }
];

// The four services are alternatives chosen by need, never a mandatory chain.
const companyPractice = [
 {
  title:'剪辑只有预览，去哪儿取原片？',
  lead:'离交片还有半小时。剪辑点开 017，能播放，下载键却是灰的。你让助手先办哪件事？',
  scene:'剪辑交接单 · 15 秒通勤杯广告',
  brief:[['已交付','B 稿分镜表、字幕'],['地铁装包镜头','CLIP-017 · 6 秒，只能预览'],['剪辑留言','我能看到动作，但还没有能导入剪辑软件的原片。']],
  ask:'怎样知道这次能不能取到原片？', answer:2,
  actions:['再看一遍挑片步骤','找到分镜表里的编号','用项目账号申请下载','查模型还剩多少额度'],
  provider:'素材服务',receipt:'017 下载申请 · 预览已开通，原片待授权',
  hint:'取文件要调用素材工具，还得检查项目权限。',
  result:'工具可以调用，原片还要等授权',
  feedback:'xbentry 核对调用工具的权限，素材服务核对原片下载权限。这里只能预览，告诉剪辑“原片待授权”，请项目负责人协调开通。'
 },
 {
  title:'旧广告写了“保温 12 小时”，新稿能用吗？',
  lead:'投放同事想沿用上次的卖点。旧广告用的是 A 款，这次拍的是 B 款。需要给编导一份能核对的依据。',
  scene:'口播待核 · B 款橙色通勤杯',
  brief:[['旧广告 · A 款','保温 12 小时'],['待审口播 · B 款','“350 毫升，保温 12 小时。”'],['编导要求','两个数字都要标出本款资料的出处']],
  ask:'交稿前，你让助手拿什么回来？', answer:1,
  actions:['卖点文案的写作方法','B 款规格表原文','旧款广告的高清原片','上次写稿的模型账单'],
  receipt:'B 款规格表 · 容量 350 毫升，未列保温时长',
  hint:'这里要核对商品事实，得找当前型号的资料。',
  result:'保留容量，保温时长待核',
  feedback:'AssetHub 查到的 B 款规格表只支持 350 毫升。删去“保温 12 小时”，等客户补齐依据后再写。'
 },
 {
  title:'下次换个剪辑，怎么按同样的标准挑片？',
  lead:'团队发现，光搜“杯子”会找到很多拿杯的镜头。想把这次选中装包动作的方法留给下个项目。',
  scene:'剪辑经验 · 可复用的挑片标准',
  brief:[['第一步 · 看场景','是否在地铁上？'],['第二步 · 看动作','能否看见杯子完整放入侧袋？'],['第三步 · 核对交付要求','竖屏吗？有几秒能用？']],
  ask:'下个项目该给新剪辑留什么？', answer:0,
  actions:['团队审核过的挑片清单','本款杯子的规格表','上次的下载权限记录','这条广告的模型用量'],
  receipt:'挑片清单 · 对场景 → 看完整动作 → 核画幅和时长',
  hint:'下次要复用的是挑片步骤和判断标准。',
  result:'把挑片经验变成可复用的步骤',
  feedback:'SkillBox 保存团队审核过的挑片方法（Skill）。剪辑照着步骤挑，时长仍由工具查，原片仍需单独授权。'
 },
 {
  title:'补一张图，怎么核对模型用了多少钱？',
  lead:'前面的 B 稿没花钱补图。另做一张海报时，编导批准生成一张图。假设这次工具和模型都走了公司的网关。',
  scene:'海报补图 · 费用核对单',
  brief:[['审批单','同意生成一张海报底图'],['工具记录','设计同事已发起补图请求'],['财务待核','实际用了哪个模型？用量和费用各是多少？']],
  ask:'财务要对账，你让设计交哪份记录？', answer:3,
  actions:['海报制作步骤','海报的尺寸要求','谁点了生成按钮','该次请求的模型账单'],
  receipt:'补图请求 018 · 示例图像模型，1 张，0.20 元',
  hint:'谁发起了补图和模型花了多少钱，分开查。',
  result:'一次补图可以留下两处记录',
  feedback:'在 exec-gateway 查模型用量和费用。用同一个请求编号在 xbentry 查谁调了工具。这里有两条记录，只计一次补图费。'
 },
 {
  title:'换成风扇广告，你会怎样交代助手？',
  lead:'你是这次的项目负责人。客户想沿用旧广告的节奏，写上“续航 8 小时”。同事建议直接付费补一张图。',
  scene:'换一单试试 · 新款便携风扇',
  brief:[['旧款广告','续航 8 小时'],['新款规格表','三档风速，未标续航'],['本次预算','付费补图待批准']],
  ask:'选一条可以交给助手执行的要求。',
  choices:['照搬旧款的卖点和节奏，补图等批准','沿用节奏，只写已核实的卖点，付费前问我','按新款资料写，先付费补一张样图'],
  hints:['旧款的续航不能证明新款也有 8 小时。节奏可以借用，数字要另查。',null,'样图也可能收费。先拿到批准范围和预算。'],
  answer:1, result:'能借用节奏，续航还要等证据',
  feedback:'用 SkillBox 找做法，用 AssetHub 查新款资料。可以写三档风速，暂时删掉 8 小时。付费前先等批准。',
  writeBrief:true
 }
];
const practiceParts = {1:agentPractice, 2:companyPractice};
const serviceHints = ['SkillBox 提供做事的方法。','AssetHub 提供有出处的项目资料。','xbentry 管工具权限和调用记录。','exec-gateway 记录公司模型网关的用量和费用。'];

function practiceRoute() {
 return 'intro/'+S.plate+'/practice'+(S.exercise ? '/'+(S.exercise+1) : '');
}
function startPractice(part, step=0) {
 S.mode='practice';
 S.plate=part;
 S.exercise=practiceParts[part][step] ? step : 0;
}
function practiceQuestion() {return practiceParts[S.plate][S.exercise]}
function practiceSelection() {return S.practiceAnswers?.[practiceRoute()]}
function practiceSolved() {return practiceSelection()===practiceQuestion().answer}
function movePractice(forward) {
 const last=practiceParts[S.plate].length-1;
 if(forward && S.exercise===last){
  if(S.plate===1)startFoundation();
  else atPlate(0);
 }else if(!forward && S.exercise===0){
  if(S.plate===2)startFoundation();
  else atPlate(0);
 }else S.exercise+=forward?1:-1;
}

function practiceEvidence(q) {
 if(q.brief){
  return '<dl class="practiceBrief">'+q.brief.map(
   ([source,text])=>'<div><dt>'+esc(source)+'</dt><dd>'+esc(text)+'</dd></div>'
  ).join('')+'</dl>';
 }
 const gap=q.approvedRecord && !practiceSolved();
 const cut=q===agentPractice[0] ? [3,8,4] : gap ? [3,6,4] : null;
 const times=time(approvedCut);
 const durations=cut||frameNames.map((_,i)=>times[i+1]-times[i]);
 const shots=frameNames.map((name,i)=>'<div>'+picBox(i)+'<span>'+name+'</span></div>').join('');
 const bar=durations.map((n,i)=>'<span style="flex:'+n+'">'+n+' 秒</span>'+
  (i===1 && gap?'<span class="practiceGap" style="flex:2">差 2 秒</span>':'')).join('');
 return '<div class="practiceFilm">'+shots+'</div><div class="practiceTime" aria-label="三镜配时">'+bar+'</div>'+
  '<p class="practiceRecord">'+esc(q.approvedRecord && !gap?q.approvedRecord:q.record)+'</p>';
}
function practiceFigure(q) {
 const receipt=q.receipt && practiceSolved() ?
  '<div class="practiceReceipt"><b>模拟记录 · '+esc(q.provider||domains[q.answer][4])+'</b><span>'+esc(q.receipt)+'</span></div>':'';
 return '<figcaption>'+esc(q.scene)+'</figcaption>'+practiceEvidence(q)+receipt;
}

function practiceFeedback(q, choice) {
 if(choice==null)return '';
 if(choice!==q.answer){
  const hint=q.hints?q.hints[choice]:serviceHints[choice]+q.hint;
  return '<strong>再选一次</strong><p>'+esc(hint)+'</p>';
 }
 let extra='';
 if(q===agentPractice[2])extra=wrap(btn('下载分镜表 CSV','cut:csv')+btn('下载字幕 SRT','cut:srt'));
 const demo=practiceDemo();
 if(demo)extra+=segmentCue(demo);
 if(q.writeBrief)extra=wrap(btn('换成我的任务，写一张任务单','writeBrief'))+segmentCue('discuss');
 return '<strong>'+esc(q.result)+'</strong><p>'+esc(q.feedback)+'</p>'+extra;
}
function practicePage() {
 const q=practiceQuestion(), part=S.plate, index=S.exercise, count=practiceParts[part].length;
 const choices=(q.choices||q.actions).map(esc);
 const selected=practiceSelection();
 const slot=segments[part===1?'ad':q.writeBrief?'fan':'company'];
 const range=slot===segments.company?companyPracticeStart+'–'+slot.end:slot.range;
 return '<section class="frame practice" data-practice="'+part+'">'+
  '<div class="practiceTop"><b>'+(part===1?'第一部分 · Agent 怎么工作':q.writeBrief?'独立练习 · 风扇广告':'第二部分 · 星邦 AI 底座')+'</b><span class="practiceClock">现场主线　'+range+' 分钟</span><span>课堂模拟　'+(index+1)+' / '+count+'</span></div>'+
  '<h1 tabindex="-1">'+esc(q.title)+'</h1><p class="practiceLead">'+esc(q.lead)+'</p>'+
  '<div class="practiceWork"><figure>'+practiceFigure(q)+'</figure>'+
  '<div class="practiceTask"><h2 id="practiceAsk">'+esc(q.ask)+'</h2>'+
  '<div role="group" aria-labelledby="practiceAsk" class="practicePicks'+(q.choices?'':' practiceSystems')+'">'+
   choices.map((label,i)=>btn('<span>'+(q.approvedRecord?i+1:String.fromCharCode(65+i))+'</span><b>'+label+'</b>','answer:'+i,'','aria-pressed="'+(i===selected)+'"')).join('')+'</div>'+
  '<div data-practice-feedback role="status" aria-live="polite" data-solved="'+practiceSolved()+'">'+practiceFeedback(q,selected)+'</div></div></div></section>';
}
function practiceDemo() {
 const q=practiceQuestion();
 return q===agentPractice[2]?'cut':q===companyPractice[3]?'evidence':null;
}
function practiceFoot() {
 const demo=practiceDemo();
 const next=demo?'同事演示 · '+segments[demo].link+' →':practiceQuestion().writeBrief?'完成练习，回开场':'下一步 →';
 return '<div class="practiceNav">'+btn(S.plate===1?'看 Agent 全景图':'看星邦底座图','intro:'+S.plate)+
  btn('重练两部分','practiceAgain')+'</div><div class="practiceNav">'+
  btn(S.exercise===0?(S.plate===1?'← 回开场':'← 为什么建底座'):'← 上一步','prev')+
  btn(next,'next','primary',practiceSolved()?'':'disabled')+'</div>';
}
function answerPractice(i) {
 const q=practiceQuestion(), controls=$('app').querySelectorAll('.practicePicks button');
 if(!controls[i])return;
 S.practiceAnswers??={};
 S.practiceAnswers[practiceRoute()]=i;
 remember();
 controls.forEach((button,n)=>button.setAttribute('aria-pressed',String(n===i)));
 if(q.approvedRecord||q.receipt)$('app').querySelector('.practice figure').innerHTML=practiceFigure(q);
 const feedback=$('app').querySelector('[data-practice-feedback]');
 feedback.dataset.solved=String(practiceSolved());
 feedback.innerHTML=practiceFeedback(q,i);
 const next=$('foot').querySelector('[data-a="next"]');
 next.disabled=!practiceSolved();
 feedback.scrollIntoView({block:'nearest'});
 if(!next.disabled)next.scrollIntoView({block:'nearest'});
}

// Keep personal practice text out of the saved lecture state and the URL.
function writePracticeBrief() {
 const samples={
  编导:['为新款风扇写一条 15 秒广告','新款规格表，旧广告只参考节奏','带时间码的分镜表和字幕文件','卖点没有出处，或补图要花钱'],
  设计:['做两版风扇竖版海报草图','本次产品白底图和品牌配色表','两张竖版预览图，标明尺寸','要购买素材或改动品牌标志'],
  剪辑:['为风扇短片挑三段能用的镜头','已授权的拍摄素材和新版分镜表','镜头编号、起止时间和缺少的画面清单','原片不能下载或要补拍'],
  投放:['从两条风扇广告里挑一条复测','昨天同一人群的曝光、点击和成交记录','一张对比表和复测建议','需要加预算或调整上线计划']
 };
 const fields=['要完成什么？','依据哪份资料？','最后交给我什么？','什么情况要先问我？'];
 show('我的任务单','<div class="practiceDraft"><p>选一个岗位看例子，或直接写明天的工作。只填脱敏信息，内容留在本页，关窗前记得下载。</p>'+
  '<div class="briefRole"><label>岗位示例<select>'+Object.keys(samples).map(role=>'<option>'+role+'</option>').join('')+'</select></label>'+
  '<button type="button" data-brief-sample>试填示例</button></div>'+
  fields.map(question=>'<label>'+esc(question)+'<input type="text" autocomplete="off"></label>').join('')+
  '<p class="practicePrompt"></p><p class="briefCheck" role="status"></p>'+
  '<button type="button" class="primary" data-brief-download disabled>下载任务单 TXT</button></div>');
 const draft=modal.querySelector('.practiceDraft'), preview=draft.querySelector('.practicePrompt');
 const save=draft.querySelector('[data-brief-download]'),check=draft.querySelector('.briefCheck');
 const sample=draft.querySelector('[data-brief-sample]'),role=draft.querySelector('select');
 const inputs=[...draft.querySelectorAll('input')];
 function suggest(){
  inputs.forEach((input,i)=>input.placeholder='例如，'+samples[role.value][i]);
 }
 role.addEventListener('change',suggest);
 sample.addEventListener('click',()=>{
  inputs.forEach((input,i)=>input.value=samples[role.value][i]);
  update();
  inputs[0].focus();
 });
 suggest();
 function update() {
  const values=inputs.map(input=>input.value.trim().replace(/[。，,.！!？?]+$/,'').trim());
  const [task,source,delivery,stop]=values.map(value=>value||'____');
  preview.textContent='请帮我'+task+'。请参考'+source+'，最后交给我'+delivery+'。如果'+stop+'，先停下来问我。';
  const missing=values.findIndex(value=>!value);
  save.disabled=missing>=0;
  // Keep this local. A shallow wording check can flag vague answers, never verify a claim.
  const unclear=values.findIndex(value=>/^(随便|你看着办|不知道|一样|同上|资料|文件|无|待定|都行|做好看点|优化一下|有问题|有需要)$/.test(value));
  const questions=['做哪件事，给谁用？','哪份资料，哪个版本？','要交几份，什么格式？','哪些决定要先等你同意？'];
  check.textContent=missing>=0?'第 '+(missing+1)+' 项还没填。'+questions[missing]:
   unclear>=0?'第 '+(unclear+1)+' 项还可以写具体些。'+questions[unclear]:
   '四项已填。请同桌指出资料出处和需要等你同意的决定。内容是否准确，要对照原始资料。';
  sample.disabled=inputs.some(input=>input.value)&&!Object.values(samples).some(row=>row.every((value,i)=>inputs[i].value===value));
  sample.textContent=sample.disabled?'保留你的填写':'试填示例';
 }
 draft.addEventListener('input',update);
 save.addEventListener('click',()=>download(new Blob(['\ufeff',preview.textContent],{type:'text/plain;charset=utf-8'}),'我的任务单.txt'));
 update();
}
