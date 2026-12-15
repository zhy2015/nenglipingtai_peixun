const plateNames=['能力总览','架构图','星邦对照','概念图','动作流图','星邦架构','本地与飞书','两轮改稿','Skill技能包','MCP查询','知识库与RAG','广告任务'];
// Preserve the classroom handout and its existing download order.
const plateOrder=[0,1,3,4,2];
const componentViews=[1,3,4];
const courseParts=[
 {plate:1,title:'通用 Agent 怎么干活',nav:'通用 Agent'},
 {plate:2,title:'星邦 AI 底座怎么用',nav:'星邦底座'}
];
const plateRoutes=['intro/0','intro/1','intro/2','intro/1/concepts','intro/1/flow'];
function courseNeighbor(plate,forward){
 if(plate===0)return forward?1:0;
 if(plate===2)return forward?0:1;
 if(plate===1)return forward?2:0;
 return forward?2:1;
}
function viewButtons(n) {
 if(printing || !componentViews.includes(n))return '';
 return '<nav class="componentViews" aria-label="组件拆解视图">'+componentViews.map(i=>btn(plateNames[i],'intro:'+i,sel(i===n),'aria-pressed="'+(i===n)+'"')).join('')+'</nav>';
}
const coaching=[
 ['从会接话到能办事，机器多学会了什么？','先试试这个只会接话的小程序，看看它听懂了多少。先加一个“也”，再试“我想你误会了”。让大家猜完再翻页。接着猜小林的总评。期末多占一成，总评会升还是降？调到 72 分，换个同学验证。认猫狗时先只看耳朵，猜完再说哪条线索最有用。','在影院和火车站之间切换。能猜到“电影票”就知道有没有连座吗？让大家先判断截图能证明什么，再请工具查票。','两张票预算 75 元，早场又赶不上。让学员改一个条件，再核对订单号和消息回执。接着请大家当编导。买票超出 5 元要问你，广告少了 2 秒又该问谁？模型对比和四个实验留给课后。'],
 ['谁提议，谁执行，谁拍板？','编导要做一条 15 秒通勤杯广告。沿全景图找出模型的搜索请求，再点工具的回执，看装包镜头有几秒。','原计划要 8 秒，工具只查到 6 秒。这两秒交给谁定？','打开两轮执行演示，等编导确认 B 稿，核对字幕从第 9 秒进入第三镜。剪辑拿到分镜和字幕后，转到第二部分，看同一单用到哪些星邦能力。'],
 ['星邦为什么把精力放在底座上？','我们曾考虑为特殊流程自研助手。现在通用 Agent 已经够用，厂商还在持续升级。星邦把精力放在 Skill、MCP 工具接入和知识库上。用这条广告问大家，挑片标准谁来定？原片从哪里取？350 毫升出自哪份规格？','如果编导另行批准付费补图，到哪里查工具记录，到哪里查模型用量？','打开对应系统看任务与返回物，再选一条接入路径。请大家用自己的项目说出要带哪份材料、取哪个文件、等谁确认。'],
 ['先带大家郊游，再回到广告','请大家照清单选伞或帽子。切到“没给预报”，问怎么查。点 MCP，换城市再查一次。回到广告，点进阶看工作台如何查 017 号镜头。','模型说镜头有 6 秒，这个数字是谁读出来的？','媒体服务运行探测程序。让大家指出哪一步只拿到了工具说明，哪一步才拿到 6 秒的回执。'],
 ['走一轮，再看哪里需要下一轮','从编导原话开始。先点意图改写核对限制，再看组好的模型请求。沿箭头读到工具回执和评估。','查到的素材只有 6 秒，而分镜要 8 秒，下一轮模型要多看到什么？','点“继续一轮”比较前后请求。允许继续找时可再查；涉及新的费用要等确认；交付标准满足即可结束。']
];
function atPlate(n=0){S.mode='intro';S.plate=plates[n]?n:0;if(S.plate===0)restartOpening()}

// This introductory exercise has its own selection. Other lessons can keep
// their editing, approvals and downloads independent of this demonstration.
const openingLesson = {step:'poster', capability:null, picked:null, format:'csv'};
function restartOpening(){Object.assign(openingLesson,{step:'poster',capability:null,picked:null,format:'csv'})}
const openingCapabilities=new Map(capabilityGroups.flatMap(group=>group.items.map(item=>[item.id,item])));
const backToCapabilities='<button type="button" class="capBack" data-open-action="overview">← 返回业务例子</button>';
function openingResources(){
 const sections=posterSections.map(s=>'<button type="button" data-poster-section="'+esc(s.id)+'" aria-haspopup="dialog">'+esc(s.label)+'</button>').join('');
 const chapters=courseParts.map(({plate,title})=>'<div class="practiceEntry">'+btn(
  '<span class="posterPartLabel">第'+(plate===1?'一':'二')+'部分</span><strong>'+esc(title)+'</strong>'+
  '<span class="posterPartNote">'+(plate===1?'你来当编导，处理缺的 2 秒。':'先看为什么建底座，再帮剪辑取片。')+'</span><span class="posterPartArrow">快速进入</span>',
  plate===2?'lesson:company':'practice:1','posterPart'
 )+btn(plate===1?'全景图':'底座图','intro:'+plate,'practiceMap')+'</div>').join('');
 return '<nav class="posterParts" aria-label="两部分课程">'+chapters+'</nav>'+
  '<div class="evoResources"><h2>图解与案例</h2><details class="posterAtlas" data-original-atlas><summary>AI 能力全景原图</summary><figure class="posterBoard"><figcaption><strong>AI 能力全景</strong><span>右侧为 AGI 愿景</span><button type="button" data-poster-section="full" aria-haspopup="dialog">放大原图 ↗</button></figcaption>'+
  '<img class="openingPoster" width="1536" height="1024" src="'+plates[0].img+'" alt="上方从专用 AI 到通用智能的愿景，下方展示从目标到交付的任务流程。"></figure>'+
  '<nav class="posterSections" aria-label="分区读图"><strong>分区读图</strong>'+sections+'</nav></details>'+
  '<nav class="posterMore" aria-label="延伸阅读"><button type="button" data-opening-guide aria-haspopup="dialog">AI 概念与产品时间线</button>'+
  btn('郊游带什么？Skill 和 MCP','exhibit:skillStructure')+'<button type="button" data-open-claw-map aria-haspopup="dialog">OpenClaw 架构</button>'+
  '<button type="button" data-open-action="catalog">12 个业务例子</button>'+btn('更多架构与工具','atlasIndex')+'</nav></div>';
}

function openingOverview(){
 return '<div class="posterLayout">'+historyOverview()+openingResources()+'</div>';
}
function posterPanel(panel){
 const [x,y,w,h]=panel.crop;
 const style='aspect-ratio:'+w+'/'+h+';--image-width:'+153600/w+'%;--image-left:'+(-100*x/w)+'%;--image-top:'+(-100*y/h)+'%';
 return '<section class="posterPanel"><div class="posterCrop" data-crop="'+panel.crop.join(',')+'" style="'+style+'">'+
  '<img src="'+plates[0].img+'" width="1536" height="1024" alt=""></div><h3>'+esc(panel.title)+'</h3>'+
  '<ol class="posterLabels">'+panel.labels.map(label=>'<li>'+esc(label)+'</li>').join('')+'</ol></section>';
}
function openPosterSection(id,opener){
 const section=posterSections.find(s=>s.id===id);
 if(!section&&id!=='full')return;
 opener.focus({preventScroll:true});
 const contents=section?'<div class="posterPanels">'+section.panels.map(posterPanel).join('')+'</div><p class="posterNote">'+esc(section.note)+'</p>':
  '<div class="posterZoomBar"><button type="button" data-poster-fit aria-pressed="false">适应窗口</button></div>'+
  '<div class="posterZoomViewport" tabindex="0" aria-label="原始尺寸图像，可上下左右滚动">'+
  '<img src="'+plates[0].img+'" width="1536" height="1024" alt="AI 能力全景原图"></div>';
 show(section?esc(section.label):'AI 能力全景原图','<div class="posterDetail" data-poster-section-id="'+esc(id)+'">'+contents+'</div>');
}
function capabilityOverview(){
 const groups=capabilityGroups.map(group=>
  '<section class="capGroup"><h2>'+esc(group.title)+'</h2><ul>'+group.items.map(item=>
   '<li><button type="button" data-capability="'+esc(item.id)+'"><span class="capName">'+esc(item.label)+'</span>'+
   '<span class="capUse">'+esc(item.summary)+'</span></button></li>'
  ).join('')+'</ul></section>'
 ).join('');
 return '<button type="button" class="capBack" data-open-action="poster">← 返回开场图</button>'+
  '<div class="capHead"><h1 class="openingTitle" tabindex="-1">12 个业务例子</h1>'+
  '<p>选一项看交付示例，再试一个新条件。你会让助手继续做，还是先停下来问清楚？</p></div>'+
  '<div class="capMap">'+groups+'</div>';
}
function caseDecision({challenge}){
 const options=challenge.choices.map((label,i)=>
  '<button type="button" data-case-choice="'+i+'" aria-pressed="false">'+esc(label)+'</button>'
 ).join('');
 return '<section class="caseDecision"><h2>换个条件，你来定</h2>'+
  '<p id="caseQuestion">'+esc(challenge.question)+'</p>'+
  '<div role="group" aria-labelledby="caseQuestion">'+options+'</div><p role="status"></p></section>';
}
function answerCase(button){
 const section=button.closest('.caseDecision');
 const test=openingCapabilities.get(openingLesson.capability).challenge;
 const result=section.querySelector('[role=status]');
 section.querySelectorAll('button').forEach(option=>option.setAttribute('aria-pressed',String(option===button)));
 const pass=Number(button.dataset.caseChoice)===test.answer;
 result.dataset.pass=String(pass);
 result.textContent=(pass?'选对了。':'再想想。')+test.why;
 result.scrollIntoView({block:'nearest'});
}
function openingExample(item){
 const sample=item.id==='media'?'<video class="capSample" controls playsinline preload="metadata" aria-label="橙色通勤杯商品卡，3 秒无声教学样片" src="data:video/mp4;base64,'+files['橙色通勤杯-3秒.mp4']+'"></video>':'';
 const exercise=item.id==='write'?'<button type="button" class="openingPrimary" data-open-action="brief">试一次选稿与交付 →</button>':'';
 return backToCapabilities+'<div class="capHead"><h1 class="openingTitle" tabindex="-1">'+esc(item.label)+'</h1></div>'+
  '<div class="capExample"><section class="capRequestText"><h2>你可以这样问</h2><blockquote>'+esc(item.request)+'</blockquote></section>'+
  '<section class="capResponse"><p class="capCaption">课堂模拟 · 示例结果</p><h2>'+esc(item.resultTitle)+'</h2>'+
  '<ul>'+item.results.map(line=>'<li>'+esc(line)+'</li>').join('')+'</ul>'+sample+'</section>'+caseDecision(item)+'</div>'+
  '<p class="capCondition">'+esc(item.condition)+'</p>'+exercise;
}
const openingStages = [['brief','交需求'],['choose','选开头'],['deliver','收文件']];
function openingSteps(){
 return '<ol class="openingSteps" aria-label="交稿进度">'+openingStages.map(([key,label])=>
  '<li'+(key===openingLesson.step?' aria-current="step"':'')+'>'+label+'</li>'
 ).join('')+'</ol>';
}
function openingBrief(){
 return '<div class="openingLayout"><div class="openingContent">'+
  '<h1 class="openingTitle" tabindex="-1">给通勤杯<span>做一条 15 秒广告</span></h1>'+
  '<blockquote class="openingBrief"><strong>编导的需求</strong><p>“先给我三个开头。我挑一句，再把分镜表和字幕交给剪辑。”</p></blockquote>'+
  '<button type="button" class="openingPrimary" data-open-action="choose">看三个开头</button></div>'+
  '<figure class="openingVisual">'+picBox(0)+'<figcaption>橙色 B 款通勤杯 · 350 毫升</figcaption></figure></div>';
}
function openingChoices(){
 const styles=['生活细节','提问','通勤动作'];
 const options=openings.map((quote,i)=>{
  const version='A'+(i+1);
  return '<button type="button" class="openingOption" data-open-pick="'+version+'" aria-pressed="'+(openingLesson.picked===i)+'">'+
   '<span class="openingOptionLabel">'+version+' · '+styles[i]+'</span><span class="openingOptionText">“'+esc(quote)+'”</span></button>';
 }).join('');
 return '<div class="openingContent"><h1 class="openingTitle" tabindex="-1">第一镜用哪句口播？</h1>'+
  '<p class="openingHint">工作台给同一个拿杯镜头写了三句。你来选，选中的一句会进入分镜表和字幕。</p>'+
  '<div class="openingOptions" role="group" aria-label="选择开场口播">'+options+'</div>'+
  '<div class="openingActions"><button type="button" class="openingBack" data-open-action="restart">返回需求</button></div></div>';
}
function openingCut(){
 return {clip:1,plan:1,open:openingLesson.picked,end:0};
}
function openingDelivery(){
 const state=openingCut(), times=time(state), format=openingLesson.format;
 const tabs=[['csv','分镜表 CSV'],['srt','字幕 SRT']].map(([key,label])=>
  '<button type="button" data-open-format="'+key+'" aria-pressed="'+(format===key)+'">'+label+'</button>'
 ).join('');
 const rows=spoken(state).map((quote,i)=>'<tr><td>'+times[i]+'–'+times[i+1]+' 秒</td><td>'+esc(frameNames[i])+'</td><td>'+esc(quote)+'</td></tr>').join('');
 const preview=format==='csv'?
  '<table class="openingShots" aria-label="分镜表预览"><thead><tr><th scope="col">时间</th><th scope="col">画面</th><th scope="col">口播</th></tr></thead><tbody>'+rows+'</tbody></table>':
  '<pre class="openingCues" aria-label="字幕原文">'+esc(srt(state))+'</pre>';
 return '<div class="openingContent"><h1 class="openingTitle" tabindex="-1">剪辑可以收稿了</h1>'+
  '<p class="openingHint">你选了 A'+(state.open+1)+' 开头。三镜共 15 秒，分镜和字幕共用同一组时间码。</p>'+
  '<div class="openingFiles"><div class="openingFileTabs" role="group" aria-label="选择要预览和下载的文件">'+tabs+'</div>'+
  '<div class="openingPreview">'+preview+'</div>'+
  '<button type="button" class="openingPrimary" data-open-action="download">下载'+(format==='csv'?'分镜表 CSV':'字幕 SRT')+'</button></div>'+
  '<div class="openingActions"><button type="button" class="openingBack" data-open-action="reselect">重新选开头</button>'+
  '<button type="button" class="openingReset" data-open-action="restart">从头演示</button></div></div>';
}
function openingPage(){
 const {step,capability}=openingLesson;
 let body;
 if(step==='poster')body=openingOverview();
 else if(step==='overview')body=capabilityOverview();
 else if(step==='example')body=openingExample(openingCapabilities.get(capability));
 else body='<div class="caseTrail">'+backToCapabilities+openingSteps()+'</div>'+
   (step==='brief'?openingBrief():step==='choose'?openingChoices():openingDelivery());
 return '<section class="frame openingDemo" data-open-step="'+step+'"'+(capability?' data-cap-id="'+esc(capability)+'"':'')+
   ' aria-label="'+esc(step==='poster'?openingHeading:plates[0].title)+'">'+body+'</section>';
}
document.addEventListener('click',event=>{
 const architecture=event.target.closest('[data-evolution-claw]');
 if(architecture){
  event.preventDefault();
  return openClawFromPoster(architecture);
 }
 const fit=event.target.closest('.posterDetail [data-poster-fit]');
 if(fit){
  const fitting=fit.getAttribute('aria-pressed')!=='true';
  fit.setAttribute('aria-pressed',String(fitting));
  fit.closest('.posterDetail').classList.toggle('fitPoster',fitting);
  return;
 }
 const button=event.target.closest('.openingDemo button');
 if(!button)return;
 if(button.hasAttribute('data-case-choice'))return answerCase(button);
 if(button.hasAttribute('data-open-claw-map')){
  return openClawFromPoster(button);
 }
 if(button.hasAttribute('data-opening-guide')){
  button.focus({preventScroll:true});
  return showOpeningGuide();
 }
 const {capability,openAction,openPick,openFormat,posterSection}=button.dataset;
 if(posterSection)return openPosterSection(posterSection,button);
 if(openAction==='catalog' && currentEvolutionStep())history.replaceState(null,'',evolutionOverviewHash);
 const previousCapability=openingLesson.capability;
 if(openAction==='download'){
  const state=openingCut(), ext=openingLesson.format;
  const file=ext==='csv'?csv(state):srt(state);
  download(new Blob([file],{type:(ext==='csv'?'text/csv':'application/x-subrip')+';charset=utf-8'}),
   '通勤杯-A'+(state.open+1)+'-3-6-6.'+ext);
  return;
 }
 if(openingCapabilities.has(capability))Object.assign(openingLesson,{step:'example',capability});
 else if(openAction==='poster')restartOpening();
 else if(openAction==='catalog'||openAction==='overview')Object.assign(openingLesson,{step:'overview',capability:null,picked:null,format:'csv'});
 else if(openAction==='brief'||openAction==='restart')Object.assign(openingLesson,{step:'brief',capability:'write',picked:null,format:'csv'});
 else if(openAction==='choose'||openAction==='reselect')openingLesson.step='choose';
 else if(openPick){
  const i=openings.findIndex((_,n)=>'A'+(n+1)===openPick);
  if(i<0)return;
  Object.assign(openingLesson,{step:'deliver',picked:i,format:'csv'});
 }else if(openFormat==='csv'||openFormat==='srt')openingLesson.format=openFormat;
 else return;
 const host=button.closest('.openingDemo').parentElement;
 host.innerHTML=openingPage();
 showOpeningEntry();
 let focus=host.querySelector('.openingTitle');
 if(openAction==='poster')focus=host.querySelector('[data-open-action="catalog"]');
 if(openAction==='overview'&&previousCapability)focus=host.querySelector('[data-capability="'+previousCapability+'"]');
 if(openFormat)focus=host.querySelector('[data-open-format="'+openFormat+'"]');
 focus.focus({preventScroll:true});
 if(openAction==='overview')focus.scrollIntoView({block:'nearest'});
 else if(!openFormat)host.scrollIntoView({block:'start'});
});
function mobilePanorama(p){
 const node=(exhibit,title,copy,style='')=>{
  const i=p.zones.findIndex(z=>z.exhibit===exhibit);
  return btn('<strong>'+esc(title)+'</strong><span>'+esc(copy)+'</span>','spot:'+i,'archNode '+style,'aria-haspopup="dialog"');
 };
 const childrenOf=id=>p.zones.filter(zone=>zone.parent===id);
 const child=zone=>node(zone.exhibit,zone.t,zone.d,'archChild');
 const context=childrenOf('sourcesContext').map(child).join('');
 const execution=childrenOf('toolsOverview');
 const executionRows=[...new Set(execution.map(zone=>zone.row))].map(row=>
  '<div class="archExecRow"><h3>'+esc(row)+'</h3>'+execution.filter(zone=>zone.row===row).map(child).join('')+'</div>'
 ).join('');
 return '<div class="archPocket">'+
  '<div class="archTitle"><h1>'+esc(p.title)+'</h1>'+btn('看横版图','magnify')+'</div>'+
  node('entryOverview','用户入口','“找个装包镜头，付费前问我。”')+
  '<div class="archEdge">↓　编导交任务</div><div class="archCore">'+
  node('agentOverview','Agent · 通勤广告助手','接下目标，用工具办事，根据结果调整做法。','archLead')+
  node('harnessOverview','Harness · 运行控制层','工作台把任务交给模型，检查权限，再让工具执行。把结果带回来，决定下一步。','archHarness')+
  node('loopDemo','▶　演示两轮执行与审批','先搜到 6 秒镜头，再看编导怎样确认改稿。','archPlay')+
  '<div class="archEdge">↓　本轮输入</div>'+
  node('modelReply','模型 · 推理与规划','理解、推理、写稿，或提出调用请求。','archModel')+
  '<div class="archReturn">↑　文稿或调用请求回到 Harness</div></div>'+
  '<section class="archFamily inputFamily" aria-label="上下文工程">'+
  node('sourcesContext','上下文工程','Harness 按需选取下列内容，组装本轮输入。','familyHead')+
  '<div class="archFields">'+context+'</div></section>'+
  '<section class="archFamily executionFamily" aria-label="具体执行">'+
  node('toolsOverview','具体执行','Harness 收到调用请求后，按权限调度程序。','familyHead')+
  executionRows+node('toolExamples','Tool 操作实例','读模板、查时长、写分镜和字幕。')+
  node('mcpExamples','MCP 实例 · 查镜头时长','给出镜头编号，从媒体服务查回时长。')+'</section>'+
  node('stateOverview','本单状态','按任务号保存选稿、批准范围与工具回执。')+
  node('approvalDelivery','审批与交付','编导确认配时，剪辑取回 CSV 和 SRT。')+
  '<h2>运行支撑</h2>'+node('environmentOverview','执行环境','脚本在哪里读写文件。')+
  node('traceOverview','日志与评估','核对工具回执、费用和交付质量。')+'</div>';
}
function mobileComponentView(n,p){
 const heading='<div class="archTitle"><h1>'+esc(p.title)+'</h1>'+btn('看横版图','magnify')+'</div>';
 if(n===3){
  // Crop the matching part of the original drawing so the artifacts stay legible.
  const panels=p.zones.map((z,i)=>{
   const css='aspect-ratio:'+z.w+'/'+z.h+';background-image:url('+p.img+');background-size:'+160000/z.w+'% '+80000/z.h+'%;background-position:'+100*z.x/(1600-z.w)+'% '+100*z.y/(800-z.h)+'%';
   return btn('','spot:'+i,'conceptSlice','style="'+css+'" aria-label="'+esc(z.t+'。'+z.d)+'" aria-haspopup="dialog"');
  }).join('');
  return '<div class="archPocket">'+heading+'<p>“按团队方法排个分镜，再查查装包镜头有几秒。”</p>'+panels+'</div>';
 }
 const nodes=p.zones.map((z,i)=>btn('<b>'+esc(z.t)+'</b><span>'+esc(z.d)+'</span>','spot:'+i,'archNode flowNode','aria-haspopup="dialog"'));
 const decision=p.zones.findIndex(z=>z.exhibit==='evaluateLoop');
 return '<div class="archPocket">'+heading+'<p>'+esc(p.lead)+'</p><div class="flowRail">'+nodes.slice(0,decision+1).join('')+'</div><h2>评估后有三条去路</h2>'+nodes.slice(decision+1).join('')+'</div>';
}
// Ordered to match the four systems in the company diagram.
const companyCase=[
 ['装包镜头怎么挑？','编导取团队的挑片方法。','拿到动作、场景和画幅的挑选标准。剪辑用它判断镜头是否合适，再用工具查时长。'],
 ['350 mL 的出处在哪？','编导按项目和型号找橙色 B 款的规格。','拿到规格原文和出处。可以写 350 mL；旧广告里的保温时长还要另查。'],
 ['有编号，能取原片吗？','剪辑用项目身份请求 CLIP-017 原片。','已接入并有下载权限时，素材服务返回文件或下载地址。只获准预览时，交接单标明还缺原片。'],
 ['付费补图，去哪查用量？','这次 B 稿用现有镜头。如编导另批一张补图，按实际请求查模型记录。','生成工具接入公司模型网关时，可以核对模型、供应渠道、用量和费用。']
];
function mobileCompany(p){
 const systemButtons=companyCase.map(([question],n)=>{
  const name=domains[n][4],i=p.zones.findIndex(zone=>zone.t.startsWith(name));
  return btn('<strong>'+esc(question)+'</strong><span>'+esc(name)+'　›</span>','spot:'+i,'companyQuestion','aria-haspopup="dialog"');
 });
 const other=p.zones.flatMap((zone,i)=>domains.some(domain=>zone.t.startsWith(domain[4]))?[]:[
  btn('<b>'+esc(zone.t)+'</b><span>'+esc(zone.d)+'</span>','spot:'+i,'mini5 k'+zone.k,'aria-haspopup="dialog"')
 ]);
 return '<div class="companyPocket"><h1>'+esc(p.title)+'</h1><p>'+esc(p.lead)+'</p>'+
  '<div class="companyQuestions">'+systemButtons.join('')+'</div>'+btn('放大架构图','magnify')+
  '<details class="companyComponents"><summary>查图中其他部分</summary>'+other.join('')+'</details></div>';
}
function platePage(n){
 if(n===0){
  if(!printing)return openingPage();
  const p=plates[0];
  return '<section class="frame picture5 openingPrintPlate" style="align-items:center;justify-content:center"><img src="'+p.img+'" alt="'+esc(p.lead)+'" width="'+p.width+'" height="'+p.height+'" style="display:block;width:auto;height:auto;max-width:100%;max-height:100%;object-fit:contain"></section>';
 }
 const p=plates[n],info=p.zones.map(q=>q.t+'。'+q.d).join('。');
 const hits=plateHotspots(p);
 const mobile=n===2?mobileCompany(p):n===1?mobilePanorama(p):mobileComponentView(n,p);
 return '<section class="frame picture5 '+(n===2?'companyPlate':'panoramaPlate')+'"><div class="plate5">'+viewButtons(n)+'<img src="'+p.img+'" alt="'+esc(p.title+'。'+p.lead+info)+'">'+(printing?'':hits)+'</div>'+(printing?'':'<div class="mobile5">'+practiceEntry(n)+mobile+'</div>')+'</section>'
}
function practiceEntry(n){
 if(mapReturn)return btn('← '+practiceReturnLabel(),'resumePractice','tryPractice');
 if(n===2)return btn('为什么不自研 Agent？','lesson:company','tryPractice')+btn('练习取片','practice:2','tryPractice');
 return n===1?btn('跟着做 · 当一回编导','practice:1','tryPractice'):'';
}
function plateFoot(n){
 if(n===0)return btn('← 图集','pictures','backToPictures')+btn('主讲提示','coach')+'<span class="nextQuestion"></span>'+btn('从订票到广告 · 谁拍板 →','lesson:ad','classForward');
 const company=n===2;
 if(mapReturn)return '<div class="courseTools">'+btn('主讲提示','coach')+(company?btn('看四种接入方式','path:0'):btn('看两轮演示','exhibit:loopDemo'))+'</div><div class="courseTurn">'+btn('← '+practiceReturnLabel(),'resumePractice','primary')+'</div>';
 if(presenting){
  const demo=segments[presenting];
  return '<div class="courseTools">'+agendaButton()+'<strong class="demoClock">'+demo.range+' 分钟 · 同事演示</strong></div>'+
   '<div class="courseTurn">'+btn(company?'← 回补图费用':'← 回交接单','prev')+
   btn(company?'跟做一单 →':'休息 10 分钟 · 看交接进度 →','next','primary')+'</div>';
 }
 const lessonAction=company?btn('看四种接入方式','path:0'):n===1?btn('8 秒只找到 6 秒 · 看两轮演示','exhibit:loopDemo','','aria-haspopup="dialog"'):'';
 const back=n===1?'← 回开场':'← 回 Agent 全景';
 return '<div class="courseTools">'+btn('主讲提示','coach')+practiceEntry(n)+lessonAction+(company?link('manual'):'')+'</div><div class="courseTurn">'+
  btn(back,'prev')+btn(company?'讲完两部分，回开场':'第二部分 · 星邦底座 →','next','primary')+'</div>';
}
function spot5(i){
 if(S.plate===0)return;
 const q=plates[S.plate].zones[i],k=q.k;
 if(q.page)return bringLesson('#pictures/'+q.page);
 if(S.plate===11)return showAdRun(k==='run'?0:i);
 if(S.plate>=8)return showPictureExample(S.plate,i);
 if(q.exhibit)return showExhibit(q.exhibit);
 let [h,def,items,tip,a,label]=notes5[q.topic || k];
 const n=S.plate===2?['skill','knowledge','tool','model'].indexOf(k):-1;
 if(n>=0){
  const d=domains[n],[question,request,result]=companyCase[n];
  h=d[4]+'　'+d[5];def=d[6];items=[[question,request],['本单能拿到什么',result]];tip='课堂模拟 · 本单的工具、项目权限和模型渠道以实际接入为准。';a='path:'+([0,0,2,3][n]);label='看对应的接入路径'
 }else if(S.plate===2&&k==='gov'){a='future:0';label='看后续建设方向'}
 let other=n>=0?btn('看'+domains[n][4]+'详情','sys:'+n):'';
 if(k==='tool'&&n<0)other=btn('拆开一个插件','detail:4.0.0');
 if(k==='runtime'){
  other=btn(label,a);a='control:0';label='看这笔制图费如何把关'
 }
 if(k==='model'){
  if(n<0){other=btn('打开通勤短片 Skill','detail:2.0.0')+btn('比较可用成本','jump:cost')}
  else other+=btn('查看稿件与媒体样例','cap:0')
 }
 if(k==='agent'&&n<0)other+=btn('看看 Harness 怎样约束执行','control:0');
 if(k==='knowledge'&&n<0)other+=btn('了解向量检索和重排','detail:6.4.0');
 if(k==='context')other=btn('了解 Token 和上下文窗口','detail:6.3.0');
 const refsHTML=n>=0?refs([sysText[n][5]]):'<div class="src">'+(extraRefs5[k]||[]).map(([t,u])=>'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(t)+' ↗</a>').join('')+'</div>';
 show(h,'<p class="big">'+esc(def)+'</p>'+blocks(items)+note(esc(tip))+wrap(btn(label+'　→',a,'primary')+other+btn('回到这张图','close'))+refsHTML)
}
function teach5(){
 if(S.plate===0&&studyPath(location.hash))return show('课后怎么学',block('自选一个问题','先比较同一款模型在两张考卷上的名次。再任选一个实验，试着说清省了什么，有什么代价。')+block('带回工作里','如果要请 AI 写一条广告，你会出什么题来选模型？')+wrap(btn('继续探索','close')+btn('回到现场主线','resumeClass')));
 if(S.plate===0&&document.querySelector('#app .aiHistory:not([hidden]) .questionWall:not([hidden])')){
  return show('开场白 · 给 AI 和 Agent 祛个魅',
   block('先留几秒，让大家自己看','“大家看一眼，哪一句你也想问？没写在这儿的也行，心里先留着。”')+
   block('说说今天为什么聊这个','“就拿第五句来说，AI 还没弄明白，怎么又来个 Agent？听着好像又得从头学一遍。今天咱们就给这两个词祛个魅，看看手头这件活，它能帮到哪一步，哪一步还得自己拿主意。”')+
   block('翻到第一站','“接下来，大家带着自己的问题往下看。咱们先从聊天开始。一个程序能接上你的话，你怎么知道它真听懂了？”')+
   note('按一次翻页笔进入对话实验。想先聊某个问题，点便签放大，再点「看这段」。点左上角「问题墙」回来。')+
   wrap(btn('回问题墙','close','primary')+agendaButton()));
 }
 const [h,a,b,c]=coaching[S.plate];
 const opening=S.plate===0;
 show(h,block(opening?'必讲 · 开场 20 分钟':'可以这样讲',a)+block(opening?'互动 · 再用 15 分钟订票':'问现场同学',b)+note(c)+(opening?block('选讲 · 时间充足再展开','用一组「AI 实测」核对回答。想知道怎么查票，可以再看工具回执。其余内容可从「课后探索」或课程目录打开。'):'')+wrap(btn('继续讲','close')+(S.plate===2?btn('为什么不自研 Agent？','lesson:company'):'')+agendaButton()+btn('课程目录','index')));
}
async function plateFile(ext,n){
 const p=plates[n],name='AI工作台-'+plateNames[n]+'.'+ext;
 if(n===0){
  if(ext==='svg'){
   const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+p.width+'" height="'+p.height+'" viewBox="0 0 '+p.width+' '+p.height+'" role="img" aria-labelledby="title desc"><title id="title">'+esc(p.title)+'</title><desc id="desc">'+esc(p.lead)+'</desc><image width="'+p.width+'" height="'+p.height+'" href="'+p.img+'"/></svg>';
   savePlate(new Blob([svg],{type:'image/svg+xml'}));
  }else{
   const bytes=Uint8Array.from(atob(p.img.split(',')[1]),c=>c.charCodeAt(0));
   savePlate(new Blob([bytes],{type:'image/png'}));
  }
  return;
 }
 if(ext==='svg'){savePlate(new Blob([Uint8Array.from(atob(p.img.split(',')[1]),c=>c.charCodeAt(0))],{type:'image/svg+xml'}));return}
 try{
 const im=new Image();im.src=p.img;await im.decode();
 const cv=document.createElement('canvas');cv.width=3200;cv.height=1600;
 const ctx=cv.getContext('2d');ctx.drawImage(im,0,0,3200,1600);
 cv.toBlob(b=>savePlate(b||rawPng(ctx,3200,1600)),'image/png')
 }catch{msg('当前浏览器无法导出 PNG，可在资料与导出中保存 SVG。')}
 function savePlate(b){download(b,name)}
}
function artwork5(){show('保存架构图','<p>选择讲解图和文件格式。</p>'+plateOrder.map(n=>'<div class="topline file5"><b>'+plateNames[n]+'</b>'+wrap(btn('保存 PNG','platefile:'+n+':png')+btn('保存 SVG','platefile:'+n+':svg'))+'</div>').join(''))}
