// Fixed classroom handoff; the editable workshop keeps its own selections.
const approvedCut = {clip:1,plan:1,open:1,end:0,shotStatus:[
 '课堂 B 稿 · 编导已确认配时',
 '课堂 B 稿 · 编导已确认配时。017 仅可预览，原片待授权。',
 '课堂 B 稿 · 编导已确认配时。剪辑已核实工位镜头有 6 秒可用。'
]};
function exhibitText(value) {
 return '<pre class="exhibitFile">'+esc(value)+'</pre>';
}
function cutDownload(ext) {
 const text = ext==='csv' ? csv(approvedCut) : srt(approvedCut);
 const mime = ext==='csv' ? 'text/csv' : 'application/x-subrip';
 download(new Blob([text],{type:mime+';charset=utf-8'}),'通勤杯-B稿-3-6-6.'+ext);
}
function showExhibit(id) {
 if(id==='skillIntro')id='skillStructure';
 if(id==='mcpIntro')id='mcpTool';
 bookmarkArchPanel(id);
 if(id==='skillStructure'||id==='mcpTool')return showOuting(id==='skillStructure'?'skill':'mcp');
 if(id==='mcpExamples')return showMcpStudio();
 if(id==='loopDemo')return showLoop();
 if(id==='skillPack')return showSkillStudio();
 if(Object.hasOwn(toolCards,id))return showToolExamples(id);
 if(Object.hasOwn(lessonExhibits,id))return showLessonExhibit(lessonExhibits[id]);
 const back=btn('回到图中','close');
 const sampleDownload=btn('下载通勤广告 Skill 包','save:commute-ad.zip','primary');
 switch(id){
 case 'skillFile':
  return show('打开 commute-ad/SKILL.md', '<p>以下文字直接取自本页可下载的 ZIP。编导的交稿方法在这份文件里；包中的 Python 脚本可以把镜头表和口播写成 CSV 与 SRT。</p>'+exhibitText(specimenFiles['SKILL.md'])+wrap(sampleDownload+btn('看分镜模板','exhibit:template')+(modal.querySelector('[data-lesson="skill"]')?btn('返回 Skill 讲解','exhibit:skillPack'):'')+back));
 case 'template':
  return show('assets/shots.csv · 包内模板','<p>这是脚本读取的三镜表。“{开场}”和“{收尾}”是随口播版本替换的字段。</p>'+exhibitText(specimenFiles['assets/shots.csv'])+wrap(sampleDownload+btn('查看使用说明','exhibit:skillFile')+back));
 case 'sourceFile':
  return show('references/style.md · 本款卖点的依据','<p>打开教学包里的资料片段。B 款容量有出处，A 款旧广告的保温时长仍需 B 款自己的证明。这是用来解释检索的本地资料。</p>'+exhibitText(specimenFiles['references/style.md'])+wrap(sampleDownload+btn('比较检索结果','detail:3.2.0')+back));
 case 'methodPlugin':
  return show('选片插件 A · 只有方法','<p>教学包结构示意。编导先提供两条预览。工作台读选片规则后，可以对这两条片给出意见。</p>'+exhibitText('选片插件/\n├─ plugin.json                 名称、版本和简介\n└─ skills/select-clip/SKILL.md  选片规则')+block('规则节选（教学示意）','逐条填写地点、人物动作、可用秒数，并写下和分镜的差距。')+block('收到的选片评语','017 拍到了地铁装包，可用 6 秒，比分镜少 2 秒。021 是玄关拿杯，适合第一镜。')+wrap(btn('对比接入素材库后的插件','exhibit:connectedPlugin','primary')+btn('打开通勤广告 Skill 实物','exhibit:skillFile')+back));
 case 'connectedPlugin':
  return show('选片插件 B · 方法加素材服务','<p>教学包结构示意。沿用 A 的选片规则，另加 MCP 服务连接配置。素材查询由连接的服务提供，账号在本项目有搜索和预览权限。</p>'+exhibitText('选片插件/\n├─ plugin.json\n├─ skills/select-clip/SKILL.md\n└─ mcp.json                    指向提供选片工具的服务')+block('接入后可用的工具','示例工具 search_assets 接收项目、关键词和画幅，调用素材库。安装插件后需要按项目授权。')+wrap(btn('模拟搜索「地铁装包」','exhibit:toolReceipt','primary')+btn('对比只有方法的插件','exhibit:methodPlugin')+back));
 case 'toolReceipt':
  return show('素材搜索 · 教学回执','<p>请求条件为通勤杯项目、地铁装包、竖屏。以下是预设的服务返回和教学预览图。</p>'+exhibitText('工具     search_assets\n素材     CLIP-017    6 秒    9∶16\n权限     搜索 ✓    预览 ✓    原片下载未授权')+'<div class="exhibitShot">'+picBox(1,'017 · 地铁装包教学示意')+'</div>'+note('要交原片，还需服务提供取片工具并授予下载权限。此回执里只有候选和预览。')+wrap(btn('对照另一条候选','jump:cards','primary')+btn('查看连接配置示意','exhibit:connectedPlugin')+back));
 case 'decision':
  return show('选稿记录 · 编导确认','<p>教学示范选择 B 稿和素材 017。编导确认结尾镜头可覆盖 6 秒，同意把装包镜头省下的 2 秒留给结尾。</p>'+exhibitText('开头 B   '+openings[approvedCut.open]+'\n镜头     玄关 0–3 秒 / 装包 3–9 秒 / 工位 9–15 秒\n审批     采用现有候选，未批准付费生成')+wrap(btn('看确认后的分镜和字幕','exhibit:handover','primary')+back));
 case 'handover':
  return show('交给剪辑 · B 稿确认版','<p>核对第二镜在第 9 秒结束，第三句从第 9 秒开始。现在能交分镜表和字幕，017 只有预览，原片还要申请下载。</p>'+exhibitText(srt(approvedCut))+wrap(btn('下载分镜 CSV','cut:csv','primary')+btn('下载字幕 SRT','cut:srt')+(presenting==='cut'?btn('休息 10 分钟 · 看交接进度','lesson:break'):btn('为什么建底座 →','lesson:company'))+back));
 }
}

// The request snapshots below are teaching fixtures, independent of provider SDKs.
const diagramSources = {
 composition:['构图参考 · AI Agent 核心组成','https://www.runoob.com/wp-content/uploads/2025/12/ai-agent-tutorial-runoob.svg'],
 context:['上下文工程 · Anthropic','https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents'],
 skills:['Agent Skills 规范','https://agentskills.io/specification'],
 mcp:['MCP 客户端与服务端','https://modelcontextprotocol.io/docs/learn/architecture'],
 plugin:['一种插件实现 · Claude Code','https://code.claude.com/docs/en/plugins'],
 loop:['工作流与 Agent 循环 · Anthropic','https://www.anthropic.com/engineering/building-effective-agents'],
 reference:['概念图的讲解参考 · 菜鸟教程','https://www.runoob.com/wp-content/uploads/2026/04/runoob-skills-intro-1.svg']
};
const requestQuote='给 B 款通勤杯做 15 秒分镜，找个装包镜头，付费前问我。';
const requestSnapshot=[
 '系统提示词　　按本款资料写事实，付费动作须获批准。',
 '用户提示词　　'+requestQuote,
 '用户附件　　　B 款商品图（本例提供给支持识图的模型）。',
 '会话与进度　　已选 B 款，第二镜原计划 8 秒。付费尚未批准。',
 '相关记忆　　　该编导偏好短口播，已授权保存。',
 '知识库片段　　B 款规格表／容量字段：350 mL。保留出处。',
 'Skill 描述　　commute-ad：编写通勤短片分镜和字幕。',
 '工具描述　　　search_assets(project, keywords)：查项目素材。'
].join('\n');
const lessonExhibits={
 systemPrompt:{
  title:'系统提示词由谁提供？',lead:'工作台把应用设定的角色、约束和输出要求交给模型，编导在自己的消息里补充本单要求。两者在请求中保留各自的来源。',
  sample:'系统提示词节选　你是广告编导助手。商品卖点须能追溯到本款资料。涉及付费时，请编导确认。',
  rows:[['实际作用','模型按要求写稿，容量可以引用 B 款规格表。真正提交付费工具时，程序还要查到有效的批准记录。']],
  actions:[['对照整份首轮请求','exhibit:requestOne'],['查看执行前的校验','exhibit:executeLoop']],sources:['context']
 },
 userPrompt:{
  title:'用户提示词和附件怎样进入请求？',lead:'编导写下这次要交的成品、镜头要求和需要本人确认的事项，并附上商品图。运行程序保留原话，将模型可处理的附件内容或引用一并传入。',
  sample:'编导原话　'+requestQuote+'\n随单附件　橙色 B 款通勤杯商品图',
  rows:[['工作台要保留什么','可以整理出“15 秒、地铁装包、付费先问”三项要求。若图片未能读取，运行程序应标记缺失，编导可以补图或补文字说明。']],
  actions:[['看整理后的任务','exhibit:intentRewrite'],['查看完整首轮请求','exhibit:requestOne']],sources:['context']
 },
 historyContext:{
  title:'会话历史和本单进度怎样被用上？',lead:'Harness 按任务号取最近的对话、已确认的事项和待办，挑出影响下一步的部分。跨任务保留的偏好另有来源和使用范围。',
  sample:'本单选择　B 款通勤杯\n编导要求　付费前确认\n本单分镜　第二镜原计划 8 秒\n当前进度　尚未授权付费，准备查素材',
  rows:[['新一轮有哪些变化','收到素材回执后，进度可以更新为“017 已找到，等编导确认时长安排”。再次调用模型时，可带入最近消息和该条进度摘要。']],
  actions:[['看持久保存的任务记录','exhibit:stateOverview'],['对照下一轮请求','exhibit:requestTwo']],sources:['context']
 },
 toolDefinition:{
  title:'模型看到的工具描述长什么样？',lead:'Harness 把当前可用工具的名称、用途和参数定义提供给模型。模型根据这些信息选择工具，并写出调用请求。',
  sample:'名称　search_assets\n用途　按项目和关键词搜索素材，返回有权预览的候选\n参数　project（项目名）、keywords（搜索词）\n本次拟调用　project = B 款通勤杯，keywords = 地铁装包',
  rows:[['描述和回执先后出现','模型此时已有足够信息提出搜索。候选编号和时长来自后续的服务查询，程序收到回执后再放入下一轮。']],
  actions:[['看执行程序怎样校验','exhibit:executeLoop'],['看查询返回的教学回执','exhibit:toolReceipt']],sources:['mcp']
 },
 directTool:{
  title:'直接调用怎样接上工具？',lead:'宿主可以把一个工具名绑定到本地函数，也可以用适配代码把它转换为既有业务 API 请求。接口在任务开始前注册，实际执行仍要核对参数和权限。',
  rows:[['本地例子','宿主把读时长的请求交给已注册函数，函数调用本机媒体程序探测文件，返回秒数。'],['远端例子','同一工作台也可以把素材编号发到媒体服务器。服务器检查该项目的可见范围，查到文件后返回时长或错误。']],
  actions:[['看本地函数读时长','exhibit:localTool'],['看媒体服务处理请求','exhibit:apiTool'],['对照 MCP 接入','exhibit:mcpExamples']],sources:[]
 },
 environmentOverview:{
  title:'文件和脚本实际在哪里？',lead:'宿主可以在编导电脑、公司服务器或隔离工作目录里调度代码。执行端需要能读输入、能运行所需程序，并能把产物写到可交付的位置。',
  path:['获准的任务目录','执行脚本','登记产物并供下载'],
  rows:[['把三镜表交给剪辑','教学 Skill 包内有分镜模板和 Python 脚本。在有相应依赖和写入权限的环境执行后，分镜表和字幕落到输出目录。'],['远程素材怎样取','媒体服务用项目和素材编号访问自己的存储。工作台需要预览或原片时，分别按服务支持的操作和当前账号权限申请。']],
  actions:[['打开教学包里的脚本说明','exhibit:skillFile'],['看远端媒体服务的例子','exhibit:apiTool']],sources:['skills']
 },
 traceOverview:{
  title:'怎样知道工具真的执行过，交付也合格？',lead:'把模型请求、审批和工具结果用同一个任务号串起来。现场可分别检查执行记录和剪辑收到的文件。',
  path:['关联请求和回执','核对批准范围','验收成品'],
  rows:[['执行记录','搜索回执应带有原调用编号、结果或错误。若付费生成只返回任务号，按号查状态，再取产物。'],['验收文件','本例剪辑打开 CSV 对三镜，导入 SRT 核对第二镜为第 3 到第 9 秒、末条至第 15 秒。编导看片确认装包动作是否合用。']],
  actions:[['核对模拟搜索回执','exhibit:toolReceipt'],['打开剪辑交付文件','exhibit:handover']],sources:[]
 },
 agentOverview:{
  title:'Agent 怎样接手这一单？',lead:'编导把“找装包镜头”交给工作台里的广告助手。图中的 Agent 框画出模型与运行程序怎样协作。模型可以经网络调用，工具也可以部署在别处。',
  path:['编导交任务','Harness 组织一轮','模型提出下一步','依据结果继续'],
  rows:[['一单任务怎么推进','助手先核对商品型号，按团队方法写开头，再查候选。原分镜要 8 秒，工具只找回 6 秒，助手就有了提出改稿或再搜的依据。'],['哪里交还给人','编导可以选 B 稿、同意挪动两秒，或批准付费补镜。在约定的审批点，系统保存进度，等编导答复。']],
  actions:[['打开 Harness 看运行分层','exhibit:harnessOverview'],['演示两轮如何交稿','exhibit:loopDemo'],['看编导怎样确认','exhibit:decision']],sources:['loop','composition']
 },
 entryOverview:{
  title:'用户入口怎样把一句话变成一单任务？',lead:'编导在已选中的通勤杯项目里发消息，附商品图和规格表。入口把消息、附件引用、发起人和当前项目一同交给运行程序。',
  path:['对话或业务表单','关联项目和附件','交给 Harness'],
  sample:'编导原话　'+requestQuote,
  rows:[['有缺项时','若无法判断是 A 款还是 B 款，先回到发起人确认。用户的一句“找个镜头”可以授权本次搜索，付费生成仍按明确的审批条件办理。']],
  actions:[['看怎样整理原话','exhibit:intentRewrite'],['看发给模型的首轮请求','exhibit:requestOne']],sources:[]
 },
 harnessOverview:{
  title:'Harness 里面有哪些职责？',lead:'教学图把运行框架按职责拆开。一次调用经过这些环节，回执可以改变下一轮；不同工作台可以把若干职责实现在同一个模块里。',
  path:['组装本轮上下文','请求模型','检查并执行','记录结果'],
  rows:[['会话与上下文','按任务号读原话、限制和进度，选入规格片段、Skill 与工具描述。首轮拿到的是 8 秒镜头要求，次轮输入里多了素材回执。'],['模型调用与回复处理','把本轮输入交给模型，解析返回的文稿或工具调用。文稿可以交编导审阅，调用请求要进入调度环节。'],['工具注册、校验与调度','查已注册工具的名称、入参和执行位置，核验账号权限和所需审批，调用执行程序，再把结果关联到原请求。'],['状态、评估与终止','记录回执，核对 6 秒素材与 8 秒计划的差距。可以携带差距再走一轮，等编导拍板，或在文件和时长都达标时结束。']],
  actions:[['演示两轮执行与审批','exhibit:loopDemo'],['拆开首轮模型请求','exhibit:requestOne'],['逐项看上下文来源','exhibit:sourcesContext'],['看工具执行方式','exhibit:toolsOverview'],['体验付费审批','control:0']],sources:['context','loop']
 },
 stateOverview:{
  title:'本单状态怎样支持中断和恢复？',lead:'运行程序按任务号保存当前版本、批准范围和外部调用记录。编导换设备时，可以从同一条任务继续。',
  path:['收到回执','写入本单记录','恢复时按任务号读取'],
  sample:'已选稿　B 稿\n素材　CLIP-017，6 秒可预览\n预算　尚未批准付费\n下一步　等编导确认调整镜头配时',
  rows:[['重试前查什么','外部生成服务若已接单，先按保存的订单号查进度。查到原任务已经完成，就取回对应文件，避免重复提交和扣费。']],
  actions:[['看编导确认的版本','exhibit:decision'],['看生成订单怎样恢复','control:2']],sources:[]
 },
 memoryOverview:{
  title:'记忆怎样进入下一轮？',lead:'对话记录能保留本次交谈。若工作台还支持跨任务记忆，可把获准保存的偏好按用户、团队或项目分别存放，调用时再选取相关内容。',
  path:['获准保存偏好','按用户与范围检索','选入本轮请求'],
  sample:'跨单偏好　这位编导喜欢短口播\n本单要求　15 秒、B 款、付费前问我\n已选稿件　B 稿，记录在本单',
  rows:[['怎样组装','运行程序按身份和可见范围查记录，选中与口播有关的偏好，并注明来源。本轮用户明确的要求优先。旧项目的批准记录不能授权新项目付费。']],
  actions:[['看偏好在请求里的位置','exhibit:requestOne'],['对照本单状态','exhibit:stateOverview']],sources:['context']
 },
 knowledgeOverview:{
  title:'知识库怎样把规格原文交给模型？',lead:'项目知识库存有客户提供的资料。检索增强生成（RAG）用当前问题去找依据，再让模型结合选中的材料回答。',
  path:['拆分文档并索引','按项目和型号检索','片段与出处进入请求'],
  sample:'查询　B 款通勤杯容量\n来源　B 款规格表 · 容量字段\n片段　350 mL\n可用于口播　“350 毫升”',
  rows:[['为什么要带出处','入库时关联原文件、版本和访问范围。查询时先限定可见资料，按关键词或语义召回，必要时重排。旧款广告的保温时长不能充当本款的证明，缺证据就留待核实。']],
  actions:[['打开教学包内的规格依据','exhibit:sourceFile'],['看带出处的模型输入','exhibit:requestOne']],sources:['context']
 },
 toolsOverview:{
  title:'具体执行 · 谁动手，怎样调，结果交给谁？',lead:'模型提出搜索之后，Harness 先检查参数与权限，获准才会调工具。执行的位置和接入的方式可以分别选择。',
  path:['核对请求与授权','调用执行程序','接收回执或错误','记录并返回'],
  rows:[['在哪里跑','本地执行端可以读许可目录、运行字幕脚本。远端媒体服务可以在服务器旁查询其有权访问的素材。'],['怎样接入','宿主可以直接调函数、调用业务 API，也可以使用 MCP 客户端发现和调用服务提供的工具。MCP 服务可在本机或远端运行。'],['返回什么','本例搜索服务返回 017 的 6 秒预览。若外部任务只返回任务号，Harness 按号查状态，取回文件后才报告完成。']],
  actions:[['看 Tool 操作实例','exhibit:toolExamples'],['看 MCP 怎样查镜头时长','exhibit:mcpExamples'],['看本地实现','exhibit:localTool'],['看服务端 API','exhibit:apiTool'],['打开素材搜索回执','exhibit:toolReceipt']],sources:['mcp']
 },
 approvalDelivery:{
  title:'编导拍板后，剪辑实际拿到什么？',lead:'原计划给地铁装包留 8 秒，实际镜头可用 6 秒。编导选择沿用现有素材，把两秒移给结尾，并确认 B 稿。',
  path:['编导确认配时','保存 B 稿','导出分镜表和字幕'],
  rows:[['交付给剪辑','玄关 3 秒、地铁装包 6 秒、工位 6 秒，总长 15 秒。剪辑可以下载 CSV 看逐镜安排，导入 SRT 核对字幕。此例交付采用现有镜头，付费补镜需另行批准。']],
  actions:[['查看并下载 CSV、SRT','exhibit:handover'],['打开选稿记录','exhibit:decision']],sources:[]
 },
 sourcesContext:{
  title:'上下文工程 · 怎样组装一次模型请求？',lead:'Harness 选择本轮相关且获准使用的信息，组装为指令、消息、附件与工具定义。内容随任务进度变化。点开首轮请求，可以逐项核对编导的这单广告。',
  rows:[
   ['系统要求和用户原话','应用配置提供角色、格式和审批规则。用户消息带上需求与附件引用。就算改写了任务，也保留原话里的“付费前问我”。'],
   ['会话与记忆','按任务号读最近对话、已选版本、审批状态。长期偏好可以另存在有授权范围的记录中，再按用户、项目和相关性取回。用户本轮明确的要求优先于旧偏好。'],
   ['知识库与 RAG','一种做法是先把规格文档切成片段，索引片段、型号、版本、来源和权限。查询时限定可见项目，用关键词或向量取候选，必要时重排。选中的片段连同出处进入请求。'],
   ['Skill 描述与工具描述','Skill 简介帮助模型判断适用的方法，匹配后可加载 SKILL.md 正文。工具描述给出可请求的操作、用途和参数格式。'],
   ['上一轮工具结果','搜索实际执行后，Harness 将 017 号、6 秒和预览范围关联到原调用，送入下一轮。首轮没有这条回执。']
  ],actions:[['看首轮请求','exhibit:requestOne'],['打开包内的规格依据','exhibit:sourceFile']],sources:['context','skills']
 },
 requestOne:{
  title:'首轮请求 · 模型实际看到什么？',lead:'下面是这单广告进入素材搜索前的教学示意。系统可按角色和用途分别传入指令、消息、附件和工具定义。素材回执要等查询完成，才会进入下一轮。',
  sample:requestSnapshot,
  rows:[['怎样装得下','预留输出和工具返回的空间，优先保留原指令、用户限制、当前审批和关键证据。较早闲聊可摘要，重复片段可移除。项目文档和工具返回保留资料身份与出处。'],['哪些权限真的生效','提示中写有付费规则；运行程序和服务端还要在实际提交时校验身份、额度及批准记录。']],
  actions:[['看搜索后新增的内容','exhibit:requestTwo'],['打开 Harness 审批示例','control:0']],sources:['context']
 },
 requestTwo:{
  title:'下一轮请求 · 加入工具回执',lead:'模型请求搜镜头后，素材服务返回 6 秒预览。运行程序保留原任务、限制和证据，再追加与这次调用配对的结果。',
  sample:'用户与约束   15 秒分镜；付费前问我\n已激活方法   commute-ad/SKILL.md 中适用的分镜规则\n模型请求     search_assets，关键词“地铁装包”，调用编号 s1\n工具结果 s1  CLIP-017 · 6 秒 · 可预览，原片下载未授权\n本单状态     第二镜原计划 8 秒，时长缺口 2 秒',
  rows:[['这轮能决定什么','模型可以建议继续找，或把两秒移给结尾。编导确认后才写入选稿记录。若只收到了任务号，则要查原单，取回结果以后再评估。']],
  actions:[['回看首轮输入','exhibit:requestOne'],['查看教学预览','exhibit:toolReceipt']],sources:['context','loop']
 },
 modelReply:{
  title:'模型在 Agent 中做什么？',lead:'模型收到用户的问题和可用工具的说明。遇到需要测量的事实，它可以向运行时请求工具。',
  readings:[
   ['Artificial Analysis 模型排行榜','比较最新的智能评测、速度与延迟、成本和上下文窗口。','https://artificialanalysis.ai/zh/leaderboards/models'],
   ['菜鸟教程《大模型相关概念》','了解 Token、上下文和训练，读懂一轮能放多少资料。','https://www.runoob.com/ai/llm-intro.html'],
   ['菜鸟教程《大语言模型基础（LLM）》','看提示词、API 和生成参数怎样影响 Agent 的本轮回复。','https://www.runoob.com/ai-agent/ai-agent-llm.html']
  ],
  sample:'模型请求　probe_clip(clip_id="CLIP-017")\n工具回执　duration_s = 6\n模型答复　“这条装包镜头只有 6 秒，离计划的 8 秒还差 2 秒。”',
  rows:[['谁来执行','运行程序读取工具名和参数，判断是否有权执行，再选择本地或远程实现。请求被拒绝或执行失败，也会形成可供下一轮使用的结果。'],['媒体输出','生成图片、视频或配音要选支持相应输出的模型或已接入的服务。模型写出的动画代码，需要由程序渲染才能交付 MP4。']],
  actions:[['看口播样例','cap:0'],['写作与编程 · 商品卡','cap:1'],['图像、视频与声音 · 镜头','cap:3']],sources:['loop']
 },
 localTool:{
  title:'本地工具 · 谁打开了文件？',lead:'设想给工作台注册一个读镜头时长的工具 probe_clip。本地实现可以是宿主里的函数，也可以由宿主调用设备上已安装的媒体程序。',
  sample:'Agent 请求：probe_clip(clip_id="CLIP-017")\n本机实现：在允许的目录找到文件，调用媒体探测程序\n教学结果：duration_s = 6',
  rows:[['运行条件','文件必须对执行进程可读，媒体程序必须可用。如果工作台运行在云端，“本地”指云端执行环境；要读办公室电脑，另需授权设备上的执行端。'],['团队开始共用时','同一功能可搬到媒体服务器，按素材编号读共享文件。工作台由传本机文件引用改为传业务编号。']],
  actions:[['看改成服务端 API 后的变化','exhibit:apiTool']],sources:[]
 },
 apiTool:{
  title:'服务端 API · 同一功能交给媒体服务',lead:'团队的原片存放在媒体服务器时，工作台可以把工具调用转换成业务 API 请求。执行代码与数据放在能访问原片的位置。',
  sample:'调用方传入：项目 B、素材 CLIP-017\n媒体服务：校验身份和项目权限 → 定位原片 → 读取时长\n教学响应：{"clip_id":"CLIP-017","duration_s":6}',
  rows:[['为什么服务化','多台工作台可复用一套实现，媒体服务统一管理文件访问和版本。部署后还要处理认证、超时和错误。'],['如何让更多 Agent 使用','可以为每个客户端单独写 API 适配，也可以给现有 API 加 MCP 服务接口，公布同一工具的名字、用途和参数。']],
  actions:[['看 MCP 怎样接这项能力','exhibit:mcpExamples'],['对照本地实现','exhibit:localTool']],sources:['mcp']
 },
 pluginIntro:{
  title:'插件 · 一次安装带来哪些扩展？',lead:'插件是特定工作台识别和安装的扩展包。平台清单描述包的内容。下面用两种教学配置回答“我装完多了什么”。',
  rows:[['只装方法','包里有插件清单和选片 Skill。编导先给两条预览，模型按方法写出“017 的动作对，但少两秒”。'],['再接素材服务','包里还带 MCP 连接配置。服务在线且账号获准后，工作台可以调用搜索工具，返回候选编号和预览。取原片还需下载能力和对应授权。'],['查看组成','教学目录里的清单、Skill 路径和 MCP 配置是示意。不同产品的清单名称、目录和支持的扩展类型会不同。']],
  actions:[['拆开只带方法的插件','exhibit:methodPlugin'],['拆开 Skill + MCP 的插件','exhibit:connectedPlugin']],sources:['plugin','reference']
 },
 intentInput:{
  title:'从用户原话开始',lead:'“'+requestQuote+'”',
  rows:[['可观察的输入','用户明确了商品型号、总时长、需要的镜头和费用确认条件。本例项目已选中 B 款。原话要随任务保留，改写后仍能核对。']],
  actions:[['看一次意图改写','exhibit:intentRewrite']],sources:[]
 },
 intentRewrite:{
  title:'意图改写 · 把要求整理成可执行任务',lead:'用户意图可以由规则、模型或人工澄清整理。有些工作台直接把原话交给模型，有些先做一次归类或改写。',
  sample:'原话　'+requestQuote+'\n目标　交一份总长 15 秒的 B 款分镜\n需要　查 B 款规格，找装包候选镜头\n约束　涉及付费先暂停，交编导确认\n缺项　查不到该型号时请编导提供资料',
  rows:[['保留决策权','重写用于明确目标、约束与缺项。对未说明的预算、卖点和使用范围，不能擅自补成已同意的条件。']],
  actions:[['看如何组装请求','exhibit:requestOne']],sources:['loop']
 },
 planChoices:{
  title:'模型推理与任务分解',lead:'本例可以拆成核对商品事实、准备分镜稿和查可用镜头。模型给出下一步或简短计划，工具返回的新事实可以改变余下步骤。',
  rows:[['短任务可直接完成','若只要求把已给口播改短，模型可以直接回复。复杂任务可由模型动态安排，也可由工作台预设固定节点。'],['何时载入 Skill','可以在首次请求前按明确规则选入，也可让模型先看简介、匹配后再读取。若正文是后读的，它要进入后续模型调用才能影响输出。']],
  actions:[['打开技能说明与模板','exhibit:skillPack'],['看模型可交付哪些结果','exhibit:modelReply']],sources:['skills','loop']
 },
 executeLoop:{
  title:'一次具体执行 · 从提议到回执',lead:'模型提出要查装包镜头。运行程序检查工具是否开放、参数是否有效、当前项目允许什么操作。获准后才调素材服务。',
  rows:[['查得成功','服务返回 CLIP-017、6 秒和预览。工作台保存调用与结果，把事实放回任务。'],['需要付费或失败','超出批准范围时先暂停。若付费调用超时且提交状态未知，按原任务号查单，再决定后续动作。']],
  actions:[['看预设的素材回执','exhibit:toolReceipt'],['看付费动作如何审批','control:0']],sources:['loop','mcp']
 },
 evaluateLoop:{
  title:'结果评估 · 工具成功后，任务达标了吗？',lead:'这个例子找到了地铁装包镜头。第二镜原计划 8 秒，候选只有 6 秒。查询成功仍留下一个制作决定。',
  rows:[['程序检查','核对素材编号、时长、文件是否存在，以及字幕是否能解析、末条是否在第 15 秒结束。'],['内容判断','模型可比较要求与返回结果，建议再搜或重排时间。编导看预览，决定动作是否可用、是否要付费补镜。'],['循环与停止','带着回执再组装一轮输入。已满足交付标准时结束；缺授权、预算用尽或连续无进展时暂停并说明进度。']],
  actions:[['看回执怎样进入下一轮','exhibit:requestTwo'],['看编导确认后的交付样例','exhibit:handover']],sources:['loop']
 }
};
function modelTurnFigure(){
 return `<figure class="modelTurnFigure"><figcaption>课堂图解 · 查镜头时长</figcaption>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 338 140" role="img" aria-labelledby="model-turn-title model-turn-desc">
   <title id="model-turn-title">从编导的问题到有依据的答复</title>
   <desc id="model-turn-desc">模型收到编导的问题，向运行时请求查询 017 号镜头的时长。运行时检查权限并用工具测出 6 秒，将回执交给模型。模型再回复离 8 秒还差 2 秒。</desc>
   <text x="10" y="18" class="turnActor">编导问</text>
   <text x="66" y="18" class="turnSpeech">017 号镜头够剪 8 秒吗？</text>
   <path d="M48 26v12m-4-4 4 4 4-4" class="turnThread"/>
   <rect x="10" y="42" width="77" height="53" rx="8" class="turnModel"/>
   <text x="48.5" y="64" class="turnNodeTitle" text-anchor="middle">模型</text>
   <text x="48.5" y="83" class="turnNodeLabel" text-anchor="middle">提出调用</text>
   <text x="161" y="49" class="turnRequest" text-anchor="middle">请求查时长</text>
   <path d="M93 58h138m-6-5 6 5-6 5" class="turnRequestLine"/>
   <path d="M231 76H93m6-5-6 5 6 5" class="turnResultLine"/>
   <text x="161" y="94" class="turnResult" text-anchor="middle">回执 · 6 秒</text>
   <rect x="237" y="42" width="91" height="53" rx="8" class="turnRuntime"/>
   <text x="282.5" y="64" class="turnRuntimeTitle" text-anchor="middle">运行时</text>
   <text x="282.5" y="83" class="turnRuntimeLabel" text-anchor="middle">调用工具测量</text>
   <path d="M48 99v12m-4-4 4 4 4-4" class="turnThread"/>
   <text x="10" y="132" class="turnActor">模型答</text>
   <text x="66" y="132" class="turnSpeech">只有 6 秒，还差 2 秒。</text>
  </svg></figure>`;
}
function showLessonExhibit(item) {
 const steps=item.path?'<ol class="exhibitPath">'+item.path.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol>':'';
 const rows=item.rows.map(([heading,body])=>block(esc(heading),esc(body))).join('');
 const controls=item.actions.map(([label,action],i)=>btn(label,action,i===0?'primary':'')).join('');
 const sources=item.sources.map(key=>{const [label,url]=diagramSources[key];return '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>'}).join('');
 const material=steps+(item.sample?exhibitText(item.sample):'')+rows;
 const actions=wrap(controls+btn('回到图中','close'));
 const references=sources?'<div class="src">'+sources+'</div>':'';
 if(item.readings){
  const links=item.readings.map(([label,note,url])=>
   '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer"><strong>'+esc(label)+'</strong>'+
   '<span class="modelReadingNote">'+esc(note)+'</span><span class="modelReadingArrow" aria-hidden="true">↗</span></a>'
  ).join('');
  return show(item.title,'<div class="modelReadings"><p>'+esc(item.lead)+'</p>'+
   '<div class="modelReadingLesson">'+modelTurnFigure()+'<nav class="modelReadingList" aria-label="模型学习资料">'+links+'</nav></div>'+
   '<details class="modelReadingExample"><summary>看一轮模型输出</summary>'+material+references+'</details>'+
   '<div class="modelReadingActions">'+actions+'</div></div>');
 }
 show(item.title,'<p class="big">'+esc(item.lead)+'</p>'+material+actions+references);
}
