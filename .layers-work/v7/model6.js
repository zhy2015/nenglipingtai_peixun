const capabilityScenes = [
  {
    tab: '广告口播',
    title: '编导明早要拍第一镜，今天能拿走哪一句？',
    prompt: '根据这张商品图和规格表，为把杯子放进通勤包的镜头写一句口播。',
    input: '附上商品图、本款规格表和镜头时长。看图能认出橙色杯身，容量要查规格表。',
    output: '工作台让支持图文输入的模型对照图片和规格，写一句口播，并标明“350 毫升”来自哪一项。',
    delivery: '编导先对容量，再按镜头时长念一遍。字数和动作对得上，就能把这句交给拍摄。',
    evidence: '照片看得出颜色，查不到保温时长。换项目时重新取本款资料，已核实的事实才写进广告。'
  },
  {
    tab: '商品卡',
    title: '运营要一张可以改字的商品卡，交什么文件？',
    prompt: '把杯身画成橙色，旁边写“350 mL”，下次换规格时还要能改字。',
    input: '交代已确认的卖点、卡片尺寸和可编辑要求。只做示意图时，先约定可以简化哪些外观细节。',
    output: '工作台可以让模型写 SVG，用图形描杯身、用文字写容量。浏览器按代码绘制商品卡。',
    delivery: '运营收到可编辑的 SVG，能打开预览、修改文字。渠道要求 PNG 时，再按目标尺寸导出。',
    evidence: '这张商品卡以 SVG 保存。如果客户要求还原真实杯盖，可让工作台排版获准的实拍图。'
  },
  {
    tab: '字幕动效',
    title: '剪辑要一段三秒的卖点动效，可以直接放进时间线吗？',
    prompt: '先让杯子出现，再让“350 mL”从下往上滑，交一段 3 秒 MP4。',
    input: '给工作台商品卡、出现顺序、时长和交付格式。持续三秒的网页动效也需要另行导出，才能交给剪辑。',
    output: '模型可以写关键帧代码。渲染程序画出每一帧，编码器把帧序列存成 MP4。',
    delivery: '拿到 MP4 样片后，播放并检查杯身、字幕出现的时刻和总时长，再导入剪辑时间线。',
    evidence: '这份教学样片已在本地渲染。每秒 30 帧，3 秒共 90 帧。网页动效和视频共用杯子图形、文字和关键帧。'
  },
  {
    tab: '实拍风格镜头',
    title: '要补一段地铁装包的镜头，什么时候能交给剪辑？',
    prompt: '用已授权的商品参考图做一个 3 秒地铁镜头，杯子要完整放进侧袋。',
    input: '提供获准的杯图、镜头动作和时长。若调用付费服务，先确认本项目获准使用的工具和额度。',
    output: '工作台让主模型整理提示词和参数，再请求已接入的视频生成服务。异步服务可以先返回任务编号。',
    delivery: '按编号查到完成后取回视频，播放检查杯盖是否变形、手是否穿过杯身。审核通过，再标记为可用镜头。',
    evidence: '此处是模拟交接单。先确认服务已受理，再看文件是否取回，最后由业务验收镜头。'
  }
];

const capabilitySources = [
  ['模型可接收哪些输入', 'https://platform.claude.com/docs/en/models/overview'],
  ['工具请求与返回', 'https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview'],
  ['HTML 和 SVG 图形示例', 'https://support.claude.com/en/articles/9002504-can-claude-produce-images'],
  ['代码执行与文件生成', 'https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude']
];

function capabilitySVG(animated=false) {
  const motion = animated && !printing ? '<style>@keyframes appear{0%{opacity:0;transform:translateY(9px)}18%,100%{opacity:1;transform:translateY(0)}}@keyframes slide{0%,24%{opacity:0;transform:translateY(18px)}42%,100%{opacity:1;transform:translateY(0)}}.capBottle{animation:appear 3s ease-out infinite}.capCaption{animation:slide 3s ease-out infinite}@media(prefers-reduced-motion:reduce){.capBottle,.capCaption{animation:none}}</style>' : '';
  const svg = '<svg width="660" height="300" viewBox="0 0 330 150" role="img" aria-label="橙色通勤杯示意，容量 350 mL" xmlns="http://www.w3.org/2000/svg">'+motion+
    '<rect width="330" height="150" rx="8" fill="#f9f2e8"/>'+
    '<g class="capBottle"><ellipse cx="64" cy="132" rx="35" ry="4" fill="#e5ceb0"/>'+
    '<rect x="41" y="41" width="47" height="88" rx="10" fill="#dd6a25"/>'+
    '<path d="M43 52v61q0 11 8 12" fill="none" stroke="#f49051" stroke-width="4"/>'+
    '<rect x="39" y="30" width="51" height="14" rx="5" fill="#ac451b"/>'+
    '<path d="M87 32q19 -17 19 3q0 9 -16 10" fill="none" stroke="#b35425" stroke-width="5"/></g>'+
    '<g class="capCaption" fill="#683c28" font-family="PingFang SC, Microsoft YaHei, sans-serif">'+
    '<text x="137" y="65" font-size="21">橙色通勤杯</text>'+
    '<text x="135" y="109" font-size="40" font-weight="700">350 mL</text></g></svg>';
  return svg;
}

function capabilityCard(animated) {
  return '<img class="capCard" src="data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(capabilitySVG(animated))+'" alt="橙色通勤杯示意，容量 350 mL">';
}

function capabilityDownloadButton(kind,label) {
  return printing?'':'<button class="screenOnly capDownload" data-cap-save="'+kind+'" type="button">'+label+'</button>';
}

function capabilityPreview(index) {
  if (index===0) return '<div class="capPreview">'+picBox(1,'教学分镜 · 地铁装包','capPhoto')+
    '<div class="capQuote"><strong>示例口播</strong><p>“350 毫升，放进我的通勤包。”</p></div></div>';
  if (index===1) return '<div class="capPreview">'+capabilityCard(false)+
    '<p class="capCaptionText">SVG 实际渲染</p><code class="capCode">&lt;text x="135" y="109" …&gt;350 mL&lt;/text&gt;</code>'+capabilityDownloadButton('svg','下载商品卡 SVG')+'</div>';
  if (index===2) return '<div class="capPreview">'+capabilityCard(true)+
    '<div class="capTimeline"><div><b>0 秒</b>杯子出现</div><div><b>1 秒</b>字幕滑入</div><div><b>3 秒</b>定格结束</div></div>'+
    '<p>'+(printing?'图为结束时的静帧。时间线标出杯子与字幕出现的时刻。':'网页动效预览 · 3 秒 · 30 帧／秒的样片共 90 帧。')+'</p>'+capabilityDownloadButton('mp4','下载 3 秒 MP4 样片')+'</div>';
  return '<div class="capPreview capRequest"><h3>一次生成请求的交接单</h3>'+
    '<dl><dt>输入</dt><dd>已授权杯图、装包动作、3 秒</dd><dt>执行工具</dt><dd>按项目配置调用视频生成服务</dd><dt>首次返回</dt><dd>任务编号，等待完成</dd><dt>最终验收</dt><dd>取回可播放文件，核对动作、杯身和时长</dd></dl></div>';
}

function modelProof(n=0) {
  const index=Number.isInteger(n)&&n>=0&&n<capabilityScenes.length?n:0;
  const scene=capabilityScenes[index];
  const tabs=capabilityScenes.map((item,i)=>btn(item.tab,'cap:'+i,sel(i===index),'aria-pressed="'+(i===index)+'"')).join('');
  const steps=[['先给工作台什么',scene.input],['工作台怎样做',scene.output],['拿什么验收',scene.delivery]];
  const sourceIndices=[[0],[2],[3],[1]][index];
  const sourceLinks=sourceIndices.map(i=>'<a href="'+capabilitySources[i][1]+'" target="_blank" rel="noopener noreferrer">'+capabilitySources[i][0]+' ↗</a>').join('');
  return '<section class="frame modelProof"><div class="capTop"><strong>工作台能交付什么</strong>'+tabs+'</div>'+
    title(scene.title,'交给工作台的任务　“'+scene.prompt+'”')+
    '<div class="capBody">'+capabilityPreview(index)+'<dl class="capSteps">'+steps.map(([term,description])=>'<div><dt>'+esc(term)+'</dt><dd>'+esc(description)+'</dd></div>').join('')+'</dl></div>'+
    note(printing&&index===2?'样片共 90 帧，时长 3 秒。网页绘制图形，渲染器按照时间线生成每一帧，编码器将帧序列写成可交付的 MP4。':scene.evidence)+'<div class="src">'+sourceLinks+'</div></section>';
}

document.addEventListener('click',event=>{
  const button=event.target.closest('[data-cap-save]');
  if(!button)return;
  if(button.dataset.capSave==='svg'){
    download(new Blob([capabilitySVG()],{type:'image/svg+xml;charset=utf-8'}),'橙色通勤杯.svg');
    return;
  }
  const name='橙色通勤杯-3秒.mp4';
  const bytes=Uint8Array.from(atob(files[name]),character=>character.charCodeAt(0));
  download(new Blob([bytes],{type:'video/mp4'}),name);
});
