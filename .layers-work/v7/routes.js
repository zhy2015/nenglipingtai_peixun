// Each branch is an example for an already configured client. Arrows show requests only.
const xbPaths = [
 {
  label:'查方法和资料', question:'同一句“写两个开头”，为什么要查两个地方？',
  request:'编导想借用老广告的开场节奏，又要保证说的是这款橙色通勤杯。工作台可以分别找做法和事实。',
  stops:[
    ['工作台','带上项目、身份和任务'],
    [['SkillBox','取团队的开场写法'],['AssetHub','检索当前型号的规格表']],
    ['本轮上下文','合并选用的方法、资料片段和出处']
  ],
  result:['拿回一套写法和一条依据','写法要求先给一个通勤动作，再说卖点。规格表只支持“橙色、350 毫升”，旧广告里的保温时长还不能用。'],
  trace:['出错时分开查','两版开头读起来一样，先看选用了哪个技能和版本。容量写错，先看查到了哪份规格表、对应哪个型号。'],
  note:'已接入的工作台可按项目权限直接读取。需要统一鉴权时可由 xbentry 校验。技能也可以提前安装。'
 },
 {
  label:'直接用模型',question:'在星邦 AI 里改两句口播，去哪里看用量？',
  request:'假设应用已经接入公司模型网关。编导把核实过的商品参数交给语言模型，请它改写一句开场白。',
  stops:[
    ['业务应用','提交原稿和修改要求'],
    ['exec-gateway','核对模型额度，按配置选择渠道'],
    ['语言模型','生成两版候选口播']
  ],
  result:['拿回两句候选口播','甲稿用动作开场，“钥匙、手机，还有我的水。”乙稿直接提问，“你通勤包的侧袋里装了什么？”编导再挑一句。'],
  trace:['先确认用的是哪条模型连接','如果走公司模型网关，用项目、时间和请求编号核对模型、渠道与用量。只看工作台显示的模型名字，无法确定费用记在哪里。'],
  note:'客户端也可能直接用自带模型。那次请求可能没有经过 exec-gateway，需要按实际配置查用量。'
 },
 {
  label:'调用业务工具',question:'已经知道素材编号，谁能把原片取回来？',
  request:'编导选中地铁装包镜头 CLIP-017。现在要拿原片，交给剪辑。这里假设项目已接入素材工具。',
  stops:[
    ['工作台','请求取回 CLIP-017'],
    ['xbentry','核对身份和工具权限，转交请求'],
    ['素材服务','检查原片访问权限并读取素材']
  ],
  result:['拿回可用文件或受限的下载地址','下载后打开原片，确认是地铁装包、时长 6 秒。若只拿到缩略图，交接单上仍要标明“缺原片”。'],
  trace:['预览能看，下载被拒，先查权限','查 xbentry 的工具调用记录，核对使用的账号、项目、工具和返回信息。再确认素材服务是否允许下载以及该片的使用范围。'],
  note:'取回已有文件通常不需要重新生成。即使前面用过语言模型来选片，这一步也可以只调用业务工具。'
 },
 {
  label:'用工具调模型',question:'补一张地铁图，两个网关各记了什么？',
  request:'编导批准补图。这里假设工作台通过 xbentry 调生图工具，而工具后端通过公司的模型网关请求图像模型。',
  stops:[
    ['工作台','提交参考图和要求'],
    ['xbentry','验权并记录工具调用'],
    ['生图工具','分配任务编号'],
    ['exec-gateway','选渠道并记录用量'],
    ['图像模型','按要求生成地铁图']
  ],
  result:['先拿任务号，再取成图','工具先返回任务 872。稍后查到成功，取回图片，核对杯子和动作。若状态未知，保留编号继续查。'],
  trace:['把工具记录和模型记录对上','在 xbentry 查谁调了哪个工具。用关联的请求编号，到 exec-gateway 核对调用、重试和结算。两边的编号可能不同。'],
  note:'两处都有记录，不能据此认定扣了两次钱。核对已结算费用、退款和待结算金额，避免把同一笔费用相加。'
 }
];

function routes(n=0) {
  const index=Number.isInteger(+n)&&xbPaths[+n]?+n:0,d=xbPaths[index];
  const node=([name,meaning])=>'<div class="pathNode'+(['SkillBox','AssetHub','xbentry','exec-gateway'].includes(name)?' pathShared':'')+'"><strong>'+esc(name)+'</strong><span>'+esc(meaning)+'</span></div>';
  const steps=d.stops.map(item=>Array.isArray(item[0])?'<div class="pathFork">'+item.map(node).join('')+'</div>':node(item));
  const arrow='<span class="pathArrow" aria-hidden="true"><span>→</span><span>↓</span></span>';
  return '<section class="frame paths"><div class="pathChooser" role="group" aria-label="切换星邦接入示例">'+
    '<b>星邦怎么接</b>'+xbPaths.map(({label},i)=>btn(label,'path:'+i,sel(i===index),'aria-pressed="'+(i===index)+'"')).join('')+
    '</div>'+title(d.question,d.request)+
    '<div class="pathBoard"><div class="pathKey">'+(index===0?'分别读取，合并使用':'请求方向')+'<span>蓝色标出本例用到的星邦共享系统</span></div>'+
    '<div class="pathSteps" role="group" aria-label="请求发往哪里">'+steps.join(arrow)+'</div></div>'+
    '<div class="pathReturns">'+[d.result,d.trace].map(pair=>'<div><h2>'+esc(pair[0])+'</h2><p>'+esc(pair[1])+'</p></div>').join('')+'</div>'+
    '<div class="pathRule"><b>教学示例</b><span>'+esc(d.note)+'</span></div></section>';
}
