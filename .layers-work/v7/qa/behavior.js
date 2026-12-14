let tests=0;const ok=(c,m)=>{if(!c)throw Error(m);tests++};
const click=a=>{let b=Array.from(document.querySelectorAll('button')).find(x=>x.dataset.a===a&&x.getBoundingClientRect().width>0);ok(b,'missing '+a);b.click()};
const key=k=>document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));
let seen=[];
const beat=()=>document.querySelector('.fanStage').dataset.beat;
ok(beat()==='vote','Start by voting on the caption');
key('PageDown');ok(beat()==='compare','Show the two sources');
key('PageUp');ok(beat()==='vote','Return to the question');
key('PageDown');key('PageDown');ok(beat()==='answer','Reveal revised brief');
key('PageDown');ok(location.hash==='#intro/0/history/rules','Transition into the first experiment');
key('PageDown');ok(document.querySelector('.ruleScreen').innerText.includes('我也想看喜剧'),'Add a single character');
key('PageDown');ok(document.querySelector('.ruleScreen').innerText.includes('你为什么想你误会了'),'Present the second failure');
for(const id of ['learn','vision','language','chat','reason','agent']){
 key('PageDown');
 ok(location.hash==='#intro/0/history/'+id,'Presenter advances on live track '+id);
}
key('PageDown');ok(location.hash==='#intro/1/team','Presenter reaches the role comparison');
key('PageDown');ok(S.mode==='practice'&&S.plate===1,'Presenter advances to the advertisement');
action('intro:1');key('PageDown');
ok(location.hash==='#intro/1/practice','Diagram opened from an exercise must return to it');
action('intro:0');action('intro:1');
for(const [command,plate] of [['PageDown',2],['PageUp',1],['PageUp',0]]){
 key(command);
 ok(S.mode==='intro'&&S.plate===plate&&location.hash==='#intro/'+plate,'Course navigation after '+command+': '+location.hash);
}
action('mode:map');click('detail:1.1.1');ok(document.querySelectorAll('.receipt img').length===3&&$('app').innerText.includes('metro.png'),'image');action('mode:map');click('start');
for(let i=0;i<4;i++){ok(inBook()&&S.section===0&&S.cycle===i,'architecture');key('PageDown')}
while(S.mode==='guide'&&seen.length<40){let id=guide[S.t].id;seen.push(id);if(id==='choose')click('set:open:1');if(id==='fact')click('set:fact:2');
 if(id==='proof'){let a=$('hours');a.value='12';a.dispatchEvent(new Event('input',{bubbles:true}));ok($('risk').textContent.includes('暂缓'),'risk12');a.value='10';a.dispatchEvent(new Event('input',{bubbles:true}));ok($('risk').textContent.includes('未命中'),'risk10')}
 if(id==='cards'){click('set:clip:2');ok($('app').innerText.includes('对不上'),'wrong');click('set:clip:1')}
 if(id==='gap'){click('set:plan:2');ok(time()[2]===11,'fill');click('set:plan:1');ok(time()[2]===9,'shift')}
 if(id==='deliver'){ok(srt().includes('00:00:09,000 --> 00:00:15,000')&&srt().includes('出门前'),'srt');ok(csv().includes('地铁装包')&&csv().includes('017'),'csv')}
 if(id==='cost')click('set:cost:2');if(id==='ad')click('set:ad:1');
 key('PageDown')
}
const expected = 'compare brief agent agent agent agent control control control recover recover recover recover choose fact proof method service cards gap pack pack pack pack pack deliver cap cap cap cap video cost yield ad result transfer bridge'.split(' ');
ok(seen.join(',')===expected.join(',')&&inBook()&&S.section===1,'lecture order: '+seen.join(','));
for(let i=1;i<book.length;i++){ok(S.section===i,'book');key('PageDown')}
for(let i=0;i<5;i++){ok(S.mode==='cat'&&S.cat===i,'platform');if(i<4)key('PageDown')}
for(let i=0;i<expected.length+book.length+7;i++)key('PageUp');ok(inBook()&&S.cycle===0&&S.section===0,'reverse');
action('mode:map');click('scene');click('detail:4.0.2');action('jump:method');ok(guide[S.t].id==='method','plugin');action('mode:map');click('detail:2.2.0');ok(S.j===2,'versions');action('mode:map');click('scene');click('detail:1.3.0');ok(S.j===3,'framework');
action('detail:4.0.2');ok(S.clip===1,'preserve');click('variant:3');click('variant:2');ok(S.clip===1&&S.plan===1,'keep');
let stash=JSON.stringify(S),pages=printFrames();ok(JSON.stringify(S)===stash&&pages.length===72,'print');
ok(pages.at(-2).includes('风扇广告')&&pages.at(-2).includes('同桌互评')&&pages.at(-1).includes('怎么判断做对了'),'printable practice and takeaway');
const foundationPrint=pages.findIndex(html=>html.includes('foundationFigure'));
ok(foundationPrint>0&&pages[foundationPrint+1].includes('companyPlate')&&pages[foundationPrint].includes('017 长 6 秒')&&!pages[foundationPrint].includes('foundationSwitch'),'Print rationale with the example before the diagram');
let filesOut=[];download=(b,n)=>filesOut.push([b.size,n]);
action('live:srt');action('live:csv');action('save:commute-ad.zip');ok(filesOut[2][0]===11703,'pack');action('more');ok(modal.open,'modal');modal.close();
for(let width of [1,2,3,4,5,6,7,8,9]){key(String(width));ok(group4()===width-1,'key');}
return {tests,seen,filesOut,printed:pages.length}
