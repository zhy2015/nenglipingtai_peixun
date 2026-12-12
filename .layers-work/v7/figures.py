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

def component_plate(n,title,lead,draw):
 global parts,zones
 zones=[]
 parts=[f'<svg xmlns="http://www.w3.org/2000/svg" width="3200" height="1600" viewBox="0 0 1600 800" role="img" aria-labelledby="ttl desc"><title id="ttl">{e(title)}</title><desc id="desc">{e(lead)}</desc><!-- {lic} --><g font-family="PingFang SC, Microsoft YaHei, Noto Sans CJK SC, Arial, sans-serif">']
 rect(0,0,1600,800,w,r=0)
 label(34,56,title,40,ink,740,limit=1060)
 label(35,99,lead,22,muted,500,limit=1526)
 draw()
 parts.append('</g></svg>')
 svg=''.join(parts)
 P(f'plate{n}.svg').write_text(svg)
 return dict(title=title,lead=lead,zones=zones,img='data:image/svg+xml;base64,'+base64.b64encode(svg.encode()).decode())

if __name__=='__main__':
 diagrams=[
  simple(),
  component_plate(1,'Agent 全景图','课堂模拟 · Agent 是能接下目标、用工具办事、根据结果调整做法的 AI 助手。模型提议，工具查证，编导拍板。',architecture),
  company_plate(),
  component_plate(3,'Skill、MCP 和插件各管什么？','用通勤杯短片拆开看技能文件、镜头时长查询和选片插件。点开可查看实物或播放教学演示。',concepts),
  component_plate(4,'一句话怎样变成可交付的分镜？','这单需要搜素材，下面展开一次执行循环。简单改稿可直接回复，拆解任务与加载 Skill 都按需进行。',action_flow)]
 P('plates.json').write_text(json.dumps(diagrams,ensure_ascii=False))
