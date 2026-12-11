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
  speaker: '编导', name: 'GPT-4', date: '2023-03-14', action: '挑一张能看清装包动作的图',
  request: '我想让人一眼看懂，这个杯子能放进包里。用哪张？',
  caption: '编导发给 AI 的两张图',
  artifact: {shots: [[0,'玄关拿杯'],[1,'地铁装包']], chosen: '选用右图', reason: '手正把杯子放进侧袋，杯子和袋口都看得清。'},
  body: 'AI 可以看图说出理由，最后用哪一张由编导定。',
  fact: 'OpenAI 公布 GPT-4 可以同时读图和文字，用文字回答有关图片的问题。当时图像输入仅与合作方试用。',
  refs: ['vision']
 },
 tool: {
  speaker: '编导', name: '函数调用', date: '2023-06-13', action: '去素材库找出这条原片',
  request: '就用地铁装包。帮我找出这条原片，看看够不够剪 8 秒。',
  caption: '素材库返回的镜头记录',
  artifact: {clip: 'CLIP-017', scene: '地铁装包', planned: 8, usable: 6},
  body: '接入的素材库按助手给的条件查片，剪辑拿着原片编号就能找到它。',
  fact: 'OpenAI 在 API 中推出函数调用。模型写出想用的工具和查询条件，接入它的应用负责执行，并把查询结果交回模型。',
  refs: ['tool']
 },
 reason: {
  speaker: '编导', name: 'o1-preview', date: '2024-09-12', action: '玄关找杯和地铁装包，哪个适合开场？',
  request: '玄关拿杯、地铁装包，我都拍了。我想让上班的人想到自己的早晨，用哪段开场？',
  caption: 'AI 提的两版开头，配上对应的镜头',
  artifact: {
   options: [
    {title: '先给日常场景', shot: 0, line: '出门前，你也要找水杯吗？', effect: '玄关里伸手拿杯，让观众想起自己赶着出门的时候。'},
    {title: '先亮产品用法', shot: 1, line: '通勤包的侧袋，刚好放得下这只杯子。', effect: '第一眼就能看出杯子怎么放进包里。'}
   ]
  },
  body: '编导选了第一种。先让观众想起自己出门找杯子的动作，下一镜再看杯子怎么装进包。',
  fact: 'OpenAI 发布 o1-preview，让模型在作答前花更多时间处理多步问题。当时不能上传图片，编导用文字描述镜头，两张配图供课堂对照。',
  refs: ['reason']
 },
 coding: {
  speaker: '剪辑', name: 'Claude Code', date: '2025-02-24', action: '改一次分镜，字幕也跟着更新',
  request: '每次改分镜，我都得再对一遍字幕时间。能照定稿的分镜表直接导出字幕吗？',
  caption: '定稿分镜和导出的字幕',
  artifact: {shots: ['玄关拿杯','地铁装包','工位落杯']},
  body: '技术同事用 Claude Code 改了导出工具，剪辑再改分镜时就能直接生成新版字幕。',
  fact: 'Anthropic 开放 Claude Code 限量研究预览，让开发者在终端委托它阅读项目、修改代码并运行测试。这里用改动字幕导出工具举例。',
  refs: ['claude']
 },
 openclaw: {
  speaker: '编导', name: 'OpenClaw', date: '2026-01-29', action: '在群里把交稿这件事托给助手',
  request: '帮我把通勤杯的分镜和字幕发给剪辑。装包那段得改的话，先问我。',
  caption: '项目群里的交稿记录',
  artifact: {
   reply: '素材库里，装包能用 6 秒。我把工位镜头留长一点，可以吗？',
   approval: '结尾多留一会儿，就按这版交。',
   files: [['CSV','通勤杯-B稿-3-6-6.csv'],['SRT','通勤杯-B稿-3-6-6.srt']]
  },
  body: '剪辑照分镜表排三个镜头，再把字幕文件导进剪辑软件。',
  fact: '从 WhatsApp Relay 起步的项目在这一天定名 OpenClaw。它让聊天入口连到模型和获准使用的工具。后来的 nanobot 受它启发，NVIDIA 也为它推出了 NemoClaw。',
  refs: ['openclaw','loop','nanobot','nemo']
 }
};
