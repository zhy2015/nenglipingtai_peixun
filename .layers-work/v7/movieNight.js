// Offline fixtures for the Saturday cinema exercise. All times use the cinema's local time.
const movieNight = {
 day:'2026-12-19', venue:'河畔影院', film:'周末奇遇', people:2, travel:20, early:10,
 departures:[17*60+50,18*60+10,18*60+40],
 shows:[
  {start:18*60+30, price:35, seats:'5 排 7、8 座'},
  {start:19*60, price:40, seats:'6 排 7、8 座'}
 ]
};
const movieChoice = {departure:movieNight.departures[1], budget:80, confirmed:false};
// Keep only the two classroom conditions with this visit. Never replay an approval.
function cinemaState(){
 const {departure,budget}=movieChoice;
 return {cinema:{departure,budget},eraOrigin:history.state?.eraOrigin};
}
function restoreCinema(conditions){
 if(!conditions||!movieNight.departures.includes(conditions.departure)||![75,80].includes(conditions.budget))return;
 Object.assign(movieChoice,{departure:conditions.departure,budget:conditions.budget,confirmed:false});
}
restoreCinema(history.state?.cinema);

function cinemaTime(minutes) {
 return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
}

function moviePlan() {
 const departure=movieChoice.departure;
 const arrival=departure+movieNight.travel;
 const earliest=arrival+movieNight.early;
 const budget=movieChoice.budget;
 const reachable=movieNight.shows.filter(slot=>slot.start>=earliest);
 const show=reachable.find(slot=>slot.price*movieNight.people<=budget);
 const overBudget=!show && reachable.length>0;
 return {departure,arrival,earliest,budget,show,overBudget};
}

function movieMeeting(show) {
 return '小林，周六 '+cinemaTime(show.start-movieNight.early)+' 在'+movieNight.venue+'门口见。我们看 '+cinemaTime(show.start)+' 场，'+show.seats+'。';
}

function movieReceiptId(show) {
 return 'DEMO-'+cinemaTime(show.start).replace(':','');
}

function movieDownloads(show) {
 const date=movieNight.day.replaceAll('-','');
 const code=movieReceiptId(show);
 const clock=cinemaTime(show.start);
 const receipt=['课堂模拟票根',movieNight.venue+' · 《'+movieNight.film+'》',movieNight.day+' '+clock,
  show.seats+' · '+movieNight.people+' 张 · 共 '+show.price*movieNight.people+' 元','示例订单号 '+code].join('\n')+'\n';
 // Convert this Shanghai meeting to UTC so an imported event has the same instant anywhere.
 const stamp=minutes=>date+'T'+cinemaTime(minutes-8*60).replace(':','')+'00Z';
 const calendar=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Xingbang//Cinema lesson//ZH','BEGIN:VEVENT',
  'UID:'+date+'-'+code+'@training.invalid','DTSTAMP:'+date+'T000000Z','DTSTART:'+stamp(show.start-movieNight.early),
  'DTEND:'+stamp(show.start),'SUMMARY:课堂模拟 · 和小林在影院门口集合','LOCATION:'+movieNight.venue+'门口',
  'DESCRIPTION:《'+movieNight.film+'》 '+clock+' 场 · '+show.seats,'END:VEVENT','END:VCALENDAR',''].join('\r\n');
 return [['模拟票根','txt','text/plain',receipt],['集合提醒','ics','text/calendar',calendar]];
}
