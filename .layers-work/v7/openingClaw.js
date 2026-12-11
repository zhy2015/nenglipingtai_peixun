const openingClawStages=[
 {id:'entry',name:'聊天入口',action:'交需求',heading:'一条项目群消息进入 OpenClaw',
  body:'聊天渠道接收用户消息。也可以从网页控制台这样的客户端连接 Gateway，与助手对话。这次从已接入的项目群开始。',
  evidenceTitle:'剪辑在项目群里问',
  evidence:'“周五谁交字幕，封面又该找谁？请按《周会纪要》回复。”'},
 {id:'gateway',name:'Gateway',action:'找会话',heading:'常驻网关把消息交给对应的 Agent',
  body:'Gateway 保持渠道和客户端的连接，按配置的账号、群组等信息选定 Agent，并关联这条消息所属的会话。后续轮次因此可以接着前面的对话。',
  evidenceTitle:'本例的路由',
  evidence:'项目群来信 → 项目助手 → 该项目群的会话'},
 {id:'agent',name:'Agent 循环',action:'问模型',heading:'运行程序准备上下文，模型提出读文件',
  body:'本例连接远程模型，也可以配置本地模型。运行程序交给模型用户要求、相关会话记录和工具说明。要知道纪要里写了谁，模型提出读取请求。',
  evidenceTitle:'模型提出的调用',
  evidence:'read　→　会议/周会纪要.md'},
 {id:'tool',name:'工具执行',action:'读纪要',heading:'获得授权的文件工具实际读取文字',
  body:'本例允许这个 Agent 使用 read，也允许工具读取指定的工作区文件。运行程序调用本地文件工具，把读到的原文作为工具结果送回模型。',
  evidenceTitle:'教学回执 · 纪要摘录',
  evidence:'小林在周五 15:00 前把字幕样片交给剪辑。\n封面负责人待定。'},
 {id:'reply',name:'回原对话',action:'交结果',heading:'模型按原文整理，回复送回发起的项目群',
  body:'模型依据读取结果列出交接事项，运行程序把答复交给渠道，按既定路由送回项目群。封面由谁负责，留给项目组确认。',
  evidenceTitle:'剪辑看到的交接单',
  evidence:'小林负责字幕，周五 15:00 前交样片给剪辑。\n封面负责人待定，纪要里还没有指定人选。'}
];

function openingClawView(){
 const panels=openingClawStages.map((step,i)=>
  '<section class="clawPanel" role="tabpanel" id="claw-panel-'+step.id+'" aria-labelledby="claw-tab-'+step.id+'" data-claw-panel="'+step.id+'" tabindex="0"'+(i===0?'':' hidden')+'>'+
  '<div class="clawEvidence"><h3>'+esc(step.evidenceTitle)+'</h3><p>'+esc(step.evidence).replace(/\n/g,'<br>')+'</p></div>'+
  '<details class="clawExplanation"><summary>'+esc(step.heading)+'</summary><p>'+esc(step.body)+'</p></details>'+(step.id==='reply'?openingClawQuiz():'')+'</section>'
 ).join('');
 return '<section class="clawLesson" aria-label="OpenClaw 整体架构">'+
  '<p class="clawMapLead"><span>项目群里的问题</span><strong>“周五谁交字幕，封面又该找谁？”</strong></p>'+
  '<div class="clawMap" data-claw-current="entry">'+openingClawMap(window.matchMedia('(max-width:700px)').matches,'entry')+'</div>'+
  '<nav class="clawWalk" aria-label="逐步读架构图"><button type="button" data-claw-walk="prev" disabled>← 上一步</button>'+
  '<span data-claw-count role="status">1 / 5 · 聊天入口</span><button type="button" data-claw-walk="next">下一步 →</button>'+
  '<button type="button" data-claw-walk="restart" hidden>从头看</button><small>也可直接点图中站点</small></nav>'+panels+
  '<dl class="clawSupport">'+
   '<div><dt>Skill · 给方法</dt><dd><code>SKILL.md</code> 可以约定交接单要列负责人、期限和待定项。模型按需读取说明，读文件仍由工具执行。</dd></div>'+
   '<div><dt>记忆 · 留下约定</dt><dd>适合长期保留的决定可以写进工作区的 <code>MEMORY.md</code>。本次负责人和期限取自当前会议纪要。</dd></div>'+
   '<div><dt>可选设备节点 · 借用设备能力</dt><dd>如果纪要还在白板上，可以在设备在线且已获准使用相机时，借助配对节点拍照。上面的本地文件读取无需设备节点。</dd></div>'+
  '</dl><nav class="clawSources" aria-label="OpenClaw 官方文档"><b>官方文档</b>'+
  [['整体架构','concepts/architecture'],['渠道路由','channels/channel-routing'],['Agent 循环','concepts/agent-loop'],['本地模型','gateway/local-models'],['Skill','tools/skills'],['记忆','concepts/memory'],['设备节点','nodes']].map(([label,path])=>
   '<a href="https://docs.openclaw.ai/'+path+'" target="_blank" rel="noopener noreferrer">'+label+'</a>'
  ).join(' ')+'</nav></section>';
}

function openingClawQuiz(){
 return '<fieldset class="clawQuiz"><legend>再试一次</legend><p>另一份纪要只写“周五交配音”。交接单的负责人怎么填？</p>'+
  '<div><button type="button" data-claw-quiz="guess" aria-pressed="false">沿用上一份的小林</button> '+
  '<button type="button" data-claw-quiz="unknown" aria-pressed="false">标为待确认</button></div>'+
  '<p data-claw-feedback role="status"></p></fieldset>';
}

// Coordinates are in the drawing's own viewBox. Each edge runs from its
// source to its target. The HTML tab targets use the very same node bounds.
const clawMaps={
 wide:{
  size:[1000,373],host:[225,19,522,333],hostLabel:[245,48],
  nodes:{channel:[14,86,143,71],gateway:[262,86,153,71],runtime:[500,86,173,71],model:[832,86,151,71],tool:[286,248,179,70],workspace:[573,248,154,70],reply:[14,249,143,71]},
  edges:{
   ask:['M157 111H262',208,99,'提问'],route:['M415 106H500',458,94,'关联会话'],
   context:['M673 107H832',752,94,'上下文／工具结果'],modelReply:['M832 144H673',752,167,'调用请求／答复'],
   dispatch:['M539 157V184H367V248',449,175,'调度文件工具'],receipt:['M419 248V212H615V157',519,232,'返回原文或错误'],
   read:['M465 273H573',519,263,'读取'],excerpt:['M573 300H465',519,322,'纪要内容'],
   answer:['M500 143H415',457,136,'答复'],deliver:['M262 143H198V280H157',205,224,'原群回复']
  }
 },
 narrow:{
  size:[360,418],host:[6,102,348,226],hostLabel:[84,125],
  nodes:{channel:[14,9,132,48],model:[213,9,133,48],gateway:[24,143,112,47],runtime:[207,143,125,47],tool:[33,257,112,50],workspace:[217,257,113,50],reply:[17,358,132,48]},
  edges:{
   ask:['M51 57V143',27,89,'提问'],route:['M136 155H207',171,145,'会话'],
   context:['M230 143V57',205,81,'上下文'],modelReply:['M311 57V143',308,100,'请求／答复'],
   dispatch:['M237 190V207H83V257',150,201,'调度工具'],receipt:['M123 257V230H287V190',209,248,'原文或错误'],
   read:['M145 271H217',181,265,'读取'],excerpt:['M217 295H145',181,312,'纪要内容'],
   answer:['M207 181H136',171,177,'答复'],deliver:['M43 190V211H17V340H78V358',86,348,'回原群']
  }
 }
};

const clawNodes={
 channel:{top:'项目群',sub:'聊天渠道',shape:'chat',stage:'entry',active:['entry']},
 gateway:{top:'Gateway',sub:'常驻网关',stage:'gateway',active:['entry','gateway','reply']},
 runtime:{top:'Agent 运行时',sub:'组织每轮执行',stage:'agent',active:['gateway','agent','tool','reply']},
 model:{top:'模型服务',sub:'本例为远程服务',stage:'agent',active:['agent','reply']},
 tool:{top:'文件工具',sub:'按授权读写',stage:'tool',active:['tool']},
 workspace:{top:'工作区',sub:'周会纪要.md',shape:'folder',stage:'tool',active:['tool']},
 reply:{top:'原项目群',sub:'收到答复',shape:'chat',stage:'reply',active:['reply']}
};
const clawEdgeStages={
 ask:['entry'],route:['gateway'],context:['agent','reply'],modelReply:['agent','reply'],dispatch:['tool'],
 read:['tool'],excerpt:['tool'],receipt:['tool'],answer:['reply'],deliver:['reply']
};
const clawPrimaryStations={entry:'channel',gateway:'gateway',agent:'runtime',tool:'tool',reply:'reply'};

function clawMapNode(key,box,stage,narrow){
 const spec=clawNodes[key], [x,y,w,h]=box;
 // The folded corner and the speech tails identify storage and conversation
 // even on a monochrome print or for a viewer who does not distinguish colors.
 let shape='<rect class="clawShape" width="'+w+'" height="'+h+'" rx="11"/>';
 if(spec.shape==='chat'){
  shape='<path class="clawShape" d="M12 0H'+(w-12)+'Q'+w+' 0 '+w+' 12V'+(h-15)+'Q'+w+' '+(h-5)+' '+(w-12)+' '+(h-5)+'H31L20 '+h+'V'+(h-5)+'H12Q0 '+(h-5)+' 0 '+(h-16)+'V12Q0 0 12 0Z"/>';
 }else if(spec.shape==='folder'){
  shape='<path class="clawShape" d="M0 11Q0 2 9 2H'+(w*.39)+'L'+(w*.45)+' 9H'+(w-9)+'Q'+w+' 9 '+w+' 18V'+(h-9)+'Q'+w+' '+h+' '+(w-9)+' '+h+'H9Q0 '+h+' 0 '+(h-9)+'Z"/>';
 }
 const size=narrow?15:19,baseline=narrow?20:31;
 return '<g transform="translate('+x+' '+y+')" class="clawMapNode clawNode-'+key+'" data-claw-node="'+key+'" data-claw-select="'+spec.stage+'" data-active="'+spec.active.includes(stage)+'">'+shape+
  '<text class="clawNodeName" x="'+w/2+'" y="'+baseline+'" font-size="'+size+'">'+spec.top+'</text>'+
  '<text class="clawNodeSub" x="'+w/2+'" y="'+(baseline+(narrow?21:23))+'" font-size="'+(narrow?12:15)+'">'+spec.sub+'</text></g>';
}
function openingClawMap(narrow,stage){
 const map=clawMaps[narrow?'narrow':'wide'], [width,height]=map.size;
 const [hx,hy,hw,hh]=map.host,[lx,ly]=map.hostLabel;
 const markers=['on','off'].map(state=>
  '<marker id="claw-arrow-'+state+'" viewBox="0 0 9 8" refX="8" refY="4" markerWidth="8" markerHeight="8" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L9 4 0 8 2.2 4Z" fill="'+(state==='on'?'#13745c':'#76919b')+'"/></marker>'
 ).join('');
 const paths=Object.entries(map.edges).map(([id,[d,x,y,label]])=>{
  const active=clawEdgeStages[id].includes(stage);
  return '<g class="clawMapEdge" data-claw-edge="'+id+'" data-active="'+active+'"><path d="'+d+'" marker-end="url(#claw-arrow-'+(active?'on':'off')+')"/>'+
   '<text x="'+x+'" y="'+y+'" font-size="'+(narrow?11.9:14.5)+'">'+label+'</text></g>';
 }).join('');
 const nodes=Object.entries(map.nodes).map(([id,box])=>clawMapNode(id,box,stage,narrow)).join('');
 const tabs=openingClawStages.map(step=>{
  const [x,y,w,h]=map.nodes[clawPrimaryStations[step.id]],active=step.id===stage;
  return '<button type="button" role="tab" id="claw-tab-'+step.id+'" data-claw-stage="'+step.id+'" aria-controls="claw-panel-'+step.id+'" aria-selected="'+active+'" tabindex="'+(active?0:-1)+'" style="left:'+x/width*100+'%;top:'+y/height*100+'%;width:'+w/width*100+'%;height:'+h/height*100+'%"><span>'+esc(step.name+' · '+step.action)+'</span></button>';
 }).join('');
 return '<div class="clawCanvas" style="aspect-ratio:'+width+' / '+height+'"><svg xmlns="http://www.w3.org/2000/svg" class="clawMapSvg" data-claw-layout="'+(narrow?'narrow':'wide')+'" viewBox="0 0 '+width+' '+height+'" role="img" aria-labelledby="claw-map-title claw-map-desc">'+
  '<title id="claw-map-title">OpenClaw 消息、模型与工具的往返路径</title><desc id="claw-map-desc">项目群向主机的网关发消息。Agent 运行时向模型送上下文，按模型请求调用有权限的文件工具，读取工作区纪要，将结果送回模型，最终由网关返回原群。</desc>'+
  '<defs>'+markers+'</defs><rect class="clawHost" x="'+hx+'" y="'+hy+'" width="'+hw+'" height="'+hh+'" rx="16"/>'+
  '<text class="clawHostTitle" x="'+lx+'" y="'+ly+'" font-size="'+(narrow?13.7:17)+'">OpenClaw 主机</text>'+paths+nodes+'</svg>'+
  '<div class="clawRoute clawMapTargets" role="tablist" aria-label="选择要讲解的站点">'+tabs+'</div></div>';
}

function selectOpeningClawStage(lesson,stage,focus=false){
 const map=lesson.querySelector('.clawMap');
 map.dataset.clawCurrent=stage;
 for(const target of map.querySelectorAll('[data-claw-stage]')){
  const active=target.dataset.clawStage===stage;
  target.setAttribute('aria-selected',String(active));
  target.tabIndex=active?0:-1;
  if(active&&focus)target.focus({preventScroll:true});
 }
 for(const node of map.querySelectorAll('[data-claw-node]')){
  node.dataset.active=String(clawNodes[node.dataset.clawNode].active.includes(stage));
 }
 for(const edge of map.querySelectorAll('[data-claw-edge]')){
  const active=clawEdgeStages[edge.dataset.clawEdge].includes(stage);
  edge.dataset.active=String(active);
  edge.querySelector('path').setAttribute('marker-end','url(#claw-arrow-'+(active?'on':'off')+')');
 }
 for(const panel of lesson.querySelectorAll('[data-claw-panel]'))panel.hidden=panel.dataset.clawPanel!==stage;
 const i=openingClawStages.findIndex(step=>step.id===stage),last=openingClawStages.length-1;
 lesson.querySelector('[data-claw-count]').textContent=(i+1)+' / '+(last+1)+' · '+openingClawStages[i].name;
 lesson.querySelector('[data-claw-walk="prev"]').disabled=i===0;
 lesson.querySelector('[data-claw-walk="next"]').disabled=i===last;
 lesson.querySelector('[data-claw-walk="restart"]').hidden=i!==last;
}

function mountOpeningClaw(panel){
 const lesson=panel.querySelector('.clawLesson'), map=lesson.querySelector('.clawMap');
 const media=window.matchMedia('(max-width:700px)'),events=new AbortController();
 function relayout(){
  const focusInside=map.contains(document.activeElement);
  map.innerHTML=openingClawMap(media.matches,map.dataset.clawCurrent);
  if(focusInside)map.querySelector('[aria-selected="true"]').focus({preventScroll:true});
 }
 media.addEventListener('change',relayout,{signal:events.signal});
 lesson.addEventListener('click',event=>{
  const mark=event.target.closest('[data-claw-stage],[data-claw-select]');
  if(mark){
   selectOpeningClawStage(lesson,mark.dataset.clawStage||mark.dataset.clawSelect);
   return;
  }
  const walk=event.target.closest('[data-claw-walk]');
  if(walk){
   if(walk.disabled)return;
   const current=openingClawStages.findIndex(step=>step.id===map.dataset.clawCurrent);
   const target={prev:current-1,next:current+1,restart:0}[walk.dataset.clawWalk];
   if(walk.dataset.clawWalk==='restart'){
    for(const choice of lesson.querySelectorAll('[data-claw-quiz]'))choice.setAttribute('aria-pressed','false');
    lesson.querySelector('[data-claw-feedback]').textContent='';
   }
   selectOpeningClawStage(lesson,openingClawStages[target].id);
   if(walk.disabled||walk.hidden){
    lesson.querySelector(target===0?'[data-claw-walk="next"]':'[data-claw-walk="restart"]').focus({preventScroll:true});
   }
   return;
  }
  const answer=event.target.closest('[data-claw-quiz]');
  if(!answer)return;
  for(const button of lesson.querySelectorAll('[data-claw-quiz]'))button.setAttribute('aria-pressed',String(button===answer));
  lesson.querySelector('[data-claw-feedback]').textContent=answer.dataset.clawQuiz==='unknown'?'对。纪要只给了期限。标记“负责人待确认”，请项目组补充人选。':'小林负责的是字幕。配音纪要只给了周五这个期限，负责人还需确认。';
 },{signal:events.signal});
 map.addEventListener('keydown',event=>{
  const tabs=[...map.querySelectorAll('[data-claw-stage]')],i=tabs.indexOf(event.target);
  if(i<0||event.altKey||event.ctrlKey||event.metaKey)return;
  const next={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[event.key];
  if(next===undefined)return;
  event.preventDefault();event.stopPropagation();
  selectOpeningClawStage(lesson,tabs[next].dataset.clawStage,true);
 },{signal:events.signal});
 return ()=>events.abort();
}
