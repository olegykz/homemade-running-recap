// Card templates, shown in Deck.order. To add a card: add an entry to CARDS with a scene number from deck.js,
// the field to ask for, a test for its data, and a text function for each language.
// Texts get v (numbers, null when empty) and f (number and word forms for the language).
window.Recap=(()=>{
const NB='\u00a0';
const group=(s,sep)=>s.replace(/\B(?=(\d{3})+(?!\d))/g,sep);
const rules={en:new Intl.PluralRules('en'),uk:new Intl.PluralRules('uk')};
const formats=(lang,fem)=>{
 const uk=lang==='uk',f={
  num:(n,dec=0)=>{const [a,b]=n.toFixed(dec).split('.');return group(a,uk?NB:',')+(b&&+b?(uk?',':'.')+b.replace(/0+$/,''):'')},
  km:n=>`${f.num(n,n<100?1:0)}${NB}${uk?'км':'km'}`,
  // Forms: [one, other] in English, [one, few, many, fraction] in Ukrainian.
  word:(n,forms)=>forms[uk?{one:0,few:1,many:2,other:3}[rules.uk.select(n)]:rules.en.select(n)==='one'?0:1],
  count:(n,forms)=>f.num(n)+NB+f.word(n,forms),
  m:n=>`${f.num(n)}${NB}${uk?'м':'m'}`,
  pace:s=>`${Math.floor(s/60)}:${String(Math.round(s%60)).padStart(2,'0')}`,
  time:s=>`${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,'0')}`,
  // Ukrainian persona names have two forms.
  g:(m,w)=>fem?w:m};
 return f};
const trend=(v,f,same,vs)=>{if(!(v.prevKm>0))return;const p=Math.round((v.km/v.prevKm-1)*100);return Math.abs(p)>999?undefined:p?`${p>0?'▲':'▼'} ${f.num(Math.abs(p))}% ${vs}`:same};
const beats=v=>v.hours>0&&v.hr>0?Math.round(v.hours*60*v.hr/1000)*1000:0;
const round=(n,whole=100)=>n<whole?Math.round(n*10)/10:Math.round(n);
const owl=v=>(v.runs>0?v.after19*2>=v.runs:true)&&(v.noon===null||v.after19>v.noon);
const share=v=>v.runs>0&&v.after19<=v.runs?Math.round(v.after19/v.runs*100):null;
const broke=v=>v.p30&&v.pAfter<v.p30+5;
const extra=v=>Math.round((v.pAfter-v.p30)*12.195);

// Yearly average speed against a garden snail, 0.05 km/h. lead is above 1 for the runner, below for the snail.
const SNAIL=.05,pace=v=>{const real=v.km/((v.year?new Date(v.year,1,29).getMonth()===1:false)?8784:8760),shown=Math.round(real*100)/100,r=(shown||real)/SNAIL;return {shown,lead:r,times:round(r<1?1/r:r,10)}};
const loose=v=>v.gap!==null&&v.km>0&&v.gap>v.km*.1;

// More than half of the climb in one run.
const lump=v=>v.climbTop>v.climb/2;

const CARDS=[
{id:'intro',scene:0,ask:'year',has:()=>true,
 en:v=>({name:`My ${v.year?v.year+' ':''}running recap`,title:v.year?[`My ${v.year}`,'running recap']:['My running','recap'],rare:v.name?[v.name.toUpperCase(),'homemade edition']:['HOMEMADE','edition'],plate:['Strava keeps its recap behind a paywall.','This one is held together with tape.']}),
 uk:v=>({name:`Мій біговий рекап${v.year?' '+v.year:''}`,title:['Мій біговий',v.year?`рекап ${v.year}`:'рекап'],rare:v.name?[v.name.toUpperCase(),'домашнє видання']:['ДОМАШНЄ','видання'],plate:['Strava ховає свій рекап за пейволом.','Цей зібрано на колінці та скотчі.']})},

{id:'freeloader',scene:1,ask:'paid',has:v=>v.paid!==null,
 en:(v,f)=>({...v.paid>0?{name:'The Sponsor',line:'Paid for a recap. Made another one.',rare:['GENEROUS','funds the paywall'],foot:'Rarity: 1 of 1. Paid for, but not by us.'}
   :{name:'The Freeloader',line:'Most active outside the paywall.',rare:['LEGENDARY','top 100% of DIY'],foot:'Rarity: 1 of 1. Nobody else wanted it.'},gate:'Members only',
  rows:[['Paid to Strava','$'+f.num(v.paid,2)],['AI tokens burned','yes'],['Net savings',v.paid>0?'-$'+f.num(v.paid,2):"please don't ask"]]}),
 uk:(v,f)=>({...v.paid>0?{name:f.g('Спонсор','Спонсорка'),line:'Рекап оплачено. Зроблено ще один.',rare:[f.g('ЩЕДРИЙ','ЩЕДРА'),'утримує пейвол'],foot:'Рідкість: 1 з 1. Оплачено, але не нам.'}
   :{name:f.g('Халявник','Халявниця'),line:f.g('Найактивніший поза межами пейволу.','Найактивніша поза межами пейволу.'),rare:['ЛЕГЕНДА','топ 100% саморобів'],foot:'Рідкість: 1 з 1. Більше ніхто не хотів.'},gate:'За підпискою',
  rows:[['Сплачено Strava','$'+f.num(v.paid,2)],['Спалено токенів','так'],['Чиста економія',v.paid>0?'-$'+f.num(v.paid,2):'краще не питати']]})},

{id:'storyteller',scene:2,ask:'km',has:v=>v.km>0,
 en:(v,f)=>({name:'The Storyteller',line:'Halfway to the nearest person who asked.',rows:[['Distance run',f.km(v.km)],['Nearest listener',f.km(round(v.km)*2)],['Way there','50%']],rare:['COMMON','found at every party'],foot:'Estimated. Nobody cared enough to check.',sign:['Listener',v.km<5e4?f.km(round(v.km)*2):f.num(v.km*2)],talk:[['So at km 7','I felt...'],['my heart','rate was...'],['and then','the wind...']]}),
 uk:(v,f)=>({name:f.g('Оповідач','Оповідачка'),line:'Пів дороги до того, хто про це питав.',rows:[['Пробіг',f.km(v.km)],['Слухач за',f.km(round(v.km)*2)],['Пройдено шляху','50%']],rare:['НЕ РІДКІСТЬ','є в кожній компанії'],foot:'Це оцінка. Перевіряти нікому не цікаво.',sign:['Слухач',v.km<5e4?f.km(round(v.km)*2):f.num(v.km*2)],talk:[['І тут на','сьомому...'],['а пульс','у мене...'],['ще й','вітер...']]})},

{id:'rounder',scene:4,ask:'tens',has:v=>v.tens>0,
 en:(v,f)=>({name:'The Rounder',...v.nines>0?{line:`Went home at 9.9 km ${v.nines===1?'once':f.count(v.nines,['time','times'])}. Still thinks about it.`,rare:['ALMOST','one lap short'],foot:'The lamp post remembers.'}
   :{line:'Will not go home at 9.97.',rare:['EXACT','to the lamp post'],foot:'One more lap around the lamp post.'},
  rows:[['Runs of 10.0 km',f.num(v.tens)],v.nines!==null&&['Runs of 9.9 km',f.num(v.nines)],['Tolerance','10.00 to 10.05 km']]}),
 uk:(v,f)=>({name:f.g('Перфекціоніст','Перфекціоністка'),...v.nines>0?{line:`Фініш на 9,9 км: ${f.count(v.nines,['раз','рази','разів','раза'])}. Досі болить.`,rare:['МАЙЖЕ','бракує одного кола'],foot:"Ліхтар усе пам'ятає."}
   :{line:'На 9,97 додому не йде.',rare:['РІВНО','до ліхтаря'],foot:'Ще одне коло навколо ліхтаря.'},
  rows:[['Забігів 10,0 км',f.num(v.tens)],v.nines!==null&&['Забігів 9,9 км',f.num(v.nines)],['Точність','10,00-10,05 км']]})},

{id:'half',scene:5,ask:'walks5',has:v=>v.walks5>0,
 en:(v,f)=>({name:'The Half-Timer',...v.tens>v.walks5*2?{line:'Some days the show ends at 5.00 km.',rare:['FLEXIBLE','depends on the day']}:{line:'At 5.00 km, the show is over.',rare:['PUNCTUAL','to the metre']},foot:'It was planned. Obviously.',
  rows:[v.tens>0&&['10 km runs',f.num(v.tens)],['Walk at 5.00 km',f.num(v.walks5)],v.tens>=v.walks5?['Without a walk',f.num(v.tens-v.walks5),v.tens>v.walks5?'no witnesses':'a clean record']:['Reason','part of the plan']]}),
 uk:(v,f)=>({name:'Пів на пів',...v.tens>v.walks5*2?{line:'Іноді виставу закінчують на 5,00 км.',rare:[f.g('ГНУЧКИЙ','ГНУЧКА'),'залежить від дня']}:{line:'На 5,00 км виставу закінчено.',rare:[f.g('ПУНКТУАЛЬНИЙ','ПУНКТУАЛЬНА'),'до метра']},foot:'Так і було задумано. Звісно.',
  rows:[v.tens>0&&['Забігів на 10 км',f.num(v.tens)],['Крок на 5,00 км',f.num(v.walks5)],v.tens>=v.walks5?['Без кроку',f.num(v.tens-v.walks5),v.tens>v.walks5?'свідків немає':'стабільність']:['Причина','так і треба']]})},

{id:'sprinter',scene:6,ask:'sprints',has:v=>v.sprints>0,
 en:(v,f)=>({name:'The Emergency Sprinter',line:'Sudden speed. No reason on file.',rare:['URGENT','do not stop to chat'],foot:v.sprintsHome===0?'Home was too far.':'Runners know.',cafe:'CLOSED',cabin:'IN USE',home:v.sprintsHome===0?'GYM':'HOME',
  rows:[['Unplanned sprints',f.num(v.sprints)],v.sprintsHome!==null&&['Towards home',f.num(v.sprintsHome)],['Heart rate and dignity','▲ rising','▼ falling']]}),
 uk:(v,f)=>({name:f.g('Терміновий спринтер','Термінова спринтерка'),line:'Раптове прискорення. Причину не вказано.',rare:['ТЕРМІНОВО','не зупиняти'],foot:v.sprintsHome===0?'Дім був задалеко.':'Бігуни зрозуміють.',cafe:'ЗАЧИНЕНО',cabin:'ЗАЙНЯТО',home:v.sprintsHome===0?'ЗАЛ':'ДІМ',
  rows:[['Ривків без плану',f.num(v.sprints)],v.sprintsHome!==null&&['З них додому',f.num(v.sprintsHome)],['Пульс і гідність','▲ росте','▼ падає']]})},

{id:'boomerang',scene:3,ask:'gap',has:v=>v.gap!==null||v.far>0,
 en:(v,f)=>({name:'The Boomerang',home:'HOME',...loose(v)?{line:'Comes back. Mostly.',rare:['LOOSE','may land nearby']}:{line:v.km>0?`${f.km(v.km)} later, back where it started.`:'Goes far. Comes back anyway.',rare:['COMMON','always comes back']},foot:v.gap!==null?'All start-to-finish gaps, added up.':'The house has not moved.',
  rows:[v.gap!==null&&['Start to finish',f.km(v.gap)],v.far>0&&['Farthest point',f.km(v.far)],v.km>0&&['Distance run',f.km(v.km),trend(v,f,v.year?`same as ${v.year-1}`:'same as last year',v.year?`vs. ${v.year-1}`:'vs. last year')||(v.runs>1?`all ${f.num(v.runs)} runs`:undefined)]]}),
 uk:(v,f)=>({name:'Бумеранг',home:'ДІМ',...loose(v)?{line:'Вертається. Здебільшого.',rare:[f.g('ПРИБЛИЗНИЙ','ПРИБЛИЗНА'),'може впасти поруч']}:{line:v.km>0?`${f.km(v.km)}, і знову біля під'їзду.`:'Біжить далеко. Але вертається.',rare:[f.g('НАДІЙНИЙ','НАДІЙНА'),'завжди вертається']},foot:v.gap!==null?'Сума відстаней старт-фініш за рік.':'Будинок нікуди не подівся.',
  rows:[v.gap!==null&&['Старт і фініш',f.km(v.gap)],v.far>0&&['Найдалі від дому',f.km(v.far)],v.km>0&&['Пробіг',f.km(v.km),trend(v,f,v.year?`як у ${v.year-1}`:'як торік',v.year?`проти ${v.year-1}`:'за рік')||(v.runs>1?`усі ${f.count(v.runs,['забіг','забіги','забігів','забігу'])}`:undefined)]]})},

{id:'night',scene:7,ask:'after19',has:v=>v.after19>0,
 en:(v,f)=>({name:'The Night Shift',...owl(v)?{line:'Rarely seen before 19:00.',rare:['NOCTURNAL','no food after 20:00']}:{line:'Sometimes seen after 19:00. On purpose.',rare:['PART-TIME','still goes to bed']},
  rows:[['After 19:00',f.count(v.after19,['run','runs'])],v.noon!==null&&['Before noon',f.count(v.noon,['run','runs'])],share(v)!==null&&['Share of all runs',share(v)+'%',owl(v)?'the rest by accident':'overtime']],
  foot:v.p30&&v.pAfter?'The marathon refused to start at 20:30.':'The owl has questions.'}),
 uk:(v,f)=>({name:'Нічна зміна',...owl(v)?{line:'До 19:00 майже не трапляється.',rare:['НІЧНИЙ ЗВІР','не годувати']}:{line:'Іноді трапляється й після 19:00.',rare:['ПІВСТАВКИ','а потім спати']},
  rows:[['Після 19:00',f.count(v.after19,['забіг','забіги','забігів','забігу'])],v.noon!==null&&['До полудня',f.count(v.noon,['забіг','забіги','забігів','забігу'])],share(v)!==null&&['Частка забігів',share(v)+'%',owl(v)?'решта випадково':'понаднормово']],
  foot:v.p30&&v.pAfter?'Марафон, на жаль, був не вночі.':'У сови є запитання.'})},

{id:'mountain',scene:13,ask:'climb',has:v=>v.climb>0,
 en:(v,f)=>({name:'The Mountain Maker',...lump(v)?{line:'One mountain. Most of it came in one box.',rare:['ALPINE','heavy delivery']}:v.climb<500?{line:'A small mountain. Still needed assembly.',rare:['ALPINE','from very close']}:{line:'One mountain. Assembly required.',rare:['ALPINE','if you add it up']},
  rows:[v.climbs>0&&['Runs with a climb',f.num(v.climbs)],v.climbTop>0&&['Most in one run',f.m(v.climbTop)],['Whole mountain',f.m(v.climb),'no manual']],foot:v.climbs>0?`The summit came in ${f.count(v.climbs,['instalment','instalments'])}.`:'No screws left over.'}),
 uk:(v,f)=>({name:f.g('Будівничий гір','Будівнича гір'),...lump(v)?{line:'Гора за рік. Більша частина одним рейсом.',rare:[f.g('ВИСОКОГІРНИЙ','ВИСОКОГІРНА'),'доставка важка']}:v.climb<500?{line:'Гора невелика. Але теж збірна.',rare:[f.g('ВИСОКОГІРНИЙ','ВИСОКОГІРНА'),'якщо зблизька']}:{line:'Гора за рік. Збери сам.',rare:[f.g('ВИСОКОГІРНИЙ','ВИСОКОГІРНА'),'якщо скласти']},
  rows:[v.climbs>0&&['Забіги з набором',f.num(v.climbs)],v.climbTop>0&&['Макс. за забіг',f.m(v.climbTop)],['Уся гора',f.m(v.climb),'без інструкції']],foot:v.climbs>0?`Гора у розстрочку: ${f.count(v.climbs,['внесок','внески','внесків','внеску'])}.`:'Жодної зайвої деталі.'})},

{id:'lifter',scene:8,ask:'strength',has:v=>v.strength!==null,
 en:(v,f)=>({sign:'SOUTH',...!v.strength?{name:'The Monday Lifter',line:'Strength training starts on Monday.',rare:['UPCOMING','any week now'],foot:'The dumbbells did not wait.'}
   :v.strength<52?{name:'The Occasional Lifter',line:'A strong believer in strength training.',rare:['LIMITED','small flock'],foot:'The muscles have flown south.'}
   :{name:'The Actual Lifter',line:'Lifts for real. Other runners are worried.',rare:['SUSPICIOUS','stretches too'],foot:'The dumbbells asked for a holiday.'},
  rows:[['Strength sessions',f.num(v.strength)],v.strength?['One every',f.count(Math.max(1,Math.round(365/v.strength)),['day','days'])]:['Which Monday','not said'],v.runs>0&&['Runs vs. strength',`${f.num(v.runs)} : ${f.num(v.strength)}`,v.runs>v.strength?'a close match':'who is running?']]}),
 uk:(v,f)=>({sign:'ПІВДЕНЬ',...!v.strength?{name:f.g('Силач з понеділка','Силачка з понеділка'),line:'Силові почнуться з понеділка.',rare:['СКОРО','буде, чесно'],foot:'Гантелі не дочекались.'}
   :v.strength<52?{name:f.g('Епізодичний силач','Епізодична силачка'),line:'Дуже вірить у силові тренування.',rare:[f.g('ЛІМІТОВАНИЙ','ЛІМІТОВАНА'),'мала зграя'],foot:"М'язи відлетіли у вирій."}
   :{name:f.g('Справжній силач','Справжня силачка'),line:'Силові по-справжньому. Інші нервують.',rare:[f.g('ПІДОЗРІЛИЙ','ПІДОЗРІЛА'),'ще й розтяжка'],foot:'Гантелі попросились у відпустку.'},
  rows:[['Силових',f.num(v.strength)],v.strength?['Одне на',f.count(Math.max(1,Math.round(365/v.strength)),['день','дні','днів','дня'])]:['Який понеділок','не вказано'],v.runs>0&&['Біг проти силових',`${f.num(v.runs)} : ${f.num(v.strength)}`,v.runs>v.strength?'майже нічия':'а бігати коли?']]})},

{id:'streak',scene:15,ask:'streak',has:v=>v.streak>=7,
 en:(v,f)=>({name:'The Streak Sitter',...v.streak<100?{line:'The little flame needed a walk.',rare:['PRECIOUS','handle with care'],foot:'It was so small when I got it.'}:{big:true,line:'The flame is not so little any more.',rare:['GROWN UP','pram too small'],foot:'Soon it will want its own watch.'},
  rows:[['Longest streak',f.count(v.streak,['day','days'])],v.streakMin>0&&['Shortest day',f.km(v.streakMin)],v.streakShort!==null?['Days under 2 km',f.num(v.streakShort),v.streakShort?'just to feed it':'model parenting']:['Days off','none','it cries']]}),
 uk:(v,f)=>({name:f.g('Опікун вогника','Опікунка вогника'),...v.streak<100?{line:'Вогнику пора на прогулянку.',rare:['СКАРБ','не дмухати'],foot:'А ще недавно на долоньці вміщався.'}:{big:true,line:'Вогник уже не такий і маленький.',rare:['ЯКИЙ ВИРІС','візочок замалий'],foot:'Скоро попросить власний годинник.'},
  rows:[['Найдовша серія',f.count(v.streak,['день','дні','днів','дня'])],v.streakMin>0&&['Мінімум за день',f.km(v.streakMin)],v.streakShort!==null?['Днів до 2 км',f.num(v.streakShort),v.streakShort?'лише погодувати':'зразкове виховання']:['Вихідних','жодного','бо плаче']]})},

{id:'shopper',scene:14,ask:'tees',has:v=>v.tees>0,
 en:(v,f)=>({name:'The T-Shirt Shopper',line:'I just came for the T-shirt.',...v.tees===1?{rare:['ONE OF ONE','the whole collection'],foot:'Good for races, shops and bed.'}:v.tees<10?{rare:['EXCLUSIVE','finishers only'],foot:'I asked what size. They asked how far.'}:{rare:['WHOLESALE','the drawer is full'],foot:'The whole family sleeps in them now.'},
  finish:'FINISH',price:v.km>0?f.km(round(v.km/v.tees)):'1 race',rows:[['Race T-shirts',f.num(v.tees)],['Delivery','on foot'],v.km>0?[v.tees>1?'Price of one':'Price',f.km(round(v.km/v.tees)),'training included']:['Fitting room','at the finish','no mirror']]}),
 uk:(v,f)=>({name:f.g('Покупець футболок','Покупчиня футболок'),line:'Мені тільки футболку, будь ласка.',...v.tees===1?{rare:['ЄДИНА','і вся колекція'],foot:'І на забіг, і в магазин, і спати.'}:v.tees<10?{rare:['ЕКСКЛЮЗИВ','після фінішу'],foot:'Я їм про розмір, вони мені про кілометри.'}:{rare:['ОПТОМ','шафа не зачиняється'],foot:'Тепер у них спить уся родина.'},
  finish:'ФІНІШ',price:v.km>0?f.km(round(v.km/v.tees)):'1 забіг',rows:[['Футболок',f.num(v.tees)],['Доставка','самовивіз'],v.km>0?[v.tees>1?'Ціна однієї':'Ціна',f.km(round(v.km/v.tees)),'з тренуваннями']:['Примірочна','на фініші','без дзеркала']]})},

{id:'wall',scene:9,ask:'p30',has:v=>v.p30>0&&v.pAfter>0,
 en:(v,f)=>({...broke(v)?{name:'The Wall Breaker',line:'Leaned on the wall at km 30. It fell over.',rare:['MARATHON',v.marathon>0?`finished in ${f.time(v.marathon)}`:'few see the wall fall'],foot:'The pigeon is looking for a new home.'}
   :{name:'The Wall Inspector',line:'Checked the wall at km 30. Still there.',rare:['MARATHON',v.marathon>0?`finished in ${f.time(v.marathon)}`:'once a year is enough'],foot:`The wall cost me ${Math.floor(extra(v)/60)} min ${extra(v)%60} s.`},
  rows:[['Pace to km 30',f.pace(v.p30)],['Pace after',f.pace(v.pAfter)],v.longest>0&&['Longest training run',f.km(v.longest),v.longest<35?'the rest was optimism':'no excuses left']]}),
 uk:(v,f)=>({...broke(v)?{name:f.g('Руйнівник стіни','Руйнівниця стіни'),line:'Стіна на 30-му км. Була.',rare:['МАРАФОН',v.marathon>0?`фініш за ${f.time(v.marathon)}`:'мало хто таке бачив'],foot:'Голуб шукає нове житло.'}
   :{name:f.g('Інспектор стіни','Інспекторка стіни'),line:'Стіна на 30-му км. Перевірено, стоїть.',rare:['МАРАФОН',v.marathon>0?`фініш за ${f.time(v.marathon)}`:'раз на рік досить'],foot:`Стіна коштувала мені ${Math.floor(extra(v)/60)} хв ${extra(v)%60} с.`},
  rows:[['Темп до 30-го',f.pace(v.p30)],['Темп після',f.pace(v.pAfter)],v.longest>0&&['Найдовше тренування',f.km(v.longest),v.longest<35?'решта на оптимізмі':'відмовок немає']]})},

{id:'snail',scene:10,ask:'km',has:v=>v.km>0,
 en:(v,f)=>{const p=pace(v),x=f.num(p.times,1)+'x',t=p.times===1?'tie':p.lead>1?'win':'lose';return {name:"The Snail's Rival",
  ...{win:{line:'Average speed all year, sleep included.',rare:['FAST','for a mollusc'],foot:'The snail declined to comment.'},tie:{line:'Average speed all year. Neck and neck.',rare:['EQUAL','to a mollusc'],foot:'The snail declined to comment.'},lose:{line:'Average speed all year. The snail leads.',rare:['UNHURRIED','the snail approves'],foot:'The snail is open to coaching.'}}[t],
  rows:[['Runner',p.shown?`${f.num(p.shown,2)} km/h`:'under 0.01'],['Garden snail','0.05 km/h'],{win:['Advantage',x,'the snail was resting'],tie:['Advantage','none','photo finish'],lose:["The snail's lead",x,'it was not even trying']}[t]]}},
 uk:(v,f)=>{const p=pace(v),x=`у ${f.num(p.times,1)}${NB}${f.word(p.times,['раз','рази','разів','раза'])}`,t=p.times===1?'tie':p.lead>1?'win':'lose';return {name:f.g('Суперник равлика','Суперниця равлика'),
  ...{win:{line:'Середня швидкість за рік, разом зі сном.',rare:[f.g('ШВИДКИЙ','ШВИДКА'),'як на молюска'],foot:'Равлик від коментарів відмовився.'},tie:{line:'Середня швидкість за рік. Ніздря в ніздрю.',rare:['НІЧИЯ','з молюском'],foot:'Равлик від коментарів відмовився.'},lose:{line:'Середня швидкість за рік. Равлик попереду.',rare:[f.g('НЕКВАПНИЙ','НЕКВАПНА'),'равлик схвалює'],foot:'Равлик бере учнів.'}}[t],
  rows:[['Бігун',p.shown?`${f.num(p.shown,2)} км/год`:'до 0,01'],['Равлик','0,05 км/год'],{win:['Перевага',x,'равлик спав'],tie:['Перевага','немає','фотофініш'],lose:['Відрив равлика',x,'без зусиль']}[t]]}}},

{id:'ending',scene:11,ask:'runs',has:v=>v.runs>0||v.hours>0||v.km>0,
 en:(v,f)=>({name:'The One Who Went Out',line:'Nobody asked. Out the door anyway.',rows:[v.runs>0&&['Times out the door',f.num(v.runs)],v.hours>0&&['Hours on the run',f.num(v.hours,v.hours<100?1:0)],beats(v)?['Heartbeats',f.num(beats(v)),'all worth it']:v.km>0&&['Total distance',f.km(v.km),'all worth it']],rare:['LEGENDARY','no joke this time'],foot:v.year?`See you out there in ${v.year+1}.`:'See you out there.'}),
 uk:(v,f)=>({name:f.g('Той, хто вийшов','Та, що вийшла'),line:'Ніхто не змушував, а двері відчинялись.',rows:[v.runs>0&&['Разів надвір',f.num(v.runs)],v.hours>0&&[f.word(v.hours,['Година бігу','Години бігу','Годин бігу','Години бігу']),f.num(v.hours,v.hours<100?1:0)],beats(v)?['Ударів серця',f.num(beats(v)),'усі недарма']:v.km>0&&['Загальна дистанція',f.km(v.km),'усі недарма']],rare:['ЛЕГЕНДА','тут без жартів'],foot:v.year?`Побачимось на пробіжці у ${v.year+1}.`:'Побачимось на пробіжці.'})}]
 .sort((a,b)=>Deck.order.indexOf(a.scene)-Deck.order.indexOf(b.scene));
CARDS.push({id:'back',scene:12,draw:Back.card,ask:'back-1',has:v=>v.back,
 en:v=>({name:'Make your own recap',facts:['Contains: runs, excuses, tape.','May contain traces of a marathon.'],rare:['BEST BEFORE',v.year?`31 Dec ${v.year}`:'next year'],foot:'Free and open source. Some assembly required.'}),
 uk:v=>({name:'Зроби свій рекап',facts:['Склад: забіги, відмовки, скотч.','Може містити сліди марафону.'],rare:['ВЖИТИ ДО',v.year?`31.12.${v.year}`:'нового року'],foot:'Безкоштовно. Збирати самотужки.'})});

// Fills DeckText for deck.js and returns the cards that have data.
const make=(v,lang,fem)=>{const f=formats(lang,fem),on=CARDS.filter(c=>c.has(v)),D=window.DeckText={[lang]:{tab:(lang==='uk'?'Саморобка':'Homemade')+(v.year?' '+v.year:''),cards:[]}};
 on.forEach(c=>{const x=c[lang](v,f);if(x.rows)x.rows=x.rows.map(r=>r||null);D[lang].cards[c.scene]=x});return on};
return {CARDS,make,formats};
})();
