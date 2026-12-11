const $=id=>document.getElementById(id),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(label,a,cl='',attrs='')=>'<button class="'+cl+'" data-a="'+a+'" '+attrs+'>'+label+'</button>',sel=(v)=>v?'sel':'',link=k=>'<a href="'+links[k][1]+'" target="_blank" rel="noopener noreferrer">'+links[k][0]+' ↗</a>',refs=keys=>'<div class="src">'+keys.map(link).join('')+'</div>';
const block=(h,b)=>'<div class="block"><h3>'+h+'</h3><p>'+b+'</p></div>',blocks=items=>items.map(([a,b])=>block(esc(a),esc(b))).join(''),card=(s,c='')=>'<div class="card stack '+c+'">'+s+'</div>',note=s=>'<div class="note">'+s+'</div>',split=(a,b,c='')=>'<div class="split '+c+'">'+a+b+'</div>',wrap=s=>'<div class="wrap">'+s+'</div>',chip=(s,c='')=>'<span class="chip '+c+'">'+s+'</span>',ey=s=>'<div class="eyebrow">'+s+'</div>',title=(h,t='')=>'<div class="title"><h1>'+h+'</h1>'+(t?'<p class="lead">'+t+'</p>':'')+'</div>',list=items=>'<div class="numlist">'+items.map(([a,b])=>'<div><b>'+a+'</b><span>'+b+'</span></div>').join('')+'</div>';
const L=['产品与交互','智能体运行','技能 Skill','知识与上下文','工具与连接','基础模型'],C=['#6739ad','#175cae','#995208','#007058','#ad4022','#404caa'];
const tint=i=>'--acc:'+C[i]+';--tint:'+C[i]+'09;--tint2:'+C[i]+'10;--line:'+C[i]+'33;--light:'+C[i]+'0e';
const initial=()=>({section:0,cycle:0,recovery:0,mode:'intro',plate:0,scene:false,i:0,j:0,k:0,t:0,cat:0,open:0,end:0,clip:0,plan:0,fact:0,cost:0,ad:0,mem:{},bridge:0,packet:0,mech:0,control:0,cap:0,hours:10});
let S=initial(),printing=false;
function deep(){
 let {i,j,k}=S,[name,meaning,h,lead,v]=D[i][j],[lab,head,items,end,img,act]=v[k];
 let field=blocks(items),photo='',down='';
 if(Number.isInteger(img))photo=picBox(img,'教学示意','portrait');
 if(img==='strip')photo=picBox('all','教学分镜');
 if(img==='pick'){field=blocks(items.slice(0,2))+pickFeedback();photo=pickCards()}
 if(id4()==='20'||id4()==='21')down=btn('下载示例 Skill 包','save:commute-ad.zip','primary');if(act==='zip')down=btn('下载完整 Skill 包','save:commute-ad.zip','primary');
 if(act==='review')down=btn('下载待核表','save:review.csv');
 if(act==='srt')down=btn('下载原版字幕','save:A1-B1.srt');
 if(act&&/^A\d-B\d$/.test(act))down=btn('分镜 CSV','save:'+act+'.csv')+btn('字幕 SRT','save:'+act+'.srt')+chip('原包时长 3 / 8 / 4');
 if(i===4&&j===0)down+=k===2?btn('处理选片结果 →','jump:gap'):btn('进入选片演示 →','jump:cards');if(i===1&&j===0&&k>0)down+=btn('在交付稿里看这句 →','jump:deliver');
 if(i===2&&j===1)down+=btn('打开可改时间的交付稿 →','jump:deliver');
 const src=i===0&&j===3?['dev','task']:layers[group4()][7].split(' ');
 return '<section class="frame deep" style="'+tint(i)+'"><div class="topline">'+ey(layers[group4()][0]+'　 /　 '+name)+'<span class="explainLink">教学示例</span>'+btn('这一层是什么？','explain','conceptHelp')+'</div>'+title(esc(h),esc(lead))+
 '<div class="dgrid">'+side4()+'<div class="stack">'+
 '<div class="wrap tabs">'+v.map((e,n)=>btn(e[0],'variant:'+n,sel(n===k))).join('')+'</div>'+
 (id4()==='11'?receipt(k):card('<h2>'+esc(head)+'</h2><div class="detailBody '+(photo?img==='strip'||img==='pick'?'hasTrip':'hasPic':'')+'"><div class="stack smallgap">'+field+'</div>'+photo+'</div>'+(down?wrap(down):'')))+'</div></div>'+note(esc(end))+refs(src)+'</section>'
}
function catalog(){
 let [label,h,tag,lead,items,keys,end]=catalogs[S.cat];
 return '<section class="frame catalog"><div class="topline">'+ey('平台实看　 /　 同事演示参考')+chip('外部链接需联网')+'</div>'+wrap(catalogs.map(([a],n)=>btn(a,'cat:'+n,sel(n===S.cat))).join(''))+title(h,lead)+
 split(card(ey(tag)+blocks(items)),card('<h2>打开对应页面</h2><div class="stack links">'+keys.map(link).join('')+'</div><small>公开文档可对照产品说明。星邦入口及部分平台功能需要登录。页面不代为安装、授权或发起调用。</small>','soft'),'wideL')+note(end)+'</section>'
}

const modal=$('modal');
function show(title,content){modal.innerHTML='<div class="topline"><h2>'+title+'</h2>'+btn('关闭　×','close')+'</div>'+content;if(!modal.open)modal.showModal();modal.scrollTop=0}
function introSource(label,url){
 return '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>';
}
