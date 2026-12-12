// Public bookmarks for the interactive examples on the architecture diagram.
const archRoutes={'intro/1/loop':'loopDemo','intro/1/tools':'toolExamples','intro/1/mcp':'mcpTool','intro/1/mcp/clip':'mcpExamples','intro/1/skill':'skillStructure','intro/1/skill/pack':'skillPack','intro/1/model':'modelReply'};
const currentArchPanel=()=>archRoutes[location.hash.slice(1)];
function bookmarkArchPanel(id){
 if(S.mode!=='intro'||S.plate!==1)return;
 const path=Object.keys(archRoutes).find(key=>archRoutes[key]===id);
 if(path && location.hash!=='#'+path)history.replaceState(history.state,'','#'+path);
}
function clearArchBookmark(){
 if(location.hash===agendaHash)history.replaceState(null,'','#intro/0');
 if(currentArchPanel())history.replaceState(history.state,'','#intro/1');
 const step=currentEvolutionStep();
 if(step && modal.querySelector('[data-evolution-detail="'+step+'"]'))history.replaceState(cinemaState(),'',evolutionReturnHash());
 if(history.state?.fromEvolutionCase && document.querySelector('.openingDemo [data-evolution-claw]')){
  history.pushState({...cinemaState(),evolutionReturn:evolutionReturnHash()},'','#intro/0/evolution/openclaw');
 }else if(['#intro/0/openclaw','#intro/0/timeline'].includes(location.hash)){
  const target=history.state?.openingReturn;
  history.replaceState({classRoute:history.state?.classRoute,classState:history.state?.classState},'',target?.startsWith('#intro/0/')?target:studyHash);
 }
}

const toolCards={
 toolExamples:[
  {tab:'读分镜模板',name:'剪辑先看分镜表要填哪些栏',op:'读取文件',status:'随页教学文件',
   input:'从通勤广告 Skill 包选中 assets/shots.csv。',
   run:'文件读取工具在已授权目录打开模板，读取表头和三镜的占位内容。',
   output:'剪辑可以看到时间、画面与口播怎样填写，并沿用同一格式。',
   link:['打开包内原表','exhibit:template']},
  {tab:'查镜头时长',name:'这条装包镜头够不够 8 秒？',op:'探测媒体元数据',status:'教学模拟',
   input:'把已获准读取的 CLIP-017 交给媒体探测工具。',
   run:'程序打开文件，读取媒体轨道的时长。课堂把回执预设为 6 秒。',
   output:'剪辑知道还差 2 秒，可以继续找镜头，或请编导调整节奏。',
   link:['查看本地工具的请求与回执','exhibit:localTool']},
  {tab:'写交付文件',name:'把编导确认的 B 稿交给剪辑',op:'生成文件',status:'本页可下载',
   input:'B 稿的三镜配时为 3、6、6 秒，并带有逐镜口播。',
   run:'文件程序把分镜行写成 CSV，把字幕起止时间和台词写成 SRT。本页按同一份确认稿生成下载文件。',
   output:'剪辑可以打开分镜表、导入字幕，核对第二镜结束于第 9 秒。',
   link:['打开 B 稿并下载 CSV / SRT','exhibit:handover']}
 ]
};
function showToolExamples(id,index=0,focus=false){
 const cards=toolCards[id], item=cards[index]||cards[0];
 show('工具能替剪辑做哪些操作？','<p>工具接收参数，由程序对文件或业务系统执行操作。通勤杯广告里，读、查、写分别能得到什么？</p><div class="labTabs" aria-label="选择业务操作">'+cards.map((c,i)=>btn(esc(c.tab),'gallery:'+id+':'+i,sel(c===item),'aria-pressed="'+(c===item)+'"')).join('')+'</div>'+
 '<article class="toolSpec"><div class="toolSource">'+esc(item.status)+'</div><h3>'+esc(item.name)+'</h3><code>'+esc(item.op)+'</code><dl>'+
 [['交给工具',item.input],['谁来执行',item.run],['业务拿到',item.output]].map(([h,d])=>'<dt>'+esc(h)+'</dt><dd>'+esc(d)+'</dd>').join('')+'</dl></article>'+
 wrap(btn(item.link[0],item.link[1],'primary')+btn('看 MCP 怎样查镜头时长','exhibit:mcpExamples')+btn('回全景图','close')));
 if(focus)modal.querySelector('.labTabs [aria-pressed="true"]').focus({preventScroll:true});
}

let activeLoop=null;
function releaseLoop(){
 if(!activeLoop)return;
 if(activeLoop.tl){activeLoop.tl.pause();activeLoop.tl.eventCallback('onUpdate',null);activeLoop.tl.eventCallback('onComplete',null)}
 activeLoop=null;
}
function showLoop(){
 releaseLoop();
 show('Harness 怎样跑完这两轮？','<p>教学模拟。首轮计划用 8 秒装包镜头，搜索只返回 6 秒。沿箭头看这两秒怎样改变下一轮，以及工作台在哪里等编导拍板。</p>'+
 '<div class="loopViewer"><iframe title="通勤杯广告的两轮执行动效" tabindex="-1"></iframe><div class="loopNav">'+
 btn('播放演示','motion:play','primary','disabled')+btn('上一步','motion:prev','','disabled')+btn('下一步','motion:next','','disabled')+
 '<span class="loopCount" role="status"></span></div></div>'+
 '<div class="loopGate" hidden>'+btn('模拟编导确认 B 稿','motion:approve','primary')+'<span>采用现有镜头，本单无付费生成。</span></div>'+
 '<div class="loopRelated">'+btn('打开 B 稿交付文件','exhibit:handover','','hidden')+btn('看执行层的工具实例','exhibit:toolExamples')+btn('回全景图','close')+'</div>');
 const frame=modal.querySelector('.loopViewer iframe');
 const state={frame,tl:null,beat:-1,approved:false,playing:false,end:false};
 activeLoop=state;
 frame.onload=()=>{
  if(activeLoop!==state||!modal.open)return;
  const doc=frame.contentWindow;
  if(!doc.loopLesson || !doc.__timelines)return;
  state.lesson=doc.loopLesson;state.tl=doc.__timelines['harness-loop'];
  state.tl.eventCallback('onUpdate',()=>syncLoop(state)).eventCallback('onComplete',()=>{state.playing=false;state.end=true;syncLoop(state,true)});
  syncLoop(state,true);
 };
 frame.srcdoc=loopDocument;
}
function syncLoop(state,force=false){
 if(activeLoop!==state||!modal.open||!state.tl)return;
 const {count,seconds,gate}=state.lesson;
 let beat=Math.min(count-1,Math.floor((state.tl.time()+.00001)/seconds));
 if(!state.approved && beat>=gate){
  beat=gate;state.playing=false;state.tl.pause(gate*seconds,true);
 }
 if(!force && state.beat===beat)return;
 state.beat=beat;
 const waiting=beat===gate&&!state.approved;
 const get=a=>modal.querySelector('[data-a="motion:'+a+'"]');
 const play=get('play');play.textContent=state.end?'重新播放':state.playing?'暂停':'播放演示';play.disabled=waiting;
 get('prev').disabled=beat===0;get('next').disabled=waiting||beat===count-1;
 modal.querySelector('.loopGate').hidden=!waiting;
 modal.querySelector('.loopCount').textContent=(beat+1)+' / '+count+'　'+state.lesson.titles[beat];
 modal.querySelector('.loopRelated [data-a="exhibit:handover"]').hidden=beat<count-1;
}
function moveLoop(command){
 const s=activeLoop;if(!s?.tl)return;
 const {seconds,count,gate}=s.lesson;
 const seek=n=>{s.playing=false;s.end=n===count-1;s.tl.pause(n*seconds+(n>0 ? 0.8 : 0),true);syncLoop(s,true)};
 if(command==='approve'&&s.beat===gate){s.approved=true;seek(gate+1);return}
 if(command==='prev'&&s.beat>0){seek(s.beat-1);return}
 if(command==='next'&&s.beat<count-1&&(s.approved||s.beat<gate)){seek(s.beat+1);return}
 if(command==='play'){
  if(s.end){s.approved=false;seek(0)}
  if(s.beat===gate&&!s.approved)return;
  s.playing=!s.playing;if(s.playing)s.tl.play();else s.tl.pause();syncLoop(s,true);
 }
}
