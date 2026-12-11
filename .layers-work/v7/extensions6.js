Object.assign(links,{modelInputs:capabilitySources[0],toolCalls:capabilitySources[1],svgGraphics:capabilitySources[2],programFiles:capabilitySources[3]});
// A guide topic can expose several independently addressable teaching states.
const guideStates = {
  agent:   { field:'mech',     count:4, next:'下一项机制' },
  control: { field:'control',  count:3, next:'看下一步授权' },
  recover: { field:'recovery', count:4, next:'看下一种状态' },
  pack:    { field:'packet',   count:5, next:'下一个文件' },
  cap:     { field:'cap',      count:4, next:'看下一种交付' }
};
guide.splice(guide.findIndex(g=>g.id==='recover'), 0, {
  id:'control', layer:1, name:'Harness 如何管住一次付费动作', render:()=>harnessProof(S.control),
  teacher:'先问编导批的是文案还是制图，再点“批准一张”。请大家指认哪一步真的能拦住订单。最后查回原图，问如果供应商不支持查单，工作台还能确认什么。',
  src:['harness','state']
});
guide.splice(guide.findIndex(g=>g.id==='video'), 0, {
  id:'cap', layer:5, name:'工作台能交付什么', render:()=>modelProof(S.cap),
  teacher:'请大家依次当一回编导、运营和剪辑。看到商品卡时问“给其他人改字，要哪个文件？”看到视频任务号时问“这会儿剪辑能拿走什么？”',
  src:['modelInputs','toolCalls','svgGraphics','programFiles']
});
function currentLecture() {
  const g=guide[S.t];
  return g.render ? g.render() : lecture();
}
function guidePath(g) {
  const states=guideStates[g.id];
  return 'talk/'+g.id+(states?'/'+S[states.field]:'');
}
function setGuideState(id, value=0) {
  const states=guideStates[id];
  if(states) S[states.field]=Number.isInteger(value)&&value>=0&&value<states.count?value:0;
}
function guideAdvanceLabel() {
  const states=guideStates[guide[S.t].id];
  if(states && S[states.field]+1<states.count) return states.next+' →';
  return S.t===guide.length-1?'星邦底座 →':'下一步　→';
}
