// The three views share one dialog. Keep each view's selection while teaching.
const skillViews = [
 {id:'files', label:'拆开技能包', render:renderSkillFiles, mount:mountSkillFiles},
 {id:'run', label:'播放执行过程', render:renderSkillRun, mount:mountSkillRun},
 {id:'compare', label:'对照交付结果', render:renderSkillComparison, mount:mountSkillComparison}
];
function showSkillStudio(){
 showTeachingStudio({
  kind:'skill',title:'一份 Skill 怎样交出六版分镜？',views:skillViews,
  summaryText:'原版模板按 3、8、4 秒写。核实素材后，课堂 B 稿才改为 3、6、6 秒。',
  hero:'<figure class="skHeroFilm"><img src="'+filmSource+'" alt="分镜示意，玄关拿杯、地铁装包、杯子立在工位">'+
   '<figcaption><span>玄关 · 3 秒</span><span>装包 · 8 秒</span><span>工位 · 4 秒</span></figcaption></figure>',
  footer:'<div>'+btn('查看完整 SKILL.md','exhibit:skillFile','primary')+btn('下载示例包 ZIP','save:commute-ad.zip')+btn('回郊游例子','exhibit:skillStructure')+'</div>'+
   '<a href="'+esc(diagramSources.skills[1])+'" target="_blank" rel="noopener noreferrer">Agent Skills 规范 ↗</a>'
 });
}

function renderSkillComparison(){
 return '<div class="skCompare">'+
  '<h3>同一份需求，交给剪辑的东西有什么不同？</h3>'+
  '<blockquote>“给这款橙色通勤杯写一条 15 秒广告。先给我几个开场，再把选中的版本交给剪辑。”</blockquote>'+
  '<div class="skProofPair"><article class="skPlainProof"><h4>直接请模型起草</h4>'+
  '<p class="skDraftQuote">“清晨出门，拿起通勤杯。路上放进包里，到工位喝一口水。”</p>'+
  '<p>这份示例回复交代了故事。剪辑接手时还要问每一镜占几秒、哪些商品说法有出处、字幕从哪里切。</p></article>'+
  '<article class="skMethodProof"><h4>按团队 Skill 交稿</h4>'+
  '<p class="skDraftQuote">3 个开场 × 2 个收尾，三镜固定为 3、8、4 秒。</p>'+
  '<p>写法来自说明，时码来自模板。执行环境运行脚本后，每个版本都有同名分镜表和字幕，待核卖点另列一张表。</p></article></div>'+
  '<div class="skVersions"><div class="skVersionsHead"><h4>选一组开场和收尾</h4><span>原包中的六套草稿</span></div>'+
  '<div data-skill-choices></div><div data-skill-artifact></div></div></div>';
}

function mountSkillComparison(panel){
 const readLines = file=>specimenFiles[file].trim().split(/\r?\n/);
 const options = [
  {key:'open',label:'开场',prefix:'A',lines:readLines('assets/openings.txt')},
  {key:'end',label:'收尾',prefix:'B',lines:readLines('assets/endings.txt')}
 ];
 const state = {open:1,end:1,preview:'shots'};
 const choiceBox = panel.querySelector('[data-skill-choices]');
 const output = panel.querySelector('[data-skill-artifact]');
 const previews = [{id:'shots',label:'分镜表'},{id:'srt',label:'字幕'},{id:'review',label:'待核卖点'}];
 choiceBox.innerHTML = options.map(({key,label,prefix,lines})=>
  '<div class="skChoiceLine" role="group" aria-label="'+label+'"><b>'+label+'</b><div>'+lines.map((line,i)=>
  '<button type="button" data-skill-'+key+'="'+(i+1)+'" aria-pressed="'+(i===0)+'"><span>'+prefix+(i+1)+'</span>'+esc(line)+'</button>'
  ).join('')+'</div></div>').join('');
 output.innerHTML = '<div class="skArtifactHead"><strong data-skill-version aria-live="polite"></strong>'+
  '<div class="skFormat" role="group" aria-label="预览内容">'+previews.map(v=>
  '<button type="button" data-skill-preview="'+v.id+'" aria-pressed="'+(v.id===state.preview)+'">'+v.label+'</button>'
  ).join('')+'</div></div><div class="skProofBody"></div><div class="skArtifactDownloads"></div>';
 const body = output.querySelector('.skProofBody');
 const downloads = output.querySelector('.skArtifactDownloads');
 function update(){
  const id = 'A'+state.open+'-B'+state.end;
  output.querySelector('[data-skill-version]').textContent = id+' · '+(state.preview==='review'?'全包待核清单':'15 秒分镜稿');
  for(const key of ['open','end','preview']){
   for(const button of panel.querySelectorAll('[data-skill-'+key+']')){
    button.setAttribute('aria-pressed',String(button.getAttribute('data-skill-'+key)===String(state[key])));
   }
  }
  if(state.preview==='srt'){
   body.innerHTML = '<pre class="skRawText">'+esc(specimenFiles['output/'+id+'.srt'].trimEnd())+'</pre>';
  }else if(state.preview==='review'){
   body.innerHTML = '<div class="skReview"><strong>“保温 12 小时，早出晚归也安心。”</strong>'+
    '<p>这句话来自旧广告。教学用 B 款资料只给出颜色和容量，编导需要补当前型号的保温时长依据。六版草稿共用这份待核清单。</p></div>'+
    '<details><summary>查看 review.csv 原文</summary><pre class="skRawText">'+esc(specimenFiles['output/review.csv'].trimEnd())+'</pre></details>';
  }else{
   // This teaching CSV uses unquoted fields and Chinese punctuation in copy.
   const rows = readLines('output/'+id+'.csv').slice(1).map(row=>row.split(','));
   body.innerHTML = '<div class="skFrames">'+rows.map(([n,start,end,scene,voice])=>
    '<article><div class="skFrameImage skFrame'+esc(n)+'"><img src="'+filmSource+'" alt="'+esc(scene)+'"></div>'+
    '<div class="skFrameText"><b>'+esc(start)+'–'+esc(end)+' 秒</b><p>'+esc(scene)+'</p><p class="skVoice">“'+esc(voice)+'”</p></div></article>'
   ).join('')+'</div>';
  }
  downloads.innerHTML = state.preview==='review'?btn('下载待核表 CSV','save:review.csv'):
   btn('下载 '+id+' 分镜 CSV','save:'+id+'.csv')+btn('下载同版字幕 SRT','save:'+id+'.srt');
 }
 const change = event=>{
  const button = event.target.closest('button');
  if(!button) return;
  if(button.hasAttribute('data-skill-open')) state.open=Number(button.dataset.skillOpen);
  else if(button.hasAttribute('data-skill-end')) state.end=Number(button.dataset.skillEnd);
  else if(button.hasAttribute('data-skill-preview')) state.preview=button.dataset.skillPreview;
  else return;
  update();
 };
 panel.addEventListener('click',change);
 update();
 return ()=>panel.removeEventListener('click',change);
}
