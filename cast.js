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
// Shoe angle, and how far below the hip the lowest corner of the shoe is once the body lean L is applied.
const LEAN=9,tilt=(a,k,L)=>-(a-k)*.8-L;
const drop=([a,k],L)=>{const f=at(at([0,0],35,a),34,a-k),r=tilt(a,k,L)*Math.PI/180,l=L*Math.PI/180;
 return Math.max(...[[-11.6,10.4],[1,11],[14,10.8],[30,8.6],[32,4]].map(([x,y])=>{const X=f[0]+x*Math.cos(r)-y*Math.sin(r),Y=f[1]+x*Math.sin(r)+y*Math.cos(r);return X*Math.sin(l)+Y*Math.cos(l)}))};
// Height of the body: a bounce, held up when a shoe would sink into the ground. Walking and standing keep a shoe on the ground. Averaged over nearby moments to stay smooth.
const WTHIGH=[24,6,-20,10],WKNEE=[4,8,20,50],mix=(a,b,w)=>a+(b-a)*w;
const legAt=(p,o,side)=>[mix(mix(cyc(THIGH,p),cyc(WTHIGH,p),o.walk),6*side,o.still),mix(mix(cyc(KNEE,p),cyc(WKNEE,p),o.walk),4,o.still)];
const rise=(p,o)=>{const floor=72-Math.max(drop(legAt(p,o,1),o.lean),drop(legAt(p+.5,o,-1),o.lean));return mix(Math.min(-2+4*Math.cos(4*Math.PI*p),floor),floor,Math.max(o.walk,o.still))};

// Shades follow the chosen colours. tint("#fff","#000",.2) is a light grey.
const tint=(a,b,k)=>{const n=h=>{const x=h.length<5?h.slice(1).replace(/./g,"$&$&"):h.slice(1);return [0,2,4].map(i=>parseInt(x.slice(i,i+2),16))},A=n(a),B=n(b);return "#"+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,"0")).join("")};
// Local SVG primitives inherit the outline from the runner group.
const shape=(d,fill='none',w=2.5,stroke="inherit")=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const flat=(d,c)=>shape(d,c,0,'none')
const oval=(x,y,a,b,c,w=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke-width="${w}"/>`
const transform=(t,s)=>`<g transform="${t}">${s}</g>`
const local=(pos,angle,s)=>transform(`translate(${pt(pos)}) rotate(${angle})`,s)
// The heroine: smooth hair, a tied ponytail, a plain headband and lashes. Without long hair she wears a bob.
function herFace(t,p,wide){
  const {hair,skin,band,white}=t,blush=tint(skin,'#F2561D',.35),light=tint(hair,'#ffffff',.24)
  const a=Math.sin(p*2*Math.PI-1)*4,b=Math.sin(p*2*Math.PI-1.9)*6,n=(v,k)=>(v+k).toFixed(1)
  const pony=t.long?shape(`M-5 -25Q-20 -39 -36 -29Q-53 -18 -50 ${n(4,a)}Q-48 ${n(20,a)} -60 ${n(33,b)}Q-42 ${n(36,b)} -34 ${n(21,b)}Q-28 ${n(9,a)} -28 -4Q-25 -13 -8 -13Z`,hair)+
    shape(`M-19 -26Q-37 -24 -39 ${n(-4,a*.5)}Q-39 ${n(10,a)} -44 ${n(21,b)}`,'none',2,light)+shape('M-13 -27L-5 -28L-4 -12L-12 -13Z',band,2):''
  const bob=t.long?'':shape(`M-6 -20Q-19 -8 -17 9Q-18 ${n(22,a*.4)} -22 ${n(28,a*.5)}Q-8 ${n(34,a*.4)} 6 25L8 0Z`,hair)
  const skull=shape('M-6 2C-10 -31 36 -36 40 -9L41 0C47 0 49 8 41 9Q41 26 24 27C6 26 -6 15 -6 2Z',skin)
  const hairstyle=shape('M-3 17Q-13 12 -12 -2Q-15 -23 1 -32Q21 -43 35 -31Q43 -24 40 -13Q26 -17 14 -12Q9 -4 11 4Q12 13 7 19Q5 8 -1 5Z',hair)+shape('M2 -25Q14 -34 27 -29','none',2.2,light)
  const headband=shape('M-13 -10Q10 -23 41 -18L42 -10Q15 -15 -11 0Z',band,2.4)+flat('M-10 -9Q-3 -14 10 -15L-9 -6Z','#ff9156')
  const ear=shape('M7 5C7 -2 -5 -2 -4 7Q-3 15 5 13',skin,2.1)+shape('M0 6Q3 4 3 8','none',1.6,tint(skin,'#3a1a10',.42))+oval(0,16.5,2.3,2.3,'#FFCF3F',1.3)
  const cheek=oval(20,12,6,3.4,blush)+flat('M39 2Q45 1 45 6Q42 9 39 7Z',blush)
  const eye=!wide?oval(31.5,3.4,3.5,5.6,t.ln)+oval(32.6,1.3,1.2,1.4,white)+shape('M28 1L24 -1M29.500 -1.500L26.500 -4.500','none',1.9):
    oval(29.5,3,7,7.6,white,1.7)+oval(31.5,3.4,3.7,4.3,t.ln)+oval(32.4,1.7,1.25,1.25,white)+shape('M23.500 -1L20 -3.500M26 -4L23.500 -7','none',1.9)
  const brow=shape(wide?'M24 -9Q28 -13 33 -10':'M28 -7.500Q32 -10 37 -7.500','none',2.2,tint(hair,'#000000',.2))
  const mouth=shape(wide?'M32 18.500L37 17.500':'M30 17.500Q34 20.500 38 17','none',2.2,tint(skin,'#8a1f1f',.62))
  return pony+bob+skull+hairstyle+headband+ear+cheek+eye+brow+mouth
}
function face(t,p,wide){
  if(t.woman&&t.shaved)return herFace(t,p,wide)
  const {hair,skin,band,white}=t,blush=tint(skin,'#F2561D',.35),beardFill=t.beard||tint(hair,'#000000',.12)
  const flap=+(Math.sin(p*2*Math.PI-1)*4).toFixed(2)
  const ribbons=shape(`M-7 -6 Q-21 ${-17+flap} -35 ${-10+flap}L-30 ${-7+flap}L-32 ${-3+flap} Q-22 ${-8+flap} -7 0Z`,band,2)+
    shape(`M-7 -6 Q-25 -5 -27 ${11-flap}L-21 ${8-flap}L-18 ${11-flap}Q-15 0 -7 1Z`,band,2)
  const pony=t.long?shape(`M-6 -14Q-20 -26 -33 -17Q-46 -12 -45 ${(3+flap*.5).toFixed(1)}Q-54 ${(12+flap).toFixed(1)} -48 ${(23+flap*1.3).toFixed(1)}Q-51 ${(35+flap*1.8).toFixed(1)} -39 ${(42+flap*2.2).toFixed(1)}Q-40 ${(33+flap*1.8).toFixed(1)} -32 ${(28+flap*1.3).toFixed(1)}Q-24 ${(20+flap).toFixed(1)} -27 ${(10+flap*.6).toFixed(1)}Q-18 6 -8 0Z`,hair)+shape(`M-32 -8Q-39 ${(6+flap*.6).toFixed(1)} -38 ${(22+flap).toFixed(1)}`,'none',2,tint(hair,'#ffffff',.22)):''
  const skull=shape('M-6 2C-10 -31 36 -36 40 -9L41 0C48 1 50 10 41 10Q41 29 22 27C4 25 -6 15 -6 2Z',skin)
  const hairstyle=shape('M-6 16Q-14 15 -12 8Q-19 4 -14 -3Q-19 -13 -10 -19Q-10 -28 0 -28Q3 -36 15 -33Q23 -41 31 -33Q44 -34 40 -21Q38 -14 14 -11L9 6L0 5Z',hair)
  const tuft=flat('M-6 -19Q-5 -26 4 -25Q6 -33 17 -29Q3 -27 4 -22Z',tint(hair,'#ffffff',.22))
  const forehead=shape('M-13 -10Q10 -23 41 -18L42 -10Q15 -15 -11 0Z',band,2.4)+
    flat('M-10 -9Q-3 -14 10 -15L-9 -6Z','#ff9156')+oval(-12,-4,4.7,5,band,2)
  const jaw=flat('M4 3Q9 15 23 14L32 27L13 26Q3 19 4 3Z',tint(skin,'#3a1a10',.24))
  const ear=shape('M7 5C7 -2 -5 -2 -4 7Q-3 15 5 13',skin,2.1)+shape('M0 6Q3 4 3 8','none',1.6,tint(skin,'#3a1a10',.42))
  const beard=shape('M6 11Q16 23 29 18L41 14Q46 25 39 30Q36 35 28 33Q18 35 13 28Q5 24 6 11Z',beardFill,2.2)
  const mouth=shape(wide?'M29 19L36 19':'M27 18Q31 22 37 19','none',1.9,t.mouth||'#ffd1a6')
  const moustache=shape('M34 10Q24 8 19 16Q17 18 15 17Q21 23 33 16Q42 22 46 17Q42 9 34 10Z',beardFill,1.7)
  const cheek=oval(17,9,5.5,3,blush)+flat('M39 2Q46 1 46 7Q43 10 39 8Z',blush)
  const eye=!wide?oval(31,2,3.35,5.3,t.ln)+oval(32,.1,1.1,1.25,white):
    oval(29.5,2,7,7.4,white,1.7)+oval(31.5,2.4,3.7,4.2,t.ln)+oval(32.4,.7,1.25,1.25,white)
  const brow=shape(wide?'M22 -7Q26 -12 32 -9':'M24 -6Q28 -9 33 -7','none',2.8,hair)
  const stubble=shape('M17 24l1 1M21 25l1 1M24 28h2','none',1.5,tint(hair,'#ffffff',.25))
  const smooth=shape(wide?'M31 19L37 18':'M28 18Q33 21 38 17','none',2.2)
  return pony+ribbons+skull+hairstyle+tuft+forehead+(t.shaved?ear+cheek+eye+brow+smooth:jaw+beard+ear+cheek+eye+brow+moustache+mouth+stubble)
}
// p is the place in the stride, 0 to 1. Options: walk and still go from 0 to 1 and can be blended, lean and head are degrees,
// arms is [[back upper, back fore], [front upper, front fore]] in degrees, blended in by armMix. wide opens the eyes. print is SVG on the chest.
function runner(t,p,opt={}){
  const {skin,band}=t, shade=t.shade||tint(skin,'#8a3a1c',.3)
  const o={walk:0,still:0,lean:LEAN,head:0,armMix:opt.arms?1:0,arms:[[0,88],[0,88]],...opt}
  const front=legAt(p,o,1),far=legAt(p+.5,o,-1)
  const y=382+[-.04,-.02,0,.02,.04].reduce((s,q)=>s+rise(p+q,o),0)/5
  function foot([a,k],near){
    const knee=at([0,0],35,a),f=at(knee,34,a-k)
    const shoe=shape('M-10 -9Q-4 -6 5 -10L13 -4Q17 -1 24 0Q29 2 26 7Q22 10 -10 9Z',t.shoe,2.15)+
      flat('M-9 -7L-5 -6L-7 4L-9 4Z',band)+
      shape('M2 -5L-2 4M8 -5L4 4M14 -3L10 4','none',2.6,t.stripe)+
      shape('M-10 5Q17 6 26 3','none',1.65)
    const sock=local(f,k-a,shape('M-5 -16H5V0H-5Z',t.white,2.1)+shape('M-4 -12H4','none',1.8,band))
    return limb(t,[[0,0],knee,f],10,near?skin:shade)+sock+transform(`translate(${pt(f)}) rotate(${tilt(a,k,o.lean).toFixed(2)}) scale(1.16)`,shoe)
  }
  function hand(angle,near){
    // Interpolate both joints so a gesture can take over mid-stride.
    const pose=o.arms[near?1:0]
    const swing=angle*mix(.89,.8,o.walk)*(1-o.still)
    const a=mix(swing,pose[0],o.armMix)
    const b=mix(swing+mix(86,20,Math.max(o.walk,o.still)),pose[1],o.armMix)
    const s=[6,-46],e=at(s,24,a),w=at(e,25,b),c=near?skin:shade
    const sleeve=t.woman?'':local(s,-a,shape('M-8 13V0A8 8 0 0 1 8 0V13Z',near?t.shirt:tint(t.shirt,'#000000',.1))+shape('M-6 9H6','none',1.4,tint(t.shirt,'#3b5468',.28)))
    const fist=local(w,90-b,shape('M-5 -4Q-4 -8 2 -7L6 -5Q9 -2 6 4Q4 7 -4 5',c,2.2)+shape('M0 -3L3 -2','none',1.5,tint(c,'#3a1a10',.42)))
    const watch=near?local(at(e,16,b),90-b,shape('M-4 -7H4V7H-4Z',t.watch)+oval(0,0,5,5,'#54525c',2)):''
    return limb(t,[s,e,w],8,c)+sleeve+fist+watch
  }
  const shorts=t.woman?shape('M-16 -9L18 -12L22 9Q13 14 5 12L1 7Q-6 14 -15 11Q-20 8 -18 2Z',t.shorts)+shape('M-10 -2Q-13 4 -10 10','none',2.4,band):
    shape('M-16 -9L18 -12L22 11L7 15L1 10L-12 15L-18 10Z',t.shorts)+shape('M-11 0L-12 8','none',2.6,band)
  const body=t.woman?flat('M1 -61L18 -59L19 -49Q9 -47 4 -56Z',shade)+shape('M-20 -2L-15 -27Q-14 -40 -8 -46Q-3 -51 -1 -60L5 -61Q8 -51 17 -52L18 -58Q26 -52 22 -30L19 -3Q-3 3 -20 -2Z',t.shirt)+
    flat('M-18 -4L-12 -31L-5 -14L-12 -8L-5 -9L6 -2Z',tint(t.shirt,'#5b86a8',.22))+shape('M-17 -8Q-1 -5 18 -9','none',2.4,band):
    shape('M-21 -2L-15 -27Q-13 -53 2 -60L16 -60Q28 -54 23 -30L19 -3Q-3 3 -21 -2Z',t.shirt)+
    flat('M-19 -4L-12 -32L-5 -14L-12 -8L-5 -9L6 -2Z',tint(t.shirt,'#5b86a8',.22))+
    shape('M-1 -57Q8 -47 20 -55','none',1.5,tint(t.shirt,'#3b5468',.38))+shape('M-16 -6Q-1 -3 17 -7','none',1.3,tint(t.shirt,'#3b5468',.38))
  const neck=shape('M3 -73L3 -60Q13 -51 18 -59L16 -72Z',shade,2)
  const head=transform(`rotate(${o.head-5} 10 -66) translate(0 -95)`,face(t,p,o.wide))
  const sweat=t.drop?[0,.5].map(off=>{
    const u=((p+off)%1+1)%1
    const pos=pt([-23-u*20,-76+22*u*u])
    return `<g opacity="${(1-u*u).toFixed(2)}" transform="translate(${pos})">${shape('M0 -5Q-7 5 0 5Q6 5 0 -5Z',t.drop,1.7)}</g>`
  }).join(''):''
  return `<g stroke="${t.ol}" stroke-width="${t.ow}" stroke-linecap="round" stroke-linejoin="round" transform="translate(92 ${y.toFixed(2)}) rotate(${o.lean})">${hand(front[0],false)+foot(far,false)+foot(front,true)+shorts+body+(o.print||'')+neck+hand(far[0],true)+head+sweat}</g>`
}
// The same runner from behind, walking away. Feet at y 454, centre x 92.
const back=(t,p)=>{const q=2*Math.PI*p,s=Math.sin(q),lift=[Math.max(0,s)*13,Math.max(0,-s)*13],by=-2*Math.abs(Math.cos(q));
 const lg=(x,l)=>limb(t,[[x,382],[x*1.0+(x<92?-1:1),444-l]],9,t.skin)+`<path transform="translate(${x} ${446-l})" d="M-9 8C-10-3-7-8 0-8C7-8 10-3 9 8Z" fill="${t.shoe}"/><path transform="translate(${x} ${446-l})" d="M-5-3V4M0-4V4M5-3V4" stroke="${t.stripe}" stroke-width="2"/>`;
 const ar=(d,k)=>limb(t,[[92+d*19,331],[92+d*27,354],[92+d*(25-3*k),374-5*k]],7,t.skin)+(t.woman?'':limb(t,[[92+d*18,330],[92+d*24,345]],10,t.shirt));
 return `<g stroke="${t.ol}" stroke-width="${t.ow}" stroke-linecap="round" stroke-linejoin="round">${lg(83,lift[0])}${lg(101,lift[1])}<g transform="translate(0 ${by.toFixed(2)})">${ar(-1,s)}${ar(1,-s)}<rect x="113" y="${(360+3*s).toFixed(1)}" width="9" height="8" rx="2.5" fill="${t.watch}"/><circle cx="117.5" cy="${(364+3*s).toFixed(1)}" r="2.2" fill="#5CFF8F" stroke="none"/>
<path d="M74 372H110L112 398H94L92 390L90 398H72Z" fill="${t.shorts}"/>${t.woman?`<path d="M72 340C71 328 78 321 86 321H98C106 321 113 328 112 340L108 352H76Z" fill="${t.skin}"/><path d="M73 380C71 358 72 346 77 340Q83 334 83 321H88Q92 326 96 321H101Q101 334 107 340C112 346 113 358 111 380C99 384 85 384 73 380Z" fill="${t.shirt}"/><path d="M74 373Q92 377 110 373" fill="none" stroke="${t.band}" stroke-width="2.4"/>`:`<path d="M73 380C71 352 70 336 74 326C82 320 102 320 110 326C114 336 113 352 111 380C99 384 85 384 73 380Z" fill="${t.shirt}"/>`}
<path d="M86 312H98V324H86Z" fill="${t.skin}"/><circle cx="69" cy="294" r="5" fill="${t.skin}"/><circle cx="115" cy="294" r="5" fill="${t.skin}"/>${t.woman&&t.shaved?`<path d="M70 292C66 258 118 258 114 292C115 ${t.long?'308 106 316 92 316C78 316 69 308':'318 110 322 92 322C74 322 69 318'} 70 292Z" fill="${t.hair}"/>`:`<path d="M69 292Q64 284 69 277Q68 268 78 268Q81 260 91 264Q99 257 106 265Q116 264 115 274Q122 283 115 293Q118 303 110 307Q107 316 98 314Q90 320 83 314Q74 314 73 306Q65 303 69 292Z" fill="${t.hair}"/>`}
${t.woman&&t.shaved?`<path d="M69 280C82 286 102 286 115 280V290C102 296 82 296 69 290Z" fill="${t.band}"/>${t.long?`<path d="M85 270Q78 288 ${(82+2*s).toFixed(1)} 312Q${(82+3*s).toFixed(1)} 334 ${(93+4*s).toFixed(1)} 350Q${(104+3*s).toFixed(1)} 332 ${(102+2*s).toFixed(1)} 312Q106 288 99 270Z" fill="${t.hair}"/><rect x="84" y="266" width="16" height="8" rx="3" fill="${t.band}"/>`:''}`:`${t.long?`<path d="M81 288H103C109 308 105 332 92 346C79 332 75 308 81 288Z" fill="${t.hair}"/>`:''}<path d="M90 290C86 ${(302+s).toFixed(1)} 82 306 ${(80+2*s).toFixed(1)} 314M94 290C98 302 100 306 ${(103+2*s).toFixed(1)} 312" fill="none" stroke="${t.band}" stroke-width="5"/><path d="M69 280C82 286 102 286 115 280V290C102 296 82 296 69 290Z" fill="${t.band}"/><circle cx="92" cy="292" r="5" fill="${t.band}"/>`}</g></g>`};
// The rival. It wears a sports headband too. sway tilts the eyes in degrees, shut closes them.
const snail=(t,shut,top='',sway=0)=>{
  const {body,shell,white}=t,dark=t.bodyShade||'#d99f6c',band=t.rival||'#2F7DE1'
  const spiral=(()=>{let d='';for(let q=0;q<=4.3*Math.PI;q+=.2){const r=31-q*2.15;d+=(d?'L':'M')+pt([236-r*Math.cos(q-.5),408-r*Math.sin(q-.5)])}return d})()
  const eyeball=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">`+oval(0,0,10,10.5,shut?body:white,2.3)+
    (shut?shape('M-8 2Q0 7 8 2','none',2.3):oval(3.2,1.8,3.9,5.2,t.ln)+oval(4.4,-.3,1.4,1.5,white)+shape('M-9.6 -2.6C-8 -13 8 -13 9.8 -2.6Q0 -5.5 -9.6 -2.6Z',body,2))+'</g>'
  const stalks=transform(`rotate(${sway.toFixed(2)} 306 372)`,
    [[298,372,290,343],[315,371,319,341]].map(([x,y,X,Y])=>`<path d="M${x} ${y}L${X} ${Y}" fill="none" stroke="${t.ol}" stroke-width="10.5"/><path d="M${x} ${y}L${X} ${Y}" fill="none" stroke="${body}" stroke-width="5.6"/>`).join('')+eyeball(289,336,.95)+eyeball(320,333,1.05))
  const foot=shape('M166 453C180 449 188 437 206 434L262 436C277 434 279 420 279 405C278 386 284 366 306 365C326 365 335 379 333 393C332 403 326 409 319 411C319 431 311 454 290 454Z',body)+
    flat('M172 452C200 444 262 449 288 440C303 434 311 424 313 412L318 412C318 431 310 453 290 453Z',dark)
  const house=oval(236,408,45,44,shell,2.6)+
    `<path d="M196 392A42 41 0 0 0 268 434A52 50 0 0 1 196 392Z" fill="${t.shellShade||'#a3561d'}" stroke="none"/>`+
    `<path d="M212 377A40 39 0 0 1 252 372A46 44 0 0 0 212 377Z" fill="${t.shellLight||'#f0a868'}" stroke="none"/>`+
    `<path d="${spiral}" fill="none" stroke="${t.ol}" stroke-width="3.2"/>`
  const ribbons=shape('M285 385Q272 375 262 379L266 383L263 388Q274 387 285 391Z',band,2)+shape('M285 387Q275 391 271 401L277 400L281 404Q283 396 288 391Z',band,2)
  const sash=shape('M283 382Q305 367 333 383L334 392Q308 377 285 392Z',band,2.2)+flat('M288 383Q302 375 316 377Q302 377 290 386Z','#7db4f7')+oval(285,387,4,4.6,band,2)
  const cheek=oval(312,397,5.5,3.2,'#f59671')
  const mouth=shape('M321 402Q326 403 330 399','none',2.2)
  return `<g stroke="${t.ol}" stroke-width="${t.ow}" stroke-linecap="round" stroke-linejoin="round">${stalks+foot+ribbons+house+sash+cheek+mouth+top}</g>`
}
return {runner,back,snail};
})();
