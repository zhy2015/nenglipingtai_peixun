const evolutionSources = {
 writing: ['OpenAI · GPT-2 的文本续写', 'https://openai.com/index/better-language-models/'],
 fewshot: ['OpenAI · GPT-3 从几个例子理解任务', 'https://openai.com/index/language-models-are-few-shot-learners/'],
 chat: ['OpenAI · ChatGPT 研究预览', 'https://openai.com/index/chatgpt/'],
 vision: ['OpenAI · GPT-4 的图像输入', 'https://openai.com/index/gpt-4-research/'],
 tool: ['OpenAI · 函数调用', 'https://openai.com/index/function-calling-and-other-api-updates/'],
 reason: ['OpenAI · o1-preview 发布说明', 'https://openai.com/index/introducing-openai-o1-preview/'],
 claude: ['Anthropic · Claude Code 研究预览', 'https://www.anthropic.com/news/claude-3-7-sonnet'],
 openclaw: ['OpenClaw · 创始人定名公告', 'https://openclaw.ai/blog/introducing-openclaw'],
 loop: ['OpenClaw · 消息、模型与工具怎样协作', 'https://docs.openclaw.ai/concepts/agent-loop'],
 nanobot: ['HKUDS · nanobot 项目说明', 'https://github.com/HKUDS/nanobot/blob/ef10df9acb27cad69f6064e59fd8071d2ab0143e/README.md'],
 nemo: ['NVIDIA · NemoClaw 发布公告', 'https://nvidianews.nvidia.com/news/nvidia-announces-nemoclaw']
};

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
  refs: ['vision']
 },
 tool: {
  speaker: '运营', name: '函数调用', date: '2023-06-13', action: '查直播排期表',
  request: '大家说的日子不一样。帮我去直播排期表查“通勤杯”这场，把已确认的那一行给我。',
  caption: '授权查询返回的排期记录',
  artifact: {table: '直播排期表', event: '通勤杯直播', start: '周六 20:00', status: '已确认'},
  body: '模型提出按活动名查询，接入的表格工具去读排期。运营拿到这行记录，才让设计把“周五”换成“周六”。',
  fact: 'OpenAI 为 API 增加函数调用。模型给出函数名和参数，由接入的应用执行查询并把结果送回。',
  refs: ['tool']
 },
 reason: {
  speaker: '编导', name: 'o1-preview', date: '2024-09-12', action: '算出预告最早几点能发',
  request: '19:00 开工。设计改海报要 20 分钟，运营改群通知要 5 分钟，两个人能同时做。两份都好后我再审 10 分钟。19:25 来得及发吗？',
  caption: '今晚的改稿安排 · 两份材料都交齐才开始审',
  artifact: {tasks: [['设计改海报','19:00','19:20',0,20],['运营改通知','19:00','19:05',0,5],['编导一起审','19:20','19:30',20,10]]},
  body: '最快 19:30。19:25 时编导还要再审 5 分钟，所以编导把发预告的时间挪到 19:30。',
  fact: 'OpenAI 发布了适合多步推理的 o1-preview。当时的预览版接收文字，这里的工时和先后条件都由编导写给模型。',
  refs: ['reason']
 },
 coding: {
  speaker: '技术同事', name: 'Claude Code', date: '2025-02-24', action: '修掉海报总留着旧日期的问题',
  request: '运营在表里改了时间，群通知跟着变，海报却还是周五。帮我查预告生成工具，把这处修好，再用同一场直播试一次。',
  caption: '用“周六 20:00”这条排期重新生成两份预告',
  artifact: {rows: [['海报','周五 20:00','周六 20:00'],['群通知','周六 20:00','周六 20:00']]},
  body: 'Claude Code 在获准的项目里找到海报模板写死的“周五”，修改代码，让模板也读排期表。技术同事核对两份测试输出后再采用这次改动。',
  fact: 'Anthropic 开放 Claude Code 限量研究预览。它可以在开发者的终端读项目、编辑代码并运行测试。',
  refs: ['claude']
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
  fact: '从 WhatsApp Relay 起步的项目在这一天定名 OpenClaw。它是能从聊天软件接任务的 Agent 平台。实际能查哪张表、能往哪个群发，要看配置和授权。',
  refs: ['openclaw','loop']
 }
};
