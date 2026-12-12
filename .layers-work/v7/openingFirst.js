// The opening cases have no media dependencies. They can be read while the rest of the file streams in.
const historyLead=document.querySelector('#initialOpening .historyLead').outerHTML;
const openingLead=$('movieLead').innerHTML;
const openingHeading=document.querySelector('#initialOpening h1').textContent;
document.querySelector('#initialOpening .posterLayout').innerHTML=historyOverview();

const earlyEvents=new AbortController();
function readFirstRoute(){
 const firstPage=$('initialOpening');
 const step=currentEvolutionStep();
 showOpeningEntry();
 firstPage.hidden=!step && !location.hash.startsWith('#intro/0/history/') && !['','#intro/0',evolutionOverviewHash,studyHash,agendaHash].includes(location.hash);
 if(modal.open)modal.close();
 const active=firstPage.querySelector('[data-evolution-step][aria-expanded="true"]');
 if(active && active.dataset.evolutionStep!==step)setInlineCase(active,false);
 if(step)openEvolutionDetail(step,firstPage.querySelector('[data-evolution-step="'+step+'"]'),true);
 else if(location.hash===evolutionOverviewHash)firstPage.querySelector('.storyHeading').scrollIntoView({block:'start'});
 else if(active && !firstPage.hidden)active.focus();
}
window.addEventListener('popstate',readFirstRoute,{signal:earlyEvents.signal});
function closeFirstDialog(){
 if(currentEvolutionStep()===modal.querySelector('[data-evolution-detail]')?.dataset.evolutionDetail){
  history.replaceState(cinemaState(),'',evolutionReturnHash());
 }
 modal.removeAttribute('aria-labelledby');
}
modal.addEventListener('cancel',closeFirstDialog,{signal:earlyEvents.signal});
modal.addEventListener('click',event=>{
 if(event.target.closest('[data-a="close"]')){
  closeFirstDialog();
  modal.close();
 }
},{signal:earlyEvents.signal});
readFirstRoute();
