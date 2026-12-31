// The form, the live deck and the saved draft. ?step=N&card=ID&lang=uk draws one card at N/30 seconds for a video renderer. &sample leaves the saved draft aside.
{
const $=i=>document.getElementById(i),KEY='homemade-recap-v1';
const UI={
en:{title:'Homemade running recap',head:'Turn your running year into joke cards',intro:'A free parody of the year recap in sports apps. No sign-up. Your files stay on this device.',step1:'Add a few numbers or a Strava file',step2:'Get cards that laugh at your habits',step3:'Save pictures or videos for Stories',start:'Make my cards',demo:'This is a sample. The numbers are made up.',madeUp:'These numbers are made up. Clear them and add yours. Every field is optional.',clear:'Clear all',sample:'Show the sample',
 fileTitle:'Fill the form from a file',fileHow:'On the Strava site open Settings, My Account, Download your account, and request the archive. Then add the whole zip, or only activities.csv from it. FIT files from a watch work too, one by one or in a zip.',fileBtn:'Choose files',fileSafe:'Files stay on this device. GPS positions from FIT files are used only to measure two distances: from start to finish and the farthest from home. They are not shown, saved or sent. Start times use the time zone of this device.',
 repo:'Code on GitHub',who:'This changes the runner on every card. Hair, beard and colours can be changed under Look.',saveTitle:'Save for Stories and Reels',saveVideo:'Video of this card',savePic:'Picture',saveAll:'Video of the deck',savePoster:'Whole recap in one picture',inAll:['card','cards'],skip:'Leave this card out',unskip:'Put this card back',out:'Not in the deck',stop:'Stop',making:p=>`Making the video: ${p}%. Keep this page open.`,wait:'Making the picture.',ready:'Ready. The file is in your downloads.',tap:'Ready.',share:'Save or share',get:'Download',noShare:'Sharing did not work in this browser. Download the file.',changed:'The deck changed, so the video stopped. Start it again.',noVideo:'This browser cannot make MP4 video. Open the page in Chrome, Edge or Safari.',stuck:'This device did not make the video. Save the picture, or open the page on a computer.',failed:'That did not work. Check the internet connection and try again.',legal:'A parody made for fun. Not connected with Strava.',counts:'When you add your numbers, the page sends one +1 to a counter on GoatCounter. Your numbers and your name are not sent.',made:(n,f)=>`${f.count(n,['recap','recaps'])} taped together so far. Tape is running low.`,cards:'Cards',numbers:'Numbers',look:'Look',pause:'Pause',play:'Play',prev:'Previous card',next:'Next card',deck:'Cards',add:n=>`Add a number for ${n}`,badNum:'Use a number, like 812 or 3.2.',badPace:'Use minutes and seconds, like 5:20.',badTime:'Use hours and minutes, like 3:59.',badYear:'Use a year, like 2026.',many:'This is more than the total.',
 reading:(a,b)=>`Reading ${a} of ${b}`,none:'No runs found in these files.',found:(n,y,f)=>`Found ${f.count(n,['run','runs'])} in ${y}. The form is filled.`,bad:(n,f)=>` ${f.count(n,['file','files'])} could not be read.`,noSplits:' If you ran a marathon, add its pace and time by hand.',
 yes:'Yes',no:'No'},
uk:{title:'Саморобний біговий рекап',head:'Ваш біговий рік у жартівливих картках',intro:'Пародія на підсумки року в спортивних застосунках. Безкоштовно й без реєстрації.',step1:'Додайте числа або файл зі Strava',step2:'Отримайте жарти про свої звички',step3:'Збережіть картинку або відео',start:'Зробити свої картки',demo:'Це приклад. Числа вигадані.',madeUp:'Ці числа вигадані. Очистіть їх і впишіть свої. Усі поля необов’язкові.',clear:'Очистити все',sample:'Показати приклад',
 fileTitle:'Заповнити з файлу',fileHow:'На сайті Strava відкрийте Settings, My Account, Download your account і замовте архів. Потім додайте весь zip або лише activities.csv з нього. Файли FIT з годинника теж підходять, окремо або в zip.',fileBtn:'Вибрати файли',fileSafe:'Файли лишаються на цьому пристрої. GPS-координати з FIT потрібні лише для двох відстаней: від старту до фінішу та найдалі від дому. Сторінка їх не показує, не зберігає й не надсилає. Час стартів рахується за часовим поясом пристрою.',
 repo:'Код на GitHub',who:'Змінює героя й назви карток: Халявник або Халявниця. Волосся, бороду й кольори можна поміняти в розділі «Вигляд».',saveTitle:'Зберегти для сторіз і Reels',saveVideo:'Відео цієї картки',savePic:'Картинка',saveAll:'Відео колоди',savePoster:'Увесь рекап однією картинкою',inAll:['картка','картки','карток','картки'],skip:'Прибрати цю картку',unskip:'Повернути цю картку',out:'Не потрапить у колоду',stop:'Зупинити',making:p=>`Роблю відео: ${p}%. Не закривайте сторінку.`,wait:'Роблю картинку.',ready:'Готово. Файл у завантаженнях.',tap:'Готово.',share:'Зберегти або поділитися',get:'Завантажити',noShare:'Цей браузер не зміг поділитися файлом. Завантажте його.',changed:'Колода змінилась, тому відео зупинено. Запустіть ще раз.',noVideo:'Цей браузер не вміє робити MP4. Відкрийте сторінку в Chrome, Edge або Safari.',stuck:'Цей пристрій не впорався з відео. Збережіть картинку або відкрийте сторінку на комп’ютері.',failed:'Не вийшло. Перевірте інтернет і спробуйте ще раз.',legal:'Це пародія заради жарту. Зі Strava не пов’язана.',counts:'Коли ви додаєте свої числа, сторінка надсилає одне «+1» лічильнику GoatCounter. Ваші числа та ім’я не надсилаються.',made:(n,f)=>`Уже склеєно ${f.count(n,['рекап','рекапи','рекапів','рекапу'])}. Скотч закінчується.`,cards:'Картки',numbers:'Числа',look:'Вигляд',pause:'Пауза',play:'Грати',prev:'Попередня картка',next:'Наступна картка',deck:'Картки',add:n=>`Додати число для картки ${n}`,badNum:'Потрібне число, наприклад 812 або 3,2.',badPace:'Потрібні хвилини й секунди, наприклад 5:20.',badTime:'Потрібні години й хвилини, наприклад 3:59.',badYear:'Потрібен рік, наприклад 2026.',many:'Це більше за загальну кількість.',
 reading:(a,b)=>`Читаю ${a} з ${b}`,none:'У цих файлах немає забігів.',found:(n,y,f)=>`Знайдено ${f.count(n,['забіг','забіги','забігів','забігу'])} за ${y} рік. Форму заповнено.`,bad:(n,f)=>` Не вдалося прочитати ${f.count(n,['файл','файли','файлів','файлу'])}.`,noSplits:' Якщо був марафон, впишіть його темп і час вручну.',
 yes:'Так',no:'Ні'}};
// [id, kind, English label, Ukrainian label, made-up sample]
const GROUPS=[
['Pack','Пакетик',[['name','text','Name on the pack','Ім’я на пакетику','Robin'],['year','year','Year','Рік','2026']]],
['Totals','Разом',[['runs','num','Runs','Забігів','97'],['km','num','Distance, km','Дистанція, км','1086'],['hours','num','Hours','Годин','104'],['hr','num','Average heart rate','Середній пульс','149'],['prevKm','num','Distance last year, km','Торік, км','905'],['paid','num','Paid to Strava, $','Сплачено Strava, $','0']]],
['Habits','Звички',[['after19','num','Runs started after 19:00','Стартів після 19:00','61'],['noon','num','Runs started before noon','Стартів до полудня','4'],['tens','num','Runs of 10.0 km','Забігів по 10,0 км','23'],['nines','num','Runs of 9.9 km','Забігів по 9,9 км','0'],['walks5','num','10 km runs with a walk at 5.00','Десяток із кроком на 5,00 км','19'],['strength','num','Strength sessions','Силових тренувань','6'],['tees','num','T-shirts from races','Футболок із забігів','6']]],
['Streak','Серія',[['streak','num','Longest streak, days (card from 7)','Найдовша серія, днів (картка від 7)','21'],['streakMin','num','Shortest day of it, km','Найкоротший її день, км','1.2'],['streakShort','num','Its days under 2 km','Її днів до 2 км','3']]],
['Climbs','Підйоми',[['climb','num','Total climb, m','Набір висоти за рік, м','2140'],['climbTop','num','Most climb in one run, m','Найбільше за один забіг, м','96'],['climbs','num','Runs with a climb','Забігів із набором','88']]],
['The way home','Дорога додому',[['gap','num','From start to finish, all runs added up, km','Від старту до фінішу, сума за всі забіги, км','3.2'],['far','num','Farthest from home, km','Найдалі від дому, км','11.4'],['sprints','num','Sudden sprints, no questions asked','Раптових ривків, без зайвих питань','5'],['sprintsHome','num','Of those, towards home','З них у бік дому','4']]],
['Marathon, if you ran one','Марафон, якщо був',[['p30','pace','Pace to km 30','Темп до 30-го км','5:20'],['pAfter','pace','Pace after km 30','Темп після 30-го','6:31'],['marathon','time','Marathon time, h:mm','Час марафону, год:хв','3:59'],['longest','num','Longest training run, km','Найдовше тренування, км','27']]]];
const FIELDS=GROUPS.flatMap(g=>g[2]),SAMPLE=Object.fromEntries(FIELDS.map(f=>[f[0],f[4]]));
const LOOKS=[
['fem','Who runs','Хто біжить',[0,1],['Man','Woman'],['Чоловік','Жінка']],
['skin','Skin','Шкіра',['#F9D7BC','#F3BE98','#D9986B','#A5683F','#6E4228']],
['hair','Hair and beard','Волосся й борода',['#2a211f','#5a3524','#8f5a33','#C4622D','#E3B04B','#B4B0AE']],
['long','Long hair','Довге волосся',[0,1]],['beard','Beard','Борода',[0,1]],
['shirt','Shirt','Футболка',['#ffffff','#FFCF3F','#FF8FB1','#7CC4F5','#7ED08A','#3a3a46']],
['shoe','Shoes','Кросівки',['#ffffff','#FF3D6E','#FFCF3F','#2F7DE1','#5CCB7A','#2b2b33']],
['back','Back of the pack with a QR code to this page','Зворот пакетика з QR-кодом на цю сторінку',[0,1]]];
const START={lang:['en','uk'].includes(Site.lang)?Site.lang:/^uk/i.test(navigator.language)?'uk':'en',v:{...SAMPLE},look:{skin:'#F3BE98',hair:'#8f5a33',long:0,beard:0,shirt:'#ffffff',shoe:'#2F7DE1',fem:0,back:1}};
// A saved draft that is still the untouched sample also gets the sample values of newer fields.
const clean=s=>s?.v&&Object.keys(s.v).every(k=>s.v[k]===SAMPLE[k])?clean({...s,v:null}):({lang:s?.lang==='uk'?'uk':s?.lang==='en'?'en':START.lang,v:Object.fromEntries(FIELDS.map(([id])=>[id,String((s?.v||START.v)[id]??'')])),
 off:Recap.CARDS.map(c=>c.id).filter(id=>s?.off?.includes?.(id)),look:Object.fromEntries(LOOKS.map(([id,,,o])=>[id,o.includes(s?.look?.[id])?s.look[id]:START.look[id]]))});
const query=new URLSearchParams(location.search),step=query.get('step'),slow=matchMedia('(prefers-reduced-motion: reduce)');
let S,on=[],live=[],cur=0,began=performance.now(),paused=false,held=0,seen=true;

const parse=(kind,raw,lang)=>{const s=raw.trim();if(!s)return {n:null};
 if(kind==='text')return {n:s.replace(/[<>&"]/g,'')||null};
 if(kind==='pace'){const m=/^(\d{1,2})[:.,'](\d{2})$/.exec(s);return m&&+m[2]<60&&+m[1]>0?{n:m[1]*60+ +m[2]}:{n:null,err:'badPace'}}
 // Seconds are allowed and dropped: 4:15:54 is a marathon in 4:15.
 if(kind==='time'){const m=/^(\d{1,2})[:.,'](\d{2})([:.,']\d{2})?$/.exec(s);return m&&+m[2]<60&&+m[1]>0?{n:m[1]*3600+m[2]*60}:{n:null,err:'badTime'}}
 if(kind==='year')return /^(19|20)\d\d$/.test(s)?{n:+s}:{n:null,err:'badYear'};
 // "1,086" is a thousand and more, "3,2" is a decimal.
 const t=s.replace(/[\s\u00a0\u202f]/g,'').replace(/,(?=\d{3}(\D|$))/g,'').replace(',','.');
 return /^\d{1,6}(\.\d+)?$/.test(t)?{n:+t}:{n:null,err:'badNum'}};
const values=()=>{const v={},err={};for(const [id,kind] of FIELDS){const r=parse(kind,S.v[id],S.lang);v[id]=r.n;if(r.err)err[id]=r.err}
 for(const id of ['runs','after19','noon','tens','nines','strength','walks5','sprints','sprintsHome','climb','climbTop','climbs','tees','streak','streakShort'])if(v[id]!==null)v[id]=Math.round(v[id]);
 for(const [id,all] of [['after19','runs'],['noon','runs'],['tens','runs'],['nines','runs'],['walks5','tens'],['sprintsHome','sprints'],['climbTop','climb'],['climbs','runs'],['tees','runs'],['streak','runs'],['streakShort','streak']])if(v[all]!==null&&v[id]>v[all])err[id]='many';
 // The name sticker is 132 units wide and its letters stay at 13 or more.
 if(v.name){let n=v.name;while(n.length>1&&Deck.width(n.toUpperCase(),13,900)>128)n=n.slice(0,-1).trim();v.name=n}
 v.back=S.look.back;return {v,err}};
// Counts only on the real page, so local copies, forks and video frames stay out of the total.
const counting=!!Site.count&&step===null&&location.href.startsWith(Site.page),DONE=KEY+'-counted';let made=0,asked=false;
const total=()=>{$('counts').hidden=!counting;$('made').hidden=!made;if(made)$('made').textContent=UI[S.lang].made(made,Recap.formats(S.lang))};
const count=()=>{if(!counting||asked)return;try{if(localStorage.getItem(DONE))return}catch{return}
 asked=true;fetch(Site.count+'/count?p=%2Frecap-made&t=Recap%20made',{mode:'no-cors',keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).then(()=>localStorage.setItem(DONE,'1')).catch(()=>{})};
// Three own numbers make a recap. One changed sample number does not.
const own=()=>{const {v}=values();return FIELDS.filter(([id])=>!['name','year','paid'].includes(id)&&v[id]!==null&&S.v[id]!==SAMPLE[id]).length>2};
const theme=()=>{const l=S.look,dark=['#2b2b33'].includes(l.shoe);return {woman:l.fem,skin:l.skin,hair:l.hair,long:l.long,shaved:!l.beard,shirt:l.shirt,shoe:l.shoe,stripe:dark?'#fff':'#111'}};

const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const now=()=>slow.matches?Deck.still(live[cur]?.scene):paused?held:(performance.now()-began)/1000%Deck.LOOP;
const go=(i,smooth=true)=>{const c=live[i];if(c)$('deck').scrollTo({left:c.li.offsetLeft-($('deck').clientWidth-c.li.offsetWidth)/2,behavior:smooth&&!slow.matches?'smooth':'instant'})};
const mark=()=>{const t=UI[S.lang],out=id=>step===null&&S.off.includes(id);live.forEach((c,i)=>{c.li.classList.toggle('on',i===cur);c.li.classList.toggle('out',out(c.id));c.li.dataset.out=t.out});ready();$('place').textContent=live.length?`${cur+1} / ${live.length}`:'';$('prev').disabled=cur<=0;$('next').disabled=cur>=live.length-1;
 document.querySelectorAll('#chips button').forEach(b=>{b.setAttribute('aria-current',b.dataset.id===live[cur]?.id);if(b.className==='off')return;const o=out(b.dataset.id);b.classList.toggle('out',o);if(o)b.setAttribute('aria-label',`${b.textContent}. ${t.out}`);else b.removeAttribute('aria-label')})};
const pick=i=>{if(i===cur||!live[i])return;live[cur]?.draw(Deck.still(live[cur].scene));cur=i;began=performance.now();held=0;mark();live[cur].draw(now())};

const sampled=()=>FIELDS.every(([id])=>S.v[id]===SAMPLE[id]);
// Redraws every card. Cards keep their place when the set of cards stays the same. The sample opens on a joke, because the pack is still closed.
const deal=()=>{const {v,err}=values(),t=UI[S.lang],was=live[cur]?.id||(sampled()?'freeloader':'');Deck.look(theme());faces();if(job){job.abort();job=null;saved(t.changed)}on=Recap.make(v,S.lang,S.look.fem);
 let cards=on;if(step!==null){const c=on.find(c=>c.id===query.get('card'))||on[0];cards=[c]}
 if(cards.map(c=>c.id).join()!==live.map(c=>c.id).join()){
  live=cards.map(c=>{const li=document.createElement('li'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');li.append(svg);return {id:c.id,scene:c.scene,make:c.draw||Deck.card,li,svg}});
  $('deck').replaceChildren(...live.map(c=>c.li));cur=Math.max(0,live.findIndex(c=>c.id===was));requestAnimationFrame(()=>go(cur,false))}
 live.forEach((c,i)=>{c.draw=c.make(c.svg,c.scene,S.lang);c.draw(step!==null?+step/30:i===cur?now():Deck.still(c.scene))});
 const D=DeckText[S.lang].cards,ids=on.map(c=>c.id);
 $('chips').replaceChildren(...Recap.CARDS.map(c=>{const li=document.createElement('li'),b=document.createElement('button'),yes=ids.includes(c.id),name=yes?D[c.scene].name:c[S.lang]({...Recap.demo},Recap.formats(S.lang,S.look.fem)).name;
  b.type='button';b.dataset.id=c.id;b.className=yes?'on':'off';b.textContent=c.id==='intro'?(S.lang==='uk'?'Пакетик':'The pack'):c.id==='back'?(yes?'':'+ ')+(S.lang==='uk'?'Зворот':'The back'):yes?name:'+ '+name;if(!yes)b.setAttribute('aria-label',t.add(name));
  b.onclick=()=>yes?go(live.findIndex(x=>x.id===c.id)):$(c.ask).focus();li.append(b);return li}));
 for(const [id] of FIELDS){const e=$(id),m=$(id+'-bad');if(!e)continue;e.setAttribute('aria-invalid',!!err[id]&&err[id]!=='many');m.hidden=!err[id];m.textContent=err[id]?t[err[id]]:''}
 $('demo').hidden=!sampled();$('made-up').hidden=!FIELDS.some(([id])=>!['year','paid','nines'].includes(id)&&S.v[id]&&S.v[id]===SAMPLE[id]);mark()};

const el=(tag,o={},...kids)=>{const e=document.createElement(tag);for(const k in o)k in e?e[k]=o[k]:e.setAttribute(k,o[k]);e.append(...kids);return e};
const form=()=>{const uk=S.lang==='uk',t=UI[S.lang];document.documentElement.lang=S.lang;document.title=t.title;
 document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t[e.dataset.t]);total();for(const l of ['en','uk'])$('lang-'+l).setAttribute('aria-pressed',l===S.lang);
 $('repo').href=Site.repo;$('prev').setAttribute('aria-label',t.prev);$('next').setAttribute('aria-label',t.next);$('deck').setAttribute('aria-label',t.deck);$('play').textContent=paused?t.play:t.pause;
 $('fields').replaceChildren(...GROUPS.map(([en,ua,fs])=>el('fieldset',{},el('legend',{textContent:uk?ua:en}),el('div',{className:'grid'},...fs.flatMap(([id,kind,a,b])=>[
  el('label',{className:'f',htmlFor:id},uk?b:a,el('input',{type:'text',id,value:S.v[id],inputMode:['text','pace','time'].includes(kind)?'text':'decimal',maxLength:kind==='text'?16:10,'aria-describedby':id+'-bad'}))]),
  ...fs.map(([id])=>el('p',{className:'bad',id:id+'-bad',hidden:true}))))));
 $('look').replaceChildren(el('legend',{textContent:t.look}),...LOOKS.filter(l=>l[0]!=='fem').map(([id,a,b,opts,en,ua])=>{const name=uk?b:a,words=uk?ua:en;
  return el('div',{className:'row',role:'radiogroup','aria-label':name},el('b',{textContent:name}),el('div',{className:'pick'},...opts.map((o,i)=>{const word=typeof o==='number'?(words?words[i]:o?t.yes:t.no):'';
   const input=el('input',{type:'radio',name:id,id:`${id}-${i}`,checked:S.look[id]===o,onchange:()=>{S.look[id]=o;save();deal()}});if(!word)input.setAttribute('aria-label',`${name} ${i+1}`);
   const l=el('label',{className:word?'t':''},word,input);if(!word)l.style.background=o;return l})))}));
 const [,a,b,,en,ua]=LOOKS[0];$('who').replaceChildren(el('legend',{textContent:uk?b:a}),el('div',{className:'who',role:'radiogroup','aria-label':uk?b:a},...[0,1].map(o=>el('label',{},el('input',{type:'radio',name:'fem',id:'fem-'+o,checked:S.look.fem===o,onchange:()=>{S.look.fem=S.look.long=o;if(o)S.look.beard=0;save();form();$('fem-'+o).focus();deal()}}),el('span',{className:'face',id:'face-'+o}),(uk?ua:en)[o]))),el('p',{className:'note',textContent:t.who}))};
// Both portraits wear the chosen colours, so only the difference between them shows.
const faces=()=>{for(const o of [0,1])$('face-'+o).innerHTML=`<svg viewBox="26 232 132 116" aria-hidden="true">${Cast.runner({...Deck.kit.me,...theme(),drop:0,woman:o,long:o,shaved:o===1||!S.look.beard},.1,{still:1,lean:0})}</svg>`};
// Saving. On a phone the finished file waits for a tap, because sharing needs a fresh one.
let job=null;
const picked=()=>live.filter(c=>!S.off.includes(c.id));
const ready=()=>{const t=UI[S.lang],n=picked().length;for(const id of ['save-video','save-pic','save-all','save-poster','skip'])$(id).disabled=!!job||['save-all','save-poster'].includes(id)&&!n;$('save-stop').hidden=!job;
 $('save-all').textContent=`${t.saveAll}: ${Recap.formats(S.lang).count(n,t.inAll)}`;$('skip').textContent=S.off.includes(live[cur]?.id)?t.unskip:t.skip};
const saved=(s,...more)=>{$('save-status').replaceChildren(s,...more);ready()};
let url='';
const hand=(blob,name)=>{const t=UI[S.lang],file=new File([blob],name,{type:blob.type});URL.revokeObjectURL(url);url=URL.createObjectURL(blob);job=null;const link=s=>el('a',{href:url,download:name,textContent:s});
 // A browser can say yes in canShare and then refuse to share, so a link always stands next to the button.
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]}))return saved(t.tap+' ',el('button',{type:'button',textContent:t.share,onclick:({target})=>navigator.share({files:[file]}).catch(e=>{if(target.isConnected&&!['AbortError','InvalidStateError'].includes(e.name))saved(t.noShare+' ',link(t.get))})}),link(t.get));
 const a=link(name);saved(t.ready+' ',a);a.click()};
const keep=async kind=>{const t=UI[S.lang],card=live[cur];if(job||!card)return;const mine=job=new AbortController(),name=id=>`recap${S.v.year.trim()?'-'+S.v.year.trim().replace(/\D/g,''):''}-${id}`;saved(['pic','poster'].includes(kind)?t.wait:t.making(0));
 try{if(kind==='pic'){const b=await Saver.png(card,S.lang,Deck.still(card.scene));if(job===mine)hand(b,name(card.id)+'.png');return}
  if(kind==='poster'){const b=await Saver.png(Poster.card(picked(),values().v),S.lang,0);if(job===mine)hand(b,name('poster')+'.png');return}
  if(!await Saver.video()){job=null;return saved(t.noVideo)}
  const b=await Saver.mp4(kind==='all'?picked():[card],S.lang,{signal:mine.signal,tick:p=>job===mine&&saved(t.making(Math.round(p*100)))});if(job===mine)hand(b,name(kind==='all'?'deck':card.id)+'.mp4')
 }catch(e){if(job===mine){job=null;saved(e.name==='AbortError'?'':e.stuck?t.stuck:t.failed)}}};
const say=s=>$('file-status').textContent=s;

const load=async files=>{if(!files.length)return;const t=UI[S.lang],f=Recap.formats(S.lang);say('...');
 let r;try{r=await Reader.read([...files],+S.v.year,(a,b)=>say(t.reading(a,b)))}catch{r={found:0,bad:files.length}}
 const bad=r.bad?t.bad(r.bad,f):'';if(!r.found)return say(t.none+bad);
 const show={};for(const k in r.v){const kind=FIELDS.find(x=>x[0]===k)[1];show[k]=kind==='pace'?f.pace(r.v[k]):kind==='time'?f.time(r.v[k]):kind==='year'?String(r.v[k]):f.num(r.v[k],1)}
 // Made-up sample numbers must not stay next to real ones.
 for(const [id] of FIELDS)S.v[id]=show[id]??(S.v[id]===SAMPLE[id]&&id!=='paid'?'':S.v[id]);
 count();save();form();deal();say(t.found(r.found,r.year,f)+(r.v.p30?'':t.noSplits)+bad)};

const boot=data=>{const own=!query.has('sample');let kept=own&&data?.v?data:null;if(own&&!kept)try{kept=JSON.parse(localStorage.getItem(KEY))}catch{}
 S=clean(kept);if(query.get('lang'))S.lang=query.get('lang')==='uk'?'uk':'en';
 Recap.demo=Object.fromEntries(FIELDS.map(([id,kind,,,x])=>[id,parse(kind,x).n]));form();
 if(step!==null)document.body.className='video';
 window.claude?.hot?.snapshot(()=>S);
 // Text is measured to fit its boxes, so the font has to be there first.
 Promise.race([Promise.all([600,700,800,900].map(w=>document.fonts.load(`${w} 20px Onest`,'Aбї'))),new Promise(r=>setTimeout(r,3000))]).catch(()=>{}).then(()=>{began=performance.now();deal();document.body.dataset.ready=1;document.fonts.addEventListener('loadingdone',deal);
  if(step!==null)return;const tick=()=>{if(seen&&!paused&&!slow.matches)live[cur]?.draw(now());requestAnimationFrame(tick)};requestAnimationFrame(tick)})};

$('numbers').addEventListener('submit',e=>e.preventDefault());
$('fields').addEventListener('input',e=>{S.v[e.target.id]=e.target.value;save();deal();if(own())count()});
$('fields').addEventListener('focusin',e=>{const c=Recap.CARDS.find(c=>c.ask===e.target.id)?.id||{name:'intro',prevKm:'boomerang',far:'boomerang',sprintsHome:'sprinter',climbTop:'mountain',climbs:'mountain',streakMin:'streak',streakShort:'streak',noon:'night',nines:'rounder',pAfter:'wall',marathon:'wall',longest:'wall',hours:'ending',hr:'ending'}[e.target.id],i=live.findIndex(x=>x.id===c);if(i>=0)go(i)});
for(const l of ['en','uk'])$('lang-'+l).onclick=()=>{S.lang=l;save();form();deal()};
$('clear').onclick=()=>{for(const k in S.v)S.v[k]='';say('');save();form();deal()};
$('sample').onclick=()=>{S.v={...SAMPLE};say('');save();form();deal()};
$('save-video').onclick=()=>keep('video');$('save-pic').onclick=()=>keep('pic');$('save-all').onclick=()=>keep('all');$('save-poster').onclick=()=>keep('poster');$('skip').onclick=()=>{const id=live[cur]?.id;if(!id)return;S.off=S.off.includes(id)?S.off.filter(x=>x!==id):[...S.off,id];saved('');save();mark()};$('save-stop').onclick=()=>{job?.abort();job=null;saved('')};
$('prev').onclick=()=>go(cur-1);$('next').onclick=()=>go(cur+1);
$('play').onclick=()=>{if(paused)began=performance.now()-held*1000;else held=now();paused=!paused;$('play').textContent=UI[S.lang][paused?'play':'pause']};
$('deck').addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();go(cur+d)}});
$('deck').addEventListener('scroll',()=>{const m=$('deck').scrollLeft+$('deck').clientWidth/2;let best=0,gap=1e9;live.forEach((c,i)=>{const d=Math.abs(c.li.offsetLeft+c.li.offsetWidth/2-m);if(d<gap){gap=d;best=i}});pick(best)},{passive:true});
const sight=new IntersectionObserver(es=>{seen=es.at(-1).isIntersecting});sight.observe($('deck'));
slow.addEventListener('change',()=>S&&deal());
$('file').onchange=e=>{load(e.target.files);e.target.value=''};
for(const n of ['dragover','dragleave','drop'])$('drop').addEventListener(n,e=>{e.preventDefault();$('drop').classList.toggle('over',n==='dragover');if(n==='drop')load(e.dataTransfer.files)});
if(counting)fetch(Site.count+'/counter/%2Frecap-made.json',{credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>r.ok?r.json():{}).then(x=>{made=+String(x.count??'').replace(/\D/g,'');if(S)total()}).catch(()=>{});
const hot=window.claude?.hot;hot?.ready?hot.ready(boot):boot(hot?.data);
}
