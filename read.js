// Reads activity files in the browser: Strava activities.csv, FIT, and zip archives of them.
// GPS positions are used in memory for two distances, the start to finish gap and the farthest point. They are never kept or sent.
window.Reader=(()=>{
const inflate=(bytes,kind)=>new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream(kind))).arrayBuffer().then(b=>new Uint8Array(b));

const unzip=u=>{
 const d=new DataView(u.buffer,u.byteOffset,u.byteLength);let e=u.length-22;
 while(e>=0&&d.getUint32(e,true)!==0x06054b50)e--;
 if(e<0)throw Error('zip');
 let p=d.getUint32(e+16,true);const n=d.getUint16(e+10,true),list=[];
 for(let i=0;i<n;i++){const len=d.getUint16(p+28,true);
  list.push({name:new TextDecoder().decode(u.subarray(p+46,p+46+len)),method:d.getUint16(p+10,true),size:d.getUint32(p+20,true),at:d.getUint32(p+42,true)});
  p+=46+len+d.getUint16(p+30,true)+d.getUint16(p+32,true)}
 return list.map(f=>({name:f.name,get:async()=>{const s=f.at+30+d.getUint16(f.at+26,true)+d.getUint16(f.at+28,true),raw=u.subarray(s,s+f.size);return f.method?inflate(raw,'deflate-raw'):raw}}))};

const table=text=>{const rows=[];let row=[],cell='',q=false;
 for(let i=0;i<text.length;i++){const c=text[i];
  if(q){if(c!=='"')cell+=c;else if(text[i+1]==='"'){cell+='"';i++}else q=false}
  else if(c==='"')q=true;else if(c===','){row.push(cell);cell=''}
  else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell=''}else if(c!=='\r')cell+=c}
 if(cell||row.length){row.push(cell);rows.push(row)}
 return rows};
const MONTHS=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
// Strava writes this date in UTC, as "Jan 5, 2026, 6:12:34 PM" or "5 Jan 2026, 18:12:34".
const stamp=s=>{const m=/(?:([a-z]{3})[a-z]*\.? (\d+)|(\d+) ([a-z]{3})[a-z]*\.?),? (\d{4}),? (\d+):(\d+)(?::(\d+))?\s*([ap]m)?/i.exec(s);if(!m)return null;
 const mon=MONTHS.indexOf((m[1]||m[4]).toLowerCase());if(mon<0)return null;
 let h=+m[6];if(m[9])h=h%12+(/p/i.test(m[9])?12:0);
 return new Date(Date.UTC(+m[5],mon,+(m[2]||m[3]),h,+m[7],+(m[8]||0)))};
const csv=text=>{const [head,...rows]=table(text.replace(/^\uFEFF/,'')),find=n=>head.indexOf(n),num=s=>parseFloat(String(s||'').replace(/,/g,''))||0;
 const date=find('Activity Date'),type=find('Activity Type'),hr=find('Average Heart Rate'),up=find('Elevation Gain'),file=find('Filename'),time=head.lastIndexOf('Moving Time')<0?find('Elapsed Time'):head.lastIndexOf('Moving Time');
 // There can be two Distance columns: account units first, metres second. Metres are told by their size.
 const d1=find('Distance'),d2=head.lastIndexOf('Distance');
 if(date<0||type<0||d1<0)throw Error('csv');
 return rows.filter(r=>r.length>type).map(r=>({start:stamp(r[date]),run:/\brun\b/i.test(r[type]),lift:/weight training/i.test(r[type]),km:d2>d1&&num(r[d2])>50*num(r[d1])?num(r[d2])/1000:num(r[d1]),sec:num(r[time]),hr:hr<0?0:num(r[hr]),up:up<0?undefined:num(r[up]),file:file<0?'':r[file]||''})).filter(a=>a.start)};

const RAD=Math.PI/2**31;
const apart=(a,b)=>{const h=Math.sin((b[0]-a[0])/2)**2+Math.cos(a[0])*Math.cos(b[0])*Math.sin((b[1]-a[1])/2)**2;return 12742*Math.asin(Math.sqrt(h))};
// Speed in m/s between two distances in metres. Points are [seconds, metres].
const speed=(pts,from,to)=>{const when=m=>{const i=pts.findIndex(p=>p[1]>=m);if(i<1)return i?NaN:pts[0][0];const [a,b]=[pts[i-1],pts[i]];return b[1]>a[1]?a[0]+(b[0]-a[0])*(m-a[1])/(b[1]-a[1]):b[0]};return (to-from)/(when(to)-when(from))};
const fit=u=>{
 const d=new DataView(u.buffer,u.byteOffset,u.byteLength),head=u[0];
 if(u.length<14||d.getUint32(8,true)!==0x5449462e)throw Error('fit');
 const end=Math.min(u.length,head+d.getUint32(4,true)),defs={},S={};let p=head,last=0,got=false,first,at30,tail;const pts=[],track=[];
 while(p<end){const h=u[p++],packed=h&128,id=packed?h>>5&3:h&15;
  if(!packed&&h&64){const le=!u[p+1],num=d.getUint16(p+2,le),n=u[p+4],fs=[];let size=0;p+=5;
   for(let i=0;i<n;i++,p+=3){fs.push([u[p],size,u[p+1]]);size+=u[p+1]}
   if(h&32){const k=u[p++];for(let i=0;i<k;i++,p+=3)size+=u[p+1]}
   defs[id]={le,num,fs,size};continue}
  const f=defs[id];if(!f)throw Error('fit');
  const val=n=>{const x=f.fs.find(a=>a[0]===n);if(!x)return null;const q=p+x[1],b=x[2],v=b===1?u[q]:b===2?d.getUint16(q,f.le):b===4?d.getUint32(q,f.le):null;return v===null||v===2**(8*b)-1?null:v};
  if(f.num===20||f.num===18){let t=val(253);
   if(t===null&&packed){const o=h&31;t=last-(last&31)+o+(o<(last&31)?32:0)}
   if(t!==null)last=t;
   if(f.num===20){if(first===undefined&&t!==null)first=t;const m=val(5);if(m!==null&&t!==null){if(at30===undefined&&m>=3e6)at30=[t,m/1e5];tail=[t,m/1e5];pts.push([t,m/100])}
    const la=f.fs.find(a=>a[0]===0),lo=f.fs.find(a=>a[0]===1);if(la&&lo){const x=d.getInt32(p+la[1],f.le),y=d.getInt32(p+lo[1],f.le);if(x&&y&&x!==0x7fffffff&&y!==0x7fffffff)track.push([x*RAD,y*RAD])}}
   else if(!got){got=true;Object.assign(S,{t:val(2)??t,sport:val(5),sub:val(6),sec:(val(8)??val(7)??0)/1000,km:(val(9)??0)/1e5,hr:val(16)??0,up:val(22)??undefined})}}
  else if(packed)last=last-(last&31)+(h&31)+((h&31)<(last&31)?32:0);
  p+=f.size}
 if(!got||S.t===null)return [];
 const a={start:new Date((S.t+631065600)*1000),run:S.sport===1,lift:S.sport===10||S.sub===20,km:S.km,sec:S.sec,hr:S.hr,up:S.up};
 if(a.run&&a.km>=42&&a.km<44&&at30&&tail[1]>at30[1]){a.p30=(at30[0]-first)/at30[1];a.pAfter=(tail[0]-at30[0])/(tail[1]-at30[1]);a.marathon=tail[0]-first}
 if(a.run&&track.length>1)a.track=track.filter((_,i)=>i%20===0||i===track.length-1);
 // A walk at 5.00: under 70% of the usual speed right after it, and still running just before.
 if(a.run&&a.km>=9.9&&pts.length>1){const run=speed(pts,1000,4900);a.walk5=run>1.5&&speed(pts,4900,5000)>run*.7&&speed(pts,5060,5100)<run*.7}
 return [a]};

// Home is the most common start, on a grid of about 1 km. Only distances leave this function.
const home=gps=>{if(!gps.length)return {};const cell=a=>a.track[0].map(x=>(x/Math.PI*180).toFixed(2)).join(),n={};gps.forEach(a=>n[cell(a)]=(n[cell(a)]||0)+1);
 const top=Object.keys(n).reduce((a,b)=>n[b]>n[a]?b:a),mine=gps.filter(a=>cell(a)===top),door=mine[0].track[0];let far=0;for(const a of mine)for(const q of a.track)far=Math.max(far,apart(door,q));
 return {far,gap:gps.reduce((s,a)=>s+apart(a.track[0],a.track.at(-1)),0)}};
const yearOf=(list,want)=>{const y=list.map(a=>a.start.getFullYear());return y.includes(want)?want:y.reduce((a,b)=>Math.max(a,b))};
// The longest chain of days with a run, by the dates of this device. Two runs in a day are one day.
const chain=runs=>{const days={};for(const {start:s,km} of runs){const k=Date.UTC(s.getFullYear(),s.getMonth(),s.getDate())/864e5;days[k]=(days[k]||0)+km}
 let best=[],now=[];for(const k of Object.keys(days).map(Number).sort((a,b)=>a-b)){now=now.at(-1)===k-1?[...now,k]:[k];if(now.length>best.length)best=now}
 const km=best.map(k=>days[k]);return {streak:km.length,streakMin:Math.floor(Math.min(...km)*10)/10,streakShort:km.filter(k=>k<2).length}};
// Year totals for the form. Start hours use the time zone of this device.
const sum=(all,want)=>{
 const seen=new Set,list=all.filter(a=>{const k=+a.start+'|'+a.run+a.lift;return !seen.has(k)&&seen.add(k)}),year=yearOf(list,want);
 const of=y=>list.filter(a=>a.start.getFullYear()===y),runs=of(year).filter(a=>a.run),tot=(l,k)=>l.reduce((s,a)=>s+a[k],0),beat=runs.filter(a=>a.hr>0),prev=tot(of(year-1).filter(a=>a.run),'km');
 const race=runs.filter(a=>a.p30).sort((a,b)=>b.start-a.start)[0],train=runs.filter(a=>a.km<42&&(!race||a.start<race.start)),r1=x=>Math.round(x*10)/10,at=(n,f)=>runs.filter(a=>f(a[n])).length,hour=f=>runs.filter(a=>f(a.start.getHours())).length;
 const ups=runs.filter(a=>a.up>=0),gps=runs.filter(a=>a.track).sort((a,b)=>a.start-b.start),way=home(gps),tens=runs.filter(a=>a.km>=10&&a.km<10.05);
 return {found:runs.length,year,v:{year,runs:runs.length,km:r1(tot(runs,'km')),hours:r1(tot(runs,'sec')/3600),...prev?{prevKm:r1(prev)}:{},...beat.length?{hr:Math.round(beat.reduce((s,a)=>s+a.hr*a.sec,0)/tot(beat,'sec'))}:{},
  after19:hour(h=>h>=19),noon:hour(h=>h<12),tens:tens.length,...tens.some(a=>a.walk5!==undefined)?{walks5:tens.filter(a=>a.walk5).length}:{},...gps.length?{gap:r1(way.gap),far:r1(way.far)}:{},nines:at('km',k=>k>=9.9&&k<10),...ups.some(a=>a.up>=.5)?{climb:Math.round(tot(ups,'up')),climbTop:Math.round(Math.max(...ups.map(a=>a.up))),climbs:ups.filter(a=>a.up>=.5).length}:{},strength:of(year).filter(a=>a.lift).length,...runs.length?chain(runs):{},
  ...race?{p30:race.p30,pAfter:race.pAfter,marathon:race.marathon}:{},...train.length?{longest:r1(Math.max(...train.map(a=>a.km)))}:{}}}};

const one=async(name,u)=>{if(/\.gz$/i.test(name)){u=await inflate(u,'gzip');name=name.slice(0,-3)}
 if(/\.csv$/i.test(name))return csv(new TextDecoder().decode(u));if(/\.fit$/i.test(name))return fit(u);throw Error('type')};
// A Strava archive has the list in activities.csv and the recordings beside it. The runs of the year get details from their FIT files.
const strava=async(list,sheet,want,step)=>{const rows=await one('activities.csv',await sheet.get()),dir=sheet.name.slice(0,-14);if(!rows.length)return rows;
 const year=yearOf(rows,want),todo=rows.filter(a=>a.run&&a.start.getFullYear()===year&&/\.fit(\.gz)?$/i.test(a.file)),by=new Map(list.map(f=>[f.name,f]));
 for(const a of todo){const f=by.get(dir+a.file);if(f)await step(async()=>{const [x]=await one(f.name,await f.get());if(x)for(const k of ['p30','pAfter','marathon','walk5','track'])if(x[k]!==undefined)a[k]=x[k]},todo.length)}
 return rows};
const read=async(files,want,tick=()=>{})=>{const all=[];let bad=0,done=0;
 const step=async(work,total)=>{try{await work()}catch{bad++}if(++done%20===0||done===total){tick(done,total);await new Promise(r=>setTimeout(r))}};
 for(const file of files)try{const u=new Uint8Array(await file.arrayBuffer());
   if(!/\.zip$/i.test(file.name)){await step(async()=>{all.push(...await one(file.name,u))},files.length);continue}
   const list=unzip(u),sheet=list.find(f=>/(^|\/)activities\.csv$/i.test(f.name)),fits=list.filter(f=>/\.fit(\.gz)?$/i.test(f.name));
   if(sheet)all.push(...await strava(list,sheet,want,step));else if(fits.length)for(const f of fits)await step(async()=>{all.push(...await one(f.name,await f.get()))},fits.length);else bad++}catch{bad++}
 return {bad,...all.length?sum(all,want):{found:0}}};
return {read};
})();
