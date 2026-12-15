const resp=[],bad=[],lengths={};
const cover=document.querySelector('#pictureBook .pictureSheet > img');
if(!cover || cover.getAttribute('src')!==plates[0].img || !cover.getBoundingClientRect().width ||
   document.documentElement.scrollWidth>innerWidth+2 || document.querySelector('.questionWall')?.getClientRects().length)
  throw Error('The gallery should open on the capability picture without page overflow');
function test(id){
 const f=document.querySelector('.frame'),h=document.body.scrollHeight,w=document.body.scrollWidth;
 const cuts=Array.from(f.querySelectorAll('*')).filter(el=>{
  if(el.classList.contains('shot')||!el.clientWidth)return false;
  const style=getComputedStyle(el);
  // Blink includes glyph overhang in scrollHeight for visible, tightly set headings.
  // The overflowing content is actually clipped only at a non-visible overflow boundary.
  return el.scrollWidth>el.clientWidth+3 ||
    (el.scrollHeight>el.clientHeight+3 && style.overflowY!=='visible');
 }).map(el=>el.tagName+'.'+el.className+' '+el.innerText.slice(0,12));
 // Fonts may change the footer's trailing padding. The last usable control must fit.
 const footerItems=[...document.querySelectorAll('footer > *, footer button')].filter(el=>el.getClientRects().length);
 const contentBottom=Math.max(f.getBoundingClientRect().bottom,...footerItems.map(el=>el.getBoundingClientRect().bottom));
 if(w>innerWidth+2 || (h>innerHeight+2 && contentBottom>innerHeight+2) || cuts.length)
   bad.push([id,w,h,cuts.slice(0,2)]);
 lengths[id]=h;
}
for(const n of [0,1,3,4,2]){
 atPlate(n);draw(false);test('plate'+n);
 if(n===0){
  const control=selector=>document.querySelector('.openingDemo '+selector).click();
  control('[data-open-action="catalog"]');test('capabilityOverview');
  const capabilities=Array.from(document.querySelectorAll('.capGroup [data-capability]'),el=>el.dataset.capability);
  for(const id of capabilities){
   control('[data-capability="'+id+'"]');test('example-'+id);
   control('[data-open-action="overview"]');
  }
  control('[data-capability="write"]');
  control('[data-open-action="brief"]');test('openingBrief');
  control('[data-open-action="choose"]');test('openingChoose');
  control('[data-open-pick="A2"]');test('openingCsv');
  control('[data-open-format="srt"]');test('openingSrt');
  control('[data-open-action="restart"]');
  control('[data-open-action="overview"]');
  control('[data-open-action="poster"]');
 }
}
startFoundation();draw(false);test('foundation-connected');
switchFoundation('alone');test('foundation-alone');
for(const part of [1,2]){
 practiceParts[part].forEach((q,i)=>{
  const id='practice-'+part+'-'+i;
  startPractice(part,i);draw(false);test(id);
  answerPractice(q.answer===0?1:0);test(id+'-retry');
  answerPractice(q.answer);test(id+'-solved');
 });
}
bringLesson('#intro/1/team');test('team');
action('teamCase:1');action('teamDetail:2');test('team-ad');
bringLesson('#intro/1/pause');test('pause');
for(let i=0;i<fieldSteps.length;i++){
 openField(i);test('field-'+i);
 if(fieldChecks[i]){
  fieldAction('fieldVote',1-fieldChecks[i][0]);test('field-retry-'+i);
  fieldAction('fieldVote',fieldChecks[i][0]);test('field-ok-'+i);
 }
}
S.mode='workshop';S.plate=2;S.workshop='review';draw(false);test('review');
discussDecision('verdict','0');test('review-vote');
discussDecision('reveal','all');test('review-records');
S.workshop='roles';
jobCases.forEach((job,i)=>{
 changeJob(i);test('role-'+i);
 if(i===1){
  markCup(2);test('role-1-retry');markCup(0);markCup(1);
 }else if(i===2){
  selectClip('clipPick',0);selectClip('checkClip');test('role-2-retry');
  for(const k of [0,1,3])selectClip('clipPick',k);
  selectClip('checkClip');
 }else{
  if(i===3){voteAd(0);test('role-vote');voteAd(1)}
  discussDecision('decide',1-job.answer);test('role-'+i+'-retry');
  discussDecision('decide',job.answer);
 }
 test('role-'+i+'-solved');
});
S.workshop='brief';draw(false);test('brief-empty');
$('app').querySelector('[data-brief-sample]').click();test('brief-example');
for(const id of ['discuss','summary']){S.workshop=id;draw(false);test(id)}
personalBrief=freshBrief();
for(const id of ['discuss','summary']){S.workshop=id;draw(false);test('empty-'+id)}
for(let mode of ['map','guide','deep','cat']){
 S.mode=mode;
 if(mode==='map'){for(let scene of [true,false]){S.scene=scene;draw(false);test('map'+scene)}}
 if(mode==='guide')for(let t=0;t<guide.length;t++){
  S.t=t;S.clip=1;S.plan=1;draw(false);
  const id=guide[t].id,states={recover:4,agent:4,pack:5,control:3,cap:4};
  for(let n=0;n<(states[id]||1);n++){
   if(id==='control'||id==='cap')action(id+':'+n);
   else {S.recovery=Math.min(3,n);S.mech=Math.min(3,n);S.packet=n;draw(false)}
   test(id+n);
  }
 }
 if(mode==='deep')D.forEach((g,i)=>g.forEach((v,j)=>v[4].forEach((a,k)=>{select(i,j,k);draw(false);test([i,j,k].join('.'))})));
 if(mode==='cat')catalogs.forEach((v,i)=>{S.cat=i;draw(false);test('cat'+i)});
}
for(let n=0;n<book.length;n++){S.mode='book';S.section=n;for(let k=0;k<(n===0?4:1);k++){S.cycle=k;draw(false);test('book'+n+'-'+k)}}return {total:Object.keys(lengths).length,bad}
