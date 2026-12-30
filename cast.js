// The cast shared by every card: the runner and the snail.
// Hip of the runner is near (92, 382) and the ground is at y 454, in card units.
window.Cast=(()=>{
const at=(p,len,deg)=>[p[0]+len*Math.sin(deg*Math.PI/180),p[1]+len*Math.cos(deg*Math.PI/180)];
const pt=p=>p.map(v=>v.toFixed(1)).join(' ');
// One stride for one leg: thigh and knee angles at contact, mid stance, toe off and swing. The other leg is half a stride behind.
const THIGH=[48,12,-32,24],KNEE=[12,18,42,98];
const cyc=(k,p)=>{const n=k.length,x=((p%1)+1)%1*n,i=Math.floor(x),f=x-i,[a,b,c,d]=[k[(i+n-1)%n],k[i%n],k[(i+1)%n],k[(i+2)%n]];
 return b+f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))/2};
// Theme keys: ol outline colour, ow outline width, ln detail line colour, the rest are fills.
const limb=(t,ps,w,c)=>{const d='M'+ps.map(pt).join('L');return `<path d="${d}" fill="none" stroke="${t.ol}" stroke-width="${w+2*t.ow}"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`};
const eye=(t,x,y,s,shut)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${t.eln||t.ln}" stroke-width="4.500">${shut?'<path d="M-20 0C-10 8 12 8 20 0"/>':`<path d="M-20 0C-10-12 12-12 20 0C10 9-8 9-20 0Z" fill="${t.white}"/><circle cx="5" cy="-2" r="6" fill="${t.eln||t.ln}" stroke="none"/>`}<path d="M-23-6C-10-19 12-19 24-6"/></g>`;
// Shoe angle, and how far below the hip the lowest corner of the shoe is once the body lean L is applied.
const LEAN=9,tilt=(a,k,L)=>-(a-k)*.8-L;
const drop=([a,k],L)=>{const f=at(at([0,0],35,a),34,a-k),r=tilt(a,k,L)*Math.PI/180,l=L*Math.PI/180;
 return Math.max(...[[-13,11],[33,11],[33,2]].map(([x,y])=>{const X=f[0]+x*Math.cos(r)-y*Math.sin(r),Y=f[1]+x*Math.sin(r)+y*Math.cos(r);return X*Math.sin(l)+Y*Math.cos(l)}))};
const leg=(t,[a,k],L)=>{const h=[0,0],n=at(h,35,a),f=at(n,34,a-k);
 return limb(t,[h,n,f],8,t.skin)+`<g transform="translate(${pt(f)}) rotate(${tilt(a,k,L).toFixed(1)}) scale(1.2)"><path d="M-9-8C-3-10 4-10 8-7C13-2 20-1 25 1C29 4 28 8 25 9H-9C-11 4-11-3-9-8Z" fill="${t.shoe}"/><path d="M4-6L-1 5M9.500-4.500L4.500 5M15-2L10 5" fill="none" stroke="${t.stripe}" stroke-width="2.600" stroke-linecap="butt"/></g>`};
const arm=(t,[a,b],watch)=>{const s=[9,-48],e=at(s,24,a),w=at(e,23,b);
 return limb(t,[s,e,w],6.5,t.skin)+limb(t,[s,at(s,12,a)],9,t.shirt)+(watch?`<rect transform="translate(${pt(at(e,16,b))}) rotate(${88-b})" x="-5" y="-7" width="10" height="14" rx="3" fill="${t.watch}"/>`:'')};
// Height of the body: a bounce, held up when a shoe would sink into the ground. Averaged over nearby moments to stay smooth.
const WTHIGH=[24,6,-20,10],WKNEE=[4,8,20,50],mix=(a,b,w)=>a+(b-a)*w;
const legAt=(p,o,side)=>[mix(mix(cyc(THIGH,p),cyc(WTHIGH,p),o.walk),6*side,o.still),mix(mix(cyc(KNEE,p),cyc(WKNEE,p),o.walk),4,o.still)];
const rise=(p,o)=>Math.min(-2+4*Math.cos(4*Math.PI*p)*(1-o.still),71-Math.max(drop(legAt(p,o,1),o.lean),drop(legAt(p+.5,o,-1),o.lean)));
// p is the place in the stride, 0 to 1. Options: walk and still go from 0 to 1 and can be blended, lean and head are degrees,
// arms is [[back upper, back fore], [front upper, front fore]] in degrees, blended in by armMix. wide opens the eyes.
const runner=(t,p,opt={})=>{const o={walk:0,still:0,lean:LEAN,head:0,armMix:opt.arms?1:0,arms:[[0,88],[0,88]],...opt},F=legAt(p,o,1),B=legAt(p+.5,o,-1),swing=mix(1.05,.8,o.walk)*(1-o.still),
 dy=[-.04,-.02,0,.02,.04].reduce((s,q)=>s+rise(p+q,o),0)/5,w=6*Math.sin(2*Math.PI*p),v=6*Math.sin(2*Math.PI*p-1),A=[F,B].map(([a],i)=>[mix(a*swing,o.arms[i][0],o.armMix),mix(a*swing+mix(88,20,Math.max(o.walk,o.still)),o.arms[i][1],o.armMix)]),bd=t.beard||t.hair;
 return `<g transform="translate(92 ${(382+dy).toFixed(2)}) rotate(${o.lean.toFixed(2)})" stroke="${t.ol}" stroke-width="${t.ow}" stroke-linecap="round" stroke-linejoin="round">
${arm(t,A[0])}${leg(t,B,o.lean)}<path d="M-15 8L-13-14C-2-10 10-10 18-14L20 8L12 14L3 7L-6 14Z" fill="${t.shorts}"/>${leg(t,F,o.lean)}
<path d="M-15 0L-15-10C-13-30-9-46-2-58C6-63 16-62 22-56C25-40 22-20 19-4C8 2-6 3-15 0Z" fill="${t.shirt}"/>
${arm(t,A[1],1)}
<g transform="rotate(${o.head.toFixed(1)} 10 -66)">${t.long?`<path d="M-6-112C-20-124-36-122-44-${(108-w*.4).toFixed(1)}C-52-${(94-w*.8).toFixed(1)}-54-${(74-w).toFixed(1)}-${(46+w*.6).toFixed(1)}-${(52-w*1.4).toFixed(1)}C-38-${(62-w).toFixed(1)}-28-${(70-w*.6).toFixed(1)}-26-${(84-w*.3).toFixed(1)}C-24-94-16-98-6-98Z" fill="${t.hair}"/>`:''}<path d="M-8-94C-9-120 12-127 27-121C40-116 42-104 40-97L48-86L39-84C39-70 26-66 12-69C0-72-7-81-8-94Z" fill="${t.skin}"/>
<path d="M-9-88C-16-114 4-133 26-126C35-123 39-117 40-110C28-114 14-113 8-108C8-100 4-90-3-82Z" fill="${t.hair}"/>
<path d="M-12 -101C-20 -104 -26 ${(-104+w*.6).toFixed(1)} -33 ${(-101+w).toFixed(1)}M-12 -98C-20 -96 -24 ${(-93+v*.6).toFixed(1)} -30 ${(-89+v).toFixed(1)}" fill="none" stroke="${t.band}" stroke-width="5"/>
<path d="M-12-104C4-114 24-118 41-111L41-102C24-108 6-105-11-94Z" fill="${t.band}"/>
${t.shaved?`<path d="M28-73C32-71 35-72 38-74" fill="none" stroke="${t.ol}" stroke-width="2.6"/>`:`<path d="M3-88C6-80 14-77 24-78L30-66C14-64 2-74 3-88Z" fill="${bd}" stroke="none" opacity=".28"/>
<path d="M21-71C27-67 36-70 44-77C48-65 42-52 30-50C21-52 17-62 21-71Z" fill="${bd}"/>
<path d="M28-71L38-72" fill="none" stroke="${t.mouth||t.white}" stroke-width="3"/>
<path d="M20-75C24-85 36-87 41-82C46-82 49-79 50-75C44-73 39-75 37-77C32-73 26-72 20-75Z" fill="${bd}"/>`}
${eye(t,25,o.wide?-92:-91,o.wide?.62:.46)}
${t.drop?[[-18,-90],[-20,-76],[-16,-62]].map(([x,y],j)=>{const u=(p+j/3)%1;return `<path opacity="${Math.min(1,3-3*u).toFixed(2)}" transform="translate(${(x-22*u).toFixed(1)} ${(y+16*u*u).toFixed(1)})" d="M0-6C4 0 4 5 0 5C-4 5-4 0 0-6Z" fill="${t.drop}" stroke-width="${t.ow*.7}"/>`}).join(''):''}</g></g>`};
// The same runner from behind, walking away. Feet at y 454, centre x 92.
const back=(t,p)=>{const q=2*Math.PI*p,s=Math.sin(q),lift=[Math.max(0,s)*13,Math.max(0,-s)*13],by=-2*Math.abs(Math.cos(q));
 const lg=(x,l)=>limb(t,[[x,382],[x*1.0+(x<92?-1:1),444-l]],9,t.skin)+`<path transform="translate(${x} ${446-l})" d="M-9 8C-10-3-7-8 0-8C7-8 10-3 9 8Z" fill="${t.shoe}"/><path transform="translate(${x} ${446-l})" d="M-6-1H6M-7 4H7" stroke="${t.stripe}" stroke-width="2"/>`;
 const ar=(d,k)=>limb(t,[[92+d*19,331],[92+d*27,354],[92+d*(25-3*k),374-5*k]],7,t.skin)+limb(t,[[92+d*18,330],[92+d*24,345]],10,t.shirt);
 return `<g stroke="${t.ol}" stroke-width="${t.ow}" stroke-linecap="round" stroke-linejoin="round">${lg(83,lift[0])}${lg(101,lift[1])}<g transform="translate(0 ${by.toFixed(2)})">${ar(-1,s)}${ar(1,-s)}<rect x="113" y="${(360+3*s).toFixed(1)}" width="9" height="8" rx="2.5" fill="${t.watch}"/><circle cx="117.5" cy="${(364+3*s).toFixed(1)}" r="2.2" fill="#5CFF8F" stroke="none"/>
<path d="M74 372H110L112 398H94L92 390L90 398H72Z" fill="${t.shorts}"/><path d="M73 380C71 352 70 336 74 326C82 320 102 320 110 326C114 336 113 352 111 380C99 384 85 384 73 380Z" fill="${t.shirt}"/>
<path d="M86 312H98V324H86Z" fill="${t.skin}"/><circle cx="69" cy="294" r="5" fill="${t.skin}"/><circle cx="115" cy="294" r="5" fill="${t.skin}"/><path d="M70 292C68 260 116 260 114 292C114 308 106 316 92 316C78 316 70 308 70 292Z" fill="${t.hair}"/>
${t.long?`<path d="M81 288H103C109 308 105 332 92 346C79 332 75 308 81 288Z" fill="${t.hair}"/>`:''}<path d="M90 290C86 ${(302+s).toFixed(1)} 82 306 ${(80+2*s).toFixed(1)} 314M94 290C98 302 100 306 ${(103+2*s).toFixed(1)} 312" fill="none" stroke="${t.band}" stroke-width="5"/><path d="M69 280C82 286 102 286 115 280V290C102 296 82 296 69 290Z" fill="${t.band}"/></g></g>`};
const spiral=(()=>{let d='';for(let q=0;q<=5.2*Math.PI;q+=.25){const r=35-q*2.05;d+=(d?'L':'M')+pt([238-r*Math.cos(q+.6),412-r*Math.sin(q+.6)])}return d})();
const snail=(t,shut,top='')=>`<g stroke="${t.ol}" stroke-width="${t.ow}" stroke-linecap="round" stroke-linejoin="round">
<path d="M298 344L290 322M311 342L318 320" fill="none" stroke="${t.horn||t.ol}" stroke-width="4"/><circle cx="289" cy="319" r="5" fill="${t.body}"/><circle cx="319" cy="317" r="5" fill="${t.body}"/>
<path d="M178 454C196 440 214 436 240 440C268 442 284 428 285 402C284 388 281 374 283 362C286 345 306 338 320 347C328 353 329 361 328 366L336 374L328 378C327 386 322 390 316 391C318 420 312 446 290 453C254 458 212 457 178 454Z" fill="${t.body}"/>
<circle cx="238" cy="410" r="43" fill="${t.shell}"/><path d="${spiral}" fill="none" stroke="${t.ln}" stroke-width="3.500"/>
${eye(t,309,363,.44,shut)}<path d="M312 381L323 380" fill="none" stroke="${t.eln||t.ln}" stroke-width="3"/>${top}</g>`;
return {runner,back,snail};
})();
