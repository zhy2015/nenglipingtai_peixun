const links={
wb:['WorkBuddy 技能市场图解','https://www.workbuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market'],
wbpic:['查看官方界面原图','https://download.codebuddy.cn/web/docs/7b66a4e8be18201bbe68851a96b9c0bd8fd9c31f/docs/static/skill-1.BVo7oQ4w.png'],
expert:['专家和专家团','https://cloud.tencent.com/document/product/1831/134393'],conn:['连接器与授权','https://cloud.tencent.com/document/product/1831/134525'],auto:['腾讯自动化','https://cloud.tencent.com/document/product/1831/134399'],lib:['腾讯资料库','https://cloud.tencent.com/document/product/1831/139478'],
db:['豆包工作产品介绍','https://www.bytedance.com/newsroom/introducing-doubao-work?locale=zh'],plug:['豆包插件组成','https://open.doubao.com/document/plugin-docs-center/getting-started/what-is-plugin'],col:['了解 AI 同事','https://www.feishu.cn/hc/zh-CN/articles/265490945728-了解-ai-同事'],dev:['AI 同事的设备','https://www.feishu.cn/hc/zh-CN/articles/750390124355-管理-ai-同事的设备'],task:['AI 同事的自动化任务','https://www.feishu.cn/hc/zh-CN/articles/686845548469-管理-ai-同事的自动化任务'],
skill:['Agent Skills 规范','https://agentskills.io/specification'],mcp:['MCP 架构','https://modelcontextprotocol.io/docs/learn/architecture'],lg:['LangGraph 框架','https://docs.langchain.com/oss/python/langgraph/overview'],agent:['Anthropic 的 Agent 设计说明','https://www.anthropic.com/engineering/building-effective-agents'],intro:['菜鸟教程 · 核心组件','https://www.runoob.com/ai-agent/ai-agent-core.html'],aa:['模型评测 Artificial Analysis','https://artificialanalysis.ai/zh/'],
qq:['腾讯 SkillHub','https://skillhub.cn/'],meet:['腾讯会议 MCP 条目','https://skillhub.cn/skills/tencent-adm/tencent-meeting-mcp'],
ali:['阿里电商技能广场','https://help.aliyun.com/zh/aidge/skills-plaza-and-skills-classification-guide'],copy:['商品文案生成示例','https://help.aliyun.com/zh/aidge/product-copy-generation'],bai:['百炼 Skill 导入规范','https://help.aliyun.com/zh/model-studio/introduction-to-skill'],amcp:['百炼 MCP 广场与开通示例','https://help.aliyun.com/zh/model-studio/official-and-third-party-mcp'],
hot:['火山趋势榜单 Skill','https://docs.volcengine.com/docs/data-agent/trend-list-skill-experience-guide?lang=zh'],media:['火山 AI MediaKit 工具表','https://docs.volcengine.com/docs/intelligent-processing/ai-mediakit-mcp-guide?lang=zh'],ats:['火山引擎工具商店','https://www.volcengine.com/ats'],
sb:['打开 SkillBox','https://skillbox.xingbangdigital.com/'],kb:['打开 AssetHub','https://kb.xingbangdigital.com/'],xb:['打开 xbentry','https://xbentry.xingbangdigital.com/ui/onboarding'],gw:['打开模型网关','https://exec-gateway.xingbangdigital.com/console'],manual:['星邦导览手册','https://bondtech.feishu.cn/wiki/UoWYwpYfviu5SKkpmlAcOnmunpc'],jd:['京东电商实操案例','https://bondtech.feishu.cn/docx/SbbNdf8d3ocqVPxaI1hcaSqGnDf']};
const catalogs=[
['星邦底座','换工作台后，哪些东西可以继续用？','公司内部资料 · 按项目接入','先打开同一个项目，再展示一份技能、一条知识出处、一个已授权工具和一笔模型调用。只展示现场账号实际可见的内容。',
[['团队方法','在 SkillBox 看一份技能的说明、附件和版本。换客户端时，要检查格式和脚本运行条件。'],['项目资料','从 AssetHub 找一条带出处的商品事实。换账号后，核对能检索哪些项目。'],['业务动作与模型','在 xbentry 看工具、授权和记录。在 exec-gateway 看可用模型、渠道、额度和用量。两种网关分开讲。']],['sb','kb','xb','gw','manual','jd'],'星邦 AI、无限创意、投放系统可各选一个日常页面。指给大家看哪些动作仍由人操作，哪些已能从工作台发起。'],
['腾讯','会议结束后，谁把客户改稿意见整理出来？','腾讯 SkillHub · WorkBuddy Enterprise','拿一场有权访问的会议，先看能否取得转写，再看团队要求如何整理。现场可以只打开条目和官方界面图。',
[['去哪里找','SkillHub 中的腾讯会议 MCP 条目列出了转写、纪要等能力。看它需要什么授权、能返回什么。'],['在 WorkBuddy 里找什么','打开技能市场看已安装技能。再看连接器和专家。不同连接器的接法可能不同，有的会用到命令行程序。'],['带回业务','用团队方法把已取得的纪要整理为“要改的镜头、客户原话、负责人、截止时间”。缺少负责人就留待确认。']],['qq','meet','wb','wbpic','conn','expert'],'现场辨认三个东西。角色决定分工，技能规定整理方法，连接器负责访问外部服务。'],
['阿里云','一份写商品卖点的方法，换个平台还能用吗？','阿里电商经营助手 · 阿里云百炼','电商经营助手的技能广场列有商品文案等技能。百炼文档另外说明了自定义 Skill 怎么打包、MCP 服务怎么开通。',
[['看成品','打开商品文案文档，看商品资料怎样变成标题、短卖点和描述。讨论换渠道后哪些事实必须保持一致。'],['看技能能否迁移','百炼要求上传的 ZIP 根目录有 SKILL.md。本课下载包带外层目录，需要进入目录重新打包，再核对依赖、大小和权限。'],['看服务怎样接通','百炼用高德地图举例说明 MCP 开通与配置。找到一个服务后，还要完成相应配置才能使用。']],['ali','copy','bai','amcp'],'同一套经验可以复用。能否原样安装、能否运行配套程序，要看目标平台的要求。'],
['字节 · 火山','有了字幕文件，谁把字真正压进视频？','火山引擎 · AI MediaKit MCP','把本课下载的 SRT 和最终视频放在一起，打开工具清单。对照输入和输出，解释一次真实媒体处理还需要哪些条件。',
[['选题用 Skill','趋势榜单 Skill 的官方指南展示了按行业查看趋势。选中一个话题后，还要判断是否适合客户。'],['处理视频用工具','add_subtitle_to_video 可把字幕压进画面。实际调用需要可访问的视频、符合接口要求的字幕输入以及服务权限。'],['有任务编号怎么办','遇到异步任务，用 query_task 查询状态和结果。验收时打开成片，核对字幕是否同步、是否遮挡商品。']],['hot','media','ats'],'本页只展示官方能力和教学文件。它不会上传视频、调用服务或产生模型费用。'],
['豆包工作','回到每天用的产品，这些能力分别藏在哪里？','豆包工作 · 下半场对照','按产品实际版本找入口。下半场先讲各部分，再由同事集中操作。',
[['工作台与 AI 同事','在工作台发任务、看进度和交付物。看一位 AI 同事的职责，确认它可以使用哪些插件、技能和设备。'],['资料库、插件和技能','找一份项目资料，看回答有没有出处。再打开一个插件，分清它提供的方法、服务以及是否有操作界面。'],['自动任务、手机与模型','检查触发时间、实际执行设备、文件位置和接管方式。切换主模型后，再确认出图工具实际调用的模型。']],['db','col','plug','dev','task','aa'],'下半场可演示同一项任务怎样跨端确认。先确认设备在线、资料已获授权，以及账号具备对应功能。']
];

links.shared=['分享原文与八页架构说明','https://chatgpt.com/s/t_6b1a94ed53b4819180d5540800d321e2'];
