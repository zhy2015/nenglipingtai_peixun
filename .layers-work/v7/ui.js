const key='xb-training-202612-v6',route=()=>S.mode==='pictures'?pictureBook.path(S.plate):S.mode==='bridge'?'intro/1/'+S.bridge:S.mode==='workshop'&&S.workshop==='demo'?fieldRoute(S.demo):S.mode==='workshop'?(S.workshop==='roles'?jobRoute(decisions.job).slice(1):'intro/2/'+S.workshop):S.mode==='foundation'?segments.company.path:S.mode==='practice'?practiceRoute():S.mode==='intro'?plateRoutes[S.plate]:inBook()?book[S.section].join('/')+(S.section===0?'/'+S.cycle:''):S.mode==='map'?'layers':S.mode==='guide'?guidePath(guide[S.t]):S.mode==='cat'?'platform/'+S.cat:'read/'+[S.i,S.j,S.k].join('.');
const idx=name=>guide.findIndex(g=>g.id===name);
try{let a=JSON.parse(localStorage.getItem(key));if(a)Object.assign(S,a)}catch{}
const remember=()=>{try{localStorage.setItem(key,JSON.stringify(S))}catch{}};
const book=[['system',0],['system',1],...['sys','path','tt'].flatMap(op=>[0,1,2,3].map(n=>[op,n])),['future',0]],inBook=()=>S.mode==='book';
function openBook(op,n){S.mode='book';S.section=Math.max(0,book.findIndex(x=>x[0]===op&&x[1]===n))}
function bookPage(t=S.section){let [op,n]=book[t];return ({system:()=>structure(n,S.cycle),sys:()=>systemDetail(n),path:()=>routes(n),tt:()=>ttPage(n),future:future4})[op]()}
function readHash(state=history.state){
 presenting=state?.presenting||null;
 mapReturn=state?.mapReturn||null;
 if(state?.cinema&&!$('initialOpening'))restoreCinema(state.cinema);
 const picture=pictureBook.current();
 if(picture>=0){S.mode='pictures';S.plate=picture;return}
 let h=location.hash.slice(1).split('/'),n=h.slice(1).map(Number);
 if(h[0]==='intro'&&h[1]==='1'&&['team','pause'].includes(h[2])){
  S.mode='bridge';S.bridge=h[2];S.plate=1;return;
 }
 if(h[0]==='intro'&&h[1]==='2'&&(h[2]==='demo'||workshopOrder.includes(h[2]))){
  S.mode='workshop';S.workshop=h[2];S.plate=2;
  if(S.workshop==='demo')S.demo=fieldSteps[n[2]-1]?n[2]-1:0;
  if(S.workshop==='roles')decisions.job=Math.max(0,jobCases.findIndex(job=>job.slug===h[3]));
  return;
 }
 if(location.hash==='#'+segments.company.path)return startFoundation();
 if(h[0]==='intro' && practiceParts[n[0]] && h[2]==='practice')return startPractice(n[0],n[2]-1);
 if(currentArchPanel()){
  if(currentArchPanel()==='loopDemo'&&!mapReturn&&!state)presenting='cut';
  atPlate(1);return
 }
 if(h[0]==='intro')atPlate(Math.max(0,plateRoutes.indexOf(h.join('/'))));else if(h[0]==='layers')S.mode='map';else if(book.some(([k,v])=>k===h[0]&&v===n[0])){openBook(h[0],n[0]);S.cycle=cycles[n[1]]?n[1]:0}
 else if(h[0]==='talk'&&idx(h[1])>=0){S.mode='guide';S.t=idx(h[1]);setGuideState(h[1],n[1])}
 else if(h[0]==='platform'&&catalogs[n[0]]){S.mode='cat';S.cat=n[0]}
 else if(h[0]==='read'){const [i,j,k]=h.slice(1).join('.').split('.').map(Number);if(D[i]?.[j]?.[4]?.[k])select(i,j,k);else atPlate(0)}
 else atPlate(0)
}
const pendingWallLink=document.querySelector('#initialOpening [data-wall-jump][aria-busy="true"]');
if(pendingWallLink?.getClientRects().length)history.pushState({fromWall:true},'',pendingWallLink.hash);
readHash();
function jump(id,state=0){S.mode='guide';S.t=Math.max(0,idx(id));setGuideState(id,state)}
function select(i,j,k){S.mode='deep';S.i=i;S.j=j;S.k=k??S.mem[i+'.'+j]??0;if(!D[i][j][4][S.k])S.k=0;S.mem[i+'.'+j]=S.k;S.mem['area'+group4()]=id4()}
function msg(s){let t=$('toast');t.textContent=s;t.style.display='block';clearTimeout(msg.tt);msg.tt=setTimeout(()=>t.style.display='none',2800)}
function download(blob,name){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
function save(n){let raw=Uint8Array.from(atob(files[n]),c=>c.charCodeAt(0));download(new Blob([raw],{type:n.endsWith('.zip')?'application/zip':n.endsWith('.csv')?'text/csv;charset=utf-8':'application/x-subrip'}),n)}
function live(ext){download(new Blob([ext==='csv'?csv():srt()],{type:ext==='csv'?'text/csv;charset=utf-8':'application/x-subrip'}),'通勤广告-开头'+(S.open+1)+'-收尾'+(S.end+1)+'-'+time().slice(1).map((n,i)=>n-time()[i]).join('-')+'.'+ext)}
function draw(sync=true,scroll=true){
 if(S.mode==='pictures'){
  $('initialOpening')?.remove();
  $('nav').replaceChildren();
  $('foot').replaceChildren();
  pictureBook.render(S.plate);
  return;
 }
 pictureBook.leave();
 if(sync && (['practice','foundation','workshop','bridge'].includes(S.mode) || S.mode==='intro'&&S.plate===0)){
  presenting=null;
  mapReturn=null;
 }
 let m=S.mode,talk=m==='guide',deepMode=m==='deep';
 const opening=m==='intro'&&S.plate===0;
 const bridge=m==='bridge',workshop=m==='workshop',foundation=m==='foundation',practice=m==='practice'||foundation||workshop||bridge;
 const partLink=page=>practice?(page===1?'practice:1':'lesson:company'):'intro:'+page;
 const part=practice?S.plate:m==='intro'?(componentViews.includes(S.plate)?1:S.plate):inBook()?(S.section===0?1:2):0;
 document.body.classList.toggle('onOpening',opening);
 const brand=!sync&&history.state?.fromWall
  ?btn('← 问题墙','intro:0','brand wallBack')
  :btn('星邦　<span>AI 工作台</span>','intro:0','brand');
 $('nav').innerHTML=opening
  ?brand+trackSwitch()+'<nav class="openingUtilities" aria-label="课程工具">'+agendaButton()+btn('课程目录','index')+btn('资料与导出','more')+'</nav>'
  :brand+'<nav class="courseNav" aria-label="课程主线">'+courseParts.map(p=>
   btn((p.plate===1?'第一部分':'第二部分')+' · '+p.nav,partLink(p.plate),sel(part===p.plate),'aria-pressed="'+(part===p.plate)+'"')
  ).join('')+'</nav>'+skyPost.launcher+'<div class="right courseUtilities">'+agendaButton()+btn('课程目录','index')+btn('全屏','full')+btn('资料与导出','more')+'</div>';
 const firstPage=$('initialOpening');
 if(opening && firstPage && openingLesson.step==='poster'){
  firstPage.removeAttribute('id');
  firstPage.hidden=false;
  firstPage.querySelector('.posterLayout').insertAdjacentHTML('beforeend',openingResources());
 }else $('app').innerHTML=bridge?(S.bridge==='pause'?pausePage():teamPage()):workshop?workshopPage():foundation?foundationPage():practice?practicePage():m==='intro'?platePage(S.plate):inBook()?bookPage():m==='map'?mapPage():talk?currentLecture():deepMode?'<div class="readHost">'+rail4()+deep()+'</div>':catalog();
 if(workshop&&S.workshop==='demo')fieldResult();
 if(workshop&&S.workshop==='brief')wireBrief();
 if(workshop&&S.workshop==='review')showClaims();
 if(workshop&&S.workshop==='roles')showDecision();
 $('foot').innerHTML=bridge?classLinkFoot():workshop?workshopFoot():foundation?foundationFoot():practice?practiceFoot():m==='intro'?plateFoot(S.plate):m==='map'?btn('上一步','intro:2')+'<span class="grow extra">按 1–9 查阅分层　·　0 回能力总览　·　F 全屏</span>'+btn('查看任务 872','detail:1.1.1')+btn('讲解目录','index')+btn('下一步　→','next','primary'):
 inBook()?btn(S.section===0?'回 Agent 全景':'回星邦底座','intro:'+part)+btn('架构目录','atlasIndex')+'<span class="grow extra">左右键翻页　·　案例和费用均为示例</span>'+btn('上一步','prev')+btn(S.section===book.length-1?'平台实看 →':S.section===book.length-2?'后续建设 →':'下一步　→','next','primary'):
 talk?btn('目录','index')+btn('主讲提示','speaker','extra')+'<span class="grow extra">← → 或翻页笔逐步推进　·　案例选择自动保留</span>'+btn('回到总图','intro:'+S.plate,'extra')+btn('上一步','prev')+btn(guideAdvanceLabel(),'next','primary'):
 deepMode?btn('回到总图','intro:'+S.plate)+'<span class="grow extra">← → 换主题　·　↑ ↓ 换例子</span>'+btn('上一主题','prev')+btn('下一主题','next')+btn('进入现场讲解','related','primary extra'):
 btn('回到总图','intro:'+S.plate)+'<span class="grow extra">平台入口仅在点击时联网　·　以实际账号权限为准</span>'+btn('资料与出处','sources')+btn('上一页','prev')+(S.cat<catalogs.length-1?btn('下一页','next','primary'):btn('讨论与分工','handoff','primary'));
 for(const el of document.querySelectorAll('#nav button,#app button'))if(el.classList.contains('sel')||el.parentElement.querySelector(':scope > button.sel'))el.setAttribute('aria-pressed',el.classList.contains('sel')?'true':'false');
 if(sync&&location.hash!=='#'+route())try{history.pushState(lessonContext(),'','#'+route())}catch{}
 if(opening){showOpeningEntry();setTrack(studyPath(studyTopic()))}
 remember();if(scroll)window.scrollTo(0,0);
 if(practice && scroll)$('app').querySelector('h1').focus({preventScroll:true});
}
function sources(){
 show('资料与出处',block('核对口径','先看员工能用工作台办哪些事，再看背后的组件。官方资料用于核对具体产品和协议。星邦部分依据《一页纸》和《导览手册》及《星邦 AI 能力基座与 Agent 架构详解》。本课把通用架构拆为九项职责，另列贯穿各层的管理。为与示例文件一致，商品统一为橙色 350 mL 通勤杯。案例、界面示意、选片结果、价格和投放数据均为教学构造。图片是预制分镜，不代表某一款模型的实测输出。')+
 [['通用架构与星邦','shared intro agent lg skill mcp'],['Harness、上下文和评估','harness state context window evals'],['可选实例 · 模型接口与文件生成','modelInputs toolCalls svgGraphics programFiles'],['腾讯 WorkBuddy 和 SkillHub','wb wbpic expert conn auto lib qq meet'],['豆包工作与 AI 同事','db plug col dev task'],['阿里云、火山与模型评测','ali copy bai amcp hot media ats aa'],['星邦内部资料与入口','manual jd sb kb xb gw']].map(([s,a])=>'<div class="block"><h3>'+s+'</h3>'+refs(a.split(' '))+'</div>').join('')+small('本版更新于 2026 年 12 月 12 日。核心讲解、互动、下载可离线使用。原厂界面与文档链接需要联网，个别页面需要登录。'))
}
function small(s){return '<small>'+s+'</small>'}
function showIndex(){
 const descriptions={
  1:'编导交代一条 15 秒通勤杯广告，跟着装包镜头看模型提议、工具查证、编导定稿。',
  2:'看星邦怎样把团队方法、项目资料和工具接到通用助手上，核对模型用量。'
 };
 const parts=courseParts.map(part=>btn(
  '<small>'+['第一部分','第二部分'][part.plate-1]+'</small><strong>'+esc(part.title)+'</strong><span>'+descriptions[part.plate]+'</span>',
  'intro:'+part.plate,'coursePartLink'
 )).join('');
 const references=[
  ['产品时间线','timeline'],['决策循环','system:0'],['九层明细','mode:map'],['分层查阅','mode:deep'],
  ['星邦底座全景','system:1'],['四种接入方式','path:0'],['TT 交付案例','tt:0'],['平台实看','mode:cat']
 ].map(([label,action])=>btn(label,action)).join('');
 const topics=guide.map(g=>btn(esc(g.name),'jump:'+g.id,sel(S.mode==='guide'&&g===guide[S.t]))).join('');
 show('课程目录','<nav class="menuTracks" aria-label="课堂与自学">'+btn('<b>现场主线</b><span>七个问题，从认图到订票</span>','lesson:history')+btn('<b>课后探索</b><span>模型对比、四个实验、图解与案例</span>','explore')+agendaButton()+'</nav><nav class="courseParts" aria-label="两段主讲">'+parts+'</nav>'+
  wrap(btn('订票与广告 · 谁来拍板','lesson:ad')+btn('练习一 · 处理少掉的两秒','practice:1')+btn('星邦为什么不自研 Agent？','lesson:company')+btn('练习二 · 在星邦办这单','practice:2')+btn('选讲 · 郊游看懂 Skill 和 MCP','exhibit:skillStructure'))+
  wrap(btn('工作台实操','lesson:evidence')+btn('验收 AI 交稿','workshop:review')+btn('四个岗位怎么选','workshop:roles')+btn('我的任务单','writeBrief')+btn('同桌互评','lesson:discuss')+btn('AI 任务五问','workshop:summary'))+
  '<details class="courseReferences"><summary>选讲与课后查阅 · 参考图和讲解索引</summary>'+
  '<nav class="courseReferenceLinks" aria-label="参考图与专题">'+references+'</nav>'+
  '<details class="courseTopicIndex"><summary>按讲解点查找（'+guide.length+'）</summary><div class="guideList">'+topics+'</div></details>'+
  '</details><div class="courseMenuTools">'+btn('回到图集','pictures')+btn('回到问题墙','startCourse')+btn('重置课堂选择','resetAsk')+'</div>');
}
function more(){show('讲解与文件',wrap(btn('下载讲解图','artwork','primary')+btn('架构目录','atlasIndex')+btn('讲解目录','index')+btn('演示分工','handoff')+btn('资料与出处','sources'))+block('现场操作','首页用左右键或翻页笔沿当前路线前进。点「演示分工」按时间跳到一段，点「课后探索」查阅扩展内容。按 0 回能力总览，1–9 查阅分层，F 切换全屏。选片、时间安排和口播保存在当前浏览器可用的本地存储中。')+wrap(btn('全屏','full')+btn(S.mode==='intro'&&S.plate===0?'保存能力全景原图 PNG':'保存当前画面 PNG','png')+btn('打印课堂讲义','print')+btn('重置课堂选择','resetAsk'))+block('课堂交付 · 编导确认的 B 稿','装包镜头只有 6 秒，工位镜头加到 6 秒。第 9 秒切到工位。分镜和字幕已定，原片待授权。')+wrap(btn('打开 B 稿 · 3 / 6 / 6 秒','exhibit:handover','primary'))+block('课后试写 · 另存一份','示例 Skill 包保留原计划的六组分镜和字幕。独立草稿按你在试写区选的口播和配时生成。')+wrap(btn('下载示例 Skill 包 · 3 / 8 / 4 秒','save:commute-ad.zip')+btn('打开我的试写草稿','jump:deliver'))+block('打印说明','课堂讲义采用统一示范答案，选用 017 并调整为 3 / 6 / 6 秒，包含全景、讲解要点和平台对照。末尾附四岗练习、验收示例、空白任务单与五问卡。个人填写请在任务单页单独下载。'))}
function move(n){
 if(S.mode==='intro'&&presenting==='cut')return startPractice(1,agentPractice.length-1);
 if(S.mode==='foundation')return startPractice(2);
 if(S.mode==='intro'&&presenting==='evidence')return startPractice(2,3);
 if(S.mode==='practice')return movePractice(n>0);
 if(S.mode==='intro'){atPlate(courseNeighbor(S.plate,n>0));return}
 if(inBook()){
 if(S.section===0&&S.cycle+n>=0&&S.cycle+n<4){S.cycle+=n;return}
 if(S.section===0&&n>0){jump('compare');return}if(S.section===1&&n<0){jump('bridge');return}if(S.section+n<0)S.mode='map';else if(S.section+n>=book.length){S.mode='cat';S.cat=0}else{S.section+=n;if(S.section===0)S.cycle=n<0?3:0}return}
 if(S.mode==='map'){if(n>0){openBook('system',0);S.cycle=0}else atPlate(2);return}
 if(S.mode==='guide'){
 const states=guideStates[guide[S.t].id];
 if(states){const next=S[states.field]+n;if(next>=0&&next<states.count){S[states.field]=next;return}}
 if(S.t+n<0){openBook('system',0);S.cycle=3;return}
 if(S.t+n>=guide.length){openBook('system',1);return}
 S.t+=n;const incoming=guide[S.t].id;
 setGuideState(incoming,n<0?(guideStates[incoming]?.count||1)-1:0);
 if(n>0&&incoming==='gap'&&!S.clip){S.clip=1;S.assumedClip=true}return}
 if(S.mode==='deep'){let m=flat4.indexOf(id4())+n;if(m<0)S.mode='map';else if(m>=flat4.length)openBook('system',1);else select(...coords4(flat4[m]));return}
 if(S.cat===0&&n<0){openBook('future',0);return}
 S.cat=Math.max(0,Math.min(catalogs.length-1,S.cat+n))
}
function action(a){
 let [op,b,c]=a.split(':'),n=Number(b);
 const fromDialog=modal.open;
 if(op.startsWith('field'))return fieldAction(op,b);
 if(S.mode==='workshop'&&['verdict','reveal','job','decide','again','mark','clipPick','checkClip','vote'].includes(op))return discussDecision(op,b);
 if(S.mode==='practice' && op==='answer')return answerPractice(n);
 if(S.mode==='practice' && op==='next' && !practiceSolved())return msg('请先选一个做法，看看结果。');
 if(op==='motion')return moveLoop(b);
 if(op==='gallery')return showToolExamples(b,Number(c),true);
 if(op==='cut')return cutDownload(b);
 if(op==='save')return save(b);
 if(op==='platefile')return plateFile(c,n);
 if(modal.open){releaseTeachingStudio();releaseLoop();clearArchBookmark()}
 if(modal.open)modal.close();
 switch(op){
 case 'pictures':return pictureBook.resume();
 case 'lesson':return openSegment(b);
 case 'teamMap':return bringLesson('#intro/1',{mapReturn:'#intro/1/team'});
 case 'teamCase':case 'teamDetail':return updateTeam(op,b);
 case 'explore':return exploreCourse();
 case 'sky-post':return skyPost.open();
 case 'resumeClass':return resumeClass();
 case 'practice':startPractice(n);break;
 case 'practiceAgain':return show('重练两部分？','<p>清空八道练习的选择和当前任务单，已下载的文件会保留。</p>'+wrap(btn('保留进度','close')+btn('确认重练','restartPractice','primary')));
 case 'restartPractice':personalBrief=freshBrief();decisions=newDecisions();fieldVotes={};teamAd=false;teamFocus=-1;S.practiceAnswers={};startPractice(1);break;
 case 'writeBrief':return bringLesson('#intro/2/brief');
 case 'workshop':return bringLesson('#intro/2/'+b);
 case 'takeaway':return downloadTakeaway();
 case 'copyBrief':case 'saveBrief':return shareBrief(op==='copyBrief');
 case 'peerSample':return show('示例 · 哪句话能开工？',peerSample+btn('回到互评','close'));
 case 'clearBrief':personalBrief=freshBrief();draw(false);return;
 case 'close':return;
 case 'startCourse':atPlate(0);break;
 case 'resumePractice':return bringLesson(mapReturn||'#intro/0');
 case 'intro':
  if(fromDialog){presenting=null;mapReturn=null}
  if(!fromDialog&&(S.mode==='practice'||S.mode==='foundation')&&n===S.plate){
   return bringLesson('#intro/'+n,{mapReturn:'#'+route()});
  }
  atPlate(n);break;
 case 'timeline':
  return bringLesson('#intro/0/timeline');
 case 'spot':return spot5(n);
 case 'exhibit':return showExhibit(b);
 case 'foundationCase':return switchFoundation(b);
 case 'coach':return S.mode==='foundation'?foundationCoach():teach5();
 case 'artwork':return artwork5();
 case 'magnify':return show(plateNames[S.plate],'<div class="zoom5"><img src="'+plates[S.plate].img+'" alt="'+esc(plates[S.plate].title)+'"></div>');
 case 'mode':S.mode=b;break;
 case 'scene':S.scene=!S.scene;break;
 case 'start':openBook('system',0);S.cycle=0;break;
 case 'jump':jump(b);break;
 case 'control':case 'cap':jump(op,n);break;
 case 'layer':layerGo(n);break;
 case 'cycle':S.cycle=n;openBook('system',0);break;
 case 'explain':return explain4();
 case 'future':case 'system':case 'sys':case 'path':case 'tt':openBook(op,n);break;
 case 'atlasIndex':return show('架构与业务案例','<div class="guideList">'+book.map(([a,i])=>btn(({system:['通用架构','星邦底座全景'],sys:domains.map(x=>x[4]),path:xbPaths.map(x=>'接入 · '+x.label),future:['后续建设与业务反馈'],tt:['TT · 从需求到分镜','TT · 制作与交接','TT · 第三镜返工','TT · 验收和复盘']})[a][i],a+':'+i)).join('')+'</div>');
 case 'detail':select(...b.split('.').map(Number));break;
 case 'topic':select(S.i,n);break;
 case 'variant':select(S.i,S.j,n);if(S.i===1&&S.j===0&&n>0)S.open=n-1;break;
 case 'cat':S.cat=n;break;
 case 'set':S[b]=Number(c);if(b==='clip')S.assumedClip=false;break;
 case 'live':return live(b);
 case 'prev':
  if(S.mode==='bridge')return turnLink(false);
  if(S.mode==='foundation')return openSegment('break');
  if(S.mode==='practice'&&S.plate===1&&!S.exercise)return openSegment('ad');
  if(S.mode==='workshop')return moveWorkshop(-1);
  if(S.mode==='practice'&&practiceQuestion().writeBrief)return changeJob(jobCases.length-1);
  if(S.mode==='intro'&&mapReturn)return bringLesson(mapReturn);
  move(-1);break;
 case 'next':
  if(S.mode==='bridge')return turnLink(true);
  if(S.mode==='intro'&&presenting==='cut'&&!mapReturn)return openSegment('break');
  if(S.mode==='workshop')return moveWorkshop(1);
  if(S.mode==='intro'&&presenting==='evidence')return openField(0);
  if(S.mode==='intro'&&mapReturn)return bringLesson(mapReturn);
  if(S.mode==='practice' && practiceDemo())return openSegment(practiceDemo());
  move(1);break;
 case 'related':jump(['brief','agent','control','fact','pack','fact','method','service','cap','result'][group4()]);break;
 case 'index':return showIndex();
 case 'more':return more();
 case 'sources':return sources();
 case 'handoff':return handoff();
 case 'speaker':return show(guide[S.t].name,block('可以这样讲',guide[S.t].teacher)+(guide[S.t].src.length?refs(guide[S.t].src):'')+btn('查看分工','handoff'));
 case 'resetAsk':return show('重新开始这一轮演示？','<p>将清除本页保存的选片、口播、投票、任务单和阅读位置。已经下载的文件不受影响。</p>'+wrap(btn('重新开始','reset','primary')+btn('保留选择','close')));
 case 'reset':personalBrief=freshBrief();decisions=newDecisions();fieldVotes={};teamAd=false;teamFocus=-1;restartOpening();S=initial();classBookmark={classRoute:'#intro/0'};break;
 case 'print':prepPrint();return window.print();
 case 'png':return S.mode==='intro'?plateFile('png',S.plate):exportPng();
 case 'full':{let f=document.fullscreenElement||document.webkitFullscreenElement,fn=f?(document.exitFullscreen||document.webkitExitFullscreen):(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen);if(!fn)return msg('请使用浏览器菜单进入全屏');try{let p=fn.call(f?document:document.documentElement);if(p?.catch)p.catch(()=>msg('请使用浏览器菜单进入全屏'))}catch{msg('请使用浏览器菜单进入全屏')}return}
 }
 draw(true,!['set','variant','scene','control','cap'].includes(op));if(['set','variant','scene','cycle','tt','path','sys','control','cap'].includes(op)){let el=[...document.querySelectorAll('#app button')].find(x=>x.dataset.a===a);if(el)el.focus({preventScroll:true})}if(op==='set'&&['clip','plan'].includes(b))msg(({clip:['','已选 017，第二镜还差 2 秒','已选 021，适合第一镜'],plan:plans,open:openings,end:ends})[b]?.[Number(c)]||'已记录选择')
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-a]');if(b&&!b.disabled)action(b.dataset.a)});
document.addEventListener('keydown',e=>{
 if(S.mode==='pictures'||e.defaultPrevented||modal.open||skyPost.active()||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
 const pageKey=['PageUp','PageDown'].includes(e.key);
 // Page keys advance the lecture. Keep arrow keys available to adjust a focused slider.
 if(!pageKey || !e.target.matches?.('input[type=range],.practiceDraft input,.practiceDraft select')){
  if(e.target.matches?.('input,select,textarea,video,audio')||e.target.isContentEditable)return;
 }
 if(e.target.closest?.('[data-inline-case]') && [' ','Home','End'].includes(e.key))return;
 let k=e.key;if(k===' '&&(e.target.tagName==='SUMMARY'||(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))))return;
 if(['ArrowRight','PageDown',' ','ArrowLeft','PageUp'].includes(k) && document.querySelector('#app .aiHistory:not([hidden])')){
  stepHistory(['ArrowRight','PageDown',' '].includes(k));e.preventDefault();return;
 }
 const cinema=document.querySelector('.movieChapter:not([hidden])');
 if(cinema&&['ArrowRight','PageDown',' ','ArrowLeft','PageUp'].includes(k)){
  if(k==='PageUp'||k==='ArrowLeft')cinema.querySelector('[data-back-history]').click();
  else action('lesson:ad');
  e.preventDefault();return;
 }
 if(['ArrowRight','PageDown',' '].includes(k))action('next');
 else if(['ArrowLeft','PageUp'].includes(k))action('prev');
 else if(k==='0'||k==='Home')action('intro:0');
 else if(/^[1-9]$/.test(k))action('layer:'+(Number(k)-1));
 else if(k.toLowerCase()==='f')action('full');
 else if(k.toLowerCase()==='c'&&S.mode==='map')action('scene');
 else if(['ArrowUp','ArrowDown'].includes(k)&&S.mode==='deep')action('variant:'+Math.max(0,Math.min(D[S.i][S.j][4].length-1,S.k+(k==='ArrowUp'?-1:1))));
 else if(['ArrowUp','ArrowDown'].includes(k)&&S.mode==='guide'&&guide[S.t].id==='pack')action('set:packet:'+Math.max(0,Math.min(4,S.packet+(k==='ArrowUp'?-1:1))));
 else return;e.preventDefault()
});
function openArchPermalink(){
 if(skyPost.sync())return;
 if(location.hash===agendaHash)return handoff();
 if(location.hash===evolutionOverviewHash){
  document.getElementById(evolutionOverviewHash.slice(1))?.scrollIntoView({block:'start'});
  return;
 }
 const step=currentEvolutionStep();
 if(step){
  const opener=document.querySelector('[data-evolution-step="'+step+'"]');
  if(opener?.getAttribute('aria-expanded')==='true' || modal.open && modal.querySelector('[data-evolution-detail="'+step+'"]'))return;
  return openEvolutionDetail(step,opener);
 }
 if(history.state?.fromEvolutionCase){
  const opener=document.querySelector('.openingDemo [data-evolution-step="openclaw"]');
  openEvolutionDetail('openclaw',opener,true);
  document.querySelector('.openingDemo [data-evolution-claw]')?.focus({preventScroll:true});
  if(location.hash==='#intro/0/timeline')return showOpeningGuide('timeline');
  if(location.hash==='#intro/0')return showOpeningGuide('concepts');
  return openClawFromPoster(document.querySelector('.openingDemo [data-evolution-claw]'));
 }
 if(location.hash==='#intro/0/openclaw')return openClawFromPoster();
 if(location.hash==='#intro/0/timeline'){
  document.querySelector('[data-opening-guide]')?.focus({preventScroll:true});
  return showOpeningGuide('timeline');
 }
 const id=currentArchPanel();
 if(id)showExhibit(id);
}
window.addEventListener('popstate',()=>{
 if(!modal.open && skyPost.sync())return;
 const leaving=document.querySelector('.openingDemo [data-evolution-step][aria-expanded="true"]')?.dataset.evolutionStep;
 releaseTeachingStudio();releaseLoop();
 if(modal.open)modal.close();
 readHash();draw(false);openArchPermalink();
 if(leaving && !modal.open && ['', '#intro/0',evolutionOverviewHash].includes(location.hash)){
  const back=document.querySelector('.openingDemo [data-evolution-step="'+leaving+'"]');
  const glossary=back?.closest('[data-movie-glossary]');
  if(glossary)glossary.open=true;
  back?.focus({preventScroll:true});
  back?.scrollIntoView({block:'nearest'});
 }
});
modal.addEventListener('close',()=>{
 if(modal.open)return;
 const reader=modal.querySelector('[data-evolution-detail]');
 if(reader){
  modal.removeAttribute('aria-labelledby');
  if(document.activeElement?.dataset.evolutionStep===reader.dataset.evolutionDetail){
   document.activeElement.scrollIntoView({block:'nearest'});
  }
 }
 releaseTeachingStudio();releaseLoop();clearArchBookmark();
});
modal.addEventListener('keydown',e=>{
 if(!activeLoop?.tl||e.altKey||e.ctrlKey||e.metaKey)return;
 if(['ArrowRight','ArrowLeft','PageDown','PageUp'].includes(e.key)){
  moveLoop(['ArrowRight','PageDown'].includes(e.key)?'next':'prev');e.preventDefault();
 }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&activeLoop?.playing)moveLoop('play')});
function forPrint(raw){
 const el=document.createElement('div');el.innerHTML=raw;
 el.querySelectorAll('.progress,.screenOnly,.atlas .mapTop button,.oversight .toTT,[data-a="start"],[data-a="scene"],[data-a^="save:"],[data-a^="live:"],[data-a^="jump:"]:not(.real)').forEach(n=>n.remove());
 el.querySelectorAll('button').forEach(n=>{n.removeAttribute('data-a');n.setAttribute('tabindex','-1')});
 for(const n of el.querySelectorAll('h1,p,small,.note,.tagline,.lead'))if(!n.children.length)n.textContent=n.textContent.replace('点选预览，看看系统该怎么处理。','这里选择 017。').replace('两句都缺当前型号的证据。下方按示例程序的数字规则演示，你可以试改小时数。','两句都缺当前型号的证据。下面对照真实示例程序的两次测试。').replace('点选预览，看看还缺什么。','这里选择 017。').replace('点开下面的文件，看看一个 Skill 可以装什么。','下面是示例技能包。').replace('换一句开头或收尾，核对预览。这里按当前选择在浏览器本地生成文件，无需调用模型。','示范选择为调整节奏。第三句从第 9 秒开始。').replace('选择会写入这次任务，后面下载的分镜和字幕将沿用它。','本例选择第一句，分镜和字幕沿用它。').replace('点任意一项，查看它怎么用','主要组成与业务用途').replace('下一步看编导按同一标准留下了多少张。','按相同标准筛选后，再比较成本。');
 for(const n of el.querySelectorAll('.tagline'))if(n.textContent.includes('课堂演示'))n.textContent='星邦　·　教学示例';
 for(let e of el.querySelectorAll('.columns span'))e.textContent=e.textContent.replace('　·　点开看例子','');return el.innerHTML
}
window.printFrames=function(){
 const old=S;let a=[];printing=true;try{
 S=initial();
 a.push(forPrint('<section class="frame evoPrint"><h1>'+openingHeading+'</h1><div class="eraStrip">'+eraStrip(true)+'</div>'+evolutionFigure()+'</section>'));
 for(const n of plateOrder){
  if(n===2)a.push(forPrint(foundationPage()));
  a.push(forPrint(platePage(n)));
 }
 a.push(forPrint(mapPage()));
 for(S.cycle=0;S.cycle<4;S.cycle++)a.push(forPrint(structure(false,S.cycle)));
 S.cycle=0;
 S=initial();
 for(let n=0;n<guide.length;n++){
  S.t=n;let id=guide[n].id;
  if(id==='cards')S.clip=1;if(id==='gap')S.plan=1;
  const states=guideStates[id];
  for(let x=0;x<(states?.count||1);x++){setGuideState(id,x);a.push(forPrint(currentLecture()))}
 }
 for(let n=1;n<book.length;n++)a.push(forPrint(bookPage(n)));
 for(let n=0;n<catalogs.length;n++){S.cat=n;a.push(forPrint(catalog()))}
 S.workshop='summary';
 a.push(...workshopHandouts().map(forPrint));
 }finally{S=old;printing=false}return a
};
function prepPrint(){if(!$('printArea').firstChild)$('printArea').innerHTML=window.printFrames().join('')}
window.addEventListener('beforeprint',prepPrint);
// Draw the actual page geometry to a local canvas. This also works in WebKit
// where a foreignObject in an SVG may taint a canvas intended for download.
async function exportPng(){
 try{
 const frame=document.querySelector('#app .frame'),base=frame.getBoundingClientRect(),scale=Math.min(2880/base.width,7000/base.height);
 const canvas=document.createElement('canvas');canvas.width=Math.ceil(base.width*scale);canvas.height=Math.ceil(base.height*scale);
 const ctx=canvas.getContext('2d');ctx.scale(scale,scale);ctx.fillStyle='#fff';ctx.fillRect(0,0,base.width,base.height);
 await Promise.all([document.fonts.ready,...Array.from(frame.querySelectorAll('img'),im=>im.decode())]);
 const pos=r=>[r.left-base.left,r.top-base.top,r.width,r.height],number=x=>parseFloat(x)||0;
 function shape(x,y,w,h,r){ctx.beginPath();r=Math.min(w/2,h/2,r);if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h)}
 function paint(node){
  if(node.nodeType===3){
   let p=node.parentElement,s=getComputedStyle(p),range=document.createRange(),str=node.nodeValue;
   ctx.fillStyle=s.color;ctx.font=s.fontWeight+' '+s.fontSize+' '+s.fontFamily;ctx.textBaseline='middle';
   for(let i=0;i<str.length;){let c=String.fromCodePoint(str.codePointAt(i));range.setStart(node,i);i+=c.length;range.setEnd(node,i);let [x,y,w,h]=pos(range.getBoundingClientRect());if(w>0&&c.trim())ctx.fillText(c,x,y+h*.53)}
   return
  }
  if(node.nodeType!==1)return;
  let s=getComputedStyle(node),[x,y,w,h]=pos(node.getBoundingClientRect());if(s.display==='none'||s.visibility==='hidden'||!w||!h)return;
  ctx.save();shape(x,y,w,h,number(s.borderTopLeftRadius));ctx.fillStyle=s.backgroundColor;ctx.fill();
  if(['hidden','clip'].includes(s.overflow)||node.classList.contains('photo'))ctx.clip();
  for(let [side,bx,by,bw,bh] of [['Top',x,y,w,0],['Bottom',x,y+h-number(s.borderBottomWidth),w,0],['Left',x,y,0,h],['Right',x+w-number(s.borderRightWidth),y,0,h]]){
   let z=number(s['border'+side+'Width']);if(z){ctx.fillStyle=s['border'+side+'Color'];ctx.fillRect(bx,by,bw||z,bh||z)}
  }
  if(node.tagName==='IMG')paintMedia(ctx,node,x,y,w,h,s);
  if(node.tagName==='INPUT'){ctx.fillStyle=s.color;ctx.font=s.fontSize+' sans-serif';ctx.fillText(node.value,x+8,y+h*.7)}
  node.childNodes.forEach(paint);ctx.restore()
 }
 paint(frame);canvas.toBlob(b=>{download(b||rawPng(ctx,canvas.width,canvas.height),'AI工作台-'+route().replaceAll('/','-')+'.png')})
 }catch(e){msg('当前浏览器无法导出图片，请使用打印讲义')}
}
earlyEvents.abort();
draw(false,false);
pictureBook.ready();
// The streamed opening already positioned this heading. Keep the reader's scroll.
if(location.hash!==evolutionOverviewHash)openArchPermalink();
// PNG fallback for WebKit builds without a platform image encoder.
// RGB scanlines with filter 0, stored deflate blocks, Adler-32 and PNG CRC-32.
function rawPng(ctx,w,h){
 const u32=n=>Uint8Array.of(n>>>24,n>>>16,n>>>8,n);
 const tab=Uint32Array.from({length:256},(_,v)=>{for(let j=0;j<8;j++)v=v&1?0xedb88320^(v>>>1):v>>>1;return v});
 const chunk=(name,a)=>{let tag=Uint8Array.from(name,x=>x.charCodeAt(0)),c=-1;for(let buf of [tag,a])for(let v of buf)c=tab[(c^v)&255]^(c>>>8);return [u32(a.length),tag,a,u32(c^-1)]};
 let stride=w*3+1,N=stride*h,raw=new Uint8Array(N),p=0;
 for(let y=0;y<h;y++){let d=ctx.getImageData(0,y,w,1).data;p++;for(let j=0;j<d.length;j+=4){raw[p++]=d[j];raw[p++]=d[j+1];raw[p++]=d[j+2]}}
 let out=new Uint8Array(N+6+5*Math.ceil(N/65535)),at=2,a=1,b=0;out.set([120,1]);
 for(let j=0;j<N;j+=65535){let n=Math.min(65535,N-j);out.set([+(j+n===N),n&255,n>>8,~n&255,(~n>>8)&255],at);at+=5;out.set(raw.subarray(j,j+n),at);at+=n;for(let k=j;k<j+n;k++){a+=raw[k];b+=a}a%=65521;b%=65521}
 out.set(u32((b<<16)|a),at);
 return new Blob([Uint8Array.of(137,80,78,71,13,10,26,10),...chunk('IHDR',Uint8Array.of(...u32(w),...u32(h),8,2,0,0,0)),...chunk('IDAT',out),...chunk('IEND',new Uint8Array())],{type:'image/png'})
}
