// The workshop has shareable steps, but personal answers live only in this page's memory.
const workshopOrder=['review','roles','practice/5','brief','discuss','summary'];
const workshopLabels={review:'核对交稿',roles:'四个岗位怎么选','practice/5':'风扇广告',brief:'写任务单',discuss:'同桌互评',summary:'带走五问卡'};
const briefExamples={
 编导:['为新款风扇写一条 15 秒广告','新款规格表，旧广告只参考节奏','卖点缺证据或补图要花钱','一份分镜表和一份字幕文件','总长 15 秒，每个卖点都标了本款资料出处'],
 设计:['为新款风扇做两版竖版海报','本款产品白底图和品牌配色表','购买素材或改动品牌标志','两张标明尺寸的竖版预览图','颜色、标志和产品外形与原图一致'],
 剪辑:['为风扇短片挑三段能剪的镜头','已授权的拍摄素材和新版分镜表','原片不能下载或需要补拍','镜头编号、起止时间和缺口清单','原片能打开，实际时长与分镜逐条对得上'],
 投放:['为风扇广告挑一条素材复测','昨天同一人群的曝光、点击和成交记录','加预算或调整上线计划','一张对比表和复测建议','两条广告用同一时段、同一成交标准比较']
};
const taskQuestions=[
 ['目标','要完成什么？','做哪件事，给谁用？'],
 ['依据','参考哪份资料？','哪份资料，哪个版本？'],
 ['权限','什么情况要先问我？','花钱、外发或改计划，哪些要先等你点头？'],
 ['交付','最后交给我什么？','交几份，什么格式？'],
 ['验收','怎么判断做对了？','拿什么核对，怎样才算合格？']
];
const freshBrief=()=>({role:'编导',values:taskQuestions.map(()=>'')});
let personalBrief=freshBrief();

function workshopFrame(title,range,heading,content){
 return `<section class="frame practice workshop" data-practice="2" data-step="${S.workshop}">
  <div class="practiceTop"><b>${title}</b>${S.workshop==='demo'?cupTrack(2):''}<span>现场主线　${range} 分钟</span></div>
  <h1 tabindex="-1">${heading}</h1>${content}</section>`;
}
// Keep the same text in the preview, peer review, clipboard and TXT file.
function briefText(){
 const words=personalBrief.values.map(value=>value.trim().replace(/[。，,.！!？?]+$/,'').trim());
 const [goal,source,stop,files,quality]=words.map(v=>v||'____');
 const text='请帮我'+goal+'。请参考'+source+'。如果'+stop+'，先停下来问我。请交给我'+files+'。验收时，我会确认'+quality+'。';
 return {words,text,ready:words.every(Boolean),started:words.some(Boolean)};
}
function hasSample(){
 return Object.values(briefExamples).some(row=>row.every((v,i)=>personalBrief.values[i]===v));
}
function shareBrief(copy){
 const {text,ready}=briefText();
 if(!ready)return msg('请先补齐任务单的五项内容');
 if(copy)return copyTask(text);
 download(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}),'我的任务单.txt');
}
function briefPage(){
 const fields=taskQuestions.map(([key,label],i)=>`<label><span><b>${i+1}</b>${label}</span><input type="text" autocomplete="off" aria-label="${label}" maxlength="160"></label>`).join('');
 return workshopFrame('独立练习 · 我的任务单','141–150','明天上班，你想请 AI 帮什么忙？',`
  <div class="practiceDraft">
   <div class="briefRole"><label>岗位示例<select>${Object.keys(briefExamples).map(role=>'<option>'+role+'</option>').join('')}</select></label>
    <button type="button" data-brief-sample>试填示例</button>
    <button type="button" data-brief-clear>清空</button>
    <span>请隐去客户名等敏感信息。翻页保留，刷新或关页清空。</span>
   </div>
   <div class="briefColumns"><div class="briefFields">${fields}</div>
    <section class="briefPreview"><h2>读给同事听</h2>
     <p class="practicePrompt"></p><p class="briefCheck" role="status"></p>
     <div class="briefButtons">
      <button type="button" class="primary" data-brief-copy data-a="copyBrief" disabled>复制我的任务</button>
      <button type="button" data-brief-download data-a="saveBrief" disabled>下载任务单 TXT</button>
     </div>
    </section>
   </div>
  </div>`);
}
function wireBrief(){
 const draft=$('app').querySelector('.practiceDraft'),preview=draft.querySelector('.practicePrompt');
 const save=draft.querySelector('[data-brief-download]'),check=draft.querySelector('.briefCheck');
 const sample=draft.querySelector('[data-brief-sample]'),role=draft.querySelector('select');
 const inputs=[...draft.querySelectorAll('input')],clear=draft.querySelector('[data-brief-clear]');
 function update(){
  const {values,role:job}=personalBrief;
  const {words,text}=briefText();
  preview.textContent=text;
  const missing=words.findIndex(v=>!v);
  const unclear=words.findIndex(v=>/^(随便|你看着办|不知道|一样|同上|资料|文件|无|待定|都行|做好看点|优化一下|有问题|有需要|合格|做好)$/.test(v));
  check.textContent=missing>=0?'第 '+(missing+1)+' 项还没填。'+taskQuestions[missing][2]:
   unclear>=0?'第 '+(unclear+1)+' 项还可以写具体些。'+taskQuestions[unclear][2]:
   '五项已填。请同桌找一条缺少的依据、一个需要你批准的决定。资料是否准确，还要核对原文。';
  save.disabled=draft.querySelector('[data-brief-copy]').disabled=missing>=0;
  clear.disabled=!values.some(Boolean);
  sample.disabled=values.some(Boolean)&&!hasSample();
  sample.textContent=sample.disabled?'保留你的填写':'试填示例';
  inputs.forEach((input,i)=>input.placeholder='例如，'+briefExamples[job][i]);
 }
 function restore(){
  role.value=personalBrief.role;
  inputs.forEach((input,i)=>input.value=personalBrief.values[i]);
  update();
 }
 role.addEventListener('change',()=>{
  if(hasSample())personalBrief.values=[...briefExamples[role.value]];
  personalBrief.role=role.value;restore();
 });
 inputs.forEach((input,i)=>input.addEventListener('input',()=>{personalBrief.values[i]=input.value;update()}));
 sample.addEventListener('click',()=>{personalBrief.values=[...briefExamples[role.value]];restore();inputs[0].focus()});
 clear.addEventListener('click',()=>show('清空当前任务单？', '<p>五项填写将被清除，已下载的文件不受影响。</p>'+wrap(btn('保留填写','close')+btn('清空任务单','clearBrief','primary'))));
 restore();
}
const peerSample='<p>“照旧广告做张好看的海报，缺图就补。”</p><p class="peerRewrite">“按新款规格表做一张竖版海报，只写三档风速。缺图先列清单，付费前等我同意。交预览图，我会对照原图核对颜色和标志。”</p>';
function discussionPage(){
 const {started,ready,text}=briefText();
 return workshopFrame('分组讨论 · 两人一组','150–177','把任务单交给旁边的人，他能直接开工吗？',`
  <p class="practiceLead">把屏幕给同桌看，先别解释。让对方说说准备用哪份资料，哪一步得先问你。</p>
  <div class="peerGrid">
   <ol class="peerRounds">
    <li><b>8 分钟</b><div><h2>互读，找一条缺的依据</h2><p>哪句话需要原始资料？说出要找的文件、型号或日期。</p></div></li>
    <li><b>9 分钟</b><div><h2>换位，找一个要停下的决定</h2><p>如果原片拿不到、补图要付费，谁能拍板？把条件写清楚。</p></div></li>
    <li><b>10 分钟</b><div><h2>分享改写，集中答疑</h2><p>先在组内比较改前改后的一句话。请两组分享，留时间答疑。</p></div></li>
   </ol>
   <aside class="peerExample">
    ${started?'<h2>我的任务单'+(ready?'':' · 待补全')+'</h2><p class="peerDraft">'+esc(text)+'</p>'+btn('对照海报示例','peerSample'):
       '<h2>课堂示例 · 哪句话能开工？</h2>'+peerSample}
    ${btn(started?'回去修改我的任务单':'写我的任务单','writeBrief','primary')}
   </aside>
  </div>`);
}
function takeawayPage(){
 const {started,ready}=briefText();
 const personal=!printing&&started;
 const rows=taskQuestions.map(([key,label],i)=>`<li><b>0${i+1}　${key}</b><strong>${label}</strong><span>${personal?esc(personalBrief.values[i].trim()||'待补充'):briefExamples.编导[i]}</span></li>`).join('');
 const task=personal?'我的任务单'+(ready?'':' · 待补全'):'编导示例 · 风扇广告';
 return workshopFrame('课堂小结 · '+task,'177–180','下一次交给 AI，先问自己这五个问题',`
  <p class="practiceLead">明天选一件本来就要做的事。在团队批准的工作台粘贴任务，附上获准使用的资料，试完说说哪一步还需要你。</p>
  <ol class="fiveRows">${rows}</ol>
  <div class="keepCard"><strong>AI 说做完了，你要知道拿什么来验收。</strong>
   ${printing?'':'<div class="briefButtons">'+btn(personal?'修改任务':'写我的任务单','writeBrief')+
    (ready?btn('复制我的任务','copyBrief','primary')+btn('下载我的任务单 TXT','saveBrief'):'')+
    btn('保存通用五问卡 PNG','takeaway')+'</div>'}</div>`);
}
// Use the same five prompts and the public sample in the downloadable, printable card.
function downloadTakeaway(){
 const canvas=document.createElement('canvas');
 canvas.width=1800;canvas.height=1080;
 const ctx=canvas.getContext('2d');
 function fill(color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 function line(copy,x,y,size,color,weight=500,max=1640){
  ctx.fillStyle=color;
  ctx.font=weight+' '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText(copy,x,y,max);
 }
 fill('#f5faf7',0,0,1800,1080);
 fill('#103e36',0,0,1800,224);
 line('星邦  /  AI 能力平台培训',85,70,32,'#b5e1ce',600);
 line('编导示例 · 新款风扇',1400,70,32,'#b5e1ce',600);
 line('交给 AI 之前，先问自己这五个问题',80,170,68,'#ffffff',700);
 taskQuestions.forEach(([key,label],i)=>{
  const y=224+138*i;
  if(i%2===0)fill('#ffffff',0,y,1800,138);
  line('0'+(i+1)+'   '+key,85,y+84,39,'#0c6554',700);
  line(label,350,y+84,40,'#152f40',650,465);
  line(briefExamples.编导[i],855,y+84,35,'#34536a',500,865);
 });
 line('AI 说做完了，你要知道拿什么来验收。',85,1019,47,'#103e36',680);
 canvas.toBlob(blob=>download(blob||rawPng(ctx,1800,1080),'AI任务五问.png'),'image/png');
}
function workshopPage(){
 return ({demo:fieldPage,review:reviewPage,roles:jobPage,brief:briefPage,discuss:discussionPage,summary:takeawayPage})[S.workshop]();
}
function workshopFoot(){
 if(S.workshop==='demo')return fieldFoot();
 const i=workshopOrder.indexOf(S.workshop);
 const role=n=>S.workshop==='roles'&&jobCases[decisions.job+n]?.role;
 const prev=role(-1)||workshopLabels[workshopOrder[i-1]]||'同事演示';
 const next=role(1)||workshopLabels[workshopOrder[i+1]]||'结束，回开场';
 return '<div class="practiceNav">'+agendaButton()+btn('课程目录','index')+'</div><div class="practiceNav">'+
  btn('← '+prev,'prev')+
  btn(next+' →','next','primary')+'</div>';
}
function moveWorkshop(n){
 if(S.workshop==='demo'){
  const target=S.demo+n;
  if(fieldSteps[target])return openField(target);
  return bringLesson(n>0?'#intro/2/review':'#intro/2/practice/4');
 }
 if(S.workshop==='roles'&&jobCases[decisions.job+n])return changeJob(decisions.job+n);
 const id=workshopOrder[workshopOrder.indexOf(S.workshop)+n];
 if(!id&&n<0)return openField(fieldSteps.length-1);
 if(id==='roles')return changeJob(n>0?0:jobCases.length-1);
 return bringLesson(id?'#intro/2/'+id:'#intro/0');
}

// Print only supplied examples and blank fields, even if a personal draft is on screen.
function workshopHandouts(){
 const page=(title,body)=>'<section class="frame workshopPaper"><h1>'+title+'</h1>'+body+'</section>';
 const jobs=jobCases.map((job,i)=>'<li><b>'+job.role+'</b><div><h2>'+openingQuestions[i][1]+'</h2><p>'+job.pass+'</p></div></li>').join('');
 const claims=reviewClaims.map(([claim,status,record,reason])=>'<li><b>'+status+'</b><div><h2>'+claim+'</h2><p>'+record+' · '+reason+'</p></div></li>').join('');
 const blanks=taskQuestions.map(([key,label])=>'<li><b>'+key+'</b>'+label+'</li>').join('');
 const fan=companyPractice.at(-1);
 const scenario=fan.brief.map(([key,value])=>key+' · '+value).join('。');
 return [
  page('开场四问 · 回到你的岗位', '<p>用一条通勤杯广告，想一想你会在哪一步让助手停下来。</p><ol class="peerRounds">'+jobs+'</ol>'),
  page('课堂模拟 · AI 说已经交稿，怎么验收？','<p>编导需要一条可投放的 15 秒广告。逐项核对交付物和原始记录。</p><ol class="peerRounds">'+claims+'</ol>'),
  page('风扇广告 · 我的任务单','<p>课堂模拟 · 新款便携风扇。'+scenario+'。</p><p>先圈出能写的卖点，再用明天的工作写一份任务单。只写脱敏信息。</p><ol class="paperBlanks">'+blanks+'</ol><p>同桌互评　互读任务单，找一条缺失的依据和一个要先请示的决定，改写一句话。</p>'),
  takeawayPage()
 ];
}
