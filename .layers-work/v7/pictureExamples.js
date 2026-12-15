// Use the actual downloadable files. The account and catalogue below are fictional.
function skillSample(i){
 const files=['SKILL.md','assets/shots.csv','scripts/build.py','output/A1-B1.csv'];
 const guide=[
  '助手按这份说明先核对型号和卖点，再围绕一个生活动作写开场。',
  '每行是一个镜头。模板固定了画面和时间，把开场、收尾两句留给编导替换。',
  '这段 Python 程序把三种开场和两种收尾组合成六版，逐版生成分镜和字幕。',
  '这是第一种开场配第一种收尾的成稿，剪辑可以分别下载分镜和字幕。'
 ];
 const file=files[i];
 return '<p>'+guide[i]+'</p><h3>'+file+'</h3><pre tabindex="0" aria-label="文件原文">'+esc(specimenFiles[file].trimEnd())+'</pre>'+
  wrap((i===3?btn('分镜 CSV','save:A1-B1.csv')+btn('字幕 SRT','save:A1-B1.srt'):'')+
  btn('下载完整技能包 ZIP','save:commute-ad.zip','primary'));
}
function spendSample(i){
 const denied=i===1;
 return '<p>编导想知道昨天哪条广告花的钱最多。工作台通过 MCP 向工具服务发出请求。</p>'+
  '<dl><dt>请求</dt><dd>查昨天的广告，按消耗从高到低排列，只取第一条。</dd>'+
  '<dt>权限</dt><dd>'+(denied?'当前账号没有读取投放报表的权限。':'当前账号可读取投放报表。')+'</dd>'+
  (denied?'<dt>执行</dt><dd>服务端拒绝查询，未读取报表。</dd><dt>回执</dt><dd><b>没有数据返回。</b> 请投放同事提供报表或开通只读权限。</dd>':
  '<dt>执行</dt><dd>查询工具从投放系统取回昨日排名第一的广告。</dd><dt>回执</dt><dd><b>A17 · 3,280 元</b><br>原片开头为“出门又忘带水了？”</dd>')+
  '</dl><details><summary>看 MCP 请求和返回示例</summary><pre>'+esc(JSON.stringify({
   jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'query_ad_spend',arguments:{day:'yesterday',order:'spend_desc',limit:1}}
  },null,2))+'\n\n'+esc(JSON.stringify({
   jsonrpc:'2.0',id:1,result:{content:[{type:'text',text:denied?'无报表读取权限':'A17，消耗 3280 元，开头为“出门又忘带水了？”'}],isError:denied}
  },null,2))+'</pre><p>工具名、入参和回执均为本例设定。工作台用 MCP 传递消息，投放系统提供数据。</p></details>';
}
function knowledgeSample(i){
 const old=i===1;
 return '<p>商品负责人上传了 B 款规格表。知识库保留了文档名和行号，便于编导回看原文。</p>'+
  '<dl><dt>提问</dt><dd>'+(old?'能写“保温 12 小时”吗？':'这只通勤杯能装多少水？')+'</dd>'+
  '<dt>检索</dt><dd>'+(old?'旧款广告 · 第 2 句<q>保温 12 小时</q>':'B 款规格表 · 第 1 行<q>容量　350 mL</q>')+'</dd>'+
  '<dt>核对</dt><dd>'+(old?'旧广告对应其他型号。B 款规格表中没有保温时长。':'型号和单位都对得上，可以写进新品广告。')+'</dd>'+
  '<dt>回答</dt><dd>'+(old?'<b>暂不写保温时长。</b> 请商品负责人补充 B 款资料。':'这款通勤杯容量为 <b>350 mL</b>。<br>依据为 B 款规格表第 1 行。')+'</dd></dl>';
}
function showPictureExample(n,index){
 const {zones}=plates[n],source=zones.find(q=>q.source);
 const [title,labels,sample,initial]={
  8:['通勤杯技能包',['写法说明','镜头模板','生成脚本','成稿'],skillSample,index],
  9:['查询广告消耗',['有读取权限','无读取权限'],spendSample,zones[index].k==='access'?1:0],
  10:['核对新品卖点',['查容量','查保温时长'],knowledgeSample,zones[index].k==='old'?1:0]
 }[n];
 show(title,'<section class="pictureExample" data-example="'+n+'"><small>课堂模拟 · '+(n===8?'commute-ad':'仅使用本页示例数据')+'</small>'+
  '<div role="group" aria-label="切换示例">'+labels.map((t,i)=>'<button data-sample="'+i+'">'+t+'</button>').join('')+'</div>'+
  '<article aria-live="polite"></article><div class="sampleSource">'+introSource(source.t,source.source)+'</div></section>');
 const example=modal.querySelector('.pictureExample');
 function choose(i){
  for(const b of example.querySelectorAll('[data-sample]'))b.setAttribute('aria-pressed',String(+b.dataset.sample===i));
  example.querySelector('article').innerHTML=sample(i);
 }
 example.onclick=e=>{
  const b=e.target.closest('[data-sample]');
  if(b)choose(+b.dataset.sample);
 };
 choose(initial);
}
