const evolutionSources = {
 writing: ['OpenAI · GPT-2 的文本续写', 'https://openai.com/index/better-language-models/'],
 fewshot: ['OpenAI · GPT-3 从几个例子理解任务', 'https://openai.com/index/language-models-are-few-shot-learners/'],
 chat: ['OpenAI · ChatGPT 研究预览', 'https://openai.com/index/chatgpt/'],
 vision: ['OpenAI · GPT-4 的图像输入', 'https://openai.com/index/gpt-4-research/'],
 bing: ['Microsoft · 2023 年的搜索问答', 'https://blogs.microsoft.com/blog/2023/02/07/reinventing-search-with-a-new-ai-powered-microsoft-bing-and-edge-your-copilot-for-the-web/'],
 call: ['OpenAI · 函数调用接口', 'https://openai.com/index/function-calling-and-other-api-updates/'],
 webgpt: ['OpenAI · WebGPT 使用浏览器工具', 'https://openai.com/index/webgpt/'],
 store: ['OpenAI · GPT Store 的定制助手数据', 'https://openai.com/index/introducing-the-gpt-store/'],
 gpts: ['OpenAI · 开放自建 GPT', 'https://openai.com/index/introducing-gpts/'],
 autogpt: ['Auto-GPT · 2023 年春的实验版本', 'https://github.com/Significant-Gravitas/AutoGPT/blob/8152f636ad795ea6aa5ba9d71f3f1bd254ac8a99/README.md'],
 reason: ['OpenAI · o1-preview 发布说明', 'https://openai.com/index/introducing-openai-o1-preview/'],
 computer: ['Anthropic · 电脑操作公开测试', 'https://www.anthropic.com/news/3-5-models-and-computer-use'],
 mcp: ['Anthropic · MCP 发布公告', 'https://www.anthropic.com/news/model-context-protocol'],
 protocol: ['MCP 规范 · 发现和调用工具', 'https://modelcontextprotocol.io/specification/2025-06-18/server/tools'],
 claude: ['Anthropic · Claude Code 研究预览', 'https://www.anthropic.com/news/claude-3-7-sonnet'],
 agent: ['OpenAI · ChatGPT agent 发布公告', 'https://openai.com/index/introducing-chatgpt-agent/'],
 skill: ['Anthropic · Agent Skills 发布与开放标准', 'https://claude.com/resources/articles/skills'],
 index: ['2025 AI Agent Index · 30 个产品的发布记录', 'https://aiagentindex.mit.edu/'],
 openclaw: ['OpenClaw · 创始人定名公告', 'https://openclaw.ai/blog/introducing-openclaw'],
 loop: ['OpenClaw · 消息、模型与工具怎样协作', 'https://docs.openclaw.ai/concepts/agent-loop'],
 nanobot: ['HKUDS · nanobot 项目说明', 'https://github.com/HKUDS/nanobot/blob/ef10df9acb27cad69f6064e59fd8071d2ab0143e/README.md'],
 nemo: ['NVIDIA · NemoClaw 发布公告', 'https://nvidianews.nvidia.com/news/nvidia-announces-nemoclaw']
};

const liveSchedule = {table: '直播排期表', event: '通勤杯直播', start: '周六 20:00', status: '已确认'};

const evolutionSteps = {
 writing: {
  speaker: '编导', name: 'GPT-2', date: '2019-02-14', action: '接着半句话往下写',
  question: '直播预告的第一句话，怎么接？',
  request: '通勤包的侧袋这么窄，',
  caption: '编导写了前半句，标绿的是模型续写的部分',
  artifact: {lead: '通勤包的侧袋这么窄，', continuation: '这只杯子放得下吗？'},
  body: '编导读了一遍，留下这个问句。开播时，主播可以拿一只包现场试。',
  fact: 'OpenAI 公布 GPT-2 的研究结果，展示给定一段文字后继续生成文本的能力。这里用中文模拟这种用法。',
  refs: ['writing']
 },
 fewshot: {
  speaker: '运营', name: 'GPT-3', date: '2020-05-28', action: '照两条旧预告写第三条',
  question: '排期表多了一行，怎么写得和前两条群预告一样？',
  request: '这是前两场的排期和群预告。第三场是周五晚 8 点试通勤杯，照这个格式写。',
  caption: '上面两条是运营给的例子，最后一条是新稿',
  artifact: {
   examples: [['雨伞 · 周二 19:00','周二晚7点，直播间试雨伞。'], ['背包 · 周四 20:00','周四晚8点，直播间试背包。']],
   input: '通勤杯 · 周五 20:00', answer: '周五晚8点，直播间试通勤杯。'
  },
  body: '运营给出了商品、时间和两条样稿，模型照样把新的一行写成群里能用的句子。',
  fact: 'GPT-3 论文展示了少样本学习。把少量输入和对应答案放进提示，模型就能尝试用相同格式回答新题。',
  refs: ['fewshot']
 },
 chat: {
  speaker: '运营', name: 'ChatGPT', date: '2022-11-30', action: '在上一稿上改时间',
  question: '周五那条已经发过了，怎么提醒约过的人？',
  request: '改到周六，还是晚 8 点。把刚才那句改成一条通知，让约了周五的人知道要改提醒。',
  caption: '同一段对话里的两版文案',
  artifact: {before: '周五晚8点，直播间试通勤杯。', after: '通勤杯直播从周五改到周六晚8点，记得改一下开播提醒。'},
  body: '模型沿用上一句里的商品和活动，按运营给的新时间改稿。运营得到一条待核对的通知。',
  fact: 'ChatGPT 以研究预览形式开放。用户可以在同一段对话里追问、补充条件和要求改写。',
  refs: ['chat']
 },
 vision: {
  speaker: '设计', name: 'GPT-4', date: '2023-03-14', action: '对照海报和群消息',
  request: '这是待发海报和运营发来的消息。两边的开播时间对得上吗？把有出入的字指出来。',
  caption: '设计交给模型核对的两份材料',
  artifact: {poster: '周五', message: '这场改到周六晚8点。', difference: '海报写周五，消息写周六。相差一天，钟点相同。'},
  body: '模型读出图上的字，和消息逐项对照。设计圈出海报上的“周五”，请运营查正式排期再换字。',
  fact: 'OpenAI 公布 GPT-4 能同时接收图片和文字，用文字回答有关图像的问题。图像输入当时处于研究预览阶段。',
  refs: ['vision','bing']
 },
 call: {
  speaker: '运营', name: '函数调用', date: '2023-06-13',
  request: '只查通勤杯这一场，而且我要的是已经确认的排期。助手怎样把这句话交给程序？',
  caption: '模型根据运营的话填好查询请求，交给工作台执行',
  artifact: {fields: [['调用哪个工具','查直播排期（lookup_live_schedule）'],['查哪一场',liveSchedule.event],['只取哪种记录',liveSchedule.status]]},
  body: '模型负责选函数、填参数。开播时间要等表格工具查完才知道。',
  fact: 'OpenAI 在 API 中加入函数调用。开发者描述可用函数，模型可给出函数名和参数，应用据此执行。',
  refs: ['call']
 },
 tool: {
  speaker: '运营', name: 'Tool（工具）', date: '2021-12-16',
  request: '大家说的日子不一样。帮我去直播排期表查“通勤杯”这场，把已确认的那一行给我。',
  caption: '授权查询返回的排期记录',
  artifact: liveSchedule,
  body: '工作台运行获准读表的工具。模型收到这一行，才能回答运营“周六晚 8 点”，并指出依据是直播排期表里的已确认记录。',
  fact: '一个更早的工具用例是 2021 年公开的 WebGPT。它用浏览器查资料。今天的助手也可以使用应用提供的查表、写文件或发消息工具。',
  refs: ['webgpt','call']
 },
 mcp: {
  speaker: '运营', name: 'MCP', date: '2024-11-25',
  request: '设计和运营用不同的工作台，怎样让两边都能查同一张正式排期表？',
  caption: '两个获准接入的工作台，都按 MCP 的约定和同一个排期服务通信',
  artifact: {fields: [['发现工具 · tools/list','工作台询问有哪些工具。排期服务列出“查直播排期”，并说明要填活动名和状态。'],
   ['发起调用 · tools/call','工作台把查询交给排期服务，条件是“通勤杯直播、已确认”。'],
   ['传回结果','服务端的查表工具读出“周六 20:00”。工作台沿同一连接收到这行记录，交给模型。']]},
  body: 'MCP（模型上下文协议）约定了怎样发现工具、传递请求和收回结果。排期服务管理数据与访问权限。',
  fact: 'Anthropic 公布了开放协议 MCP，让 AI 应用能按统一约定连接外部数据和工具。',
  refs: ['mcp','protocol']
 },
 skill: {
  speaker: '编导', name: 'Agent Skill', date: '2025-10-16',
  request: '换个同事值班，怎样让助手也记得先核时间、列全要换的稿，再来找我签字？',
  caption: '直播改期技能包里的核稿步骤 · SKILL.md 摘录（课堂模拟）',
  artifact: {fields: [['核时间','对照海报和运营消息。有冲突就查正式排期，取已确认的那一行。'],
   ['备材料','按通知模板写清旧时间和新时间。清单分别列出设计的海报、剪辑的片尾字幕、投放的预约卡。'],
   ['请编导拍板','先交改期通知和换稿清单。编导确认后，助手再用获准的消息工具发群，保留发送回执。']]},
  body: 'Skill 把团队的做法、模板和检查项放在一起。助手接到下一场改期也能照着做，每场的实际时间仍要查当期排期表。',
  fact: 'Anthropic 推出 Agent Skills。技能包以 SKILL.md 说明任务做法，可附模板或脚本。2025 年 12 月 18 日，这一格式公布为开放标准。',
  refs: ['skill']
 },
 reason: {
  speaker: '编导', name: 'o1-preview', date: '2024-09-12', action: '算出预告最早几点能发',
  request: '19:00 开工。设计改海报要 20 分钟，运营改群通知要 5 分钟，两个人能同时做。两份都好后我再审 10 分钟。19:25 来得及发吗？',
  caption: '今晚的改稿安排 · 两份材料都交齐才开始审',
  artifact: {tasks: [['设计改海报','19:00','19:20',0,20],['运营改通知','19:00','19:05',0,5],['编导一起审','19:20','19:30',20,10]]},
  body: '最快 19:30。19:25 时编导还要再审 5 分钟，所以编导把发预告的时间挪到 19:30。',
  fact: 'OpenAI 发布了适合多步推理的 o1-preview。这个工时例子只用文字条件。到 10 月，Anthropic 已向开发者开放 Claude 操作电脑的测试。11 月又公布了 MCP。',
  refs: ['reason','store','computer','mcp']
 },
 coding: {
  speaker: '技术同事', name: 'Claude Code', date: '2025-02-24', action: '修掉海报总留着旧日期的问题',
  request: '运营在表里改了时间，群通知跟着变，海报却还是周五。帮我查预告生成工具，把这处修好，再用同一场直播试一次。',
  caption: '用“周六 20:00”这条排期重新生成两份预告',
  artifact: {rows: [['海报','周五 20:00','周六 20:00'],['群通知','周六 20:00','周六 20:00']]},
  body: 'Claude Code 在获准的项目里找到海报模板写死的“周五”，修改代码，让模板也读排期表。技术同事核对两份测试输出后再采用这次改动。',
  fact: 'Anthropic 开放 Claude Code 限量研究预览。它可以在终端读项目、编辑代码并运行测试。7 月发布的 ChatGPT agent 还能使用浏览器和终端完成任务。',
  refs: ['claude','agent','skill']
 },
 openclaw: {
  speaker: '编导', name: 'OpenClaw', date: '2026-01-29', action: '确认后把换稿材料发项目群',
  request: '按确认过的排期拟一条改期通知，再列出哪些地方要换。先给我看，我点头再发项目群。',
  caption: '编导和助手的工作对话 · 课堂模拟',
  artifact: {
   notice: '通勤杯直播从周五改到周六晚8点，记得改一下开播提醒。',
   changes: [['设计','直播海报','把周五改为周六晚8点'],['剪辑','预告片尾字幕','把开播时间改为周六晚8点'],['投放','预约卡','把预约时间改为周六20:00']],
   approval: '确认周六晚8点，发项目群', files: [['txt','改期通知'],['csv','换稿清单']]
  },
  body: '助手用获准的工具读取排期、整理两份文件。编导确认后，消息工具把文件交给项目组，设计、剪辑和投放各自换掉手里的旧版。',
  fact: '这个项目在 2025 年 11 月从 WhatsApp Relay 起步，2026 年 1 月 29 日定名 OpenClaw。它能从聊天软件接任务。实际能查哪张表、能往哪个群发，取决于配置和授权。',
  refs: ['openclaw','loop']
 }
};
