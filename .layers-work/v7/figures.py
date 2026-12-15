import json,math,re,base64
from pathlib import Path as P
from html import escape as e
icons=json.loads(P('icons.json').read_text())
lic=P('LICENSE-icons.txt').read_text().replace('--','- -')
ink='#122840';muted='#364e65';line='#405671';w='#ffffff'
purple=('#6138a4','#f7f4ff','#a58ad6')
blue=('#164e9e','#f2f7ff','#739ad1')
green=('#087456','#f0faf5','#62ac92')
amber=('#934504','#fff7e9','#d9a453')
slate=('#304c68','#f4f7fa','#9bafc1')
teal=('#07647e','#eff9fc','#74afc2')
titles=['AI 工作台能替业务做哪些事？','哪些组件支撑了工作台的能力？','这条通勤杯广告，在星邦怎么做？']
leads=['在豆包工作、WorkBuddy 这类工作台里，你可以这样交代：“为通勤杯写三个开头。等我选好，再做分镜。”','教学示例：为通勤杯做一条 15 秒广告。编导先看三个开头和备选镜头，再决定是否付费做分镜图。','课堂模拟 · 通用 Agent 已能满足当前需求。星邦重点建设 Skill、MCP 工具接入和知识库，让团队的方法、工具和资料可以复用。']
def rect(x,y,W,H,c=w,b='none',r=12,bw=1.6):
 parts.append(f'<rect x="{x}" y="{y}" width="{W}" height="{H}" rx="{r}" fill="{c}" stroke="{b}" stroke-width="{bw}"/>')
def label(x,y,t,z=23,c=ink,b=500,a='start',limit=1000):
 parts.append(f'<text x="{x}" y="{y}" font-size="{z}" fill="{c}" font-weight="{b}" text-anchor="{a}" data-limit="{limit}">{e(t)}</text>')
def mid(x,y,t,z=23,c=ink,b=500,limit=1000):label(x,y,t,z,c,b,'middle',limit)
def icon(x,y,k,c,s=39):
 svg=icons[k].split('>',1)[1].rsplit('</svg>',1)[0]
 parts.append(f'<g transform="translate({x} {y}) scale({s/256})" fill="{c}">{svg}</g>')
def path(d,c=line,z=2.3,dash=''):
 parts.append(f'<path d="{d}" stroke="{c}" stroke-width="{z}" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-dasharray="{dash or "none"}"/>')
def tip(x,y,d,c=line,sz=10):
 dx,dy={'l':(1,0),'r':(-1,0),'d':(0,-1),'u':(0,1)}[d]
 parts.append(f'<path fill="{c}" d="M{x} {y}l{sz*(dx+dy*.53)} {sz*(dy-dx*.53)}l{-sz*dy*1.06} {sz*dx*1.06}Z"/>')
def arrow(x,y,X,Y,c=line,dual=False):
 path(f'M{x} {y}L{X} {Y}',c)
 d=('r' if X>x else 'l') if y==Y else ('d' if Y>y else 'u')
 tip(X,Y,d,c)
 if dual:tip(x,y,dict(r='l',l='r',u='d',d='u')[d],c)
def hit(x,y,W,H,key,title,content):
 zones.append(dict(x=x,y=y,w=W,h=H,k=key,t=title,d=content))
def pane(x,y,W,H,pal,ico,heading):
 c,b,f=pal
 rect(x,y,W,H,b,f,15,2)
 icon(x+21,y+16,ico,c,34)
 label(x+67,y+43,heading,27,c,700,limit=W-84)
def company_overview():
 # A. Input, assignment, handback.
 left='业务入口'
 pane(34,125,278,396,purple,'monitor',left)
 a=[('monitor','公司业务应用',['星邦 AI、无限创意','投放系统']),('message','可接入的工作台',['豆包工作、WorkBuddy','Codex 等']),('user','项目负责人',['确认需求、预算和成片'])]
 for i,(ic,h,lines) in enumerate(a):
  y=202+i*106
  if i:path(f'M55 {y-18}h235','#d9cfea',1.2)
  icon(55,y-4,ic,purple[0],28);label(92,y+18,h,23,ink,650,limit=204)
  for j,t in enumerate(lines):label(56,y+49+j*26,t,19.7,muted,450,limit=236)
 hit(34,125,278,396,'entry',left,'。'.join(h+'，'+''.join(ls) for _,h,ls in a))
 for y,t,d in [(272,'需求',1),(391,'交付',-1)]:
  mid(358,y-14,t,19,muted,600)
  arrow(*( (319,y,397,y) if d==1 else (397,y,319,y) ))
 # The harness surrounds the model–action loop; state is selected separately.
 center='工作台里的 Agent'
 pane(404,125,646,396,blue,'brain',center)
 hit(404,125,646,56,'agent',center,'智能体结合目标、模型判断和执行结果，决定继续、追问还是交付。')
 rect(422,192,610,227,'#e7effc','#7f9dc9',13,2)
 icon(438,202,'settings',blue[0],29)
 label(478,225,'执行与控制  Harness',22,blue[0],700,limit=254)
 label(1016,224,'工作台按配置管理行动',18,blue[0],550,'end',290)
 harness_desc='组织上下文与工具，运行模型和工具之间的循环。涉及额度、权限的动作由程序检查，每轮带回结果再决定下一步。'
 hit(422,192,610,48,'runtime','执行与控制 Harness',harness_desc)
 loop=[('target','编导交需求','选项目，定标准'),('play','调用公司能力','工具网关再验权'),('check','交给人审核','选稿、审图、审片')]
 for i,(ic,h,d) in enumerate(loop):
  x=435+i*202
  rect(x,247,181,96,w,'#a6bcd9',8)
  icon(x+74,253,ic,blue[0],30)
  mid(x+90,306,h,21,ink,680,169);mid(x+90,331,d,17.6,muted,480,171)
  if i<2:arrow(x+183,295,x+200,295,blue[0])
 path('M929 345v32q0 4 -4 4H529q-4 0 -4 -4v-32',blue[0],2)
 tip(525,345,'u',blue[0])
 fb='把审核意见带回本单，只修改被退回的镜头'
 rect(540,362,374,36,'#e7effc',r=0);mid(727,387,fb,18.8,blue[0],630,375)
 hit(432,243,590,107,'agent','模型与工具的执行循环','。'.join(h+'，'+d for _,h,d in loop))
 hit(426,352,600,65,'runtime','依据结果继续',fb+'。'+harness_desc)
 rect(422,433,610,69,w,'#a7c1de',9)
 icon(438,452,'memory',blue[0],31)
 label(480,462,'这次任务留下什么',22,blue[0],650,limit=289)
 detail='已选稿、原任务号和待办可随任务保存。'
 label(480,488,detail,18,muted,480,limit=540)
 hit(422,433,610,69,'context','上下文与任务记录',detail)
 # C. Resources are parallel, not a pipeline.
 mid(1096,292,'按需用',19,muted,600);arrow(1057,308,1135,308)
 mid(1096,399,'返回',19,muted,600);arrow(1135,364,1057,364)
 right='方法、资料与工具'
 pane(1142,125,424,396,green,'layers',right)
 services=[('book','SkillBox  技能库','取团队挑选装包镜头的方法','skill'),('folder','AssetHub  知识库','查本款 350 mL 的规格出处','knowledge'),('tool','xbentry  MCP 能力网关','按项目授权请求取回原片','tool')]
 for i,(ic,h,d,k) in enumerate(services):
  y=193+89*i
  rect(1160,y,388,79,w,'#a1ccba',10)
  icon(1175,y+21,ic,green[0],35)
  label(1223,y+31,h,22.3,green[0],670,limit=315)
  label(1223,y+59,d,19,ink,450,limit=315)
  hit(1160,y,388,79,k,h,d)
 p='技能和知识可按权限直连，需要时统一鉴权。'
 mid(1354,496,p,18.7,green[0],550,389)
 hit(1151,461,406,54,'tool','接入与授权',p)

def company_plate():
 n=2
 global parts,zones
 zones=[]
 parts=[f'<svg xmlns="http://www.w3.org/2000/svg" width="3200" height="1600" viewBox="0 0 1600 800" role="img" aria-labelledby="ttl desc"><title id="ttl">{e(titles[n])}</title><desc id="desc">{e(leads[n])}</desc><!-- {lic} --><g font-family="PingFang SC, Microsoft YaHei, Noto Sans CJK SC, Source Han Sans SC, Arial, sans-serif">']
 rect(0,0,1600,800,w,r=0)
 label(34,53,titles[n],42,ink,750,limit=1210)
 label(1565,48,'星邦   /   '+['框架总图','组件拆解','公司底座'][n],22,blue[0],600,'end')
 label(35,96,leads[n],23,muted,450,limit=1530)
 company_overview()
 # D. Models underpin the agent. A tool may also request a model.
 arrow(727,525,727,558,teal[0],True)
 label(745,549,['理解、判断与生成','模型请求与返回','按配置接入，也可使用客户端自带模型'][n],18,teal[0],550)
 if n==2:
  arrow(1355,524,1355,558,teal[0]);label(1371,548,'生成工具也可接入',17.2,teal[0],550)
 rect(34,563,1532,102,teal[1],teal[2],14,2)
 icon(56,595,'model',teal[0],38);label(108,606,'exec-gateway',26,teal[0],700,limit=207);label(108,639,'查补图的模型用量',20,muted,480,limit=205)
 hit(34,563,278,102,'model','exec-gateway','若另行批准补图，按实际模型、渠道和用量查费用。')
 models=[('message','图文理解与编程','可由同一模型完成'),('image','图片生成','例如 Seedream'),('video','视频生成','例如 Seedance、Magi'),('settings','渠道与用量','选供应商，查状态和费用')]
 for i,(ic,h,d) in enumerate(models):
  x=320+i*310
  path(f'M{x} 585v58','#a1c7d2',1.2)
  icon(x+23,596,ic,teal[0],36)
  label(x+74,608,h,23,teal[0],660,limit=230);label(x+74,638,d,19.5,ink,460,limit=230)
  hit(x,563,308,102,'model',h,d)
 floor=[
 [('server','系统支持','保存文件和任务记录，让程序能运行、任务能接着做。'),('shield','权限与验收','谁可以用、花了多少钱、交付物是否合格，都要能核对。')],
 [('server','基础设施','文件与数据库　·　任务队列　·　计算环境　·　日志'),('chart','管理与评估','身份与权限　·　费用记录　·　审稿与返工　·　效果复盘')],
 [('server','按项目配置','接入范围、工具权限、模型渠道和额度以实际配置为准。'),('chart','后续建设方向','逐步关联任务、版本、费用、审核和投放结果，验证提效。')]
 ][n]
 for i,(ic,h,d) in enumerate(floor):
  x=34+i*776;rect(x,685,756,96,slate[1],slate[2],12,1.5)
  icon(x+20,713,ic,slate[0],39)
  label(x+76,725,h,23.5,slate[0],680);label(x+76,757,d,20.3,muted,480,limit=665)
  hit(x,685,756,96,'infra' if i==0 else 'gov',h,d)
 parts.append('</g></svg>')
 svg=''.join(parts);P(f'plate{n}.svg').write_text(svg)
 return dict(title=titles[n],lead=leads[n],zones=zones,img='data:image/svg+xml;base64,'+base64.b64encode(svg.encode()).decode())
def simple():
 # Keep the original pixels in the downloadable diagram. Only the metadata
 # travels in plates.json; the HTML embeds the PNG at its first visible image.
 png=P('opening-ai-map.png').read_bytes()
 width=int.from_bytes(png[16:20],'big')
 height=int.from_bytes(png[20:24],'big')
 title=titles[0]
 lead='原图对照专用 AI 与通用智能，展示 AI 的能力、完成任务的过程和核心能力。'
 uri='data:image/png;base64,'+base64.b64encode(png).decode()
 svg=(f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
      f'viewBox="0 0 {width} {height}" role="img" aria-labelledby="ttl desc">'
      f'<title id="ttl">{e(title)}</title><desc id="desc">{e(lead)}</desc>'
      f'<image width="{width}" height="{height}" href="{uri}"/></svg>')
 P('plate0.svg').write_text(svg)
 return dict(title=title,lead=lead,zones=[],width=width,height=height)

def component_zone(x, y, width, height, key, title, description, topic=None, exhibit=None):
 hit(x,y,width,height,key,title,description)
 if topic: zones[-1]['topic']=topic
 if exhibit: zones[-1]['exhibit']=exhibit

def text_rows(x,y,lines,size,width,step=31,color=ink):
 for i,text in enumerate(lines):
  label(x,y+i*step,text,size,color,500,limit=width)

# Diagram ink is consistent across the three lenses: navy for orchestration,
# blue for model decisions, green for inputs, and amber for tool execution.
navy='#163653'; cobalt='#1958a3'; pine='#17685b'; copper='#995014'
sheet='#f6f9fc'; rule='#ccd9e3'

def open_mark(x,y,color):
 parts.append(f'<circle cx="{x}" cy="{y}" r="10" fill="none" stroke="{color}" stroke-width="1.3"/>')
 path(f'M{x-4} {y}h8M{x} {y-4}v8',color,1.4)

def wire(points,color,head):
 path(points,color,2.6)
 x,y,d=head
 tip(x,y,d,color,9)

def architecture():
 # Human handoff on the left, the agent in the middle, its two expandable
 # areas of work on the right. Each child has one hotspot in both layouts.
 rect(324,135,471,572,'#f1f6fb','#b0c4d7',20,1.8)
 icon(345,158,'layers',navy,30)
 label(386,183,'Agent',31,navy,735)
 label(491,182,'通勤广告助手',23,navy,600)
 open_mark(765,170,'#638296')
 component_zone(340,145,440,51,'agent','Agent · 通勤广告助手','围绕一单广告，组织模型、项目资料和工具，依据结果继续或交回给人。',exhibit='agentOverview')

 for y,height,ic,title,lines,foot,ex in [
   (236,169,'user','用户入口',['“找个装包镜头，','  付费前先问我。”'],'输入层 · 需求与附件','entryOverview'),
   (481,178,'file','审批与交付',['编导决定是否付费。','剪辑收分镜表和字幕。'],'CSV  /  SRT','approvalDelivery')]:
  rect(34,y,219,height,w,'#afc2d1',13)
  icon(48,y+16,ic,navy,26)
  label(84,y+39,title,23,navy,690,limit=143)
  open_mark(234,y+21,'#7890a3')
  text_rows(49,y+82,lines,18.5,188,28)
  label(49,y+height-17,foot,18,cobalt,610,limit=180)
  component_zone(34,y,219,height,'entry',title,' '.join(lines)+' '+foot,exhibit=ex)

 wire('M254 349H281Q290 349 290 358V450Q290 459 299 459H345',cobalt,(345,459,'r'))
 mid(288,337,'交任务',17,cobalt,640,70)
 wire('M345 526H294Q285 526 285 535V573Q285 582 276 582H254',cobalt,(254,582,'l'))
 tip(345,526,'r',cobalt,9)
 mid(289,513,'确认 / 交稿',15,cobalt,620,90)

 rect(345,204,429,95,w,'#90b1cf',12)
 icon(361,220,'brain',cobalt,31)
 label(407,245,'模型',27,cobalt,700)
 label(497,243,'推理与规划',20,cobalt,580)
 label(364,277,'理解目标，拟稿或提出下一步工具请求。',19,ink,520,limit=390)
 open_mark(751,227,'#6385a2')
 component_zone(345,204,429,95,'model','模型 · 推理与规划','接收本轮输入，返回文稿、澄清问题或带参数的工具调用请求。',exhibit='modelReply')
 arrow(378,352,378,302,cobalt)
 label(391,334,'本轮输入',18,cobalt,630,limit=137)
 arrow(545,302,545,352,cobalt)
 label(557,334,'文稿或调用请求',18,cobalt,630,limit=188)
 rect(345,355,429,215,navy,navy,13)
 icon(360,368,'settings','#d6e9f5',28)
 label(398,392,'Harness',29,w,720)
 label(547,391,'运行控制层',21,'#dbeaf5',570)
 open_mark(750,378,'#bad2e2')
 component_zone(349,357,419,45,'runtime','Harness · 运行与控制','看上下文组装、模型调用、执行调度、状态与停止条件。',exhibit='harnessOverview')
 for i,t in enumerate(('组装输入','调度执行','评估回执')):
  x=359+i*139
  rect(x,411,121,39,'#274b65','#7994a6',7,1)
  mid(x+60,437,t,19,w,650,112)
  if i<2:arrow(x+122,431,x+137,431,'#b8dde4')
 wire('M698 451v12q0 7 -7 7H427q-7 0 -7 -7v-12','#91e2cd',(420,451,'u'))
 rect(478,457,169,25,navy,r=2)
 mid(562,476,'带回结果再判断',18,'#b0eddb',650,162)
 label(363,508,'达标就交付，缺审批先停下。',18,'#f3f7fa',560,limit=389)
 rect(359,522,401,37,'#e4f3f7',r=7)
 mid(559,548,'▶　演示两轮执行与审批',20,navy,685,366)
 component_zone(349,404,419,162,'agent','演示两轮执行与审批','播放或逐步查看模型怎样从八秒计划走到六秒镜头，模拟编导确认后交稿。',exhibit='loopDemo')
 arrow(559,573,559,604,'#748ca1',True)
 rect(345,607,429,78,'#e5edf4',r=9)
 label(362,639,'本单状态',21,navy,660)
 label(362,666,'按任务号保存选稿、审批和调用记录',18,muted,520,limit=384)
 open_mark(750,630,'#7690a3')
 component_zone(345,607,429,78,'context','本单状态','持久保存任务进展，恢复时按号查回，再选取本轮需要的信息。',exhibit='stateOverview')

 wire('M897 282H843Q833 282 833 292V434Q833 444 823 444H776',pine,(775,444,'l'))
 mid(849,268,'组装',18,pine,630,80)
 wire('M775 483H897',copper,(897,483,'r'))
 mid(849,471,'调用',17.5,copper,640,72)
 wire('M897 620H841Q831 620 831 610V546Q831 536 821 536H776',copper,(775,536,'l'))
 mid(859,607,'回执',17.5,copper,640,80)

 # Both the slide and the portrait view use the same parent, child and example.
 def child(x,y,width,height,title,example,key,ex,parent,row=None):
  component_zone(x,y,width,height,key,title,example,exhibit=ex)
  zones[-1]['parent']=parent
  if row:zones[-1]['row']=row

 rect(899,132,667,299,'#eff7f3','#b3cfc3',13)
 icon(917,146,'layers',pine,28)
 label(959,170,'上下文工程',26,pine,710)
 label(1128,169,'上下文层 · 组装本轮模型输入',19,pine,520,limit=373)
 open_mark(1541,156,'#769e90')
 component_zone(908,136,646,46,'context','上下文工程','本轮传给模型的指令、事实、方法、工具描述和执行历史。',exhibit='sourcesContext')
 rect(913,184,639,236,w,'#c4d8cf',8,1)
 path('M1231 191v221','#d5e3dc',1.2)
 for y in (243,302,361):path(f'M924 {y}h617','#d5e3dc',1.1)
 inputs=[
  ('系统提示词','按本款资料写，付费前须审批。','context','systemPrompt'),
  ('用户提示词与附件','B 款杯图、15 秒、要装包镜头。','entry','userPrompt'),
  ('会话历史与本单进度','本单已选 B 款，第二镜预留 8 秒。','context','historyContext'),
  ('记忆','获准保存的偏好：口播要短。','context','memoryOverview'),
  ('知识库检索片段','B 款容量 350 mL，附规格出处。','knowledge','knowledgeOverview'),
  ('Skill 描述','写分镜、配字幕 · 查看文件组成','skill','skillStructure'),
  ('工具描述','search_assets（项目、关键词）','tool','toolDefinition'),
  ('上一轮工具结果','查过才有：017 可预览，共 6 秒。','context','requestTwo')]
 for i,(title,example,key,ex) in enumerate(inputs):
  x=914+i%2*319
  y=184+i//2*59
  label(x+12,y+24,title,19.8,pine,670,limit=274)
  label(x+12,y+47,example,17.1,muted,500,limit=297)
  child(x,y,317,58,title,example,key,ex,'sourcesContext')

 rect(899,443,667,264,'#fcf5e9','#d9b990',13)
 icon(917,456,'tool',copper,28)
 label(959,480,'具体执行',26,copper,710)
 label(1128,479,'工具层 · 从调用请求到执行回执',19,copper,530,limit=375)
 open_mark(1541,466,'#aa895d')
 component_zone(908,446,646,47,'tool','具体执行','从模型的调用请求，到程序校验、实际运行和回执。',exhibit='toolsOverview')
 rect(913,494,639,164,w,'#e0cfb7',8,1)
 for y in (526,575,624):path(f'M924 {y}h617','#e9ded0',1.1)
 path('M1022 502v148','#e9ded0',1.1)
 path('M1288 531v86','#e9ded0',1.1)
 exec_rows=[
  (494,32,'执行前',[('参数、权限与费用审批','本单可搜素材，付费待批。','executeLoop')]),
  (526,49,'在哪里跑',[('本地函数或脚本','读镜头时长、写字幕文件。','localTool'),('远端业务服务','在服务器按项目查素材。','apiTool')]),
  (575,49,'怎样接入',[('直接调用','宿主调函数或业务 API。','directTool'),('通过 MCP 接入','客户端发现并请求工具。','mcpTool')]),
  (624,34,'执行后',[('返回回执、错误或文件引用','017 可预览，6 秒。','toolReceipt')])]
 for y,h,row,items in exec_rows:
  label(928,y+h/2+7,row,18.5,copper,660,limit=89)
  for i,(title,example,ex) in enumerate(items):
   x=1025+i*266
   if len(items)==1:
    label(x+12,y+h/2+7,title,19,ink,625,limit=268)
    label(1300,y+h/2+7,example,16.7,muted,500,limit=241)
    width=524
   else:
    label(x+12,y+22,title,18.6,ink,660,limit=249)
    label(x+12,y+43,example,16.7,muted,500,limit=247)
    width=261
   child(x,y,width,h,title,example,'tool',ex,'toolsOverview',row)
 for x,t,ex,d in [(914,'Tool 实例 · 读文件与导出','toolExamples','从读分镜模板、探测时长到写出剪辑可用的文件。'),
                   (1235,'MCP 实例 · 查镜头时长','mcpExamples','给出镜头编号，看工作台怎样通过 MCP 从媒体服务查回时长。')]:
  rect(x,665,316,33,'#fffaf1','#d1b58b',6,1)
  label(x+10,688,t,17.5,copper,660,limit=283)
  open_mark(x+299,681,'#9c805c')
  component_zone(x,663,316,38,'tool',t,d,exhibit=ex)

 for x,ic,title,detail,key,ex in [
   (34,'server','执行环境','文件存放位置、脚本运行环境、可用权限','runtime','environmentOverview'),
   (811,'check','日志与评估','按任务号核对工具回执、费用和交付质量','gov','traceOverview')]:
  rect(x,726,755,58,'#f5f7f9','#d1dde4',8)
  icon(x+17,742,ic,navy,25)
  label(x+54,763,title,21,navy,680)
  label(x+201,763,detail,18,muted,530,limit=507)
  open_mark(x+728,754,'#7690a2')
  component_zone(x,726,755,58,key,title,detail,exhibit=ex)

def concepts():
 # Each panel depicts an artifact the audience can inspect, using one request.
 rect(34,130,1532,80,'#eaf1f7',r=12)
 icon(55,151,'user',navy,33)
 label(102,180,'编导',22,navy,690)
 label(183,180,'“按团队方法排个分镜，再查查装包镜头有几秒。”',26,ink,580,limit=824)
 path('M1006 148v44','#afc3d2',1.3)
 label(1042,178,'先看方法，再看时长从哪里来。',21,navy,540,limit=477)
 panels=[
  (34,pine,'#f0f7f4','book','Skill','一份可以复用的团队方法','技能目录、模板与脚本','skill','skillIntro'),
  (551,cobalt,'#f0f5fc','tool','MCP','工作台连接外部服务的一种协议','工具描述、调用与回执','tool','mcpIntro'),
  (1068,copper,'#fcf6ed','plug','插件','安装到工作台的一组扩展','插件清单与两种安装结果','plugin','pluginIntro')]
 for x,c,wash,ic,title,subtitle,detail,key,ex in panels:
  rect(x,238,498,521,w,'#c2cfda',14)
  rect(x+1,239,496,109,wash,r=13)
  icon(x+22,260,ic,c,30)
  label(x+64,287,title,34,c,740)
  label(x+22,327,subtitle,21,ink,620,limit=454)
  path(f'M{x+18} 348h462',rule,1)
  path(f'M{x+20} 684h458',rule,1)
  label(x+22,729,detail,19,c,660,limit=415)
  open_mark(x+461,721,c)
  component_zone(x,238,498,521,key,title,subtitle+'。点开查看'+detail+'。',exhibit=ex)
 # Skill: show the real teaching bundle and the effect of reading its contents.
 icon(58,372,'folder',pine,30)
 label(101,397,'commute-ad/',25,navy,680,limit=410)
 path('M75 406v122M75 444h23M75 487h23M75 528h23','#97b8ab',2)
 for y,f,d in [(451,'SKILL.md','交稿步骤'),(494,'assets/shots.csv','分镜模板'),(537,'scripts/build.py','导出脚本')]:
  label(109,y,f,21,ink,620,limit=243)
  label(497,y,d,19,pine,550,'end',115)
 label(56,598,'模型读说明，按团队格式排三镜。',21,ink,590,limit=451)
 label(56,641,'脚本获准运行后，写出 CSV 和 SRT。',19,muted,520,limit=451)
 # MCP: show the host, the remote service and the direction of an actual request.
 for xx,h in [(576,'MCP 客户端'),(858,'MCP 服务端')]:
  rect(xx,374,163,54,'#edf3fb','#b7c9db',8)
  mid(xx+81,409,h,20,cobalt,660,151)
 arrow(745,391,850,391,cobalt);arrow(850,413,745,413,cobalt)
 label(575,475,'请求',18,cobalt,660)
 label(647,475,'probe_clip（CLIP-017）',20,ink,600,limit=354)
 label(575,524,'回执',18,cobalt,660)
 label(647,524,'CLIP-017 · 6 秒',20,ink,600,limit=358)
 label(573,598,'服务端读取镜头时长，客户端接回结果。',21,ink,590,limit=451)
 label(573,641,'工作台把回执交给模型，模型再答复剪辑。',19,muted,520,limit=452)
 # Plugin: the package is its own object, not a third way of searching.
 rect(1091,369,452,175,'#fcf8f1','#d9c6ac',10)
 icon(1106,383,'folder',copper,27)
 label(1145,407,'选片插件包 · 清单示意',22,copper,670)
 path('M1108 423h417','#ded3c0',1.2)
 label(1109,460,'选片 Skill',21,ink,660)
 label(1395,460,'随包提供',18,copper,580,limit=119)
 label(1109,511,'素材服务连接配置',21,ink,660)
 label(1395,511,'按需加入',18,copper,580,limit=119)
 label(1089,594,'只装方法：评你交来的候选。',21,ink,590,limit=452)
 label(1089,638,'加上 MCP 且获授权：还能搜索和预览。',19,muted,520,limit=453)

def action_flow():
 # The upper pair preserves the user's words before the optional rewrite.
 for x,width,head,body,key,ex in [
  (34,733,'用户说一句话','“给 B 款做 15 秒分镜，找个装包镜头，付费前问我。”','entry','intentInput'),
  (833,733,'识别意图，按需改写','交付 15 秒分镜，搜索装包候选，费用交编导确认。','agent','intentRewrite')]:
  rect(x,130,width,93,'#f0f4f8','#c5d3dd',11)
  label(x+21,166,head,22,navy,690)
  label(x+21,203,body,20,ink,520,limit=width-44)
  open_mark(x+width-23,154,'#7992a8')
  component_zone(x,130,width,93,key,head,body,exhibit=ex)
 arrow(773,176,826,176,navy)
 wire('M1200 224v15q0 8 -8 8H214q-9 0 -9 9v23',navy,(205,279,'d'))
 # These are the concrete events of this one search, not obligatory agent stages.
 stages=[
  (49,'组装上下文',['合入本单要求、规格出处、','技能简介和可用工具。'],'context','requestOne',navy,'#eef3f7'),
  (435,'模型推理与拆解',['先核规格、拟开头，','再决定怎样找镜头。'],'model','planChoices',cobalt,'#eef4fb'),
  (821,'按需加载 Skill',['读取分镜规则，再调模型，','形成具体的搜索请求。'],'skill','skillIntro',pine,'#eef7f3'),
  (1207,'执行工具请求',['程序验权后查素材。','返回 017，时长 6 秒。'],'tool','executeLoop',copper,'#fcf6ed')]
 for i,(x,head,lines,key,ex,c,wash) in enumerate(stages):
  rect(x,283,350,163,wash,'#bbccd7',12)
  icon(x+18,304,['layers','brain','book','tool'][i],c,28)
  label(x+59,329,head,23,c,700,limit=261)
  text_rows(x+18,375,lines,20,312,32)
  open_mark(x+326,309,c)
  component_zone(x,283,350,163,key,head,''.join(lines),exhibit=ex)
  if i<3:arrow(x+353,364,x+382,364,navy)
 # Evaluate after the tool has returned, with three explicit next states.
 wire('M1382 449v39',copper,(1382,488,'d'))
 rect(49,490,1508,103,navy,r=12)
 icon(70,519,'check','#d5e5ec',32)
 label(115,551,'评估本轮结果',26,w,700,limit=305)
 path('M380 511v60','#6c849a',1.4)
 label(408,532,'原分镜要 8 秒，候选只有 6 秒。',23,w,650,limit=1079)
 label(408,566,'程序可核时长，模型可建议改稿，是否采用由编导决定。',20,'#d4e3ee',520,limit=1080)
 open_mark(1530,517,'#acc2d3')
 component_zone(49,490,1508,103,'agent','评估结果','对照原计划和素材时长，判断继续、暂停还是交付。',exhibit='evaluateLoop')
 path('M802 595v40M301 636h1002',navy,2)
 for xx in (301,802,1303):arrow(xx,637,xx,657,navy)
 ends=[
  ('继续一轮','把 6 秒回执加入上下文，再找或改稿。','requestTwo',cobalt),
  ('暂停等人','缺审批或要选稿，保存本单等编导答复。','decision',copper),
  ('交付并结束','编导确认后，剪辑拿到分镜表和字幕。','handover',pine)]
 for i,(head,d,ex,c) in enumerate(ends):
  x=49+506*i
  rect(x,660,496,100,w,'#bdccd6',10)
  label(x+17,698,head,22,c,690)
  label(x+17,738,d,19,ink,510,limit=461)
  open_mark(x+471,684,c)
  component_zone(x,660,496,100,'agent',head,d,exhibit=ex)
 wire('M48 710H31q-10 0 -10 -10V378q0 -11 11 -11h15',cobalt,(47,367,'r'))

# The last three gallery pictures use the architecture, file comparison and
# "only change the opening" example from 星邦AI架构与工具示例.pdf. Keep the
# course's own 350 mL product throughout, including the two simulated receipts.
skill_ink,rag_ink,tool_ink,model_ink='#653abe','#007969','#b54a0d','#2356ae'
deep_blue='#112f52'

def shared_capabilities():
 # An application can call a service directly. Only multi-step tasks need the loop.
 rect(34,91,874,109,w,'#b5c9dd',14)
 rect(930,91,636,109,w,'#b5c9dd',14)
 label(57,155,'业务系统',26,navy,700,limit=132)
 path('M205 111v69M1102 111v69','#c4d5e4',1.5)
 for x,title,job in [(314,'星邦 AI','生成商品图'),(539,'投放系统','查询计划消耗'),(784,'短剧工具','拆解剧情和镜头')]:
  mid(x,135,title,26,ink,700,204)
  mid(x,174,job,21,muted,480,204)
 label(953,155,'AI 工作台',26,navy,700,limit=140)
 mid(1333,135,'豆包工作、WorkBuddy、Codex',24,ink,660,430)
 mid(1333,174,'编导交代目标，附上商品资料',21,muted,490,430)
 arrow(427,201,427,254,muted)
 label(443,234,'多步任务交给 Agent',19,muted,600,315)
 arrow(1009,201,1009,254,muted)
 label(1025,234,'在工作台中运行',19,muted,600,256)
 path('M95 201V540','#64809e',2.2,'6 7')
 tip(95,542,'d','#64809e')
 rect(21,316,148,99,w,r=0)
 for i,t in enumerate(['业务系统','也可直接','调用底座']):
  mid(95,342+i*31,t,20,muted,630,133)
 # Shared Agent task with a separate local Tool branch.
 rect(181,262,940,238,w,'#abc3da',15)
 rect(181,262,940,90,deep_blue,r=14)
 rect(181,302,940,50,deep_blue,r=0)
 label(207,315,'Agent 智能体',29,w,710,limit=206)
 path('M423 282v49','#7996b1',1.4)
 for i,t in enumerate(['理解目标','规划步骤','调用工具','核验结果']):
  x=513+i*171
  mid(x,301,t,23,w,680,135)
  if i<3:arrow(x+59,293,x+110,293,'#b5d5f4')
 path('M1026 311v16H684v-16','#b5d5f4',1.8)
 tip(684,311,'u','#b5d5f4',8)
 rect(759,311,191,32,deep_blue,r=0)
 mid(854,334,'不达标就调整计划',19,'#e3effe',510,183)
 path('M640 373v103','#c7d8e9',1.6)
 for x,heading,rows in [
  (208,'框架与运行时',['模型提出下一步。运行时检查权限，','执行获准的操作，记下结果。']),
  (671,'上下文管理',['把这轮指令和上一轮的结果放在一起，','比如“只改开场”和原稿的文档 ID。'])]:
  label(x,395,heading,25,ink,700,limit=408)
  text_rows(x,436,rows,21,420,34)
 arrow(1126,322,1204,322)
 mid(1165,307,'调用',19,muted,630,72)
 arrow(1204,421,1126,421)
 mid(1165,452,'返回',19,muted,630,72)
 rect(1210,262,356,238,'#f0f6fc','#b1cce4',14)
 icon(1235,287,'folder',cobalt,36)
 label(1284,314,'本地工具（Tool）',25,navy,680,limit=270)
 label(1236,357,'在获准的目录里操作文件',21,muted,520,limit=312)
 path('M1234 381h306','#b1cce4',1.5)
 for i,t in enumerate(['新建「通勤杯脚本.md」','改写第一句，读回核对']):
  icon(1236,399+i*47,['file','check'][i],cobalt,27)
  label(1279,421+i*47,t,21,navy,620,limit=277)
 arrow(510,504,510,544,muted)
 arrow(820,544,820,504,muted)
 mid(665,532,'按需调用，带回结果',20,muted,600,280)
 label(35,578,'星邦 AI 底座',30,deep_blue,710,limit=212)
 label(250,577,'各入口按权限共享，工作台也能使用自带模型。',21,muted,500,limit=775)
 path('M848 566h716','#c3d4e5',1.5)
 # The four colors follow the same roles in the two-round example.
 services=[
  (skill_ink,'layers','SkillBox','技能库','脚本按什么格式写？','取团队的三段式模板。'),
  (rag_ink,'book','AssetHub','RAG 知识库','容量的依据在哪？','检索商品规格原文。'),
  (tool_ink,'plug','xbentry','MCP 能力网关','能把稿子存到飞书吗？','核验授权，再调用文档工具。'),
  (model_ink,'model','exec-gateway','模型中转站','哪个模型写了初稿？','按请求查模型、用量和费用。')]
 for i,(color,symbol,system,role,question,answer) in enumerate(services):
  x=34+388*i
  rect(x,600,368,177,w,'#bfcede',13)
  rect(x,600,368,83,color,r=12)
  rect(x,653,368,30,color,r=0)
  label(x+20,636,system,29,w,720,limit=272)
  label(x+20,667,role,20,w,530,limit=259)
  icon(x+289,616,symbol,w,50)
  label(x+20,721,question,22,ink,650,limit=327)
  label(x+20,755,answer,21,muted,500,limit=327)

def file_comparison():
 # This is one request and two independent destinations, not two sequential saves.
 rect(34,96,1532,77,'#edf3fa',r=11)
 icon(57,118,'user',navy,34)
 label(108,145,'编导',24,navy,720,limit=90)
 label(210,145,'“给 350 mL 通勤杯写一条 15 秒广告。第一句就问‘喝水了吗？’”',25,ink,560,limit=1254)
 for i,(color,wash,symbol,method,steps,handle,edit) in enumerate([
  (cobalt,'#edf4fc','folder','存到本地文件','Agent  →  内置文件工具  →  项目目录','项目 / 通勤杯脚本.md','按原路径打开文件，只替换第一行'),
  (tool_ink,'#fff2e6','file','通过 MCP 存到飞书','Agent  →  MCP 客户端  →  MCP 服务  →  飞书','通勤杯脚本     ·     文档 ID  D17','用同一个文档 ID 定位原稿，只替换开场段落')]):
  x=34+i*776
  mid(x+378,225,method,30,color,720,708)
  mid(x+378,268,steps,22,muted,570,716)
  for row in range(2):
   y=295+row*233
   rect(x,y,756,139,w,'#b9ccdf',12)
   rect(x+1,y+1,754,51,wash,r=11)
   rect(x+1,y+34,754,18,wash,r=0)
   icon(x+21,y+10,symbol,color,30)
   label(x+66,y+35,handle,23,navy,670,limit=539)
   label(x+730,y+35,'改稿后' if row else '初稿',21,color,620,'end',126)
   label(x+24,y+105,'开场',22,muted,560,limit=74)
   if row:rect(x+90,y+72,218,48,'#d6f4e8',r=8)
   label(x+102,y+105,'出门带杯了吗？' if row else '喝水了吗？',27,rag_ink if row else ink,690,limit=269)
   path(f'M{x+362} {y+76}v40M{x+544} {y+76}v40','#c4d4e5',1.4)
   for offset,name,value in [(383,'时长','15 秒'),(565,'容量','350 mL')]:
    label(x+offset,y+104,name,20,muted,480,limit=55)
    label(x+offset+59,y+104,value,23,ink,650,limit=115)
  arrow(x+44,441,x+44,520,color)
  label(x+74,490,edit,22,color,630,limit=664)
 icon(36,694,'check',rag_ink,33)
 label(83,720,'读回核验',24,rag_ink,700,limit=141)
 label(236,720,'编导只要求改开场。工具读回原稿，确认路径或文档 ID、时长和容量都没变。',23,ink,540,limit=1290)
 path('M35 743h1530','#c4d4e5',1.4)
 label(35,779,'“本地”说的是工具在哪里运行。MCP 规定工作台怎样与工具服务通信，服务可以在本机，也可以在远端。',20,muted,480,limit=1515)

def script_revision():
 rounds=[
  ('第一轮','创建脚本','“按团队模板和商品资料，写一条 15 秒的通勤杯广告，存到飞书。”',[
   (skill_ink,'从 SkillBox 取模板','按团队模板，把 15 秒分给','开场、展示和收尾。'),
   (rag_ink,'知识库查规格','检索本款商品规格表，','找到容量 350 mL 的原文。'),
   (model_ink,'模型写初稿','通过模型中转站提交要求、','模板和规格，拿到初稿。'),
   (tool_ink,'飞书工具存稿','通过 MCP 调用文档工具，','拿到链接和文档 ID D17。')]),
  ('第二轮','修改原稿','“开场改成‘出门带杯了吗？’，其他内容保持不变。”',[
   (muted,'找回上轮记录','把新要求和上轮保存的','文档 ID D17 一起交给模型。'),
   (tool_ink,'读原文','用文档工具打开 D17，','找到“喝水了吗？”所在段落。'),
   (model_ink,'只替换开场','模型给出新句子，','文档工具只改指定段落。'),
   (rag_ink,'读回，交编导复核','重读 D17，确认只改了开场。','编导确认后，把原链接交给剪辑。')])]
 for j,(which,task,request,steps) in enumerate(rounds):
  y=[96,455][j]
  rect(34,y,1532,77,'#ecf3fb','#c7d8ea',11)
  label(59,y+49,which,26,navy,730,limit=110)
  label(178,y+49,task,26,navy,720,limit=153)
  path(f'M342 {y+16}v45','#adbed4',1.7)
  label(371,y+49,request,24,ink,560,limit=1155)
  icon(1493,y+18,'file' if not j else 'history',cobalt,40)
  for i,(color,step,a,b) in enumerate(steps):
   x=38+389*i
   rect(x,y+112,36,36,color,r=18)
   mid(x+18,y+138,str(i+1),22,w,700,29)
   label(x+50,y+139,step,25,color,700,limit=278)
   text_rows(x,y+190,[a,b],22,359,35)
   if i!=3:arrow(x+309,y+130,x+365,y+130,'#7c94ae')
 rect(34,361,1532,72,deep_blue,r=11)
 icon(56,379,'memory','#d8e9ff',36)
 label(108,406,'任务记录',26,w,670,limit=163)
 path('M286 378v38','#8ea4bd',1.6)
 for x,caption,val in [(342,'原开场','喝水了吗？'),(680,'时长','15 秒'),(922,'容量','350 mL'),(1235,'文档 ID','D17')]:
  label(x,406,caption,22,'#ccdff7',540,limit=110)
  label(x+109,407,val,27,w,710,limit=253)
 path('M35 716h1530','#c3d4e5',1.5)
 icon(37,741,'user',navy,34)
 label(87,768,'如果没保存文档 ID，又找到了几份同名稿，先让编导选定原稿。',24,navy,670,limit=1440)

# Each picture shows one result. Source and file details open on demand.
def picture_source(title,url):
 path('M34 716h1532',rule,1.5)
 label(36,765,'出处 · '+title+' ↗',21,muted,520,limit=610)
 hit(30,720,360,74,'source',title,'')
 zones[-1]['source']=url

def skill_picture():
 c=skill_ink
 icon(45,150,'folder',c,51)
 label(111,189,'commute-ad/',38,c,715,limit=410)
 path('M71 207V567M71 285h47M71 428h47M71 567h47','#ac9fd3',3)
 for j,(name,ico,line1) in enumerate([
  ('SKILL.md','file','说明先核实什么、怎么写'),
  ('assets/shots.csv','layers','模板规定每个镜头的时长'),
  ('scripts/build.py','code','程序批量生成分镜和字幕')]):
  y=285+j*141
  rect(118,y-56,442,112,'#f7f5fd','#d7ceee',14)
  icon(138,y-37,ico,c,34)
  label(187,y-8,name,28,c,680,limit=320)
  open_mark(531,y-19,c)
  label(144,y+32,line1,23,ink,520,limit=392)
  hit(118,y-56,442,112,'file',name,line1)
 arrow(581,396,670,396,c)
 mid(626,373,'出稿',23,c,635,95)
 label(697,136,'15 秒通勤杯广告',30,ink,710,limit=420)
 label(1561,135,'分镜示例   /   A1-B1',22,muted,570,'end',350)
 parts.append('<clipPath id="shots"><rect x="697" y="162" width="864" height="398" rx="12"/></clipPath>')
 parts.append(f'<image x="697" y="162" width="864" height="398" href="{storyboard}" clip-path="url(#shots)" preserveAspectRatio="xMidYMid slice"/>')
 for i,(stage,seconds,action) in enumerate([
  ('开场','0–3 秒','从钥匙旁拿起杯子'),
  ('展示','3–11 秒','把杯子放进包侧袋'),
  ('收尾','11–15 秒','到工位，先喝口水')]):
  x=698+i*288
  path(f'M{x} 580h281',c,3)
  label(x+4,619,stage,26,c,710,limit=84)
  label(x+267,618,seconds,21,muted,570,'end',147)
  label(x+4,662,action,24,ink,520,limit=275)
 open_mark(1536,650,c)
 hit(691,102,875,593,'output','分镜表与字幕','查看 A1-B1 原稿')
 picture_source('Agent Skills 规范','https://agentskills.io/specification')
 label(1562,765,'点文件看原文，点画面下载分镜和字幕',21,c,610,'end',755)

def mcp_picture():
 c=tool_ink
 # Client, tool and backing system are deliberately separate.
 for x,ic,name in [(45,'monitor','AI 工作台'),(584,'plug','MCP 服务端'),(1123,'chart','投放系统')]:
  icon(x,145,ic,navy,43)
  label(x+60,182,name,32,navy,710,limit=372)
 rect(41,216,420,338,sheet,rule,17)
 label(74,272,'编导问',23,muted,610)
 label(74,335,'“昨天哪条广告',34,ink,690,limit=365)
 label(74,387,'  花的钱最多？”',34,ink,690,limit=365)
 path('M74 433h352',rule)
 label(74,488,'客户端发起工具调用',25,c,650,limit=333)
 open_mark(429,480,c)
 hit(41,216,420,338,'query','广告消耗查询','查看请求和回执')
 rect(580,216,420,338,'#fff8ef','#e7c8ab',17)
 icon(614,252,'shield',c,41)
 label(672,284,'核对读取权限',28,c,710,limit=278)
 open_mark(967,273,c)
 path('M634 307v49',c,2)
 tip(634,359,'d',c)
 icon(614,380,'search',c,41)
 label(672,413,'调用查询工具',28,c,710,limit=286)
 label(614,485,'按昨日消耗从高到低排',25,ink,540,limit=365)
 hit(580,216,420,338,'access','没有权限时的结果','对照授权和未授权')
 for x,t in [(476,'请求'),(1015,'查询')]:
  mid(x+44,308,t,22,c,630,95)
  arrow(x,332,x+89,332,c)
  arrow(x+89,433,x,433,navy)
  mid(x+44,473,'返回',22,navy,630,95)
 rect(1120,216,445,338,w,rule,17)
 label(1150,271,'昨日消耗',23,muted,600)
 label(1534,271,'元',22,muted,520,'end',50)
 for j,(ad,val,width) in enumerate([('A17','3,280',215),('A08','2,140',140),('A31','980',64)]):
  y=334+j*79
  color=c if not j else muted
  label(1150,y,ad,26,color,680,limit=65)
  rect(1228,y-24,width,27,c if not j else '#afc4d4',r=4)
  label(1534,y,val,26,color,690,'end',85)
 rect(41,587,1524,94,deep_blue,r=14)
 icon(70,615,'message','#a7d5ff',39)
 label(134,644,'助手回答',26,'#cee4ff',660,limit=150)
 label(314,645,'A17 昨天消耗最高，花了 3,280 元。',30,w,700,limit=725)
 path('M1026 610v48','#7090af',1.4)
 label(1120,644,'要评估效果，还得看转化数据。',24,w,530,limit=465)
 rect(1150,726,416,65,'#fff4e8',r=11)
 label(1171,766,'存脚本时，本地和飞书有何区别？',22,c,660,limit=346)
 arrow(1517,758,1546,758,c)
 hit(1150,726,416,65,'comparison','本地与飞书','比较两种工具')
 zones[-1]['page']='tools'
 hit(1120,216,445,338,'query','投放数据','查看昨日消耗排名')
 mid(754,765,'MCP 约定了工作台怎样调用工具、接收结果。',22,c,610,690)
 picture_source('MCP 架构说明','https://modelcontextprotocol.io/docs/learn/architecture')

def rag_picture():
 c=rag_ink
 for x,ic,t in [(53,'db','资料入库'),(563,'search','检索原文'),(1093,'message','引用后作答')]:
  icon(x,151,ic,c,41)
  label(x+56,185,t,31,c,710,limit=336)
 for x in [436,966]:arrow(x,389,x+94,389,c)
 # The returned row keeps its original document and row number.
 for i,(name,caption,ico) in enumerate([
   ('B 款规格表','商品负责人上传','file'),('旧款广告','编导上传','video'),('通勤场景照片','设计上传','image')]):
  y=229+i*125
  rect(48,y,355,104,'#edfaf6' if not i else sheet,'#9acfc1' if not i else rule,12)
  icon(71,y+31,ico,c if not i else muted,39)
  label(132,y+43,name,26,ink,670,limit=248)
  label(132,y+79,caption,21,muted,530,limit=246)
 rect(561,229,386,357,w,'#a3cfc6',14,2)
 label(590,280,'B 款规格表',28,ink,710,limit=296)
 open_mark(915,269,c)
 label(590,325,'第 1 行',22,muted,560,limit=230)
 rect(580,350,347,91,'#d5f6e9',r=6)
 label(600,407,'容量',26,c,610,limit=90)
 label(898,407,'350 mL',37,c,730,'end',193)
 label(595,501,'保温时长',24,muted,530,limit=134)
 label(900,501,'未标注',24,muted,620,'end',152)
 hit(561,229,386,357,'spec','B 款规格表','核对引用位置')
 rect(1095,229,456,357,'#f0faf6','#a3cfc6',16)
 label(1126,281,'可以写进脚本',23,c,635,limit=340)
 label(1126,353,'“这杯水，350 毫升，',31,ink,690,limit=405)
 label(1126,404,'  带在路上。”',31,ink,690,limit=405)
 path('M1126 464h388','#abcfc5',1.6)
 icon(1126,499,'file',c,30)
 label(1168,523,'依据为 B 款规格表第 1 行',22,c,600,limit=346)
 hit(1095,229,456,357,'spec','脚本的引用依据','核对原文')
 rect(48,610,1503,78,'#fff6ed',r=12)
 icon(75,630,'history',tool_ink,36)
 label(130,658,'旧广告写过“保温 12 小时”，能用在 B 款上吗？',25,tool_ink,690,limit=828)
 label(941,658,'新款规格表没写，先请商品负责人核实。',24,ink,610,limit=520)
 open_mark(1515,650,tool_ink)
 hit(48,610,1503,78,'old','旧广告里的保温说法','查看没有依据时的回答')
 hit(48,229,355,104,'spec','入库资料','查看资料')
 hit(48,354,355,104,'old','旧广告原文','查看旧款的说法')
 picture_source('RAG 论文 · Lewis 等','https://arxiv.org/abs/2005.11401')
 label(1560,765,'知识库存资料，RAG 让模型先查资料再回答。',22,c,620,'end',810)

def task_picture():
 rect(35,105,1530,100,deep_blue,r=16)
 icon(64,135,'user','#bbdcff',38)
 label(120,164,'编导',26,'#cee3ff',680,limit=88)
 label(234,165,'“参考昨天消耗最高的广告开头，按团队模板写三条通勤杯脚本，存到飞书。”',28,w,650,limit=1280)
 # A single connected path snakes from the query to the human decision.
 for x in (494,1034):
  arrow(x,346,x+72,346,muted)
  arrow(x+72,588,x,588,muted)
 arrow(1320,443,1320,491,muted)
 for i,(x,y,color,ic,role,title,proof) in enumerate([
   (35,248,tool_ink,'chart','MCP','查投放','A17 昨日消耗 3,280 元'),
   (575,248,rag_ink,'book','知识库','核规格','B 款规格表写明 350 mL'),
   (1115,248,skill_ink,'layers','Skill','套模板','开场、展示、收尾，共 15 秒'),
   (1115,498,model_ink,'brain','大模型','写三稿','从三个不同的生活动作开场'),
   (575,498,tool_ink,'cloud','MCP','存飞书','三条草稿存入同一份文档 D17'),
   (35,498,navy,'user','编导','选一稿','审核口播，再决定是否投放')]):
  path(f'M{x} {y+1}h449',color,3)
  rect(x,y+23,46,46,color,r=23)
  mid(x+23,y+55,str(i+1),24,w,710,37)
  label(x+66,y+56,role,26,color,680,limit=264)
  icon(x+399,y+25,ic,color,38)
  label(x+2,y+116,title,34,ink,740,limit=218)
  label(x+2,y+164,proof,24,muted,540,limit=443)
  hit(x,y,450,181,'step',role+' · '+title,proof)
 rect(35,711,450,71,deep_blue,r=36)
 icon(111,730,'play',w,34)
 label(166,757,'看六步任务演示',26,w,670,limit=300)
 hit(35,711,450,71,'run','六步任务演示','从查询开始')
 label(1563,758,'点任一步，看这一步交出了什么。',22,muted,570,'end',620)

def component_plate(n,title,lead,draw,caption=None):
 global parts,zones
 zones=[]
 parts=[f'<svg xmlns="http://www.w3.org/2000/svg" width="3200" height="1600" viewBox="0 0 1600 800" role="img" aria-labelledby="ttl desc"><title id="ttl">{e(title)}</title><desc id="desc">{e(lead)}</desc><!-- {lic} --><g font-family="PingFang SC, Microsoft YaHei, Noto Sans CJK SC, Arial, sans-serif">']
 rect(0,0,1600,800,w,r=0)
 label(34,56,title,40,ink,740,limit=1060)
 if caption:
  label(1566,52,caption,20,muted,560,'end',550)
 else:
  label(35,99,lead,22,muted,500,limit=1526)
 draw()
 parts.append('</g></svg>')
 svg=''.join(parts)
 P(f'plate{n}.svg').write_text(svg)
 return dict(title=title,lead=lead,zones=zones,img='data:image/svg+xml;base64,'+base64.b64encode(svg.encode()).decode())

if __name__=='__main__':
 storyboard='data:image/png;base64,'+base64.b64encode(P('../../generated_images/exec-94ad5e7c-4a64-4f1a-8adb-08dd34b2de53.png').read_bytes()).decode()
 diagrams=[
  simple(),
  component_plate(1,'Agent 全景图','课堂模拟 · Agent 是能接下目标、用工具办事、根据结果调整做法的 AI 助手。模型提议，工具查证，编导拍板。',architecture),
  company_plate(),
  component_plate(3,'Skill、MCP 和插件各管什么？','用通勤杯短片拆开看技能文件、镜头时长查询和选片插件。点开可查看实物或播放教学演示。',concepts),
  component_plate(4,'一句话怎样变成可交付的分镜？','这单需要搜素材，下面展开一次执行循环。简单改稿可直接回复，拆解任务与加载 Skill 都按需进行。',action_flow),
  component_plate(5,'星邦 AI 架构全景图','业务系统可以直接使用底座。多步任务交给 Agent，它按权限调用工具，带回结果并核验。',shared_capabilities,'课堂模拟 · 接入范围以项目配置为准'),
  component_plate(6,'同一份脚本，存到电脑还是飞书？','本地按路径更新文件，飞书用文档 ID D17 更新原稿。只改开场，时长和容量不变。',file_comparison,'课堂模拟 · 假设目录可写，飞书工具已接入并获授权'),
  component_plate(7,'只改开场，Agent 怎么找到上一稿？','运行时保存文档 ID D17。下一轮根据这个编号读取原稿、更新开场并读回核对。',script_revision,'课堂模拟 · 飞书文档 D17 为示例'),
  component_plate(8,'Skill 怎样把团队的做法传给 AI？','打开 commute-ad 技能包，查看写法、分镜模板和批量生成脚本。',skill_picture,'课堂模拟 · 通勤短片技能包可下载'),
  component_plate(9,'AI 怎样通过 MCP 查询广告消耗？','MCP 约定了工作台和工具服务之间怎样发请求、收结果。工具在授权范围内查询投放系统。',mcp_picture,'课堂模拟 · 假设工具已接入，投放账户已授权'),
  component_plate(10,'知识库与 RAG 怎样帮编导核实卖点？','资料入库后，检索与新品相关的原文，再让模型依据原文回答。',rag_picture,'课堂模拟 · B 款通勤杯'),
  component_plate(11,'一条需求，怎样变成三条广告脚本？','从查投放、核规格到按模板写稿，保存到飞书后由编导选稿。',task_picture,'课堂模拟 · 不会访问投放账户或飞书')]
 P('plates.json').write_text(json.dumps(diagrams,ensure_ascii=False))
