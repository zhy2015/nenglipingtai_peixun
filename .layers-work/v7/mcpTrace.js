// The protocol messages are shared with the wire view. The surrounding actions
// belong to this teaching scenario and are not additional MCP methods.
function mcpTraceSteps(){
 const {list,call}=mcpExchanges;
 const tool=call.request.params.name, args=call.request.params.arguments;
 const definition=list.response.result.tools.find(item=>item.name===tool);
 const clip=args.clip_id, duration=call.response.result.structuredContent.duration_s;
 const target=8, gap=target-duration;
 return [
  {tab:'接需求',title:'剪辑想知道装包镜头够不够长',from:0,to:2,kind:'剪辑任务',packet:'镜头编号与目标时长',
   copy:'剪辑把镜头编号和分镜要求交给工作台。工作台需要先取得原片时长，才能判断能否铺满这一镜。',
   evidence:'“'+clip+' 这条装包镜头够剪 '+target+' 秒吗？”'},
  {tab:'问目录',title:'客户端向服务端要一份工具清单',from:3,to:4,kind:'MCP 请求',wire:'list',packet:list.request.method,
   copy:'工作台内的 MCP 客户端已经连接到媒体服务。它先问服务端可以调用哪些工具。',
   evidence:list.request.method+'　·　请求编号 '+list.request.id},
  {tab:'收目录',title:'服务端列出查时长工具和必填参数',from:4,to:3,kind:'MCP 返回',wire:'list',packet:'工具描述与参数格式',
   copy:'媒体服务把工具名称、用途和参数格式交回客户端。工作台现在知道，查询时需要给出镜头编号。',
   evidence:'工具 '+tool+'\ninputSchema　必填 '+definition.inputSchema.required.join('、')+'（'+definition.inputSchema.properties.clip_id.type+'）'},
  {tab:'送模型',title:'工作台把工具说明交给模型',from:2,to:1,kind:'模型输入',packet:'本轮可用的工具',
   copy:'运行程序把剪辑的问题和这项工具的说明放进模型请求。模型据此判断该用哪项能力。',
   evidence:'待回答　'+clip+' 够 '+target+' 秒吗？\n可用工具　'+tool+'（clip_id）'},
  {tab:'提请求',title:'模型提出一次具体调用',from:1,to:2,kind:'模型输出',packet:'工具名与实参',
   copy:'模型选择查时长，填入镜头编号，把建议交回工作台。接下来由运行程序检查这项调用。',
   evidence:tool+'（clip_id = "'+clip+'"）'},
  {tab:'发调用',title:'工作台校验后，客户端发出调用',from:3,to:4,kind:'MCP 请求',wire:'call',packet:call.request.method,
   copy:'本例里，运行程序确认参数齐全、账号允许读该镜头的时长。MCP 客户端随即把调用发给媒体服务。',
   evidence:call.request.method+'　·　请求编号 '+call.request.id+'\n工具 '+tool+'　·　镜头 '+clip},
  {tab:'读媒体',title:'媒体工具实际读取文件时长',from:4,to:5,kind:'服务内部执行',packet:'读取镜头元数据',
   copy:'服务端核对素材访问权限，再让媒体探测程序定位原片并读取时长。这一步展示媒体服务内部的工作。',
   evidence:'输入　'+clip+' 对应的媒体文件\n探测结果　'+duration+' 秒（教学预设）'},
  {tab:'回结果',title:'服务端把查到的时长交回客户端',from:4,to:3,kind:'MCP 返回',wire:'call',packet:'工具调用结果',
   copy:'服务端把探测结果装进响应，用相同的请求编号回给客户端。工作台可以把结果对应到刚才那次调用。',
   evidence:'响应编号 '+call.response.id+'　·　'+clip+'\nduration_s = '+duration},
  {tab:'再推理',title:'运行程序把工具结果放进下一轮模型输入',from:2,to:1,kind:'下一轮模型输入',packet:'原问题与实测值',
   copy:'客户端把响应交还运行程序。宿主把工具结果关联到模型刚才提出的调用，和剪辑的原问题一起送入下一轮。模型这时可以比较两个时长。',
   evidence:'用户问题　'+clip+' 够剪 '+target+' 秒吗？\n先前的调用　'+tool+'（'+clip+'）\n工具结果　'+JSON.stringify(call.response.result.structuredContent)},
  {tab:'给答复',title:'剪辑拿到一句可以据此改稿的答复',from:2,to:0,kind:'工作台答复',packet:'时长判断',
   copy:'模型比较两个时长，工作台将答复显示给剪辑。剪辑可以据此找补镜，或请编导调整分镜配时。',
   evidence:'“这条镜头有 '+duration+' 秒，比分镜需要的 '+target+' 秒短 '+gap+' 秒。”'}
 ];
}

// Ordered so the host's MCP client and the service's MCP endpoint are adjacent.
const mcpTraceRoles=[
 ['剪辑',''],['模型',''],['运行','程序'],['MCP','客户端'],['MCP','服务端'],['媒体','工具']
];

function mcpTraceScene(step,index,count){
 const name=i=>mcpTraceRoles[i].join('');
 const roles=mcpTraceRoles.map(([first,second],i)=>{
  const state=i===step.from?' mct-from':i===step.to?' mct-to':'';
  return '<div class="mct-role'+state+'"><strong>'+first+'</strong>'+(second?'<span>'+second+'</span>':'')+'</div>';
 }).join('');
 const position=i=>(i+.5)*100/mcpTraceRoles.length+'%';
 const pathVars='--mct-start:'+position(step.from)+';--mct-end:'+position(step.to)+';--mct-left:'+position(Math.min(step.from,step.to))+';--mct-right:'+position(Math.max(step.from,step.to));
 const direction=step.to>step.from?'mct-forward':'mct-back';
 const openWire=step.wire?'<button type="button" data-mcp-open-wire="'+step.wire+'">看这组原始消息 ↗</button>':'';
 return '<div class="mct-heading"><span>'+String(index+1).padStart(2,'0')+' / '+count+'</span><h3>'+esc(step.title)+'</h3></div>'+
  '<div class="mct-map'+(step.wire?' mct-on-wire':'')+'" role="img" aria-label="'+esc(name(step.from)+'向'+name(step.to)+'传递'+step.packet)+'">'+
   '<div class="mct-groups" aria-hidden="true"><span>岗位</span><span>推理</span><span>工作台 · 宿主</span><span>媒体服务</span></div>'+
   '<div class="mct-roles" aria-hidden="true">'+roles+'</div>'+
   '<div class="mct-rail '+direction+'" style="'+pathVars+'" aria-hidden="true"><i class="mct-line"></i><i class="mct-arrow"></i><i class="mct-packet"></i></div>'+
   '<div class="mct-transfer"><b>'+esc(name(step.from))+'</b><span>→</span><b>'+esc(name(step.to))+'</b><code>'+esc(step.packet)+'</code></div>'+
  '</div><p class="mct-copy">'+esc(step.copy)+'</p>'+
  '<div class="mct-proof"><div><b>'+esc(step.kind)+'</b>'+openWire+'</div><pre>'+esc(step.evidence)+'</pre></div>';
}

function renderMcpTrace(){
 const steps=mcpTraceSteps();
 const jumps=steps.map((step,i)=>'<button type="button" data-mct-step="'+i+'"'+(i===0?' aria-current="step"':'')+'>'+esc(step.tab)+'</button>').join('');
 return '<section class="mcp-trace" aria-label="镜头时长查询的消息追踪" data-step="0" data-playing="false">'+
  '<div class="mct-scene">'+mcpTraceScene(steps[0],0,steps.length)+'</div>'+
  '<div class="mct-controls"><button type="button" data-mct-action="play">播放全过程</button><button type="button" data-mct-action="prev" disabled>上一步</button><button type="button" data-mct-action="next">下一步</button>'+
  '<span role="status">1 / '+steps.length+' · 接需求</span></div><nav class="mct-jumps" aria-label="跳到指定步骤">'+jumps+'</nav></section>';
}

function mountMcpTrace(root){
 const run=root.matches('.mcp-trace')?root:root.querySelector('.mcp-trace');
 const steps=mcpTraceSteps(), last=steps.length-1;
 const scene=run.querySelector('.mct-scene'), status=run.querySelector('[role="status"]');
 const play=run.querySelector('[data-mct-action="play"]'), prev=run.querySelector('[data-mct-action="prev"]'), next=run.querySelector('[data-mct-action="next"]');
 const jumps=[...run.querySelectorAll('[data-mct-step]')], dialog=run.closest('dialog');
 let index=0, timer=null, playing=false;

 function sync(){
  run.dataset.step=String(index);
  run.dataset.playing=String(playing);
  play.textContent=index===last?'重新播放':playing?'暂停':'播放全过程';
  prev.disabled=index===0;
  next.disabled=index===last;
  status.textContent=(index+1)+' / '+steps.length+' · '+steps[index].tab;
  jumps.forEach((button,i)=>{
   if(i===index)button.setAttribute('aria-current','step');
   else button.removeAttribute('aria-current');
  });
 }
 function stop(){
  clearTimeout(timer);
  timer=null;
  playing=false;
  sync();
 }
 function schedule(){
  clearTimeout(timer);
  if(!playing)return;
  timer=setTimeout(()=>{
   if(document.hidden||!run.isConnected||!run.getClientRects().length||(dialog&&!dialog.open)){stop();return}
   move(index+1);
  },3700);
 }
 function move(target){
  if(target<0||target>last)return;
  index=target;
  scene.innerHTML=mcpTraceScene(steps[index],index,steps.length);
  if(index===last)stop();
  else{sync();schedule()}
 }
 function click(event){
  const button=event.target.closest('[data-mct-action],[data-mct-step]');
  if(!button||!run.contains(button)||button.disabled)return;
  if(button.dataset.mctAction==='play'){
   if(playing){stop();return}
   if(index===last)move(0);
   playing=true;
   sync();schedule();
   return;
  }
  stop();
  if(button.hasAttribute('data-mct-step'))move(Number(button.dataset.mctStep));
  else if(button.dataset.mctAction==='prev')move(index-1);
  else if(button.dataset.mctAction==='next')move(index+1);
 }
 const onVisibility=()=>{if(document.hidden)stop()};
 run.addEventListener('click',click);
 root.addEventListener('mcpviewhide',stop);
 document.addEventListener('visibilitychange',onVisibility);
 dialog?.addEventListener('close',stop);
 return ()=>{
  stop();
  run.removeEventListener('click',click);
  root.removeEventListener('mcpviewhide',stop);
  document.removeEventListener('visibilitychange',onVisibility);
  dialog?.removeEventListener('close',stop);
 };
}
