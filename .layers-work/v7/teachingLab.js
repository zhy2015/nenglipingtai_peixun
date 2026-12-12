// The ten questions, their screenshots and the saved answers ship with the offline course.
// Network calls are opt-in. Only an exercise ID and an option number can leave this page.
const teachingSite='https://test.bondtechdigital.com';
const onlineTeaching=location.origin===teachingSite;

function teachingButton(id){
 if(!teachingSets[id])return '';
 return `<button type="button" data-teaching="${id}" aria-haspopup="dialog">${id==='reason'?'':'<em>选讲</em>'}AI 实测 <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13 13 3M3 3h10v10" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button>`;
}

function teachingPrompt(item){
 const prompt=esc(item.prompt);
 if(!item.focus)return prompt;
 const focus=esc(item.focus);
 return prompt.replace(focus,'<mark>'+focus+'</mark>');
}

function openTeaching(lesson){
 const activity=teachingSets[lesson];
 const cards=activity.cases.map((item,i)=>`
  <section class="aiPair" aria-labelledby="pair${i}">
   <h3 id="pair${i}"><span>${i?'B':'A'}</span>${esc(item.label)}</h3>
   <p class="aiPrompt">${teachingPrompt(item)}</p>
   ${item.rule?`<p class="aiRule"><b>手写程序</b>${esc(item.rule)}</p>`:''}
   <div class="aiAnswer" role="status" aria-live="polite" aria-atomic="true">
    <b>AI 实测回放</b><p>${esc(item.sample)}</p>
   </div>
   ${onlineTeaching?`<div class="aiActions">
     <button type="button" data-ask="${i}" aria-label="现场问 AI，${esc(item.label)}">现场问 AI</button>
     <button type="button" data-replay="${i}" hidden>看原回放</button>
    </div><p class="aiNotice" role="status"></p>`:''}
  </section>`).join('');
 show(esc(activity.title),`<div class="aiCompare" data-lesson-id="${lesson}">
    <p class="aiObserve">${esc(activity.observe)}</p>
    <div class="aiMeta"><span>${esc(activity.model)}</span><span>回放录于 2026-12-12</span></div>
    ${activity.image?`<img class="aiSlip" src="${activity.image}" alt="同一张河畔影院周六场次图，18:30 每张 35 元，19:00 每张 40 元"><p class="aiTranscript" aria-hidden="true">图中文字　18:30 场 ¥35　·　19:00 场 ¥40</p>`:''}
    <div class="aiPairs">${cards}</div>
    <div class="aiCheck"><strong>一起核对</strong><p>${esc(activity.check)}</p></div>
    <p class="aiFine">${onlineTeaching?
      '回放不消耗额度。现场提问只发送上面的固定题目'+(activity.image?'和场次图':'')+'，使用课堂额度。同一道题 90 秒内共享回答。':
      `当前展示已保存的回答。<a href="${teachingSite}/#intro/0/history/${lesson}" target="_blank" rel="noopener">去线上课堂现场提问 ↗</a>`}</p>
   </div>`);
 modal.querySelector('h2').id='aiCompareTitle';
 modal.setAttribute('aria-labelledby','aiCompareTitle');
}

function setTeachingAnswer(card,label,text){
 const answer=card.querySelector('.aiAnswer');
 answer.querySelector('b').textContent=label;
 answer.querySelector('p').textContent=text;
 card.querySelector('.aiNotice').textContent='';
}

async function askTeaching(button,lesson,index){
 const card=button.closest('.aiPair'),notice=card.querySelector('.aiNotice');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
 const stop=()=>controller.abort();
 modal.addEventListener('close',stop,{once:true});
 button.disabled=true;
 const replay=card.querySelector('[data-replay]');
 replay.disabled=true;
 notice.textContent='正在向模型提问，回答可能和回放不同。';
 try{
  const response=await fetch('/api/training/answer',{
   method:'POST',credentials:'omit',redirect:'error',signal:controller.signal,
   headers:{'Content-Type':'application/json'},body:JSON.stringify({lesson,index})
  });
  if(response.status===429){
   notice.textContent='课堂调用已达限额，先看回放，稍后再试。';
   return;
  }
  if(!response.ok)throw Error();
  const data=await response.json();
  if(data.model!==teachingSets[lesson].model||typeof data.answer!=='string'||!data.answer.trim()||
     typeof data.cached!=='boolean'||!Number.isInteger(data.at))throw Error();
  const stamp=new Date(data.at*1000).toLocaleTimeString('zh-CN',{hour12:false});
  setTeachingAnswer(card,(data.cached?'课堂共享回答':'AI 现场回答')+' · '+stamp,data.answer);
  replay.hidden=false;
 }catch{
  notice.textContent='这次没拿到新回答，已保留原内容。可以稍后再试。';
 }finally{
  button.disabled=false;
  replay.disabled=false;
  clearTimeout(timer);
  modal.removeEventListener('close',stop);
 }
}

document.addEventListener('click',event=>{
 const open=event.target.closest('#app [data-teaching]');
 if(open)return openTeaching(open.dataset.teaching);
 const button=event.target.closest('#modal .aiPair button');
 if(!button||!onlineTeaching||button.disabled)return;
 const lesson=button.closest('.aiCompare').dataset.lessonId;
 if(button.hasAttribute('data-ask'))return askTeaching(button,lesson,Number(button.dataset.ask));
 const card=button.closest('.aiPair');
 setTeachingAnswer(card,'AI 实测回放',teachingSets[lesson].cases[button.dataset.replay].sample);
 button.hidden=true;
 card.querySelector('[data-ask]').focus({preventScroll:true});
});
modal.addEventListener('close',()=>{
 if(!modal.open && modal.getAttribute('aria-labelledby')==='aiCompareTitle')modal.removeAttribute('aria-labelledby');
});
