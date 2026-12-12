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
 operator: ['OpenAI · Operator 的浏览器操作', 'https://openai.com/index/introducing-operator/'],
 agent: ['OpenAI · ChatGPT agent 发布公告', 'https://openai.com/index/introducing-chatgpt-agent/'],
 skill: ['Anthropic · Agent Skills 发布与开放标准', 'https://claude.com/resources/articles/skills'],
 index: ['2025 AI Agent Index · 30 个产品的发布记录', 'https://aiagentindex.mit.edu/'],
 openclaw: ['OpenClaw · 创始人定名公告', 'https://openclaw.ai/blog/introducing-openclaw'],
 loop: ['OpenClaw · 消息、模型与工具怎样协作', 'https://docs.openclaw.ai/concepts/agent-loop'],
 nanobot: ['HKUDS · nanobot 项目说明', 'https://github.com/HKUDS/nanobot/blob/ef10df9acb27cad69f6064e59fd8071d2ab0143e/README.md'],
 nemo: ['NVIDIA · NemoClaw 发布公告', 'https://nvidianews.nvidia.com/news/nvidia-announces-nemoclaw']
};

const evolutionSteps = {
 writing: {
  name:'GPT-2', date:'2019-02-14', action:'把半句话接下去', speaker:'你',
  question:'邀请写到一半，后面能怎么接？', request:'小林，周六你有空的话，',
  caption:'你开头，模型接着写', artifact:{lead:'小林，周六你有空的话，',continuation:'要不要一起去看场电影？'},
  body:'你拿到了一种接法，读一遍，再决定采用哪句话。',
  fact:'OpenAI 展示了 GPT-2 根据一段文字继续生成文本的能力。这个中文邀请是课堂模拟。', refs:['writing']
 },
 fewshot: {
  name:'GPT-3', date:'2020-05-28', action:'照样子再写一句', speaker:'你',
  question:'给两个例子，它能照样写第三句吗？', request:'前两条都是我的口气。第三条要约周六看电影，也照这样写。',
  caption:'给模型两个例子，再看它怎么写第三条',
  artifact:{examples:[['周二散步','小林，周二一起散个步？'],['周四打球','小林，周四一起打场球？']],
   input:'周六看电影',answer:'小林，周六一起看场电影？'},
  body:'你给了想做的事和说话的口气，模型据此写出邀请。',
  fact:'GPT-3 论文展示了用少量例子让模型按相同格式作答的能力。', refs:['fewshot']
 },
 chat: {
  name:'ChatGPT', date:'2022-11-30', action:'跟它聊着改邀请',
  request:'帮我约小林周六去看电影。我们很熟，写得像我平时发微信，一句话就行。',
  caption:'同一段对话里的两版邀请',
  artifact:{before:'小林，你愿意在周六与我一同观看电影吗？',after:'小林，周六一起看场电影？'},
  body:'你可以接着让它改短、换种口气。邀请草稿已经有了，什么时候发给小林由你定。',
  fact:'ChatGPT 开放研究预览，用户可以在一段对话里追问、补充要求、修改先前的回答。', refs:['chat']
 },
 vision: {
  name:'GPT-4', date:'2023-03-14', action:'读懂影院场次图',
  request:'小林发了张影院截图。这部电影周六晚上有哪两场？每张票多少钱？',
  caption:'小林发来的影院场次截图（课堂示意）',
  body:'AI 可以读出图里的场次和单价。要知道此刻还能不能买到两个连座，得再查影院的售票记录。',
  fact:'OpenAI 在 2023 年 3 月展示 GPT-4 同时接收图像与文字的能力。当时图像输入处于研究预览。同期新版 Bing 已公开预览带检索和出处的问答。', refs:['vision','bing']
 },
 reason: {
  name:'o1-preview', date:'2024-09-12', action:'算出能赶上的第一场',
  request:'路上 20 分钟，至少提前 10 分钟到。按我选的预算，两个人最早能看哪场？',
  caption:'把路上的时间和进场前的 10 分钟都算进去',
  body:'出门时间由你给。助手把条件放在一起算，两场都不合适时把选择交还给你。',
  fact:'OpenAI 发布了擅长多步推理的 o1-preview。它在本例用到的都是文字和时间条件。同年 10 月，Anthropic 公开测试让 Claude 通过屏幕操作电脑。', refs:['reason','computer','store']
 },
 booking: {
  name:'ChatGPT agent', date:'2025-07-17', action:'替你选座、填订票单',
  request:'按刚算好的场次，帮我选两张挨着的座位。填到确认页，先让我看时间和总价。',
  caption:'助手在模拟售票页查连座、选座后交给你的订单草稿',
  body:'查余座、选两张票、算总价这些点击可以交给助手。你决定这张单要不要提交。',
  fact:'2025 年 1 月，OpenAI 预览能操作网页的 Operator。7 月发布的 ChatGPT agent 可以在浏览器等工具中执行多步任务。本课用模拟影院演示选座填单。', refs:['operator','agent','index']
 },
 openclaw: {
  name:'OpenClaw', date:'2026-01-29', action:'确认后订票、通知朋友',
  request:'我点头之后再订票。拿到影院的订单号，把集合时间和座位发给小林。',
  caption:'同一句交代，连到模拟售票和消息工具',
  body:'通过聊天接任务的助手可以把几步连起来。影院给订单号，消息工具给发送回执，你可以分别核对。',
  fact:'这个项目于 2025 年 11 月起步，2026 年 1 月 29 日定名 OpenClaw。它能从聊天软件接任务，使用已配置、已授权的工具。这里的影院与联系人是课堂模拟。', refs:['openclaw','loop']
 },
 call: {
  name:'函数调用', date:'2023-06-13',
  request:'查一下周六《周末奇遇》还有哪几场能让两个人坐在一起。助手怎么把这句话交给程序？',
  caption:'模型填写的查询条件',
  artifact:{fields:[['用哪个功能','查影院场次和余座'],['查什么','河畔影院 · 周六 · 《周末奇遇》'],['要什么座位','两张，还要挨着']]},
  body:'模型用约定的格式给出函数名和参数，应用程序再执行这次调用。余座要等影院的查票程序运行后才知道。',
  fact:'OpenAI 在 2023 年加入了函数调用接口，模型可以给出函数名和参数，由应用执行。工具的用例更早，2021 年的 WebGPT 就能用浏览器查资料。', refs:['call','webgpt']
 },
 tool: {
  name:'Tool（工具）', date:'2021-12-16',
  request:'截图可能是昨天的。能去影院查一下，现在这两场还有哪两个座位可选吗？',
  caption:'模拟影院查票工具返回的余座记录',
  body:'能实际查余座的程序就是一个 Tool。助手读到影院返回的记录，才有依据告诉你两个人可以坐哪里。',
  fact:'2021 年公开的 WebGPT 已用浏览器工具查资料。查票、记日历、发消息也可以分别由应用提供工具。', refs:['webgpt','call']
 },
 mcp: {
  name:'MCP', date:'2024-11-25',
  request:'我用手机助手，小林用电脑助手，怎么让两边查到同一家影院的余座？',
  caption:'两个获准接入的助手，都能按同一套约定和影院服务通信',
  artifact:{fields:[['找到工具 · tools/list','影院列出“查场次和余座”，说明要填影片、日期和人数。'],
   ['交给工具 · tools/call','助手把“周六、《周末奇遇》、两张连座”交给影院。'],
   ['拿到答复','影院的查票程序读座位记录，按同一约定把场次、余座和单价送回来。']]},
  body:'MCP 约定了怎样找到工具、传递请求、收回结果。影院负责提供数据并决定谁可以访问。',
  fact:'Anthropic 公布开放的模型上下文协议 MCP，使 AI 应用能够按统一方式连接外部数据和工具。', refs:['mcp','protocol']
 },
 skill: {
  name:'Agent Skill', date:'2025-10-16',
  request:'下次再约电影，怎么让助手记得我想坐一起、要提前到，而且买票前要问我？',
  caption:'把你的订票习惯写成下次能复用的做法 · SKILL.md 课堂示例',
  artifact:{fields:[['挑场次','问清出门时间，算上路程和提前进场的 10 分钟，选最早赶得上的一场。'],
   ['挑座位','查影院当天的余座，找两张连座，把场次、座位和总价给我看。'],
   ['订好再通知','等我确认后才订票。收到订单号，再告诉小林几点在哪里集合。']]},
  body:'Skill 把步骤写成可复用的说明。长期记忆可以另存你偏爱的座位。下次还能照着做，当天的票价和余座仍由查票工具核实。',
  fact:'Anthropic 推出以 SKILL.md 为核心的 Agent Skills，可附模板和脚本。2025 年 12 月 18 日，这一格式公布为开放标准。', refs:['skill']
 }
};
