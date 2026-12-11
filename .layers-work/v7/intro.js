const plateNames=['能力总览','架构图','星邦对照','概念图','动作流图'];
const componentViews=[1,3,4];
const plateOrder=[0,1,3,4,2];
const plateRoutes=['intro/0','intro/1','intro/2','intro/1/concepts','intro/1/flow'];
function viewButtons(n) {
 if(printing || !componentViews.includes(n))return '';
 return '<nav class="componentViews" aria-label="组件拆解视图">'+componentViews.map(i=>btn(plateNames[i],'intro:'+i,sel(i===n),'aria-pressed="'+(i===n)+'"')).join('')+'</nav>';
}
const coaching=[
 ['谁在周五交字幕？','投出首页，让大家读剪辑发来的消息。请一位同事说说，工作台要拿到什么材料才能回答。','点“工具查证”，请大家读出纪要已经定下的事。再点“编导确认”，问哪一栏还得找人拍板。','打开 OpenClaw 架构图，沿同一条消息看模型怎样提出读文件、工具怎样返回原文、交接单怎样回到群里。'],
 ['顺着一条装包镜头读全景图','先点绿色的上下文工程，查看首轮请求。请大家找出编导原话、B 款规格出处、Skill 和工具描述。沿箭头看模型把搜索请求交回 Harness，再点下面的具体执行。','模型提出搜索后，谁能告诉我们装包动作到底有几秒？','在具体执行下点最后一行的回执，再在上下文工程里点上一轮工具结果。同一条 6 秒回执进入了下一轮，编导便能据此决定是否改稿。'],
 ['看看哪些能力由星邦提供','团队方法在 SkillBox，项目资料在 AssetHub，业务工具通过 xbentry 接入。需要调用公司模型服务时，再看 exec-gateway 的渠道、用量和结果。','查一条商品规格和付费生成一个镜头，分别需要哪些系统参与？','技能和知识可以按权限直连。普通工具可以直接请求业务服务。生成工具的后端如果接入公司模型网关，两处会各有调用记录。'],
 ['拿同一句挑片需求问三次','先看 Skill 写了什么方法，再问“017 号镜头够剪 8 秒吗？”点 MCP，看媒体服务怎样把实测时长交回工作台。最后拆开插件，比较安装内容。','模型说镜头有 6 秒，这个数字是谁读出来的？','媒体服务运行探测程序。让大家指出哪一步只拿到了工具说明，哪一步才拿到 6 秒的回执。'],
 ['走一轮，再看哪里需要下一轮','从编导原话开始。先点意图改写核对限制，再看组好的模型请求。沿箭头读到工具回执和评估。','查到的素材只有 6 秒，而分镜要 8 秒，下一轮模型要多看到什么？','点“继续一轮”比较前后请求。允许继续找时可再查；涉及新的费用要等确认；交付标准满足即可结束。']
];
function atPlate(n=0){S.mode='intro';S.plate=plates[n]?n:0;if(S.plate===0)restartOpening()}

// This introductory exercise has its own selection. Other lessons can keep
// their editing, approvals and downloads independent of this demonstration.
const openingLesson = {step:'poster', capability:null, picked:null, format:'csv'};
function restartOpening(){Object.assign(openingLesson,{step:'poster',capability:null,picked:null,format:'csv'})}
const openingCapabilities=new Map(capabilityGroups.flatMap(group=>group.items.map(item=>[item.id,item])));
const backToCapabilities='<button type="button" class="capBack" data-open-action="overview">← 返回业务例子</button>';
// Centers of the goal, tool and completion illustrations in the 1536 × 1024 original.
const posterWalk=[
 {id:'ask',label:'剪辑提问',x:180,y:638,source:'剪辑发到项目群',message:'“周五谁交字幕，封面又该找谁？请按《周会纪要》列张交接单。”',note:'交接单要列出负责人、截止时间和待定项。'},
 {id:'read',label:'工具查证',x:612,y:465,source:'《周会纪要》原文摘录',message:'“小林在周五 15:00 前把字幕样片交给剪辑。封面负责人待定。”',note:'模型请求读纪要，获准的文件工具取回这两句原文。'},
 {id:'handoff',label:'编导确认',x:1378,y:638,source:'剪辑在项目群收到的交接单',note:'模型按纪要列单。编导核对字幕安排，再定封面人选。'}
];
function posterEvidence(step){
 const receipt=step.id==='handoff'
  ? '<dl class="posterHandoff"><div><dt>字幕样片</dt><dd>小林 · 周五 15:00 前交剪辑</dd></div><div><dt>封面</dt><dd><strong>负责人待确认</strong></dd></div></dl>'
  : '<blockquote>'+esc(step.message)+'</blockquote>';
 return '<h3>'+esc(step.source)+'</h3>'+receipt+'<p>'+esc(step.note)+'</p>';
}
function posterPosition(step){
 return '--pin-x:'+step.x/1536*100+'%;--pin-y:'+step.y/1024*100+'%';
}
function originalPoster(){
 const first=posterWalk[0];
 const pins=posterWalk.map((s,i)=>'<button type="button" class="posterPin" data-poster-step="'+s.id+'" aria-label="第'+(i+1)+'步，'+s.label+'" aria-controls="poster-evidence" aria-pressed="'+(s===first)+'" style="'+posterPosition(s)+'"><span aria-hidden="true">'+(i+1)+'</span></button>').join('');
 const steps=posterWalk.map((s,i)=>'<button type="button" data-poster-step="'+s.id+'" aria-controls="poster-evidence" aria-pressed="'+(s===first)+'"><span aria-hidden="true">'+(i+1)+'</span>'+s.label+'</button>').join('');
 const buttons=posterSections.map(s=>'<button type="button" data-poster-section="'+esc(s.id)+'" aria-haspopup="dialog">'+esc(s.label)+'</button>').join('');
 return '<div class="posterLayout"><h1 class="openingTitle" tabindex="-1">'+esc(plates[0].title)+'</h1>'+
  '<div class="posterAtlas"><figure class="posterBoard"><figcaption><strong>AI 能力全景</strong><span>点图中数字看交接</span><button type="button" data-poster-section="full" aria-haspopup="dialog">放大原图 ↗</button></figcaption>'+
  '<div class="posterCanvas"><img class="openingPoster" width="1536" height="1024" src="'+plates[0].img+'" alt="上方从专用 AI 到通用智能的愿景，下方展示任务流程。图中三个标记分别对应设定目标、使用工具和完成任务。">'+
  '<span class="posterFocus" aria-hidden="true" style="'+posterPosition(first)+'"></span>'+pins+'</div></figure>'+
  '<nav class="posterSections" aria-label="分区读图"><strong>分区读图</strong>'+buttons+'</nav></div>'+
  '<div class="posterGuide"><div class="posterCase"><p class="posterCaseLabel">课堂模拟</p><h2>审片会后的交接单</h2>'+
  '<div class="posterSteps" role="group" aria-label="按步骤读图">'+steps+'</div>'+
  '<div id="poster-evidence" aria-live="polite" aria-atomic="true">'+posterEvidence(first)+'</div></div>'+
  '<button type="button" class="posterLesson" data-open-claw-map aria-haspopup="dialog">看 OpenClaw 架构图 <span aria-hidden="true">→</span></button>'+
  '<div class="posterMore"><button type="button" data-opening-guide aria-haspopup="dialog">AI 概念与产品时间线</button>'+
  '<button type="button" class="posterCatalog" data-open-action="catalog">12 个业务例子</button></div></div></div>';
}
function selectPosterStep(layout,id){
 const step=posterWalk.find(s=>s.id===id);
 if(!step)return;
 for(const button of layout.querySelectorAll('[data-poster-step]')){
  button.setAttribute('aria-pressed',String(button.dataset.posterStep===id));
 }
 layout.querySelector('.posterFocus').style.cssText=posterPosition(step);
 layout.querySelector('#poster-evidence').innerHTML=posterEvidence(step);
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
 return '<button type="button" class="capBack" data-open-action="poster">← 返回开场原图</button>'+
  '<div class="capHead"><h1 class="openingTitle" tabindex="-1">12 个业务例子</h1>'+
  '<p>AI 能帮你读懂资料、做出作品，也能在授权后操作工具。点一项，看它能交付什么。</p></div>'+
  '<div class="capMap">'+groups+'</div>';
}
function openingExample(item){
 const sample=item.id==='media'?'<video class="capSample" controls playsinline preload="metadata" aria-label="橙色通勤杯商品卡，3 秒无声教学样片" src="data:video/mp4;base64,'+files['橙色通勤杯-3秒.mp4']+'"></video>':'';
 const exercise=item.id==='write'?'<button type="button" class="openingPrimary" data-open-action="brief">试一次选稿与交付 →</button>':'';
 return backToCapabilities+'<div class="capHead"><h1 class="openingTitle" tabindex="-1">'+esc(item.label)+'</h1></div>'+
  '<div class="capExample"><section class="capRequestText"><h2>你可以这样问</h2><blockquote>'+esc(item.request)+'</blockquote></section>'+
  '<section class="capResponse"><p class="capCaption">示例结果</p><h2>'+esc(item.resultTitle)+'</h2>'+
  '<ul>'+item.results.map(line=>'<li>'+esc(line)+'</li>').join('')+'</ul>'+sample+'</section></div>'+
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
 if(step==='poster')body=originalPoster();
 else if(step==='overview')body=capabilityOverview();
 else if(step==='example')body=openingExample(openingCapabilities.get(capability));
 else body='<div class="caseTrail">'+backToCapabilities+openingSteps()+'</div>'+
   (step==='brief'?openingBrief():step==='choose'?openingChoices():openingDelivery());
 return '<section class="frame openingDemo" data-open-step="'+step+'"'+(capability?' data-cap-id="'+esc(capability)+'"':'')+
   ' aria-label="'+esc(plates[0].title)+'">'+body+'</section>';
}
document.addEventListener('click',event=>{
 const fit=event.target.closest('.posterDetail [data-poster-fit]');
 if(fit){
  const fitting=fit.getAttribute('aria-pressed')!=='true';
  fit.setAttribute('aria-pressed',String(fitting));
  fit.closest('.posterDetail').classList.toggle('fitPoster',fitting);
  return;
 }
 const button=event.target.closest('.openingDemo button');
 if(!button)return;
 if(button.dataset.posterStep){
  if(button.getAttribute('aria-pressed')==='false')selectPosterStep(button.closest('.posterLayout'),button.dataset.posterStep);
  return;
 }
 if(button.hasAttribute('data-open-claw-map')){
  history.replaceState(null,'','#intro/0/openclaw');
  return openClawFromPoster();
 }
 if(button.hasAttribute('data-opening-guide')){
  button.focus({preventScroll:true});
  return showOpeningGuide();
 }
 const {capability,openAction,openPick,openFormat,posterSection}=button.dataset;
 if(posterSection)return openPosterSection(posterSection,button);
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
  node('agentOverview','Agent · 通勤广告编导','接任务，依据结果继续、提问或交付。','archLead')+
  node('harnessOverview','Harness · 运行控制层','组装输入 → 调度执行 → 评估回执。未达标时，带回结果再调模型。','archHarness')+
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
function platePage(n){
 if(n===0){
  if(!printing)return openingPage();
  const p=plates[0];
  return '<section class="frame picture5 openingPrintPlate" style="align-items:center;justify-content:center"><img src="'+p.img+'" alt="'+esc(p.lead)+'" width="'+p.width+'" height="'+p.height+'" style="display:block;width:auto;height:auto;max-width:100%;max-height:100%;object-fit:contain"></section>';
 }
 const p=plates[n],info=p.zones.map(q=>q.t+'。'+q.d).join('。');
 const hits=p.zones.map((q,i)=>btn('','spot:'+i,'hot5','style="left:'+q.x/16+'%;top:'+q.y/8+'%;width:'+q.w/16+'%;height:'+q.h/8+'%" aria-label="'+esc('展开'+q.t)+'" aria-haspopup="dialog" title="'+esc('展开'+q.t)+'"')).join('');
 const cards=p.zones.map((q,i)=>btn('<b>'+esc(q.t)+'</b><span>'+esc(q.d)+'</span>','spot:'+i,'mini5 k'+q.k)).join('');
 const mobile=n===1?mobilePanorama(p):componentViews.includes(n)?mobileComponentView(n,p):'<h1>'+esc(p.title)+'</h1><p>'+esc(p.lead)+'</p>'+btn('放大整张图','magnify')+cards;
 return '<section class="frame picture5'+(componentViews.includes(n)?' panoramaPlate':'')+'"><div class="plate5">'+viewButtons(n)+'<img src="'+p.img+'" alt="'+esc(p.title+'。'+p.lead+info)+'">'+(printing?'':hits)+'</div>'+(printing?'':'<div class="mobile5">'+mobile+'</div>')+'</section>'
}
function plateFoot(n){
 if(n===0)return btn('主讲提示','coach')+btn('下一页　Agent 全景图 →','next');
 const section=componentViews.includes(n)?1:n;
 const nextLabel=['拆开看组件','看三个概念','进入九层明细','看动作流','对照星邦'][n];
 const tabs=['能力总览','组件拆解','星邦对照'].map((v,i)=>btn((i+1)+'　'+v,'intro:'+i,sel(section===i))).join('');
 return '<div class="wrap plateTabs">'+tabs+btn('4　九层明细','mode:map')+'</div><span class="grow extra">点图中各区域看例子</span>'+btn('主讲提示','coach')+btn('上一步','prev','',n?'':'disabled')+btn(nextLabel+'　→','next','primary');
}
function spot5(i){
 if(S.plate===0)return;
 const q=plates[S.plate].zones[i],k=q.k;
 if(q.exhibit)return showExhibit(q.exhibit);
 let [h,def,items,tip,a,label]=notes5[q.topic || k];
 const n=S.plate===2?['skill','knowledge','tool','model'].indexOf(k):-1;
 if(n>=0){
  const d=domains[n],s=sysText[n];
  h=d[4]+'　'+d[5];def=d[6];items=[[s[0],s[1]],[s[2],s[3]]];tip=d[7];a='path:'+([0,0,2,3][n]);label='看对应的接入路径'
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
function teach5(){let [h,a,b,c]=coaching[S.plate];show(h,block('可以这样讲',a)+block('问现场同学',b)+note(c)+wrap(btn('继续看图','close')+btn('讲解目录','index')))}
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
