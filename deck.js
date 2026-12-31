// The deck. Deck.card(svg, index, lang) builds one card and returns draw(t), t in seconds on a 10 second loop.
// Everything that repeats fits a whole number of times into the loop, so the last frame meets the first.
window.Deck=(()=>{
const {runner,back,snail}=Cast,K='#111',W='#fff',O='#F2561D',GOLD='#FFCF3F',LOOP=10,FONT='Onest,sans-serif';
const me={ol:K,ow:2.8,ln:K,skin:'#F3BE98',shirt:W,shorts:'#2b2b33',hair:'#2a211f',band:O,shoe:W,stripe:K,watch:K,white:W,drop:'#9FD8F5'},dry={...me,drop:0},look=o=>{Object.assign(me,o);Object.assign(dry,o,{drop:0})};
const clamp=x=>Math.min(1,Math.max(0,x)),ss=x=>{x=clamp(x);return x*x*(3-2*x)},ease=x=>1-(1-clamp(x))**3,back2=x=>{x=clamp(x)-1;return 1+2.7*x**3+1.7*x**2},mix=(a,b,k)=>a+(b-a)*k,wave=(t,hz,o=0)=>Math.sin(2*Math.PI*(t*hz+o)),mod=(a,b)=>((a%b)+b)%b,n2=v=>v.toFixed(2);
// Adds up a speed over the loop, so a scene can slow down or stop and still meet its start.
const track=v=>{const N=600,s=[0];for(let i=0;i<N;i++)s.push(s[i]+v((i+.5)/60)/60);const f=t=>{const x=clamp(t/LOOP)*N,i=Math.min(N-1,Math.floor(x));return s[i]+(s[i+1]-s[i])*(x-i)};f.total=s[N];return f};

const ctx=document.createElement('canvas').getContext('2d'),glue=s=>String(s).replace(/(\d) (?=\d|км|km)/g,'$1\u00a0');
const wide=(s,size,w)=>{ctx.font=`${w} 100px ${FONT}`;return ctx.measureText(glue(s)).width*size/100};
const fit=(s,size,max,w=700)=>Math.min(size,size*max/wide(s,size,w));
const T=(x,y,size,fill,s,o={})=>`<text x="${x}" y="${y}" font-size="${n2(o.max?fit(s,size,o.max,o.w||700):size)}" fill="${fill}" font-weight="${o.w||700}"${o.left?'':' text-anchor="middle"'}>${glue(s)}</text>`;
// One line if it stays readable, else two lines split near the middle.
const lines=(x,y,size,fill,s,max,min,gap,o={})=>{if(fit(s,size,max)>=min)return T(x,y,size,fill,s,{...o,max});
 const w=glue(s).split(' ');let best=[s,''],d=1e9;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),m=Math.max(wide(a,1,700),wide(b,1,700));if(m<d){d=m;best=[a,b]}}
 return best.map((l,i)=>T(x,y+(i-.5)*gap,min,fill,l,{...o,max})).join('')};

const shape=(d,fill,sw=2.5)=>`<path d="${d}" fill="${fill}" stroke="${K}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
const rect=(x,y,w,h,fill,rx=0,sw=2.5)=>`<rect x="${n2(x)}" y="${n2(y)}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${K}" stroke-width="${sw}"/>`;
const plate=(x,y,w,h,fill,rx=8)=>`<rect x="${x+3}" y="${y+3}" width="${w}" height="${h}" rx="${rx}" fill="${K}"/>`+rect(x,y,w,h,fill,rx,2.2);
const g=(x,y,s,extra='')=>`<g transform="translate(${n2(x)} ${n2(y)}) ${extra}">${s}</g>`;
const flame='M0 0C-13-1-15-14-8-22C-7-17-4-16-3-18C-5-27 1-33 5-36C4-28 14-22 13-10C12-3 7 0 0 0Z';
// The runner with feet on the ground line and centre at px.
const G=262,man=(px,s,p,o={},th=me,flip=1,gy=G)=>`<g transform="translate(${n2(px-92*s*flip)} ${n2(gy-454*s)}) scale(${(s*flip).toFixed(4)} ${s})">${runner(th,p,o)}</g>`;
const hills=(off,a,b)=>g(-mod(off,360),0,[0,360].map(o=>shape(`M${196+o} ${G}a62 62 0 0 1 124 0Z`,a,2)+shape(`M${36+o} ${G}a46 46 0 0 1 92 0Z`,b,2)).join(''));
const road=(off,c,per=53.3333)=>`<rect x="24" y="${G}" width="312" height="26" fill="${c}"/><path d="M24 ${G}H336" stroke="${K}" stroke-width="3"/><path d="M24 276H336" stroke="${K}" stroke-width="2.5" stroke-dasharray="${n2(per*.49)} ${n2(per*.51)}" stroke-dashoffset="${n2(mod(off,per))}"/>`;
const sky=c=>`<rect x="24" y="84" width="312" height="202" fill="${c}"/>`;
const tree=(x,c,h=1)=>g(x,G,shape('M-4 0V-34H4V0Z','#9A6A45')+shape('M0-28C-24-28-26-52-14-58C-14-76 14-76 14-58C26-52 24-28 0-28Z',c),`scale(${h})`);
const house=(x,label)=>g(x,G,rect(-52,-78,104,78,'#FFF3DC')+shape('M-62-76L0-116L62-76Z',O)+rect(-14,-44,28,44,'#3B7A57',3)+`<circle cx="8" cy="-21" r="2.5" fill="${GOLD}"/>`+rect(-44,-60,22,22,'#BFE3F7',2)+rect(22,-60,22,22,'#BFE3F7',2)+rect(-26,-68,52,18,W,4,2)+T(0,-54.5,13,K,label,{w:900,max:46}));
const digits=(x,y,s,hot)=>plate(x,y,78,34,'#1b1b20',9)+T(x+39,y+25,23,hot?GOLD:'#7CFFA6',s,{w:800,max:66});
const heart='M0 6C-9 0-10-8-5-9C-2-10 0-7 0-5C0-7 2-10 5-9C10-8 9 0 0 6Z';
const dab=(d,c)=>`<path d="${d}" fill="${c}"/>`,dot=(x,y,a,b,c,w=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"${w?` stroke="${K}" stroke-width="${w}"`:''}/>`;
const pigeon=(x,y,flap,peck=0)=>g(x,y,shape('M-12-9L-33-8L-35-2L-13 2Z','#6F7E9C',1.9)+`<path d="M-15-3L-33-4" stroke="${K}" stroke-width="1.3"/>`
 +`<path d="M-1 3V8M-4 8.5H3M7 3V8M4 8.5H11" fill="none" stroke="${K}" stroke-width="4.200" stroke-linecap="round"/><path d="M-1 3V8M-4 8.5H3M7 3V8M4 8.5H11" fill="none" stroke="#FF8A5C" stroke-width="1.800" stroke-linecap="round"/>`
 +shape('M23-26L33-21.5Q29-17.500 22-18Z','#FFC24B',1.8)+shape('M-17-5C-16-15-5-18 3-19C4-29 10-34 17-33C25-32 28-25 25-18C23-12 24-3 15 2C6 7-13 6-17-5Z','#A9B6CF',2.1)
 +dab('M-14-2C-4 4 10 2 21-9C21-4 19 0 14 1.500C6 5-10 5-14-2Z','#8997B4')+dab('M4.500-18C9-14 18-13 24-17C23-14 22.500-11 22-8C15-6 7-8 3.500-13Z','#4FAE93')+dab('M5-11.500C10-7 17-6 22-8.500L21-4C15-3 8-5 5-11.500Z','#9B7AC9')
 +dab('M8-28C10-32 15-32.500 18-31.500C14-31 11-29 9.500-26Z','#D3DCEC')+dot(24.5,-25.5,2.6,2,W,1.3)+dot(18,-25,3.9,4.5,'#FF9A3D',1.5)+dot(18.8,-24.8,2.1,3,K)+dot(19.5,-26,.8,.9,W)+`<path d="M13.500-29.500L22-28.500" stroke="${K}" stroke-width="2" stroke-linecap="round"/>`+dot(13,-20.5,2.8,1.6,'#F59671')
 +g(5,-11,shape('M3 0C-3-6-16-3-27 8C-18 13-1 13 3 0Z','#7F8EAC',2)+`<path d="M-9-1.500L-12 10M-15 1.500L-18 9.500" stroke="#46536F" stroke-width="2.800" stroke-linecap="round"/>`,`scale(1 ${n2(flap)})`),`rotate(${n2(peck)})`);
const bell=(x,y,s,flap)=>g(x,y,[-1,1].map(d=>g(d*5,-4,shape('M0 0C6-20 22-26 34-20C30-14 32-10 24-9C25-4 16-2 12-3C9 1 4 2 0 0Z',W,2),`scale(${d} ${n2(flap)})`)).join('')+rect(-20,-3,40,6,'#C7CBD6',2,2)+[-27,17].map(a=>rect(a,-11,10,22,'#3a3a46',3,2)).join(''),`scale(${s})`);
const owl=(x,y,look,blink)=>g(x,y,shape('M-19 6C-22-8-21-19-21-31C-15-29-11-26-7-24.500C-3-26 3-26 7-24.500C11-26 15-29 21-31C21-19 22-8 19 6C18 18 10 23 0 23C-10 23-18 18-19 6Z','#B0794F',2.1)
 +dab('M-19 7C-10 18 10 18 19.500 3C18.500 17 10 22 0 22C-10 22-17.500 17-19 7Z','#8A5838')+dab('M-19-28L-10-22L-18-17ZM19-28L10-22L18-17Z','#6F442B')+dot(0,11,10.5,10.5,'#F2D6A9')
 +`<path d="M-7 8Q-4.500 11-2 8Q0 11 2 8Q4.500 11 7 8M-4.500 13.500Q-2 16.500 0 13.500Q2 16.500 4.500 13.500" fill="none" stroke="#BD8A58" stroke-width="1.700" stroke-linecap="round"/>`
 +[-1,1].map(d=>g(0,0,shape('M17-1C25 5 24 17 14 20.500C11 13 12 4 17-1Z','#95623F',1.9),`scale(${d} 1)`)).join('')
 +dab('M0-17C-5-24-19-22-18-10C-17 1-5 2 0-3.500C5 2 17 1 18-10C19-22 5-24 0-17Z','#F2D6A9')+dot(-13,1,3,1.7,'#F59671')+dot(13,1,3,1.7,'#F59671')
 +[-8.5,8.5].map(d=>g(d,-10,blink?dot(0,0,7.6,7.8,'#B0794F',1.9)+`<path d="M-6 1.500Q0 5.500 6 1.500" fill="none" stroke="${K}" stroke-width="1.900" stroke-linecap="round"/>`
  :dot(0,0,7.6,7.8,GOLD,1.9)+dot(look*2.6,1,3.5,4.6,K)+dot(look*2.6+1.2,-.7,1.2,1.3,W)+shape('M-7.500-1.800C-6-10.500 6-10.500 7.500-1.800Q0-4.300-7.500-1.800Z','#B0794F',1.7))).join('')
 +shape('M-3.200-5.500Q0-7.500 3.200-5.500L0 2.500Z','#FF9A3D',1.6)
 +[-6,6].map(d=>`<path d="M${d-3} 21V25M${d} 21.500V26M${d+3} 21V25" stroke="${K}" stroke-width="4" stroke-linecap="round"/><path d="M${d-3} 21V25M${d} 21.500V26M${d+3} 21V25" stroke="#FF9A3D" stroke-width="1.800" stroke-linecap="round"/>`).join(''),'scale(1.12)');

// Card 5: runs until the watch says 5.00, then walks.
const walk5=t=>ss((t-3)/.45)*(1-ss((t-8.3)/.6)),s5=track(t=>128-92*walk5(t)),p5=track(t=>1.2-.45*walk5(t)),k5=Math.round(p5.total)/p5.total;
// Card 6: calm, one frozen beat, then a sprint. Near the house the camera stops and the runner goes on, in through the open door.
const froze=t=>ss((t-2.2)/.12)*(1-ss((t-2.95)/.12)),dash6=t=>ss((t-2.95)/.3),cam6=t=>ss((t-7.4)/.5),s6=track(t=>(110*(1-froze(t))+230*dash6(t))*(1-cam6(t))),h6=track(t=>340*cam6(t)),p6=track(t=>1.1*(1-froze(t))+1.3*dash6(t));
// Card 9: bumps into the wall, pushes it at walking pace, then it falls over.
const push9=t=>ss((t-2.35)/.3)*(1-ss((t-6.7)/.35)),s9=track(t=>128*(1-ss((t-2.2)/.12)*(1-ss((t-2.9)/.3)))-96*push9(t)*ss((t-2.9)/.3)),p9=track(t=>1.2*(1-ss((t-2.2)/.12)*(1-ss((t-2.9)/.3)))-.4*push9(t)*ss((t-2.9)/.3)),k9=Math.round(p9.total)/p9.total;

// Card 13: the layers of the mountain, bottom to top: lower edge, upper edge, colour, shade. A part lands every second beat.
const PEAK=[[262,232,'#5FB56A','#469653'],[232,204,'#8CC653','#6FA73B'],[204,178,'#C08A5A','#9C6B40'],[178,152,'#A9A6BD','#8784A0'],[152,116,'#fff','#CFE0F5']];
const BEAT=.625;
// Card 14: a race T-shirt, its collar at 0 0.
const star=(x,y,r)=>`<path d="M${[...Array(10)].map((_,i)=>{const a=i*Math.PI/5,k=i%2?r*.45:r;return n2(x+k*Math.sin(a))+' '+n2(y-k*Math.cos(a))}).join('L')}Z" fill="${GOLD}" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/>`,TEE='#8E4DDB';
const tee=shape('M-9 0Q0 8 9 0L17 2L28 15L19 23L15 19V49H-15V19L-19 23L-28 15L-17 2Z',TEE)+dab('M-14 38Q0 43 14 38V48H-14Z','#7239BA')+star(0,24,9.5);
const scenes=[
null,
(t,x)=>sky('#F6B695')+hills(t*36,'#DCC8F3',W)+`<rect x="24" y="${G}" width="312" height="26" fill="#E58E66"/>`+g(350-Math.max(0,t-.5)*128,G,`<g stroke="${K}" stroke-width="2.5"><rect x="4" y="-92" width="9" height="92" fill="${W}"/><rect x="99" y="-92" width="9" height="92" fill="${W}"/><rect x="0" y="-36" width="112" height="13" fill="${W}"/><path d="M12-36L4-23H18L26-36ZM40-36L32-23H46L54-36ZM68-36L60-23H74L82-36ZM96-36L88-23H102L110-36Z" fill="${O}"/><rect x="-9" y="-98" width="132" height="36" rx="6" fill="${W}"/><path d="M9-81V-85a5.5 5.5 0 0 1 11 0V-81" fill="none"/><rect x="6" y="-81" width="17" height="12" rx="2.5" fill="${GOLD}"/></g>${T(73,-75,13,K,x.gate,{max:92})}`)+road(t*128,'#E58E66')+man(202.6,.68,t*1.2),
(t,x)=>{const i=Math.floor(clamp((t-.4)/9)*2.999),a=t-.4-i*3,pop=back2(a/.3)*(1-ss((a-2.6)/.25));
 return sky('#CFE6FF')+hills(t*36,'#8FC1F5',W)+road(t*128,'#8FB6E8')+[0,640].map(o=>g(400-mod(t*128,640)+o,G,rect(-3,-40,6,40,'#9A6A45',0,2)+plate(-42,-82,84,44,'#2F9E5B',6)+T(0,-64,14,W,x.sign[0],{max:74})+T(0,-46,16,W,x.sign[1],{w:900,max:74}))).join('')
 +man(203,.6,t*1.2,{arms:[[-20,60],[50+18*wave(t,1.3),118+26*wave(t,1.3,.15)]],head:4*wave(t,.9)})
 +(t>.4&&pop>0?g(246,164,shape('M2-12L-3 5L16-12Z',W,2)+plate(-12,-52,97,41,W,12)+`<path d="M3-13L-1.6 2L14-13Z" fill="${W}"/>`+T(36.5,-35,14,K,x.talk[i][0],{max:88})+T(36.5,-18,14,K,x.talk[i][1],{max:88}),`scale(${n2(pop)})`):'')},
(t,x)=>sky('#FFD0DD')+hills(t*36,'#F58DB0',W)+road(t*128,'#EFA0B8')+[0,320,640].map(o=>house(410-mod(t*128,320)+o-320,x.home)).join('')+man(206,.68,t*1.2),
(t,x,uk)=>{const a=2*Math.PI*t/5,z=Math.cos(a),px=180+74*Math.sin(a),f=Math.max(.12,Math.abs(clamp(Math.abs(z)*5)))*(z<0?-1:1),s=.53+.03*z,m=man(px,s,t*1.2,{head:t>8.6?0:6},me,f,G-2+6*z),d=9.97+Math.min(3,Math.floor(t/2.75))/100,
 lamp=`<ellipse cx="180" cy="${G+4}" rx="62" ry="9" fill="${GOLD}" opacity=".7"/>`+rect(176,150,8,112,'#3a3a46',2)+rect(168,254,24,9,'#3a3a46',3)+shape('M164 150L170 126H190L196 150Z',GOLD)+shape('M160 126H200L180 114Z','#3a3a46');
 return sky('#D7F2EF')+hills(20,'#8FD6CF',W)+road(0,'#86C9C2')+(z<0?m+lamp:lamp+m)+digits(250,113,d.toFixed(2).replace('.',uk?',':'.'),d>9.995&&wave(t,2)>0)},
(t,x,uk)=>{const w=walk5(t),s=s5(t),L=s5.total,d=t<3?4.97+Math.min(2,Math.floor(t))/100:5+Math.max(0,Math.floor((t-4.6)/1.8))/100,ring=clamp((t-3)/.7);
 return sky('#DDF3E4')+hills(s/L*360,'#8FD3A5',W)+road(s,'#93CBA3',L/Math.round(L/53.33))+[0,1,2,3].map(i=>tree(380-mod(s,L/3)+(i-1)*L/3,'#3FA34D',1.05)).join('')+man(196,.68,p5(t)*k5,{walk:w,lean:9-6*w,armMix:w,arms:[[-48,42],[-48,42]],head:10*w},w>.5?dry:me)
 +(ring>0&&ring<1?`<rect x="${n2(250-14*ring)}" y="${n2(118-14*ring)}" width="${n2(78+28*ring)}" height="${n2(34+28*ring)}" rx="16" fill="none" stroke="${K}" stroke-width="3" opacity="${n2(1-ring)}"/>`:'')+digits(250,118,d.toFixed(2).replace('.',uk?',':'.'),t>=3&&t<4.6)},
(t,x)=>{const s=s6(t),L=s6.total,f=froze(t),r=dash6(t),run=r*(1-cam6(t)),px=200+h6(t),X=d=>206+d-s,hr=u=>{u=mod(u,10);return 25*ss((u-2.2)/2.2)*(1-ss((u-8.9)/1))+1.6*wave(u,1.5)},pts=[...Array(31)].map((_,i)=>`${i?'L':'M'}${n2(268+i*1.9)} ${n2(147-hr(t-3+i/10))}`).join('');
 const bush=d=>g(X(d),G,shape('M-34 0C-44-14-30-26-20-22C-16-38 10-38 14-24C28-30 42-12 32 0Z','#5FB56A')),cafe=g(X(L*.36),G,rect(-52,-86,104,86,'#FFF3DC')+shape('M-58-86H58L50-66H-50Z',O)+rect(-42,-54,40,30,'#BFE3F7',2)+rect(10,-54,30,54,'#6B4A7A',2)+plate(-42,-46,84,20,W,5)+T(0,-31,13,K,x.cafe,{w:900,max:78})),
 cabin=g(X(L*.62),G,rect(-25,-92,50,92,'#2F7DE1',3)+rect(-29,-99,58,10,W,4)+rect(-18,-80,36,80,'#5C9BEA',2)+`<path d="M-9-70H9M-9-65H9" stroke="${K}" stroke-width="2"/>`+plate(-40,-54,80,20,'#E23B2E',5)+T(0,-39,13,W,x.cabin,{w:900,max:74}));
 // The house in two layers: the runner passes in front of the first and behind the second. x 0 is the middle of the door.
 const hit=t<8.75?0:Math.exp((8.75-t)*7),shut=clamp((t-8.6)/.15)**2,busy=back2((t-9.375)/.2),hx=230+L-s+3*hit*wave(t,5),
 homeBack=hx<440?g(hx,G,shape('M-68-104L-34-156H76L110-104Z',O)+rect(-54,-104,150,104,'#FFF3DC')+rect(-24,-100,48,100,'#4A2F45',2)):'',
 homeFront=hx<440?g(hx,G,`<path d="M25.500-102.500H94.500V-1.500H25.500Z" fill="#FFF3DC"/><path d="M24-104H96V0M24-100V0" fill="none" stroke="${K}" stroke-width="2.5"/>`+plate(34,-92,52,20,W,5)+T(60,-77,13,K,x.home,{w:900,max:46})+rect(42,-54,36,28,'#BFE3F7',2)+`<path d="M60-54V-26" stroke="${K}" stroke-width="2"/>`
  +(shut>0?rect(-24,-100,n2(48*shut),100,'#3B7A57',2)+(shut===1?`<circle cx="16" cy="-42" r="3" fill="${GOLD}" stroke="${K}" stroke-width="1.5"/>`:''):rect(-33,-100,9,100,'#3B7A57',2))
  +(hit>.12?`<path d="M-34-70L-46-76M-34-48H-48M-34-26L-46-20" stroke="${K}" stroke-width="3" stroke-linecap="round" opacity="${n2(hit)}"/>`:'')
  +(busy>0&&t>9.375?g(0,-58,plate(-40,-10,80,20,'#E23B2E',5)+T(0,5,13,W,x.cabin,{w:900,max:74}),`scale(${n2(busy)})`):'')):'';
 const veil=clamp((t-9.75)/.25);
 return sky('#FFE9B8')+hills(s/L*720,'#F7C66B',W)+road(s,'#EDB968')+bush(-70)+bush(L*.2)+bush(L*.49)+bush(L*.8)+cafe+cabin+homeBack
 +(run>.3?[0,1,2,3,4].map(i=>{const u=mod(t*2.4+i*.37,1);return `<path d="M${n2(170-u*110)} ${168+i*19}h${-22-i%3*12}" stroke="${K}" stroke-width="3" stroke-linecap="round" opacity="${n2(run*(1-u))}"/>`}).join(''):'')
 +(px<330?`<clipPath id="door"><rect x="0" y="0" width="${n2(Math.max(0,hx+24))}" height="640"/></clipPath><g clip-path="url(#door)">`+man(px,.62,p6(t),{wide:t>2.2,lean:9-7*f+9*r,head:-6*f-6*r,armMix:f,arms:[[-14,30],[14,60]]},t>2.6?me:dry)+'</g>':'')+homeFront
 +plate(248,114,82,40,W,9)+g(259,134,`<path d="${heart}" fill="#E23B2E" stroke="${K}" stroke-width="1.6"/>`,`scale(${n2(.9+.18*Math.max(0,wave(t,r>.5&&t<8.75?3:1.5)))})`)+`<path d="${pts}" fill="none" stroke="#E23B2E" stroke-width="3" stroke-linejoin="round"/>`
 +(veil>0?`<rect x="24" y="84" width="312" height="202" fill="#FFE9B8" opacity="${n2(veil)}"/>`:'')},
(t,x)=>sky('#2A3780')+[[60,170],[120,190],[214,126],[318,132],[322,182],[150,118],[90,214],[270,200]].map(([a,b],i)=>`<circle cx="${a}" cy="${b}" r="${n2(1.8+.7*wave(t,.6,i*.21))}" fill="${W}"/>`).join('')+`<circle cx="292" cy="140" r="20" fill="#FFF3C4" stroke="${K}" stroke-width="2.5"/><circle cx="285" cy="135" r="4" fill="#E9D58E"/><circle cx="299" cy="147" r="3" fill="#E9D58E"/>`+hills(t*36,'#48579F','#6C7BC4')+road(t*128,'#48579F')
 +[0,640].map(o=>{const c=mod(-t*128+470,640)-120+o-(o?1280:0);return g(c,0,shape(`M-7 ${G}V84H9V${G}Z`,'#6B4A3A')+g(0,27,shape('M-7 196C-30 190-46 194-62 190L-61 185C-46 187-28 182-7 180Z','#6B4A3A')+owl(-38,159,clamp((206-c+38)/70+.5)*2-1,Math.abs(mod(t,5)-1.65)<.09)))}).join('')
 +man(206,.68,t*1.2),
(t,x)=>{const fx=u=>372-mod(u,10)*57;
 return sky('#EFE3F0')+hills(300,'#D9A9C8',W)+road(0,'#D3A6C2')
 +[[0,0],[34,-17],[34,17],[68,-33],[68,33]].map(([a,b],i)=>bell(fx(t)+a,174+b*.72+3*wave(t,.5,i*.13),.78,.35+.75*wave(t,1.6,i*.17))).join('')+bell(fx(t)+128,204+5*wave(t,.7),.62,.3+.8*wave(t,3.2))
 +g(82,G,rect(-3,-50,6,50,'#9A6A45',0,2)+shape('M-48-60L-34-74H44V-46H-34Z',W)+T(3,-55,14,K,x.sign,{w:900,max:68}))
 +man(276,.68,.1,{still:1,lean:0,head:-16+4*wave(t,.1),armMix:1,arms:[[-4,6],[4,14]]},dry,-1)},
(t,x)=>{const s=s9(t),L=s9.total,b=push9(t),fall=ss((t-6.5)/.55),px=201,front=px+39,wx=t<2.25?front+(s9(2.25)-s):t<6.55?front:front-(s-s9(6.55)),land=back2((t-3.4)/.4),fly=ss((t-6.6)/1.2),
 wall=g(wx,G,`<g transform="rotate(${n2(90*fall)} 52 0)">`+rect(0,-118,52,118,'#C9573B',2)+[1,2,3,4,5,6,7].map(r=>`<path d="M0 ${-118+r*14.75}H52M${r%2?17:34} ${-118+r*14.75}v-14.75" stroke="${K}" stroke-width="1.6" fill="none"/>`).join('')+`<circle cx="26" cy="-80" r="19" fill="${W}" stroke="${K}" stroke-width="2.5"/>`+T(26,-73,20,K,'30',{w:900})+'</g>');
 const tower=o=>g(o,G,shape('M-3 0L-1.5-150H1.5L3 0Z','#B9C6D6',2)+`<circle cx="0" cy="-104" r="10" fill="#B9C6D6" stroke="${K}" stroke-width="2"/>`);
 const top=G-124+9*b,hx=px+9+17*b;
 return sky('#E3EBF3')+g(-mod(s/L*360,360),0,[120,480].map(tower).join(''))+hills(s/L*360,'#B9C6D6',W)+road(s,'#A9B7C6',L/Math.round(L/53.33))+wall
 +man(px,.6,p9(t)*k9,{walk:b,lean:9+12*b,armMix:b,arms:[[74,84],[66,92]],head:-8*b},b>.3?me:dry)
 +(t>3&&t<8.2?pigeon(hx+(1-land)*90-fly*190,top-2-(1-land)*46-fly*70,t<3.8||t>6.55?.2+.9*wave(t,6):1,t>4.4&&t<6.4&&wave(t,1)>.6?14:0):'')},
(t,x)=>sky('#DFF5C8')+hills(80,'#A9D98A',W)+road(t*16,'#A8CF86')+[0,1,2,3,4,5].map(i=>g(24+mod(i*80-t*16,480)-30,G,`<path d="M0 0V-13" stroke="#3FA34D" stroke-width="3"/><circle cx="0" cy="-16" r="5" fill="${i%2?'#FF8FB1':W}" stroke="${K}" stroke-width="1.8"/>`)).join('')
 +g(232+5*wave(t,.2),G-454*.6,`<g transform="scale(.6)"><g transform="translate(-178 0)">${snail({...me,body:'#F0C9A0',shell:'#D9803A'},mod(t,5)>4.7,'',2.5*wave(t,.4))}</g></g>`)+man(178-5*wave(t,.2),.68,t*1.8,{lean:16}),
(t,x)=>{const u=ss((t-.3)/9.2),y=G+6-44*u,s=.66-.4*u,a=ss(t/.5)*(1-ss((t-9.3)/.5));
 return sky('#5A3047')+`<rect x="24" y="240" width="312" height="46" fill="#7A4258"/><path d="M24 240H336" stroke="${K}" stroke-width="2.5"/>`+shape('M136 240H252L300 288H88Z','#FFC98A',0)
 +`<g><rect x="136" y="112" width="116" height="128" fill="#FF9A76"/><circle cx="194" cy="${n2(192+4*wave(t,.1))}" r="27" fill="#FFE08A"/><path d="M136 206C160 194 180 204 200 200C220 194 236 200 252 196V240H136Z" fill="#E8755E"/><path d="M182 206H206L252 240H136Z" fill="#FFD9A8"/></g>`
 +rect(130,106,128,134,'none',3,6)+shape('M252 112L292 126V262L252 240Z','#C98A5E')+`<circle cx="260" cy="184" r="3.5" fill="${GOLD}" stroke="${K}" stroke-width="1.6"/>`
 +rect(50,176,44,5,'#C98A5E',1,2)+shape('M56 181v10M72 181v10M88 181v10','none',2)+`<g opacity="${n2(a)}">`+g(194-92*s,y-454*s,`<g transform="scale(${s.toFixed(4)})">${back(me,t)}</g>`)+'</g>'},
// 12 is the back of the pack, drawn in back.js.
null,
(t,x)=>{const px=96,cx=240,pass=b=>px-128*(t-b*BEAT),half=y=>84*(y-116)/146,near=[...Array(12)].map((_,k)=>t-(2*k-1)*BEAT),hop=Math.max(0,...near.map(d=>1-(d/.34)**2));
 const hump=(X,c)=>g(X,G,shape('M-23 0C-17-1-14-12 0-12C14-12 17-1 23 0Z',c,2.2));
 // Each part of the mountain is a hump from the road: it comes loose behind the runner, flies over and lands a beat later.
 const layer=(i,k)=>{const [y,top,c,d]=PEAK[i],a=half(y),b=half(top),h=y-top;return `<g transform="translate(${n2(k.x)} ${n2(k.y)}) scale(${n2(k.s)})">`+(i<4?[-.55,.05].map(u=>rect(b*u,-h-5,b*.5,7,c,1.5,2)).join('')+shape(`M${-a} 0L${-b} ${-h}H${b}L${a} 0Z`,c,2.4)+dab(`M${a-2} -1.3L${b-1} ${1.3-h}H${b*.35}L${a*.5} -1.3Z`,d):shape(`M${-a} 0L0 ${-h}L${a} 0L${a*.62} 6L${a*.3}-1L0 7L${-a*.34}-1L${-a*.66} 6Z`,c,2.4)+dab(`M2 ${5-h}L${a-3} 0L${a*.62} 4L${a*.32}-3L${a*.2} 1Z`,d))+'</g>'};
 let land=-9;const fly=[],set=[],plain=[];PEAK.forEach(([y,,c],i)=>{const at=(2*i+1)*BEAT,u=(t-at-.17)/(BEAT-.17);if(u<=0)plain.push(hump(pass(2*i+1),c));else if(u>=1){land=Math.max(land,at+BEAT);set.push(layer(i,{x:cx,y,s:1}))}else fly.push(layer(i,{x:px-30+(cx-px+30)*ss(u)**1.3,y:G+(y-G)*u-104*Math.sin(Math.PI*u**.7),s:.24+.76*u*u}))});
 for(const b of [-1,11,13,15,17,19])plain.push(hump(pass(b),PEAK[b>15?(b-17)/2:0][2]));
 const hit=Math.exp((land-t)*9),sink=150*ss((t-9.3)/.6);
 return sky('#E6E0FF')+[[40,130,1],[230,150,.8]].map(([a,b,k])=>g(mod(a-t*36+60,360)-20,b,shape('M-24 8C-34 8-33-6-22-5C-20-17-2-17 1-7C10-13 22-6 19 1C27 2 26 8 19 8Z',W,2),`scale(${k})`)).join('')
 +`<g transform="translate(0 ${n2(sink)}) translate(0 ${G}) scale(${n2(1+.03*hit)} ${n2(1-.05*hit)}) translate(0 ${-G}) translate(${n2(-cx*.03*hit)} 0)">${set.join('')}</g>`+road(t*128,'#BDB2EE')+plain.join('')+man(px,.47,t*.8,{},me,1,G-9*hop)+fly.join('')
 +(hit>.15&&land>0?`<path d="M${cx-96} 226L${cx-110} 220M${cx-94} 244H${cx-110}M${cx+92} 226L${cx+96} 224" stroke="${K}" stroke-width="3" stroke-linecap="round" opacity="${n2(hit)}"/>`:'')},
(t,x)=>{const px=192,s=.6,R=126,HX=284,HIT=6.25,post=213+128*(HIT-t),stop=HIT-(HX-(213-20))/128,at=t<stop?HX+3*wave(t,.8):HX-128*(t-stop),sway=7*wave(t,.8,.2);
 const rail=`<path d="M24 ${R}H336" stroke="${K}" stroke-width="8"/><path d="M24 ${R}H336" stroke="#C7CBD6" stroke-width="3.500"/>`+[...Array(7)].map((_,i)=>rect(24+i*64-mod(t*128,64),R-5,5,10,'#8D93A6',1.5,1.8)).join('');
 const leg=(X,c,w)=>X>-20&&X<360?rect(X-w/2,R,w,G-R,c,0,2.2):'',gate=X=>X>-20&&X<480?leg(X-104,W,8)+leg(X,W,8)+[0,1,2].map(i=>[X-104,X].map(a=>rect(a-4,R+30+i*36,8,16,'#E23B2E',0,2.2)).join('')).join('')+plate(X-112,R-14,120,25,'#E23B2E',5)+T(X-52,R+4.500,16,W,x.finish,{w:900,max:104}):'';
 const hang=X=>g(X,R,`<path d="M-17 17L0 9L17 17M0 9V5Q7 3 6-3Q4-9-3-7" fill="none" stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`),tw=Math.min(74,wide(x.price,15,900)+16),tag=(X,Y,r)=>g(X,Y,`<path d="M0-10V4" stroke="${K}" stroke-width="2"/>`+plate(-tw/2,4,tw,23,GOLD,5)+T(0,21,15,K,x.price,{w:900,max:tw-12}),`rotate(${n2(r)})`);
 // The first T-shirt drops at the finish, the next one is on the rail before the runner has slowed down.
 const drop=clamp((t-HIT)/.32),next=HX+100*(1-ease((t-7)/.8))+3*wave(t,.8),worn=t>=HIT+.32&&t<9.05,off=clamp((t-9.05)/.75),up=ss((t-8.85)/.15)*(1-ss((t-9.3)/.2)),reach=(1-ss((t-HIT)/.2))+ss((t-7.35)/.35);
 const full=X=>hang(X)+g(X,R,g(0,13,tee)+tag(4,64,-1.6*sway),`rotate(${n2(sway)})`),fall=clamp((t-HIT)/.45)**2;
 const first=t<HIT?hang(at)+g(at,R,g(0,13,tee)+tag(4,64,-1.6*sway),`rotate(${n2(sway*(t<stop?1:1-ss((t-stop)/.3)))})`):t<8?hang(at)+(t<7.6?tag(at+4,R+64+44*fall,70*fall):''):'';
 const u=t-HIT,rx=px+16-150*Math.max(0,u-.55),ry=204+70*Math.max(0,u-.55)**2;
 const ribbon=u>0&&u<2?['#111','#E23B2E'].map((c,i)=>`<path d="M${n2(rx)} ${n2(ry)}${[1,2,3,4].map(k=>`Q${n2(rx-k*17+8)} ${n2(ry-6*k*.5+(k%2?-9:9)*wave(t,1.6,k*.1))} ${n2(rx-k*17)} ${n2(ry-2*k)}`).join('')}" fill="none" stroke="${c}" stroke-width="${i?5:9.500}" stroke-linecap="round" stroke-linejoin="round"/>`).join(''):post>px+14&&post<360?rect(post-8,199,16,10,'#E23B2E',3,2.2):'';
 const lunge=5*wave(t,.8),near=[mix(108+lunge,168,up),mix(100+lunge,176,up)],far=[mix(-8+34*wave(t,1.2),160,up),mix(72+34*wave(t,1.2),172,up)];
 const body=(X,Y,k,r)=>g(X,Y,g(0,-24,tee),`rotate(${n2(r)}) scale(${n2(k)})`);
 return sky('#FFF1CC')+hills(t*36,'#8FD9CB',W)+road(t*128,'#9FD3C8')+[1,2,3,-1,-2,-3].map(i=>leg(post+i*320,'#C7CBD6',7)).join('')+rail+gate(post)+(t>7?full(next):'')
 +man(px,s,t*1.2,{armMix:Math.max(reach,up),arms:[far,near],head:-7*reach*(1-up),wide:t>HIT-.1&&t<HIT+.75,print:worn?g(3,-32,star(0,0,9)):''},worn?{...me,shirt:TEE}:me)+ribbon+first
 +(drop>0&&drop<1?body(mix(193,px+4,drop),mix(R+37,206,drop*drop),mix(1,.7,drop),9*drop):'')
 +(off>0&&off<1?body(px+4-250*Math.max(0,off-.2)**1.3,206-62*ease(off/.4)+40*Math.max(0,off-.4)**2,.7+.35*ss(off/.4),9-260*Math.max(0,off-.2)):'')},
(t,x)=>{const CX=286,CY=210,R=39,big=x.big,op=big?1:ss((t-2.5)/.45)*(1-ss((t-8.9)/.5)),pop=big?1:back2((t-2.6)/.5)*(1-ss((t-8.8)/.35)),peek=big?0:ss((t-.7)/.25)*(1-ss((t-1.9)/.25)),wind=ss((t-5)/.35)*(1-ss((t-6.7)/.5)),care=ss((t-5.85)/.4),bent=wind*(1-care),rc=ss((t-5.4)/.4)*(1-ss((t-7.1)/.5)),bob=1.2*wave(t,2.4);
 const th=(170-112*op)*Math.PI/180,rim=a=>`${n2(CX+R*Math.cos(a))} ${n2(CY-R*Math.sin(a))}`,hood=shape(`M${CX} ${CY}L${CX+R} ${CY}A${R} ${R} 0 0 0 ${rim(th)}Z`,'#2FA98C',2.4)+[1,2].map(i=>`<path d="M${CX} ${CY}L${rim(th*i/3)}" stroke="${K}" stroke-width="1.8"/>`).join('');
 const k=(big?2.5:1.75)*(1-.2*bent)*(.72+.28*pop),blink=mod(t+.4,2.5)<.1,eyes=bent>.35?`<path d="M-8-15.500L-4.500-13.500L-8-11.500M7-15.500L3.500-13.500L7-11.500" fill="none" stroke="${K}" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/>`:[-5.5,5].map(a=>blink?`<path d="M${a-2}-13.500H${a+2}" stroke="${K}" stroke-width="1.600" stroke-linecap="round"/>`:dot(a,-13.5,1.7,2.4,K)+dot(a+.6,-14.4,.6,.7,W)).join('');
 const baby=g(CX-9,CY-1+28*(1-pop)-33*peek,`<path d="${flame}" fill="${O}" stroke="${K}" stroke-width="1.800" stroke-linejoin="round" transform="skewX(${n2(4*wave(t,1.3)+(big?20:32)*bent)}) scale(1.150 ${n2(1+.05*wave(t,2.1)-.2*bent)})"/><path d="${flame}" fill="${GOLD}" transform="translate(0 -1) skewX(${n2(6*wave(t,1.7)+(big?16:26)*bent)}) scale(.780 ${n2(.6+.05*wave(t,2.7)-.1*bent)})"/>`+eyes+dot(-.3,-7.5,4.4,3.3,'#7CC4F5',1.5)+dot(-.3,-6.8,2.1,2.1,W,1.2),`scale(${n2(k)})`);
 const wheel=X=>g(X,G-13,`<circle r="12" fill="${W}" stroke="${K}" stroke-width="3.500"/><path d="M0-11V11M-9.500-5.500L9.500 5.500M-9.500 5.500L9.500-5.500" stroke="${K}" stroke-width="1.500"/><circle r="3" fill="${GOLD}" stroke="${K}" stroke-width="1.500"/>`,`rotate(${n2(564*t)})`);
 const px=184+30*rc,gust=wind>.02?[0,1,2,3].map(i=>{const u=mod(t*1.4+i*.27,1),y=128+i*25;return `<path d="M${n2(360-u*330)} ${y}q14-9 28 0t28 0" fill="none" stroke="${K}" stroke-width="2.800" stroke-linecap="round" opacity="${n2(wind*Math.min(1,4*u,4-4*u))}"/>`}).join(''):'';
 return sky('#D9E9FF')+hills(t*36,'#9DB9EE',W)+road(t*128,'#A5BCE6')+gust+g(0,bob,`<path d="M250 214C240 214 238 199 221 199" fill="none" stroke="${K}" stroke-width="7.500" stroke-linecap="round"/><path d="M250 214C240 214 238 199 221 199" fill="none" stroke="#C7CBD6" stroke-width="3" stroke-linecap="round"/>`+baby+hood)
 +man(px,.6,t*1.2,{lean:9+5*rc,head:4*op-6*rc,wide:wind>.4&&t<6.8,armMix:1,arms:[[62-30*rc,96-26*rc],[mix(66,82,rc),mix(94,104,rc)+5*rc*wave(t,2)]]},wind>.3?me:dry)
 +g(0,bob,shape(`M${CX-R} ${CY+2}C${CX-R-2} ${CY-6} ${CX-24} ${CY-8} ${CX-16} ${CY-4}C${CX-8} ${CY-7} ${CX+6} ${CY-7} ${CX+12} ${CY-4}C${CX+20} ${CY-8} ${CX+R} ${CY-6} ${CX+R} ${CY+2}Z`,'#FFF6D8',2.2)+shape(`M${CX-R-3} ${CY}H${CX+R+3}C${CX+R+2} ${CY+24} ${CX+20} ${CY+31} ${CX} ${CY+31}C${CX-20} ${CY+31} ${CX-R-2} ${CY+24} ${CX-R-3} ${CY}Z`,'#5CCBB0',2.5)+dab(`M${CX-R+4} ${CY+15}C${CX-20} ${CY+25} ${CX+20} ${CY+25} ${CX+R-4} ${CY+15}C${CX+30} ${CY+26} ${CX+16} ${CY+29.5} ${CX} ${CY+29.5}C${CX-16} ${CY+29.5} ${CX-30} ${CY+26} ${CX-R+4} ${CY+15}Z`,'#3FAF95')+`<path d="${heart}" fill="${W}" stroke="${K}" stroke-width="1.500" transform="translate(${CX} ${CY+13})"/>`)
 +wheel(CX-22)+wheel(CX+22)}];

// col is the card, bg the page, zig the pattern, ink the text on the card.
const skin=[null,
 {col:O,bg:'#DCC8F3',zig:'#CDB3EA'},{col:'#2F7DE1',bg:'#FFE08A',zig:'#FBD268'},{col:'#E8447A',bg:'#BFEBDD',zig:'#A6DFCD'},{col:'#0B8686',bg:'#F5D6C6',zig:'#EFC4AF'},{col:'#2F8F46',bg:'#F7E3A1',zig:'#F1D680'},{col:'#D93A2B',bg:'#BFE3F7',zig:'#A5D5F0'},{col:'#1F2A6B',bg:'#A9B8F5',zig:'#97A8EE'},{col:'#A2477F',bg:'#DCEB6B',zig:'#CBDD52'},{col:'#7E4630',bg:'#C9D8E6',zig:'#B6C9DB'},{col:'#3E8E41',bg:'#FFD0B0',zig:'#FBBF97'},{col:'#E0A400',bg:'#FFB489',zig:'#FFA474',ink:K},null,{col:'#6A4BD6',bg:'#FFC9C4',zig:'#F9B5AF'},{col:'#0A7EA4',bg:'#FFF0A0',zig:'#FBE27E'},{col:'#41506B',bg:'#FFC27A',zig:'#F9B261'}];
const zigzag=(c)=>`<g fill="none" stroke="${c}" stroke-width="7">${[14,40,66,560,586,612,638].map(y=>`<path d="M-10 ${y}${[...Array(40)].map((_,i)=>`l10 ${i%2?12:-12}`).join('')}"/>`).join('')}</g>`;
const spark=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${n2(s)})"><path d="M0-10C1.5-3 3-1.5 10 0C3 1.5 1.5 3 0 10C-1.5 3-3 1.5-10 0C-3-1.5-1.5-3 0-10Z" fill="${W}" stroke="${K}" stroke-width="${n2(1.6/Math.max(.2,s))}"/></g>`;
const SPARKS=[[26,92,1.3],[338,150,1.1],[330,300,.9],[22,340,1],[338,492,1.4],[180,104,.7]];
const sparkle=(t,from,out)=>SPARKS.map(([x,y,s],i)=>{const v=s*ease((t-from-i*.12)/.3)*out*(.72+.28*wave(t,.7,i*.17));return v>.02?spark(x,y,v):''}).join('');
const sticker=(x,y,[a,b],t,at,out)=>{if(t<at)return'';const w=Math.max(96,Math.min(150,Math.max(wide(a,20,900),wide(b,13,700))+24)),r=back2((t-at)/.45);
 return `<g opacity="${n2(out)}" transform="translate(${n2(x+w/2)} ${y}) rotate(${n2(-7-25*(1-r))}) scale(${Math.max(0,r).toFixed(3)})"><rect x="${-w/2+3}" y="-21" width="${w}" height="48" rx="12" fill="${K}"/><rect x="${-w/2}" y="-24" width="${w}" height="48" rx="12" fill="${GOLD}" stroke="${K}" stroke-width="2.5"/>${T(0,-3,20,K,a,{w:900,max:w-18})}${T(0,14,13,K,b,{max:w-10})}</g>`};
const box=(x,y,w,h,label)=>`<rect x="${x+3}" y="${y+3}" width="${w}" height="${h}" rx="9" fill="${K}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${W}" stroke="${K}" stroke-width="2"/><rect x="${x+5}" y="${y-10}" width="${w-10}" height="20" rx="7" fill="${K}"/>${T(x+w/2,y+4.5,13.5,W,label,{max:w-16})}`;

const frame=(i,x,tab)=>{const c=skin[i],ink=c.ink||W,d=x.rows[2],half=[x.rows[0],x.rows[1]].filter(Boolean),H=d?56:110,hw=half.length>1?136:284,pw=Math.min(284,wide(x.name,23,900)+34);
 return `<g>${T(275,101,13,W,tab,{max:112})}<rect x="41" y="272" width="${n2(pw)}" height="35" rx="17.5" fill="${K}"/><rect x="38" y="269" width="${n2(pw)}" height="35" rx="17.5" fill="${W}" stroke="${K}" stroke-width="2.5"/>${T(n2(38+pw/2),294.5,23,K,x.name,{w:900,max:pw-30})}
${lines(38,331,17.5,ink,x.line,286,14.5,16.5,{left:1})}
${half.map((r,j)=>box(38+j*148,356,hw,H,r[0])+(i===1&&j?'':T(38+j*148+hw/2,d?400:427,d?32:42,K,r[1],{w:900,max:hw-18}))).join('')}
${d?box(38,half.length?435:372,284,52,d[0]):''}${half.length?'':'<g transform="translate(0 -63)">'}${!d||i===2?'':i===6?T(110,474,20,'#D3301F',d[1],{w:900,max:126})+T(250,474,20,'#2F7DE1',d[2],{w:900,max:126}):d[2]?(()=>{const f=Math.min(25,fit(d[1],25,150,900)),w1=wide(d[1],f,900),r=276-w1-30,s=fit(d[2],15,r),w2=wide(d[2],s,700),x0=38+(284-w1-w2-16)/2;return T(n2(x0),475,f,K,d[1],{w:900,left:1})+T(n2(x0+w1+16),473.5,s,K,d[2],{left:1})})():T(180,475,24,K,d[1],{w:900,max:262})}${half.length?'':'</g>'}</g>`};
// Parts of the plates that move.
const over=(i,t,x)=>i===1?g(0,x.rows[2]?0:27,g(222,405,`<path d="${flame}" fill="${O}" stroke="${K}" stroke-width="2" transform="skewX(${n2(5*wave(t,1.3))}) scale(1 ${n2(1+.08*wave(t,2.1))})"/><path d="${flame}" fill="${GOLD}" transform="translate(1 -2) skewX(${n2(8*wave(t,1.7))}) scale(.45 ${n2(.45+.07*wave(t,2.7))})"/>`)+T(268,400,32,K,x.rows[1][1],{w:900,max:60}))
 :i===2?(()=>{const v=.5*ease((t-1)/2.2)*(1-ss((t-9.5)/.4));return rect(52,455,196,20,'#E9EEF6',10,2)+(v>.03?rect(52,455,n2(196*v),20,GOLD,10,2):'')+T(284,473,22,K,Math.round(v*100)+'%',{w:900})})():'';

// Card 0: a home-made booster pack.
const intro=(t,x)=>{const open=ss((t-5.4)/.7)*(1-ss((t-9.2)/.6)),out=1-ss((t-9.2)/.5),teeth=(y,d)=>[...Array(22)].map((_,i)=>`l10 ${i%2?-d:d}`).join(''),shake=t>4.6&&t<5.5?1.6*wave(t,9):0;
 const peek=[[O,-15,-40],['#2F7DE1',0,0],['#E8447A',15,40]].map(([c,r,dx],i)=>`<g transform="translate(${n2(180+dx*open)} ${n2(236-84*back2(clamp(open*1.3-i*.12))*(open>0?1:0))}) rotate(${n2(r*open)})">${rect(-46,-40,92,130,c,9)}${rect(-38,-32,76,50,W,5,2)}<circle cx="0" cy="-7" r="13" fill="${GOLD}" stroke="${K}" stroke-width="2"/>${T(0,-1,18,K,'?',{w:900})}</g>`).join('');
 const tape=(a,b,r,w)=>`<g transform="translate(${a} ${b}) rotate(${r})"><rect x="${-w/2}" y="-10" width="${w}" height="20" fill="#FFF6C9" opacity=".82" stroke="${K}" stroke-width="1.6"/><path d="M${-w/2+8}-10V10M${w/2-8}-10V10" stroke="${K}" stroke-width="1" opacity=".25"/></g>`;
 return `<g transform="rotate(${n2(shake)} 180 290)">${open>.01?peek:''}<path d="M76 200H286V424H76Z" fill="${K}" transform="translate(5 5)"/>
<path d="M70 196${teeth(196,7)}V420H70Z" fill="#CF9F66" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>
<g transform="translate(${n2(170*open)} ${n2(-46*open)}) rotate(${n2(38*open)} 290 190)" opacity="${n2(1-ss((open-.75)/.25))}"><path d="M70 196V166${teeth(166,-6)}V196${[...Array(22)].map((_,i)=>`l-10 ${i%2?-7:7}`).join('')}Z" fill="#CF9F66" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/><path d="M70 178H290" stroke="${K}" stroke-width="1.6" stroke-dasharray="5 5"/></g>
<g transform="rotate(-2 180 250)"><rect x="89" y="216" width="190" height="72" fill="${K}"/><rect x="85" y="212" width="190" height="72" fill="${W}" stroke="${K}" stroke-width="2.2"/>${T(180,243,27,K,x.title[0],{w:900,max:172})}${T(180,272,25,K,x.title[1],{w:900,max:172})}</g>
<clipPath id="pack"><rect x="96" y="300" width="168" height="106" rx="10"/></clipPath><rect x="96" y="300" width="168" height="106" rx="10" fill="#CFE6FF"/><g clip-path="url(#pack)"><g transform="translate(-24 134)">${hills(t*36,'#8FC1F5',W)}<rect x="24" y="${G}" width="312" height="26" fill="${O}"/><path d="M24 ${G}H336" stroke="${K}" stroke-width="2.5"/>${man(200,.45,t*1.2)}</g></g><rect x="96" y="300" width="168" height="106" rx="10" fill="none" stroke="${K}" stroke-width="2.5"/>
${tape(82,226,-38,66)}${tape(276,286,-52,60)}${tape(100,404,40,58)}${tape(262,398,-34,64)}</g>`+plate(34,440,292,66,W,12)+x.plate.map((l,j)=>{const a=ease((t-.6-j*1.6)/.5)*out;return `<g opacity="${n2(a)}">${T(180,467+j*24,16,j?K:'#444',l,{w:j?800:600,max:276})}</g>`}).join('')};

const card=(svg,i,lang)=>{const D=DeckText[lang],x=D.cards[i],uk=lang==='uk',id=`w${i}`;
 svg.setAttribute('viewBox','0 0 360 640');svg.setAttribute('role','img');svg.setAttribute('aria-label',[x.name,x.line,...(x.plate||[]),...(x.rows||[]).filter(Boolean).map(r=>`${r[0]}: ${r.slice(1).join(', ')}`),...(x.rare||[]),x.foot].filter(Boolean).join('. '));
 if(!i){svg.innerHTML=`<rect width="360" height="640" fill="#DCC8F3"/>${zigzag('#CDB3EA')}<g></g>`;const a=svg.lastElementChild;
  return t=>{const out=1-clamp((t-9.6)/.35);a.innerHTML=intro(t,x)+sticker(204,402,x.rare,t,3.4,out*(t>9.2?1-ss((t-9.2)/.4):1))+sparkle(t,6,out)}}
 const c=skin[i];
 svg.innerHTML=`<defs><clipPath id="${id}"><path d="M24 286V98A14 14 0 0 1 38 84H322A14 14 0 0 1 336 98V286Z"/></clipPath></defs><rect width="360" height="640" fill="${c.bg}"/>${zigzag(c.zig)}
<rect x="29" y="89" width="312" height="414" rx="14" fill="${K}"/><rect x="24" y="84" width="312" height="414" rx="14" fill="${c.col}"/><g clip-path="url(#${id})"></g>
<path d="M24 286H336" stroke="${K}" stroke-width="2"/><rect x="24" y="84" width="312" height="414" rx="14" fill="none" stroke="${K}" stroke-width="2.5"/><path d="M208 84H322A14 14 0 0 1 336 98V108H222A14 14 0 0 1 208 94Z" fill="${K}"/>${frame(i,x,D.tab)}<g></g>`;
 const win=svg.querySelector('[clip-path]'),top=svg.lastElementChild,foot=lines(180,522,17,K,x.foot,328,14.5,16);
 return t=>{const out=1-clamp((t-9.6)/.35),l=ease((t-6)/.5);win.innerHTML=scenes[i](t,x,uk);
  top.innerHTML=over(i,t,x)+sticker(30,129,x.rare,t,4.4,out)+sparkle(t,4.6,out)+`<g opacity="${n2(l*out)}" transform="translate(0 ${n2(8*(1-l))})">${foot}</g>`}};
// still is the moment for a picture. On card 6 the runner is behind the door at 8, on card 9 the wall is already down.
// Card numbers are fixed names. order is how the deck is shown.
return {card,look,still:i=>({6:7.55,9:6.5}[i]??8),width:wide,kit:{T,rect,plate,zigzag,sparkle,sticker,man,wave,ss,me},order:[0,1,2,4,5,6,7,3,13,8,15,14,9,10,11],LOOP};
})();
