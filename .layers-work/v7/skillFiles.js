// The explorer reads previews directly from the ZIP embedded in this page.
const sfDirs = [
 {key:'references', title:'参考资料', first:'references/style.md'},
 {key:'assets', title:'模板与文案', first:'assets/shots.csv'},
 {key:'scripts', title:'导出程序', first:'scripts/build.py'},
 {key:'output', title:'示例成品', first:'output/A1-B1.csv'}
];
const sfParts = {
 meta:{
  label:'名称与用途', from:1, to:4, heading:'什么时候用这份 Skill？',
  body:'两组 --- 之间是 YAML 文件头。name 给出技能名，description 说明用途和适用任务。这两项必填，工作台可以先把它们交给模型挑选方法。',
  example:'“给橙色通勤杯写个 15 秒分镜，准备两个开头让我选。”'
 },
 method:{
  label:'写作步骤', from:8, to:11, heading:'把团队经验写成具体动作',
  body:'文件头后面是 Markdown 正文，供模型在选用技能后读取。这里把经验写成步骤：先核当前型号的卖点，再选能拍出来的动作。编导要先挑方向，就先交开场候选。',
  example:'“手从钥匙旁拿起橙色杯子”能直接画成第一镜。'
 },
 delivery:{
  label:'交稿要求', from:12, to:16, heading:'交给剪辑什么？',
  body:'工作台有执行权限时可以运行包内脚本，组合开场和结尾。编导拿到分镜、字幕和待核清单，再决定用哪一版。',
  example:'A1-B1.csv 是第一种开场搭配第一种结尾的分镜，A1-B1.srt 给出同一版的字幕时间。'
 }
};
const sfFileNotes = {
 'README.md':['使用说明','编导可以先看样例，也可以按这里的命令重新生成一组分镜和字幕。'],
 'references/style.md':['哪些卖点有出处？','本例允许写 B 款容量 350 毫升。旧广告的“保温 12 小时”属于 A 款，须另查 B 款依据。'],
 'assets/shots.csv':['三镜头的填写模板','起秒、止秒和画面已经定好。首尾口播留出占位符，供脚本填入不同备选句。'],
 'assets/openings.txt':['开场备选','一行是一种开头。第一行“钥匙、手机，还有我的水。”会进入 A1 开头的版本。'],
 'assets/endings.txt':['收尾备选','每行写一句收尾。脚本把每个开场和每个结尾配对，便于编导比较。'],
 'assets/review.txt':['留给编导核对的文案','本例把“保温 12 小时”单独列出，交稿时提醒编导查证。'],
 'scripts/build.py':['脚本把模板变成文件','程序把每个镜头写入 CSV，再按同一组起止时间写出 SRT。这里展示这几行真实代码。'],
 'output/summary.csv':['从这里挑版本','索引把每组开场、结尾和对应的两个文件列在同一行，便于编导挑稿。'],
 'output/review.csv':['待核句子清单','“保温 12 小时”的证据有待补齐。剪辑可以从这张表看到原因。']
};
function sfLeaves(folder){
 const first=folder.first;
 return [first,...Object.keys(specimenFiles).filter(path=>path.startsWith(folder.key+'/')&&path!==first).sort()];
}
function sfIcon(type){
 return '<i class="sf-icon sf-icon-'+type+'" aria-hidden="true"></i>';
}
function sfFileButton(path,active,tag=''){
 const selected=path===active;
 return '<button type="button" class="sf-file" data-sf-file="'+esc(path)+'" aria-pressed="'+selected+'">'+
  sfIcon('file')+'<span class="sf-filename">'+esc(path.split('/').pop())+'</span>'+
  (tag?'<span class="sf-kind">'+tag+'</span>':'')+'</button>';
}
function sfDirectory(path,open){
 const items=sfDirs.map(folder=>{
  const expanded=open.has(folder.key);
  const children=expanded?'<div class="sf-children">'+sfLeaves(folder).map(name=>sfFileButton(name,path)).join('')+'</div>':'';
  return '<div class="sf-folder"><button type="button" class="sf-dir" data-sf-dir="'+folder.key+'" aria-expanded="'+expanded+'">'+
   '<span class="sf-caret" aria-hidden="true"></span>'+sfIcon('folder')+'<span><strong>'+folder.key+'/</strong><small>'+folder.title+'</small></span></button>'+children+'</div>';
 }).join('');
 return '<div class="sf-tree-head">'+sfIcon('package')+'<h3>commute-ad/</h3></div>'+
  sfFileButton('SKILL.md',path,'必需')+
  '<p class="sf-divider">可选文件与目录</p><div class="sf-folders">'+items+'</div>'+
  sfFileButton('README.md',path);
}
function sfLines(path){
 return specimenFiles[path].replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trimEnd().split('\n');
}
function sfSourceLine(line){
 const field=line.match(/^(name|description):/);
 if(field)return '<b class="sf-key">'+field[0]+'</b>'+esc(line.slice(field[0].length));
 if(line==='---'||line.startsWith('#'))return '<span class="sf-marker">'+esc(line)+'</span>';
 return esc(line);
}
function sfPreview(path,part,full){
 const mainFile=path==='SKILL.md', source=sfLines(path), segment=sfParts[part];
 let from=1,to=source.length;
 if(mainFile){from=segment.from;to=segment.to}
 else if(!full){
  if(path==='scripts/build.py'){from=64;to=70}
  else{to=Math.min(to,12)}
 }
 const excerpt=source.slice(from-1,to);
 const rows=excerpt.map((line,i)=>'<div class="sf-line"><span class="sf-gutter" aria-hidden="true">'+(i+from)+'</span><code>'+sfSourceLine(line)+'</code></div>').join('');
 const nav=mainFile?'<div class="sf-parts" role="group" aria-label="选择 SKILL.md 段落">'+Object.entries(sfParts).map(([key,entry])=>
  '<button type="button" data-sf-part="'+key+'" aria-pressed="'+(part===key)+'">'+entry.label+'</button>').join('')+'</div>':'';
 const context=sfFileNotes[path]||(path.endsWith('.srt')?
  ['同版字幕','每条字幕都有开始、结束时间和对应口播。剪辑导入 SRT 后可以按时间码检查画面。']:
  ['交给剪辑的分镜表','每行对应一镜，画面、口播、起止时间和依据都在同一行。文件名对应编导选的开场和结尾。']);
 const title=mainFile?segment.heading:context[0], body=mainFile?segment.body:context[1];
 const clipped=!mainFile&&(from>1||to<source.length||full);
 const extent=(from===1&&to===source.length?'全文':'原文节选')+' · 第 '+from+'–'+to+' 行';
 return '<div class="sf-path">'+sfIcon('file')+'<span>commute-ad/</span><strong>'+esc(path)+'</strong></div>'+nav+
  '<div class="sf-editor"><div class="sf-source"><div class="sf-source-head"><span>'+esc(path.split('/').pop())+'</span><small>'+extent+'</small></div>'+
  '<div class="sf-buffer" aria-label="文件原文">'+rows+'</div>'+
  (clipped?'<button type="button" class="sf-full" data-sf-full aria-pressed="'+full+'">'+(full?'返回节选':'查看文件全文')+'</button>':'')+'</div>'+
  '<aside class="sf-note" aria-label="本段讲解"><h4>'+esc(title)+'</h4><p>'+esc(body)+'</p>'+
  (mainFile?'<blockquote>'+esc(segment.example)+'</blockquote>':'')+'</aside></div>';
}
function renderSkillFiles(){
 return '<p class="sf-definition"><strong>一个 Skill，就是一套可复用的做事方法。</strong> 最小的技能包只需一份 SKILL.md。点开目录，看看这支团队还给编导配了哪些材料。</p>'+
  '<div class="skillStructure sf-explorer"><nav class="sf-tree" aria-label="教学技能包目录">'+
  sfDirectory('SKILL.md',new Set())+'</nav><div class="sf-preview">'+sfPreview('SKILL.md','meta',false)+'</div></div>'+
  '<section class="sf-questions"><h3>换一个请求，这份 Skill 能帮上什么？</h3><div>'+
  '<details name="sk-scenario"><summary>写两个开场</summary><p>适合。模型读正文和参考写法，用“玄关拿起水杯”写两个候选。编导先挑方向，这一步可以直接交文字。</p></details>'+
  '<details name="sk-scenario"><summary>查一条原片有几秒</summary><p>要读取媒体文件。编导给出原片或素材编号，工作台调用获准使用的媒体探测工具，实际时长来自工具回执。</p></details>'+
  '<details name="sk-scenario"><summary>导出剪辑用的字幕</summary><p>可以用包内脚本。模型按说明准备三镜模板，工作台在有 Python 和写入权限的环境中运行程序，剪辑拿到带时间码的 SRT。</p></details>'+
  '</div></section>';
}
function mountSkillFiles(root){
 const explorer=root.matches('.sf-explorer')?root:root.querySelector('.sf-explorer');
 if(!explorer||explorer.dataset.sfMounted)return;
 explorer.dataset.sfMounted='true';
 const nav=explorer.querySelector('.sf-tree'), preview=explorer.querySelector('.sf-preview'), open=new Set();
 let path='SKILL.md',part='meta',full=false;
 explorer.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button||!explorer.contains(button))return;
  const restoreFocus=document.activeElement===button, key=Object.keys(button.dataset).find(name=>name.startsWith('sf'));
  if(!key)return;
  const value=button.dataset[key];
  if(key==='sfDir'){
   if(open.has(value))open.delete(value);
   else{open.add(value);path=sfDirs.find(folder=>folder.key===value).first;full=false}
  }else if(key==='sfFile'){path=value;full=false}
  else if(key==='sfPart')part=value;
  else if(key==='sfFull')full=!full;
  else return;
  const treeScroll=nav.scrollTop;
  nav.innerHTML=sfDirectory(path,open);
  nav.scrollTop=treeScroll;
  preview.innerHTML=sfPreview(path,part,full);
  if(restoreFocus){
   const replacement=Array.from(explorer.querySelectorAll('button')).find(el=>el.dataset[key]===value);
   replacement?.focus({preventScroll:true});
  }
 });
}
