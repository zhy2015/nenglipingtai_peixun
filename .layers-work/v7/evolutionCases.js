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
  speaker: '编导', name: 'GPT-4', date: '2023-03-14', action: '发两张图，让 AI 挑',
  takeaway: '以前要打字描述画面，现在可以把图片发给 AI，让它指给你看。',
  request: '要让观众看清杯子怎么装进包里，这两张图该用哪张？',
  caption: '编导发来的两张截图',
  artifact: {shots: [[0,'左图'],[1,'右图']], chosen: '右图', reason: '左边的杯子还在桌上，右边的手正把杯子往包里放。'},
  body: '编导打算让这个动作播满 8 秒，还得查查截图对应的原片。',
  fact: 'OpenAI 公布 GPT-4 的图文输入能力，展示了模型依据图像作答的例子。当时图像输入先与合作方试用。',
  refs: ['vision']
 },
 tool: {
  speaker: '编导', name: 'AI 用工具', date: '2023-06-13', action: '去素材库查时长',
  takeaway: 'AI 可以把问题交给素材库，拿到原片的记录再回答。',
  request: '装包这段我想留 8 秒，帮我到素材库查查，原片够长吗？',
  caption: '素材库查到的结果',
  artifact: {clip: 'CLIP-017', planned: 8, usable: 6},
  body: '原计划还差 2 秒，编导得决定要不要加拍一个镜头。',
  fact: 'OpenAI 在 API 中推出函数调用。模型可以生成工具名和参数。接入模型的应用执行调用，并把结果交回模型。',
  refs: ['tool']
 },
 reason: {
  speaker: '编导', name: 'o1-preview', date: '2024-09-12', action: '想办法补上这两秒',
  takeaway: '把拍摄限制告诉 AI，它能比较几种剪法，提出一个可行的方案。',
  request: '今天不补拍，结尾的工位镜头拍得挺长。装包少的 2 秒怎么补？',
  caption: '把 2 秒留给最后的工位镜头',
  artifact: {shots: ['玄关','地铁','工位'], original: [3,8,4], proposal: [3,6,6]},
  body: '剪辑先照这个建议试一版，最后用哪版由编导定。',
  fact: 'OpenAI 发布推理模型 o1-preview，让模型在回答前花更多时间处理多步问题。这个例子用编导提供的数字比较方案。',
  refs: ['reason']
 },
 coding: {
  speaker: '剪辑', name: 'Claude Code', date: '2025-02-24', action: '把晚到的字幕修好',
  takeaway: '会编程的 AI 能动手改生成字幕的小程序，让字幕跟着新剪法走。',
  request: '第 9 秒画面就到工位了，字幕怎么要等到第 11 秒？',
  caption: '同样停在第 9 秒，看修好前后有什么不同',
  artifact: {before: '00:00:11,000', after: '00:00:09,000', end: '00:00:15,000', line: '到工位，先喝口水。'},
  body: '剪辑用改好的工具重新导出，核对画面和字幕一起出现，才把这版交给编导。',
  fact: 'Anthropic 开放 Claude Code 限量研究预览。开发者可以在终端委托它阅读项目、修改代码和运行测试。',
  refs: ['claude']
 },
 openclaw: {
  speaker: '编导', name: 'OpenClaw', date: '2026-01-29', action: '在群里交代一件事',
  takeaway: '编导说好哪些事要拍板，群里的助手就能先查片、等确认、再交稿。',
  request: '帮我找 8 秒装包镜头，不够先问我，定了再把文件交给剪辑。',
  caption: '从一条群消息到两份交付文件',
  artifact: {approval: '用现有镜头，结尾多留 2 秒。可以交给剪辑了。', files: [['CSV','通勤杯-B稿-3-6-6.csv'],['SRT','通勤杯-B稿-3-6-6.srt']]},
  body: '剪辑用分镜表看每个镜头留几秒，把字幕文件导进剪辑软件，字就能跟上画面。',
  fact: '从 WhatsApp Relay 起步的项目正式定名 OpenClaw。它把聊天入口、会话和获准使用的工具接在一起。后来 nanobot 受它启发，NVIDIA 也为它推出了 NemoClaw。',
  refs: ['openclaw','loop','nanobot','nemo']
 }
};
