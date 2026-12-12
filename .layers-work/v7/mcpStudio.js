// Both the animated trace and the raw message viewer read this one classroom exchange.
const mcpProbe = {
 name:'probe_clip',
 description:'根据镜头编号读取媒体文件时长，单位为秒。',
 inputSchema:{
  type:'object',
  properties:{clip_id:{type:'string',description:'已登记的镜头编号'}},
  required:['clip_id']
 }
};
const mcpMeasuredClip = {clip_id:'CLIP-017',duration_s:6};
const mcpExchanges = {
 list:{
  request:{jsonrpc:'2.0',id:1,method:'tools/list'},
  response:{jsonrpc:'2.0',id:1,result:{tools:[mcpProbe]}}
 },
 call:{
  request:{jsonrpc:'2.0',id:2,method:'tools/call',params:{name:mcpProbe.name,arguments:{clip_id:mcpMeasuredClip.clip_id}}},
  response:{jsonrpc:'2.0',id:2,result:{
   structuredContent:mcpMeasuredClip,
   content:[{type:'text',text:JSON.stringify(mcpMeasuredClip)}],isError:false
  }}
 }
};

function showMcpStudio(){
 const views=[
  {id:'trace',label:'播放调用过程',render:renderMcpTrace,mount:mountMcpTrace},
  {id:'roles',label:'点看角色分工',render:renderMcpRoles,mount:mountMcpRoles},
  {id:'wire',label:'核对协议消息',render:renderMcpMessages,mount:mountMcpMessages}
 ];
 showTeachingStudio({
  kind:'mcp',title:'MCP 怎样查到镜头时长？',views,
  summaryText:'剪辑问“017 号装包镜头够剪 8 秒吗？”跟着这条请求，看到模型拿到测量结果。',
  hero:'<figure class="mcClip"><img src="'+filmSource+'" alt="通勤杯放入包侧袋的教学分镜">'+
   '<figcaption>CLIP-017 · 装包镜头</figcaption></figure>',
  footer:'<div>'+btn('回郊游例子','exhibit:mcpTool','primary')+btn('回到图中','close')+'<span class="mcSimulation">教学模拟 · 使用预设媒体回执</span></div>'+
   '<a href="https://modelcontextprotocol.io/specification/2025-11-25/server/tools" target="_blank" rel="noopener noreferrer">MCP 工具规范 ↗</a>',
  bindLinks(studio,openView,signal){
   studio.addEventListener('click',event=>{
    const link=event.target.closest('[data-mcp-open-wire]');
    if(!link)return;
    openView('wire');
    const choice=studio.querySelector('[data-mcp-exchange="'+link.dataset.mcpOpenWire+'"]');
    choice.click();
    choice.focus();
   },{signal});
  }
 });
}

const mcpRoles = {
 host:{
  name:'工作台（宿主）',verb:'组织这一轮任务',input:'剪辑的问题和工作台已接入的媒体服务。',
  work:'维护对话和 MCP 客户端，挑出本次可用的工具描述交给模型。收到调用建议时，核对参数和可用权限，再让客户端发出请求。',
  output:'把客户端带回的 6 秒回执关联到模型先前的工具调用，放进下一轮模型输入。模型据此向剪辑答复。'
 },
 model:{
  name:'模型',verb:'理解问题，提出调用',input:'“够剪 8 秒吗？”以及工作台提供的 probe_clip 工具描述。',
  work:'根据工具用途提出调用，给出镜头编号 CLIP-017。等到工作台补入测量结果，才将 6 秒实测值与 8 秒需求比较。',
  output:'先交给宿主一份调用建议，再给剪辑一句答复：“这条镜头有 6 秒，按原计划还差 2 秒。”'
 },
 client:{
  name:'MCP 客户端',verb:'在宿主里收发协议消息',input:'工作台要求先列出可用工具，再为 CLIP-017 调用 probe_clip。',
  work:'向对应服务端发送 tools/list，接回工具清单。宿主决定采用调用建议后，客户端发 tools/call，等待同一请求 ID 的响应。',
  output:'把工具说明或测量回执交还宿主。宿主决定本轮向模型展示什么。'
 },
 server:{
  name:'媒体 MCP 服务端',verb:'公布工具，执行查询',input:'来自客户端的 tools/list 或 tools/call 请求。',
  work:'列工具时返回 probe_clip 的名称、用途和参数格式。收到调用时校验镜头编号和访问范围，找到文件，调用媒体探测程序读取时长。',
  output:'把镜头编号和 duration_s = 6 放进工具结果，通过 MCP 回给客户端。本例只返回媒体数据。'
 }
};
function mcpRoleButton(id,caption){
 return '<button type="button" data-mcp-role="'+id+'" aria-pressed="'+(id==='client')+'"><b>'+mcpRoles[id].name+'</b><span>'+caption+'</span></button>';
}
function renderMcpRoles(){
 return '<section class="mcRoles"><h3>谁提问、谁发请求、谁读文件？</h3>'+
  '<p>点一个角色，沿着同一条镜头查询看它收到什么、做什么、把结果交给谁。</p>'+
  '<div class="mcRoleMap" role="group" aria-label="选择参与查询的角色">'+
  '<div class="mcNode">'+mcpRoleButton('model','提出工具调用')+'</div>'+
  '<span class="mcLink"><small>模型接口</small><i aria-hidden="true"></i></span>'+
  '<div class="mcHostBox">'+mcpRoleButton('host','管理对话与权限')+mcpRoleButton('client','宿主内的协议组件')+'</div>'+
  '<span class="mcLink mcProtocol"><small>MCP</small><i aria-hidden="true"></i></span>'+
  '<div class="mcNode">'+mcpRoleButton('server','运行媒体探测程序')+'</div></div>'+
  '<div class="mcRoleDetail" data-mcp-role-detail aria-live="polite"></div></section>';
}
function mountMcpRoles(panel){
 const detail=panel.querySelector('[data-mcp-role-detail]');
 function select(id){
  const role=mcpRoles[id];
  panel.querySelectorAll('[data-mcp-role]').forEach(button=>
   button.setAttribute('aria-pressed',String(button.dataset.mcpRole===id)));
  detail.innerHTML='<h4>'+role.name+' · '+role.verb+'</h4><dl>'+
   [['收到',role.input],['处理',role.work],['交出',role.output]].map(([key,value])=>
   '<dt>'+key+'</dt><dd>'+esc(value)+'</dd>').join('')+'</dl>';
 }
 const handle=event=>{const btn=event.target.closest('[data-mcp-role]');if(btn)select(btn.dataset.mcpRole)};
 panel.addEventListener('click',handle);
 select('client');
 return ()=>panel.removeEventListener('click',handle);
}

const mcpMessageNotes = {
 list:{
  title:'发现工具',summary:'客户端列目录，服务端公布本次可用的工具。',
  send:'客户端询问有哪些工具可用。工作台可以在接入或刷新服务时查询，后续请求可复用已取得的描述。',
  receive:'服务端给出 probe_clip 及其参数格式。required 说明调用时要带 clip_id，清单里还没有任何镜头的时长。',
  next:'工作台把这份工具描述连同剪辑的问题交给模型。模型就能提出“对 CLIP-017 调用 probe_clip”。'
 },
 call:{
  title:'调用工具',summary:'客户端带着镜头编号发出请求，服务端完成测量后回传结果。',
  send:'name 选中查时长工具，arguments 指定 CLIP-017。id 用于匹配这一问和这一答。',
  receive:'给定的成功回执中，structuredContent 带回镜头编号和秒数，content 同时提供文本形式。6 是工具的返回值。',
  next:'宿主把该回执关联到模型上一轮的工具调用，作为工具结果加入下一轮上下文。模型读到“需求 8 秒、实测 6 秒”，答复剪辑“还差 2 秒”。'
 }
};
function renderMcpMessages(){
 return '<section class="mcMessages"><h3>客户端和服务端交换了什么？</h3>'+
  '<p>这是同一台媒体服务已接入工作台之后的两次 JSON-RPC 往返。选择一次，对照请求和响应里的同一个 id。</p>'+
  '<div class="mcExchangeTabs" role="group" aria-label="选择协议往返">'+
  ['list','call'].map(key=>'<button type="button" data-mcp-exchange="'+key+'" aria-pressed="'+(key==='list')+'">'+
   mcpMessageNotes[key].title+' <code>'+mcpExchanges[key].request.method+'</code></button>').join('')+'</div>'+
  '<div class="mcWireBody"></div></section>';
}
function mountMcpMessages(panel){
 const view=panel.querySelector('.mcWireBody');
 function select(key){
  const exchange=mcpExchanges[key], note=mcpMessageNotes[key];
  panel.querySelectorAll('[data-mcp-exchange]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mcpExchange===key)));
  view.innerHTML='<h4>'+note.summary+'</h4><div class="mcWires">'+[
   {key:'request',title:'请求',direction:'客户端 → 服务端',copy:note.send},
   {key:'response',title:'响应',direction:'服务端 → 客户端',copy:note.receive}
  ].map(card=>'<article><div class="mcWireHead"><b>'+card.title+' #'+exchange[card.key].id+'</b><span>'+card.direction+'</span></div>'+
   '<p>'+esc(card.copy)+'</p><pre tabindex="0" aria-label="'+card.title+' JSON" data-mcp-json="'+card.key+'">'+
   esc(JSON.stringify(exchange[card.key],null,2))+'</pre></article>').join('')+
   '</div><div class="mcNextModel"><strong>宿主接下来交给模型什么？</strong><p>'+esc(note.next)+'</p></div>';
 }
 const handle=event=>{const btn=event.target.closest('[data-mcp-exchange]');if(btn)select(btn.dataset.mcpExchange)};
 panel.addEventListener('click',handle);
 select('list');
 return ()=>panel.removeEventListener('click',handle);
}
