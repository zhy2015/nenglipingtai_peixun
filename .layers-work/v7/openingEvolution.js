const evolutionSources = {
 writing: ['OpenAI · GPT-2 的文本续写', 'https://openai.com/index/better-language-models/'],
 chat: ['OpenAI · ChatGPT 研究预览', 'https://openai.com/index/chatgpt/'],
 vision: ['OpenAI · GPT-4 的图像输入', 'https://openai.com/index/gpt-4-research/'],
 tool: ['OpenAI · 函数调用', 'https://openai.com/index/function-calling-and-other-api-updates/'],
 openclaw: ['OpenClaw · 创始人定名公告', 'https://openclaw.ai/blog/introducing-openclaw'],
 loop: ['OpenClaw · Agent 怎样使用工具', 'https://docs.openclaw.ai/concepts/agent-loop'],
 claude: ['Anthropic · Claude Code 研究预览', 'https://www.anthropic.com/news/claude-3-7-sonnet'],
 nanobot: ['HKUDS · nanobot 项目说明', 'https://github.com/HKUDS/nanobot/blob/ef10df9acb27cad69f6064e59fd8071d2ab0143e/README.md'],
 nemo: ['NVIDIA · NemoClaw 发布公告', 'https://nvidianews.nvidia.com/news/nvidia-announces-nemoclaw']
};

const evolutionSteps = {
 writing: {
  date: '2019-02-14', name: 'GPT-2', action: '接着写', output: '半句开头 → 一句口播',
  fact: 'OpenAI 公布 GPT-2。给模型一段开头，它会根据前文预测后续文字，连续写成一段话。',
  request: '编导给半句开头：“我挤上地铁，把通勤杯……”',
  execution: '模型顺着开头续写。这里用中文示意续写的效果。',
  receipt: '一句可供挑选的口播草稿：“我挤上地铁，把通勤杯塞进背包，腾出手来扶稳。”',
  refs: ['writing']
 },
 chat: {
  date: '2022-11-30', name: 'ChatGPT', action: '听反馈改稿', output: '一句反馈 → 新版口播',
  fact: 'ChatGPT 开放研究预览。用户可以连续追问，模型结合前文回应新的要求。',
  request: '编导看过上一句，接着说：“太长了，保留装杯的动作，压到八个字以内。”',
  execution: '模型拿上一稿和新限制一起改写，编导挑一句留在分镜表里。',
  receipt: '一版更短的口播：“杯子入包，腾出手。”',
  refs: ['chat']
 },
 vision: {
  date: '2023-03-14', name: 'GPT-4', action: '看图挑镜头', output: '两张截图 → 选镜理由',
  fact: 'OpenAI 公布 GPT-4 的图文输入能力。模型能根据图片用文字作答，当时图像输入先与合作方试用。',
  request: '编导贴两张截图：“哪张适合给观众看清杯子怎样装包？”',
  execution: '模型对照画面。A 图是出门前伸手取杯，B 图能看到手、杯身和包口。',
  receipt: '一条选镜建议：“选 B，观众看得见杯子正要放进包口。”要确认整段能剪几秒，还得查原素材。',
  refs: ['vision']
 },
 tool: {
  date: '2023-06-13', name: '函数调用', action: '请工具查片', output: '素材编号 → 实测 6 秒',
  fact: 'OpenAI 在 API 中推出函数调用。模型可以按工具说明给出函数名和参数，由接入它的应用运行工具并送回结果。',
  request: '编导选了 B 图：“这张图对应的 CLIP-017，装包动作够剪 8 秒吗？”',
  execution: '模型请求查询 CLIP-017。工作台调用已授权的素材工具，由工具读取这个动作的可用时长。',
  receipt: '素材工具回执：“CLIP-017，装包动作可用 6 秒。”离原计划还差 2 秒。',
  refs: ['tool']
 },
 openclaw: {
  date: '2026-01-29', name: 'OpenClaw', action: '在对话里交活', output: '查片 → 等确认 → 交文件',
  fact: '从 WhatsApp Relay 起步的个人助手正式定名 OpenClaw。消息进入同一会话后，助手能调用获准的工具，依据回执继续处理，再把结果送回对话。',
  request: '编导在项目群交代：“找 8 秒装包镜头。现有素材不够就把方案发我，付费补图先问我。”',
  execution: '本例给助手接入了查片和导出工具。查回 6 秒后，模型建议 B 稿保留这 6 秒，把剩余 2 秒给收尾。编导回复“用 B 稿”后，助手调用导出工具。',
  receipt: '剪辑拿到 B 稿的分镜 CSV 和字幕 SRT。三镜分别占 3、6、6 秒，素材沿用已有镜头，本单没有付费补图。',
  context: '2025 年 2 月，Claude Code 已经能接受多步编程任务。OpenClaw 展示的是从聊天软件派活的一条路线，后来也启发了 nanobot 这样的个人助手。',
  refs: ['openclaw', 'loop', 'claude', 'nanobot']
 }
};

function evolutionFigure() {
 const groups = [
  ['evoModel', '大模型学会了什么', ['writing', 'chat', 'vision']],
  ['evoSystem', '接上工具，Agent 怎样交活', ['tool', 'openclaw']]
 ];
 const branch = '<aside class="evoBranch" aria-label="从 OpenClaw 延伸的项目">'+
  '<span class="evoBranchTitle">从 OpenClaw 延伸</span><ul>'+
  '<li><b>nanobot</b><span>受它启发的轻量助手</span></li>'+
  '<li><b>NemoClaw</b><span>为它提供隔离运行环境</span></li></ul></aside>';
 const lanes = groups.map(([style, title, ids]) => {
  const nodes = ids.map(id => {
   const step = evolutionSteps[id];
   return '<li><button type="button" class="evoNode" data-evolution-step="'+id+'" aria-haspopup="dialog">'+
    '<time class="evoDate" datetime="'+step.date+'">'+step.date.slice(0,7)+'</time>'+
    '<span class="evoName">'+esc(step.name)+'</span><strong class="evoAction">'+esc(step.action)+'</strong>'+
    '<small class="evoOutput">'+esc(step.output)+'</small></button>'+(id==='openclaw'?branch:'')+'</li>';
  }).join('');
  return '<section class="evoGroup '+style+'"><div class="evoGroupHead"><h2 class="evoGroupTitle">'+esc(title)+'</h2>'+
   (style==='evoModel'?'<small class="evoHint">点节点看这单怎么做</small>':'')+'</div>'+
   '<ol class="evoRail">'+nodes+'</ol>'+(style==='evoModel'?
    '<p class="evoQuestion"><span>编导追问</span>看截图能挑镜头。怎么知道原片够不够剪 8 秒？</p>':'')+'</section>';
 }).join('');
 const sources = Object.values(evolutionSources).map(([label, url]) => '<li>'+introSource(label,url)+'</li>').join('');
 return '<figure class="evolutionFigure" data-evolution-map aria-label="从文本续写到 Agent 交付任务的五个节点">'+
  '<div class="evoGroups">'+lanes+'</div><figcaption><details class="evoSources"><summary>查看日期与项目出处</summary>'+
  '<ul class="evoSourceList">'+sources+'</ul></details></figcaption></figure>';
}

function openEvolutionDetail(id, opener) {
 if (!Object.hasOwn(evolutionSteps, id)) return;
 const step = evolutionSteps[id];
 const sources = step.refs.map(key => introSource(...evolutionSources[key])).join(' ');
 opener?.focus({preventScroll:true});
 history.replaceState(null,'','#intro/0/evolution/'+id);
 show(esc(step.name+' · '+step.action),
  '<article class="evoDetail" data-evolution-detail="'+id+'"><p class="evoDetailFact">'+
  '<time datetime="'+step.date+'">'+step.date+'</time> · '+esc(step.fact)+'</p>'+
  '<p class="evoDetailCaption">15 秒通勤杯广告 · 课堂模拟</p><blockquote class="evoRequest">'+esc(step.request)+'</blockquote>'+
  (id==='vision'?'<div class="evoStills">'+picBox(0,'A · 玄关取杯')+picBox(1,'B · 地铁装包')+'</div>':'')+
  '<dl class="evoReceipt"><div><dt>谁执行</dt><dd>'+esc(step.execution)+'</dd></div>'+
  '<div><dt>你拿到什么</dt><dd>'+esc(step.receipt)+'</dd></div></dl>'+
  (step.context?'<p class="evoContext">'+esc(step.context)+'</p>':'')+
  (id==='openclaw'?'<button type="button" data-evolution-claw>打开 OpenClaw 架构图 →</button>':'')+
  '<p class="evoDetailSources">'+sources+'</p></article>');
}

function currentEvolutionStep(){
 const match=/^#intro\/0\/evolution\/([a-z]+)$/.exec(location.hash);
 return match && Object.hasOwn(evolutionSteps,match[1]) ? match[1] : null;
}
