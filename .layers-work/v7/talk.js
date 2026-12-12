const openings=['钥匙、手机，还有我的水。','出门前，你也要找水杯吗？','赶地铁，顺手带杯水。'],ends=['到工位，先喝口水。','今天，你带水了吗？'],mid='350 毫升，放进通勤包的侧袋。';
const choices=(key,arr)=>wrap(arr.map((s,n)=>btn(s,'set:'+key+':'+n,sel(S[key]===n))).join(''));
const option=(key,n,h,d)=>btn('<b>'+(S[key]===n?'✓　':'')+h+'</b><span>'+d+'</span>','set:'+key+':'+n,'choice '+sel(S[key]===n));
const frameNames=['玄关拿杯','地铁装包','工位落杯'];
function pickCards(){return '<div class="split">'+[1,2].map((n)=>btn(picBox(2-n,'CLIP-0'+(n===1?'17':'21'))+'<b>'+frameNames[2-n]+'　'+(n===1?6:4)+' 秒</b><span>'+(S.clip===n?'✓ 已选择':'选这条')+'</span>','set:clip:'+n,'choice '+sel(S.clip===n))).join('')+'</div>'}
function pickFeedback(){return S.clip===1?block('动作符合，时长还差 2 秒','CLIP-017 可以放在第二镜。分镜要 8 秒，原片只有 6 秒。接下来要改节奏、补画面，还是继续找？'):S.clip===2?block('地点和动作都对不上','CLIP-021 拍的是玄关拿杯，可以留作第一镜备选。第二镜需要地铁装包，仍缺原片。可以改选 017，或继续找。'):block('你会把哪条放进第二镜？','第二镜需要在地铁把杯子放进包里，计划时长 8 秒。点一张卡片，再看系统该怎么处理。')}
const plans=['未决定','调整节奏','补一个特写','继续找片','请编导确认'];
function time(state=S){return state.clip===1&&state.plan===1?[0,3,9,15]:[0,3,11,15]}
function planStatus(state=S){
 if(state.clip===2)return '021 只适合玄关。第二镜仍需找片，先保留原时间表。';
 if(!state.clip)return '还没有确认原片。当前是原计划，第二镜待选。';
 return ['017 还差 2 秒。以下保留原计划，等待决定。','采用 017 的 6 秒，把 2 秒留给工位镜头。请确认收尾素材够长，第三句从第 9 秒开始。','先用 017 的 6 秒，再补 2 秒杯盖特写。第三句仍从第 11 秒开始，特写待补。','保留 8 秒的要求，继续搜同场景素材。找到前不把第二镜标为完成。','把缺口和候选方案交给编导。保留选片记录，暂停生成，等待确认。'][state.plan]
}
function bar(chunks){return '<div class="scale">'+chunks.map(([l,n,g])=>'<div class="'+(g?'gap':'')+'" style="flex:'+n+'">'+l+'<br>'+n+' 秒</div>').join('')+'</div>'}
function timeline(){return bar([['玄关',3],...(S.clip===1?(S.plan===1?[['装包',6]]:[['装包',6],[S.plan===2?'待补特写':'缺口',2,1]]):[['待选片',8,1]]),['工位',S.clip===1&&S.plan===1?6:4]])}
function spoken(state=S){return [openings[state.open],mid,ends[state.end]]}
const stamp=n=>'00:00:'+String(n).padStart(2,'0')+',000';
function srt(state=S){let t=time(state);return spoken(state).map((v,n)=>[n+1,stamp(t[n])+' --> '+stamp(t[n+1]),v].join('\n')).join('\n\n')+'\n'}
function csv(state=S){let t=time(state);return '\uFEFF'+[['镜头','起秒','止秒','画面','口播','状态','依据'],...spoken(state).map((v,n)=>[n+1,t[n],t[n+1],frameNames[n],v,state.shotStatus?.[n]??(n===1?planStatus(state):'教学草稿'),n===1?'橙色通勤杯规格表示例':'情境创作'])].map(a=>a.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')}
function liveDownloads(){return wrap(btn('分镜表 CSV','live:csv','primary')+btn('字幕 SRT','live:srt')+chip('当前口播和时间码'))}
function riskText(v){if(!/^[1-9][0-9]?$/.test(v))return '输入 1 到 99 的整数试试。';return v==='12'?'规则命中，暂缓导出。仍需核对当前型号。':'规则未命中，可以进入草稿。当前资料仍然没有时长依据。'}
function riskTest(){return printing?small('默认待核表还包含人工预填的 review.txt 内容。'):'<div class="checkline"><label for="hours">试改一句　保温 </label><input id="hours" type="text" inputmode="numeric" maxlength="2" value="'+S.hours+'"> 小时</div><div class="rule" id="risk" aria-live="polite">'+riskText(String(S.hours))+'</div>'}
document.addEventListener('input',e=>{if(e.target.id==='hours'){let v=e.target.value;$('risk').textContent=riskText(v);if(/^[1-9][0-9]?$/.test(v)){S.hours=+v;remember()}}});
const phases=['只带选片 Skill','接入 MCP 服务','增加选片界面'];
const phase=n=>'<div class="steps">'+phases.map((v,k)=>'<span class="'+(k===n?'on':'')+'">'+(k+1)+'　'+v+'</span>').join('')+'</div>';
function report(reveal){
 return '<div class="split">'+['通勤广告　AD-01','工位广告　AD-02'].map((n,i)=>card(ey(n)+'<div class="row between"><div class="kpi">'+[3,2][i]+'%</div>'+chip('点击率')+'</div><div class="meter"><i style="width:'+[90,60][i]+'%"></i></div><p>曝光 10,000 次　·　点击 '+[300,200][i]+' 次</p>'+(reveal?'<hr style="width:100%;border:0;border-top:1px solid #ced7e0"><p>消耗 600 元　 /　新增客户 '+[6,12][i]+' 人</p><h2 class="'+(i?'good':'')+'">每位新客 '+[100,50][i]+' 元</h2>':''),i&&reveal?'soft':'')).join('')+'</div>'
}
const bridge=[
 ['团队写法总要重讲','SkillBox','把优秀的选片标准、示范稿和配套程序整理为 Skill，审核后分发。','换工作台时核对技能格式、脚本依赖和版本。','sb'],
 ['客户参数经常写错','AssetHub','维护商品规格、品牌要求和案例，按项目权限检索，保留版本和出处。','检查新入口能否检索，以及拿到的是哪个版本。','kb'],
 ['知道编号却拿不到原片','xbentry','先确认有没有相应工具，再查项目授权、额度和调用记录。缺工具时提出明确的输入和期望结果。','新入口需要接上服务，账号仍要有对应权限。','xb'],
 ['想换出图模型或查用量','exec-gateway','查看开通的模型、供应渠道、额度及用量。生成一张可用图花多少钱，要结合实际验收。','核对出图工具实际使用的模型和额度。','gw']
];
function bridgePage(){return '<div class="split">'+bridge.map(([q,n,d,h,l],i)=>card('<div class="topline">'+ey(q)+link(l)+'</div><h2>'+n+'</h2><p>'+d+'</p><small>'+h+'</small>','smallgap')).join('')+'</div>'}
const guide=[];
function step(id,layer,name,headline,lead,body,lesson,teacher,src=[]){guide.push({id,layer,name,headline,lead,body,lesson,teacher,src})}
step('brief',0,'交任务','一条 15 秒广告，你愿意交给 AI 做到哪一步？','先把今天的任务交代清楚。',()=>split(picBox('all','教学分镜　 /　 玄关、地铁、工位'),card(ey('给广告编导的任务')+'<p class="big">给这款橙色通勤杯写两个开头。等我选完，再做一份 15 秒竖屏分镜表和一份字幕。</p>'+block('用什么材料','当前规格表、旧款广告、项目素材库。旧广告可以参考节奏，产品参数要重新核对。')+block('停在哪里','缺素材就告诉我。只交草稿，先不发布。'),'center'),'wideL'),'在 WorkBuddy 或豆包工作里可以围绕一项任务组织工作。画面是预制示意，本次练习离线完成。','请大家先想想自己会在哪一步要求确认。此处只讲入口，产品操作留给同事。',['wb','db']);
step('agent',1,'理解框架','一项任务里，模型、Agent 和框架各管什么？','拿“等我选完，明天接着做”这句话来拆。',()=>split(card(ey('你能看到的工作台')+block('今天　/　编导给出两个候选','你可以看草稿、提出修改，再决定用哪一版。')+block('明天　/　打开同一个任务','如果系统保存了任务进度，它就可以接着已确认的版本做分镜。')+chip('产品例子　WorkBuddy、豆包工作'),'soft'),card(ey('支持这件事的机制')+list([['模型','理解要求、写候选、结合结果判断下一步。'],['Harness','按审批规则执行工具，保存选择，交稿前检查结果。'],['Agent','围绕目标，把判断、动作和新结果连起来，直到交付或需要人介入。'],['开发组件','LangChain 提供开发构件，LangGraph 运行时支持状态保存、暂停与恢复。']]))),'工作台把这些能力交到用户手里。LangChain 与 LangGraph 是开发框架和运行时的公开实例。','问大家，如果每次打开都要重新讲一遍选了哪版，缺的是更聪明的模型，还是任务状态？',['agent','lg']);
step('choose',0,'确认开头','同一幅画面，你选哪句开场？','选择会写入这次任务，后面下载的分镜和字幕将沿用它。',()=>split(picBox('all','第一个镜头　 /　 出门前伸手拿杯'),'<div class="stack center">'+option('open',0,'生活细节','“'+openings[0]+'”')+option('open',1,'直接提问','“'+openings[1]+'”')+note('当前第一句　'+openings[S.open])+'</div>'),'确认开头只决定口播。生成需要付费的视频、发布广告和修改预算仍可单独确认。','请现场选一句。若大家不选，沿用第一句。可以在交付时再切换版本。');
step('fact',3,'判断卖点','旧广告写着“保温 12 小时”，新稿能照用吗？','检索找到了两份资料。先选一句你愿意交给客户的文案。',()=>split(card(ey('检索结果　01　 /　 旧款大容量杯')+'<h2>“保温 12 小时，早出晚归也安心。”</h2><p>上季度投放的旧片，表现很好。适用型号为旧款。</p>'),card(ey('检索结果　02　 /　 当前橙色通勤杯')+'<h2>容量 350 mL，橙色杯身。</h2><p>本期规格表只列出容量和颜色，保温时长一栏为空。</p>','soft'))+choices('fact',['暂不选择','写 12 小时','保守点，写 10 小时','只写 350 毫升']),'如果助手记得你偏爱短句，这条记忆能帮你判断保温时长吗？','让大家先选。这里不展示判定，下一步再解释。');
step('proof',3,'核对证据','改成“保温 10 小时”，程序放行了。能交稿吗？','两句都缺当前型号的证据。下方按示例程序的数字规则演示，你可以试改小时数。',()=>split(card(ey('程序会检查什么')+block('“保温 12 小时”　·　触发待核','示例代码只匹配一组预设的 12 小时写法。命中时暂缓导出相关版本。')+block('“保温 10 小时”　·　仍能导出','换一个数字就绕过了这条规则。导出成功只说明没有命中这条检查。')+riskTest()),card(ey(['哪句有依据','刚才选了 12 小时 · 缺少依据','刚才选了 10 小时 · 仍缺依据','刚才选了容量 · 有资料支持'][S.fact])+'<h2>“350 毫升，放进通勤包的侧袋。”</h2>'+block('知识库','保存当前商品规格和参考画面，可核对来源。')+block('RAG 和上下文','检索把相关片段带进本次输入。模型结合当前型号和要求写稿，人可以回看证据。'),'soft')),'提示词交代这次要做什么，记忆可以保留偏好，Skill 规定核对方法，项目资料提供事实依据。','课堂对照来自实际脚本。不要把规则命中说成自动理解了商品真伪。',['skill','manual']);
step('method',4,'插件里的方法','装了一个“广告选片”插件，能直接翻公司素材库吗？','以豆包的插件机制为例。插件是可安装的扩展包，最简单的形式可以只提供一个 Skill。',()=>phase(0)+split(card(ey('包里有什么')+block('plugin.json　插件清单','向产品说明这个插件叫什么、是什么版本。')+block('skills/select-clip/SKILL.md　选片方法','先核对型号与使用范围，再看动作是否完整，最后比较画幅和时长。')),card(ey('假设还没有素材库连接')+'<h2>“把候选片或素材清单发给我，我按团队标准帮你挑。”</h2><p>你可以手动附上文件。只装选片方法，工作台还没有自动搜索公司素材库的入口。</p>','soft center')),'Skill 提供做法。它也可以带模板和程序。插件负责把需要一起安装的能力组织起来。','停一下，请大家猜还需要什么。暂时不要讲 mcp.json。',['plug','skill']);
step('service',4,'插件接上服务','现在，工作台能按项目找素材了','在插件里加入 mcp.json，配置如何连接远程服务。假设当前账号已获准搜索这个项目。',()=>phase(1)+split(card(ey('一次查询　 /　 教学工具')+'<h2>search_assets</h2>'+list([['输入','橙色通勤杯、竖屏、地铁装包。'],['接入','工作台通过 MCP 发现和调用工具。'],['执行','素材服务在账号可访问的范围内查询。']])),card(ey('工具返回的两个候选')+block('CLIP-017　地铁装包　·　6 秒','有预览。画面拍到了把杯子放入侧袋的动作。')+block('CLIP-021　玄关拿杯　·　4 秒','有预览。画面拍到从桌上拿起杯子。')+small('这里只模拟查询结果。搜索、下载和发布可以有不同权限。'),'soft')),'工具负责具体动作。MCP 约定怎么接。选片 Skill 再用团队标准判断结果是否合适。','让大家看到同一句需求前后的区别。工具名是教学命名，真实公司入口由同事演示。',['mcp','plug']);
step('cards',4,'看图选片','请为第二镜挑一条原片','第二镜要在地铁把杯子放进包里，原计划 8 秒。点选预览，看看还缺什么。',()=>phase(2)+'<div class="grid clipcards">'+pickCards().replace(/^<div class="split">/,'').replace(/<\/div>$/,'')+card(ey('返回任务的选择')+pickFeedback()+small('选中编号只代表确认候选，下载仍看账号授权。'),'soft center')+'</div>','在豆包插件中，服务端还可以用 MCP Apps 提供交互界面。这里用两张静帧模拟选片，未连接真实素材库。','可以故意点 021，让大家看到它适合第一镜。再选 017。翻页或回看不会清空已选编号。',['plug']);
step('gap',1,'处理两秒缺口','第二镜要 8 秒，手里的素材怎么用？','拿到工具结果后，Agent 可以提出不同方案。选一种处理方式，观察时间线和待办怎样变化。',()=>'<div class="topline">'+wrap([1,2].map(x=>btn(x===1?'采用 017 · 装包':'保留 021 · 拿杯','set:clip:'+x,sel(S.clip===x))).join(''))+chip(S.assumedClip?'未手选，暂用 017 示范':'总时长固定为 15 秒')+'</div>'+timeline()+(S.clip===1?'<div class="quad">'+[1,2,3,4].map((n)=>option('plan',n,plans[n],['把 2 秒移给结尾','再拍杯盖，补足 2 秒','沿用 8 秒要求重搜','暂停，等人选择'][n-1])).join('')+'</div>':card(S.clip===2?'这条只有玄关动作。要试着调整第二镜，请先改选 017。':'尚未选片。点击「采用 017」试着调整节奏。','soft'))+note(planStatus()),'模型提出方案，人决定是否接受。Harness 记录确认的版本，程序按新时间码改分镜表和字幕。','现场优先演示调整节奏。也可以改选补镜头，比较字幕第三句的起点。这里没有真实调用生图或视频服务。',['agent','lg']);
step('pack',2,'拆开技能包','投手临时追加六版口播，哪些工作可以交给程序？','保持画面顺序不变，用三个开头和两个收尾做组合。点开下面的文件，看看一个 Skill 可以装什么。',()=>split(card(ey('真实下载包　 /　 commute-ad')+['SKILL.md　任务说明','references/　团队写法','assets/　模板和原料','scripts/build.py　配套程序','output/　查看实际产物'].map((a,n)=>btn(a,'set:packet:'+n,sel(S.packet===n))).join(''),'smallgap'),card(ey('文件内容摘讲')+[
 block('什么时候用，哪些事要停下来问','写通勤短片，先核对当前商品。用户要求先选方向时，先交候选。拿不准的数字移入待核清单。')+block('程序跑不了怎么办？','仍能按同一格式在对话里列稿，说明哪些文件还没生成。'),
 block('把经验写成可模仿的例子','“高品质生活，从好物开始”很难拍。换成“钥匙、手机，还有我的水”，摄影立刻知道镜头里要出现什么。')+block('还要写清边界','旧款可以借节奏。新款参数要重新查。'),
 block('镜头表 shots.csv','每行有起秒、止秒、画面、口播和依据。首尾的台词留成可替换项。')+block('三份文本原料','openings.txt 有三句开头，endings.txt 有两句收尾，review.txt 存人工提交的待核句子。'),
 block('同一段代码做四件事','组合首尾，按时间码写字幕，给每套文件编号，汇总版本并标记预设风险词。')+block('换一个工作场景','还可以另外写程序，做素材抽帧、批量重命名、关联投放报表。本包只实现口播和字幕示例。'),
 block('程序已生成的文件','6 份分镜 CSV、6 份字幕 SRT、版本索引和待核清单。只变化首尾口播，没有生成六条视频。')+block('包内保留原始时间','原包是 3 / 8 / 4 秒。下一页可下载本次重新安排时长的版本。')
 ][S.packet]+wrap(btn('下载示例 Skill 包','save:commute-ad.zip','primary')+btn('查看六版索引','save:summary.csv')),'soft center')),'SKILL.md 说明怎么做，附件按需添加。SkillBox 负责团队分发和版本管理，能否运行程序还取决于工作台环境。','打开程序和成品两个标签即可。演讲模式也可通过上下键切换文件。',['skill']);
step('deliver',2,'交付表格和字幕','试写草稿 · 跟着你的选择生成两份文件','这里可以换开头和收尾，不会改动课堂 B 稿。要看确认版，请到「资料与导出」打开 B 稿。',()=>split('<div class="stack">'+picBox('all','画面保持一致，只切换口播')+wrap(openings.map((a,n)=>btn('开头 '+(n+1),'set:open:'+n,sel(S.open===n))).join('')+ends.map((a,n)=>btn('收尾 '+(n+1),'set:end:'+n,sel(S.end===n))).join(''))+'</div>',card(ey('当前字幕　 /　 15 秒')+spoken().map((v,n)=>block(time()[n]+'–'+time()[n+1]+' 秒　'+frameNames[n],v)).join('')+liveDownloads(),'smallgap')),'当前交付状态　'+planStatus(),'下载 CSV 和 SRT。调整节奏时第三句从第 9 秒开始，其他方案从第 11 秒开始。网页生成草稿，未生成视频。');
step('video',5,'从文件到成片','拿到 SRT 文件，画面上就有字幕了吗？','把刚才的教学文件和一个真实的公开工具放在一起看。',()=>split(card(ey('本地已经有的东西')+'<h2>口播文本 + 每句出现的时间</h2><pre>'+esc(srt().split('\n\n').slice(0,2).join('\n\n'))+'</pre>'+small('可导入支持 SRT 的剪辑软件。视频文件本身还没有改变。')),card(ey('公开实例　 /　 火山 AI MediaKit MCP')+block('add_subtitle_to_video','给工具提供可访问的视频和符合要求的字幕输入，可以把文字压进画面，生成新视频。')+block('query_task','如果服务返回异步任务编号，可以查询状态，完成后再取结果。')+link('media'),'soft')),'剪辑可以直接导入 SRT 继续改字。交付带字幕的 MP4，则要合成画面并编码保存。这项公开工具展示了工作台可接入的处理能力。','这页只看公开工具说明。等上半场主讲结束，再由同事统一演示平台。');
step('cost',5,'选图像模型','给同一个镜头出图，甲每张 1 元，乙每张 2 元。你选哪个？','给两个模型同一张参考图和相同的要求，各生成 10 张。你还想知道什么，才能决定下次用哪个模型？',()=>split(picBox(1,'地铁装包　 /　 参考画面','judgePic'),'<div class="stack center">'+block('两组图用同一套标准验收','手指自然吗？杯盖和提环与实物一致吗？手把杯子放进包里的动作看得清吗？')+option('cost',1,'模型甲　 /　 10 元','单张 1 元，共 10 张。')+option('cost',2,'模型乙　 /　 20 元','单张 2 元，共 10 张。')+'</div>'),'下一步看编导按同一标准留下了多少张。价格和结果均为教学假设。','让大家先按单价选择，再翻页。');
step('yield',5,'揭晓可用成本','单张更贵的乙，这次交付一张可用图反而更便宜','按同一标准验收。每张可用图成本等于总生成费用除以可用张数。',()=>split(...[2,5].map((n,i)=>card(ey((i?'乙':'甲')+(S.cost===i+1?'　·　刚才选了它':''))+'<h2>10 张里留下 '+n+' 张</h2><div class="dots">'+Array.from({length:10},(_,k)=>'<i class="'+(k<n?'yes':'')+'"></i>').join('')+'</div><div class="kpi">'+[5,4][i]+' 元 / 张</div><p>'+[10,20][i]+' 元 ÷ '+n+' 张可用图</p>',i?'soft':'')))+block('换模型之前，先看换的是哪一个','文字和画面可能来自同一个模型，也可能分别由主模型、渲染程序和出图工具完成。先在调用记录里定位影响这张图的环节。'),'本例只计生成费。实际选型还要看等待时间、修图工时和稳定性。公开榜单适合初筛，再用自己的素材比较。','讲到模型网关时，再区分实际调用的模型和账号可见的模型。',['aa']);
step('ad',1,'投放复盘','两条广告，哪条更值得继续测试？','这次目标是获客。两条广告的统计时段相同，先看已经回传的点击数据。',()=>report(false)+choices('ad',['暂不判断','更看好通勤版','更看好工位版']),'假设你是投手，现在最想让 AI 再查哪一列？','让大家说出消耗、新客、归因窗口或线索质量。下一步才揭晓。');
step('result',1,'转化回传','工位版点击率低，获客成本却只有通勤版的一半','两条广告的消耗相同，获客定义和归因窗口一致。这里用一组虚构数据演练复盘。',()=>report(true)+block('这份结论由谁完成？','复盘 Skill 规定比较口径。授权工具取回报表，程序计算指标，模型解释变化。投手再结合样本和客户质量决定后续测试。'),'本次数据支持继续观察工位版。只凭这一批数据，还无法断言哪版长期更好。'+['',' 你刚才更看好通勤版。',' 你刚才更看好工位版。'][S.ad],'举例说明自动任务可以每天生成草稿。查看报表和修改预算是两种不同权限。');
step('transfer',0,'换工作台','如果明天换工作台，哪些东西最值得留下？','把刚才用过的东西分开看。现有业务应用和新工作台可以同时使用，适合的入口取决于任务。',()=>split(card(ey('人在业务应用里操作')+'<h2>星邦 AI、无限创意、投放系统</h2>'+block('一种常见做法','人找参考素材、选创意方案、检查出图，再到投放端看效果。每一步都可以在熟悉的页面里完成。')+small('这里只描述工作方式，具体功能看各系统实际页面。')),card(ey('在工作台里交代目标')+'<h2>WorkBuddy、豆包工作</h2>'+block('同一件事换个入口','把交付物、约束和确认点交给 Agent。已经接入且获准的部分可以由它推进，遇到缺口再请你判断。')+small('工作台能否调用某项能力，要看接入方式、执行环境和账号权限。'),'soft')),'换入口以后，团队磨出来的写法、客户确认过的事实、业务系统里的数据和已有模型资源，怎样接着用？','这里停几秒，让大家说一件自己最不愿意重新积累的东西。');
step('bridge',0,'星邦四项能力','把团队的方法、资料、工具和模型留在公司','工作台可以按需接入这四项能力。换产品时，分别核对格式、连接和权限。',bridgePage,'同一个项目可以从星邦 AI、无限创意、投放系统或已接入的工作台进入。团队可以沿用哪些能力，取决于实际接入和授权。','先让大家把四个问题对应到系统。平台实看里有内部入口、三家公开实例和下半场豆包对照。',['manual','jd']);
function lecture(){
 let g=guide[S.t];return '<section class="frame route" style="'+tint(g.layer)+'"><div class="progress"><i style="width:'+((S.t+1)/guide.length*100)+'%"></i></div><div class="topline">'+ey(L[g.layer]+'　 /　 '+g.name)+'<span class="tagline">星邦　·　课堂演示　　'+String(S.t+1).padStart(2,'0')+' / '+guide.length+'</span></div>'+title(g.headline,g.lead)+'<div class="body">'+g.body()+'</div>'+note(g.lesson)+(g.src.length?refs(g.src):'')+'</section>'
}
const mechanism=[
 ['模型参与判断','“用户还没选开头。先给两句话，暂时不用出图工具。”','语言模型读到本次要求、已知资料和可用工具，可以提出下一步。'],
 ['Harness 按规则推进','“已交两个开头。编导选定前，先暂停付费出图。”','把“选定前暂停”写成审批规则，保存候选版本。收到确认再调生图工具，服务端核对实际项目权限和额度。'],
 ['方法、知识和工具一起用','“按编导的标准选片，核对当前型号，再从获准访问的素材库取候选。”','一次任务可以只用其中几项。企业可以把这些能力接入不同工作台。'],
 ['看结果再做决定','“只找到 6 秒素材，分镜要 8 秒。我建议调整节奏，或者请你补一段特写。”','工具结果、用户选择和已完成的工作会影响下一步。需要人判断时，Agent 可以暂停。']
];
function machine(){
 let n=S.mech||0,a=mechanism[n];
 return split('<div class="machine">'+ey('产品　 /　 WorkBuddy、豆包工作等')+'<div class="agentbox"><h2>Agent 围绕目标推进任务</h2><div class="split">'+option('mech',0,'模型判断','读要求、选动作')+option('mech',1,'Harness 执行与控制','按规则调工具、验结果')+'</div>'+option('mech',3,'根据结果继续、调整或请人确认','工具返回和人的选择，会影响下一次判断')+'</div><div class="relation">按需使用　↕　返回结果</div>'+option('mech',2,'技能　 ·　 项目知识　 ·　 工具　 ·　 生成模型','团队写法　　　商品事实　　　查素材　　　画分镜')+'</div>',card(ey(a[0])+'<h2>'+a[1]+'</h2><p>'+a[2]+'</p>'+block('开发者用什么搭建？','以 LangChain 生态为例，LangChain 提供开发构件，LangGraph 运行时支持暂停和恢复，Deep Agents 提供预置的 Harness。'),'center soft'),'wideL')
}
guide[1].body=machine;guide[1].headline='工作台里，谁提出行动，谁把关和执行？';guide[1].lead='把“先给两稿，确认再出图”交给工作台。模型判断下一步，Harness 管理动作如何执行、检查和继续。';guide[1].lesson='固定程序可以把三种开头和两种结尾组合成六版。遇到意料之外的结果，Agent 还可以根据目标重新选择做法。';
