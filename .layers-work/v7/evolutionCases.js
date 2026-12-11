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
  speaker: '编导', name: 'GPT-2', date: '2019-02-14', action: '把口播接下去',
  question: '第一镜拍玄关，口播怎么开头？',
  request: '我想从出门那一刻写起。出门前，我摸到了钥匙和手机，……',
  caption: '一版口播草稿',
  artifact: {lead: '出门前，我摸到了钥匙和手机，', continuation: '一回头，水杯还在玄关。'},
  body: '编导写前半句，模型把情境接下去。“回头找水杯”有了画面，编导决定用它做开场。',
  fact: 'OpenAI 公布了 GPT-2 的研究结果。模型读入一段文字后，可以逐词生成后续内容。这里用中文演示续写。',
  refs: ['writing']
 },
 fewshot: {
  speaker: '编导', name: 'GPT-3', date: '2020-05-28', action: '照样例写一句',
  question: '怎么写得像我们账号平时的开头？',
  request: '我们喜欢用一个动作问观众。这儿有两条旧稿，照这个写法，写一句出门找水杯。',
  caption: '照着两条旧稿写的新句',
  artifact: {
   examples: [['刷卡进站','进闸前，你也会先摸一下口袋吗？'], ['电梯前看表','等电梯时，你也会下意识看时间吗？']],
   input: '出门前找水杯', answer: '鞋都穿好了，你也会回头找自己的水杯吗？'
  },
  body: '编导把画面和对应的口播成对贴出来。模型照着“生活动作加一句提问”的写法，给通勤杯起了一版。',
  fact: 'GPT-3 论文展示了少样本学习。把少量示例放进本次输入，模型就能尝试用同一种方式处理新题。',
  refs: ['fewshot']
 },
 chat: {
  speaker: '编导', name: 'ChatGPT', date: '2022-11-30', action: '听反馈再改稿',
  question: '这句念起来太长，能直接接着改吗？',
  request: '“鞋都穿好了”去掉。保留问句，一开口就让观众想到出门找水杯。',
  caption: '编导留下的第一句口播',
  artifact: {before: '鞋都穿好了，你也会回头找自己的水杯吗？', after: '出门前，你也要找水杯吗？'},
  body: 'ChatGPT 接着上一稿改，编导念了一遍，选中短句。剪辑最后收到的 B 稿字幕，第一行就是这句话。',
  fact: 'ChatGPT 以研究预览形式开放。对话界面支持结合上文连续追问，用户可以逐轮补充要求。',
  refs: ['chat']
 },
 vision: {
  speaker: '编导', name: 'GPT-4', date: '2023-03-14', action: '看画面挑镜头',
  question: '要看清杯子怎么装进包，该选哪张？',
  request: '第二镜要拍装包。这两张里，哪张能让观众看清手在做什么？',
  caption: '第二镜的候选画面',
  artifact: {shots: [[0,'A · 玄关取杯'],[1,'B · 地铁装包']], chosen: 'B', reason: '手握着杯身，杯底正对包口。'},
  body: '模型对照两张截图，把画面 B 推荐给编导。截图让人看清了动作，这个动作能剪几秒，还要去素材库查原片。',
  fact: 'OpenAI 公布 GPT-4 的图文输入能力，展示了模型依据图像作答的例子。当时图像输入先与合作方试用。',
  refs: ['vision']
 },
 tool: {
  speaker: '编导', name: '函数调用', date: '2023-06-13', action: '让工具查原片',
  question: '分镜要剪 8 秒，这条原片够长吗？',
  request: '刚才选的地铁镜头编号是 CLIP-017。替我查一下，装包动作到底有几秒？',
  caption: '素材工具返回的时长',
  artifact: {clip: 'CLIP-017', planned: 8, usable: 6},
  body: '模型把素材编号交给工作台，工作台调用素材服务查出 6 秒。编导把这个数写回分镜，第二镜还缺 2 秒。',
  fact: 'OpenAI 在 API 中推出函数调用。模型可以生成工具名和参数。接入模型的应用执行调用，并把结果交回模型。',
  refs: ['tool']
 },
 reason: {
  speaker: '编导', name: 'o1-preview', date: '2024-09-12', action: '按限制排时长',
  question: '装包少了 2 秒，怎么把整条片剪满 15 秒？',
  request: '开头保留 3 秒，装包只有 6 秒。剪辑说工位那条够用，先不补拍，给我排一版。',
  caption: '原分镜与 B 稿提案',
  artifact: {shots: ['玄关','地铁','工位'], original: [3,8,4], proposal: [3,6,6]},
  body: '编导把查到的时长和剪辑的反馈交给模型。模型建议把 2 秒留给工位落杯，三镜仍合计 15 秒。这份配时等编导拍板。',
  fact: 'OpenAI 发布推理模型 o1-preview，让模型在回答前花更多时间处理多步问题。这个例子用编导提供的数字比较方案。',
  refs: ['reason']
 },
 coding: {
  speaker: '剪辑', name: 'Claude Code', date: '2025-02-24', action: '修好字幕导出',
  question: '分镜改了，为什么最后一句字幕还晚了 2 秒？',
  request: '用 B 稿试导一份。第三镜从第 9 秒开始，字幕还在第 11 秒才出现，帮我把导出工具修好。',
  caption: '用同一份 B 稿复查导出结果',
  artifact: {before: '00:00:11,000', after: '00:00:09,000', end: '00:00:15,000', line: '到工位，先喝口水。'},
  body: 'Claude Code 在授权工程里修改导出工具，用 B 稿样例重跑测试。剪辑核对第三镜和字幕同时从第 9 秒开始，再把样稿交给编导定。',
  fact: 'Anthropic 开放 Claude Code 限量研究预览。开发者可以在终端委托它阅读项目、修改代码和运行测试。',
  refs: ['claude']
 },
 openclaw: {
  speaker: '编导', name: 'OpenClaw', date: '2026-01-29', action: '确认后交文件',
  question: '编导在群里定了 B 稿，剪辑到底能收到什么？',
  request: '就用 B 稿，保留现有装包镜头。把分镜和字幕发给剪辑，付费补图先别做。',
  caption: '群里确认后的交付单',
  artifact: {approval: '采用 B 稿，沿用现场素材', files: [['CSV','通勤杯-B稿-3-6-6.csv'],['SRT','通勤杯-B稿-3-6-6.srt']]},
  body: '课堂里的 OpenClaw 助手接入了查片和导出工具。收到编导确认后，它把两份文件交回群里，剪辑可以按同一套时间码开始剪。',
  fact: '从 WhatsApp Relay 起步的项目正式定名 OpenClaw。它把聊天入口、会话和获准使用的工具接在一起。后来 nanobot 受它启发，NVIDIA 也为它推出了 NemoClaw。',
  refs: ['openclaw','loop','nanobot','nemo']
 }
};
