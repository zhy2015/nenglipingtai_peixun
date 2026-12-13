// The presenter uses an authorised workspace. The learner can repeat each move offline.
const fieldSteps=[
 ['选账号',2,'我从哪儿开始？','演示同事打开项目组批准使用的工作台，请大家一起找项目名称和当前账号。'],
 ['交代任务',3,'发哪句话，带哪两份材料？','用隐去客户信息的样例。贴入任务，附上两份材料，请同事读出要等人确认的地方。'],
 ['核对依据',3,'助手说找到了。依据在哪儿？','让大家指出一个能用的数字、一条不能照搬的卖点，再打开素材查询记录。'],
 ['遇到限制',2,'搜得到 017，为什么剪辑还在等？','演示账号没有下载权限时怎么交接。有权限时也请打开这里的受限样例对照。'],
 ['检查交付',2,'现在到底能交什么？','对照分镜和字幕，检查第 9 秒，再按请求编号核对补图费。']
];
const fieldBrief='请为橙色 B 款通勤杯做一条 15 秒竖屏广告。按团队清单找完整的地铁装包镜头，采用已确认的 3、6、6 秒配时。核对本款规格，旧广告只参考节奏。交分镜表、字幕和缺少的素材清单。卖点没依据先问我，花钱或外发前等我同意。';
const fieldSources=[
 ['B 款规格表','橙色通勤杯 · 容量 350 毫升。未列保温时长。'],
 ['A 款旧广告','出门拿杯 → 地铁装包 → 到工位喝水。旧款广告词为“保温 12 小时”。仅供参考节奏。']
];
const fieldStart=i=>segments.evidence.start+fieldSteps.slice(0,i).reduce((s,t)=>s+t[1],0);
const fieldRoute=i=>'intro/2/demo'+(i?'/'+(i+1):'');
const openField=i=>bringLesson('#'+fieldRoute(i));
function fieldContent(i){
 const split=(a,b)=>'<div class="fieldPair"><article>'+a+'</article><article>'+b+'</article></div>';
 const tag=t=>'<strong class="fieldTag">'+t+'</strong>';
 const item=(a,b)=>'<div class="fieldRow"><b>'+a+'</b><p>'+b+'</p></div>';
 if(i===0)return split(
   tag('同事现场操作')+'<h2>先看账号，再开新任务</h2>'+
   '<p>用团队指定的入口，例如项目已配置的豆包工作或 WorkBuddy。先选对项目，再打开对话。</p>'+
   '<p>找不到项目或工具？请项目负责人核对账号和权限。未接入的环节用右侧样例跟做。</p>',
   tag('课堂模拟 · 本页不连接公司账号')+`<div class="fieldScene">${picBox(1)}<div><b>通勤杯广告</b><p>目标是交给投放一条 15 秒成片。你负责把已定的方案交给剪辑。</p></div></div>`+
   '<h2>同样是 017，用谁的账号查？</h2>'+fieldPick(['私人账号','项目已授权的账号']));
 if(i===1)return split(tag('交给助手的任务')+'<p class="fieldCopy">'+fieldBrief+'</p>'+btn('复制这段任务','fieldCopy','primary'),
   tag('课堂模拟 · 两份可下载的练习材料')+fieldSources.map(([name,copy],j)=>item(name,copy)+btn('下载 '+name+' TXT','fieldFile:'+j)).join(''));
 if(i===2)return split(tag('课堂模拟 · 对照原始资料')+
   item('挑片清单 · SkillBox','只选看得见杯子完整放入侧袋的竖屏镜头。')+
   item('017 号镜头 · 工具回执','地铁装包，全程可见。竖屏，6 秒，可预览。')+
   item('B 款规格表 · AssetHub','容量 350 毫升。保温时长一栏没有数据。'),
   tag('看完再决定')+'<h2>哪句能用在本次口播里？</h2>'+fieldPick(['350 毫升，放进通勤包的侧袋。','保温 12 小时，通勤一整天。']));
 if(i===3)return split(tag('课堂模拟 · 项目账号查询结果')+
   '<div class="fieldScene">'+picBox(1)+'<div><b>017　地铁装包</b><p>6 秒 · 竖屏</p></div></div>'+
   item('工具可以调用','xbentry 确认这个项目可以查素材。')+
   item('原片还不能下载','素材服务只开放了预览。剪辑还缺能导入软件的文件。'),
   tag('你会怎么交接？')+'<h2>离交片只剩半小时</h2>'+fieldPick(['把预览链接当原片交过去','发出缺件清单，请负责人协调授权']));
 return split(tag('交给剪辑 · 课堂样例')+item('两份文件一起查','第二镜从第 3 秒到第 9 秒。打开两份文件，检查第三镜和第三句是否同时从第 9 秒开始。')+
   wrap(btn('下载分镜表 CSV','cut:csv')+btn('下载字幕 SRT','cut:srt'))+
   item('017 原片待授权','剪辑可以先排时间线。取回原片、导出并验收后，才能交给投放。'),
   tag('课堂模拟 · 费用单独核对')+item('这次改分镜','只调整配时，没有付费补画面。')+
   item('另一笔海报补图 · 请求 018','xbentry 记下谁发起。exec-gateway 记下示例图像模型生成 1 张，费用 0.20 元。两条记录只算一笔费用。')+
   '<p class="fieldAsk">接下来，看看 AI 的交稿消息和记录能否对上。</p>');
}
const fieldChecks={
 0:[1,'用项目账号。能调用哪些工具，还要看项目授权。','私人账号可能看不到项目。不要把公司资料转到个人账号。'],
 2:[0,'350 毫升有本款规格为证。保温时长要请客户补证。','12 小时只出现在旧款广告里。本款规格表写了什么？'],
 3:[1,'发给剪辑和负责人：“017 有预览，原片待授权。请协调开通，取回后核对编号和时长。”','能在网页播放不代表拿到了原片。还缺谁来开通下载？']
};
let fieldVotes={};
function fieldPick(options){
 return '<div class="fieldPicks">'+options.map((s,j)=>btn(s,'fieldVote:'+j)).join('')+'</div><p class="fieldReply" role="status"></p>';
}
function fieldResult(){
 const v=fieldVotes[S.demo],r=fieldChecks[S.demo];
 if(v==null||!r)return;
 $('app').querySelectorAll('.fieldPicks button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===v)));
 const box=$('app').querySelector('.fieldReply');
 box.textContent=v===r[0]?r[1]:r[2];
 box.classList.toggle('retry',v!==r[0]);
}
function fieldPage(){
 const i=S.demo,step=fieldSteps[i];
 const nav=fieldSteps.map(([label,min],j)=>btn(`<small>0${j+1}　${min} 分钟</small>${label}`,'fieldStep:'+j,'',j===i?'aria-current="step"':'')).join('');
 return workshopFrame('同事演示 · 通勤杯广告　/　课堂模拟',fieldStart(i)+'–'+fieldStart(i+1),step[2],
  '<nav class="fieldNav" aria-label="12 分钟现场操作">'+nav+'</nav><p class="fieldCue"><b>现场</b>　'+step[3]+'</p>'+fieldContent(i));
}
function fieldFoot(){
 const i=S.demo;
 return '<div class="practiceNav">'+btn('星邦底座图','fieldMap')+agendaButton()+'</div><div class="practiceNav">'+
 btn('← '+(fieldSteps[i-1]?.[0]||'补图费用'),'prev')+btn((fieldSteps[i+1]?.[0]||'验收交稿')+' →','next','primary')+'</div>';
}
function fieldAction(op,b){
 const i=S.demo;
 if(op==='fieldStep')return openField(Number(b));
 if(op==='fieldVote'){fieldVotes[i]=Number(b);fieldResult();return}
 if(op==='fieldMap')return bringLesson('#intro/2',{mapReturn:'#'+fieldRoute(i)});
 if(op==='fieldCopy')return copyTask(fieldBrief);
 if(op==='fieldFile'){
  const [title,body]=fieldSources[Number(b)];
  download(new Blob(['\ufeff星邦培训 · 课堂模拟\n'+title+'\n'+body],{type:'text/plain;charset=utf-8'}),title+'.txt');
 }
}
// No network fallback. Copy only on an explicit click and allow manual selection offline.
async function copyTask(copy){
 try{
  await navigator.clipboard.writeText(copy);
  msg('已复制，可粘贴到项目批准的工作台');
 }catch{
  show('长按或全选，复制任务','<p class="copyFallback">'+esc(copy)+'</p>'+btn('完成','close'));
  const range=document.createRange();range.selectNodeContents(document.querySelector('.copyFallback'));
  const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
 }
}
