// The back of the pack: the last card, with a QR code that leads to this builder.
// A fork needs only its own addresses here. An empty count turns the counter off.
// lang is the first language of the page: 'en', 'uk', or '' to follow the browser.
window.Site={lang:'',page:'https://olegykz.github.io/homemade-running-recap/',repo:'https://github.com/olegykz/homemade-running-recap',count:'https://olegykz.goatcounter.com'};

// A small QR encoder: bytes, error correction M, versions 1 to 6 (up to 106 bytes). Returns rows of 0 and 1.
window.qr=text=>{
 const SPEC=[,[16,10,1],[28,16,1],[44,26,1],[64,18,2],[86,24,2],[108,16,4]],data=[...new TextEncoder().encode(text)],v=SPEC.findIndex(s=>s&&s[0]-2>=data.length);
 if(v<0)throw Error('QR text is too long');
 const [size,ecc,blocks]=SPEC[v],n=17+4*v,EXP=[],LOG=[];for(let i=0,x=1;i<255;i++){EXP[i]=x;LOG[x]=i;x=x<<1^(x>127?0x11d:0)}
 const mul=(a,b)=>a&&b?EXP[(LOG[a]+LOG[b])%255]:0;
 const bits=[0,1,0,0];for(const b of [data.length,...data])for(let i=7;i>=0;i--)bits.push(b>>i&1);bits.push(0,0,0,0);
 const words=[];for(let i=0;i<bits.length;i+=8)words.push(bits.slice(i,i+8).reduce((a,b)=>a*2+b,0));for(let i=0;words.length<size;i++)words.push(i%2?0x11:0xec);
 let gen=[1];for(let i=0;i<ecc;i++){const next=[...gen,0];gen.forEach((g,j)=>next[j+1]^=mul(g,EXP[i]));gen=next}
 const parts=[...Array(blocks)].map((_,i)=>words.slice(i*size/blocks,(i+1)*size/blocks)),checks=parts.map(p=>{const r=[...p,...Array(ecc).fill(0)];p.forEach((_,i)=>{const f=r[i];gen.forEach((g,j)=>r[i+j]^=mul(g,f))});return r.slice(p.length)});
 const stream=[parts,checks].flatMap(set=>set[0].flatMap((_,i)=>set.map(p=>p[i]))).flatMap(b=>[7,6,5,4,3,2,1,0].map(i=>b>>i&1));
 const m=[...Array(n)].map(()=>Array(n).fill(null)),put=(x,y,b)=>{if(x>=0&&y>=0&&x<n&&y<n)m[y][x]=+b};
 for(const [cx,cy] of [[3,3],[n-4,3],[3,n-4]])for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const d=Math.max(Math.abs(x),Math.abs(y));put(cx+x,cy+y,d!==2&&d!==4)}
 if(v>1)for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)put(n-7+x,n-7+y,Math.max(Math.abs(x),Math.abs(y))!==1);
 for(let i=8;i<n-8;i++){put(i,6,i%2===0);put(6,i,i%2===0)}
 const format=(to,k)=>{let r=k;for(let i=0;i<10;i++)r=r<<1^(r>>9)*0x537;const f=(k<<10|r)^0x5412,b=i=>f>>i&1,set=(x,y,z)=>to[y][x]=z;
  for(let i=0;i<6;i++)set(8,i,b(i));set(8,7,b(6));set(8,8,b(7));set(7,8,b(8));for(let i=9;i<15;i++)set(14-i,8,b(i));
  for(let i=0;i<8;i++)set(n-1-i,8,b(i));for(let i=8;i<15;i++)set(8,n-15+i,b(i));set(8,n-8,1)};
 format(m,0);const free=m.map(r=>r.map(c=>c===null));let k=0;
 for(let x=n-1,up=true;x>0;x-=2,up=!up){if(x===6)x--;for(let i=0;i<n;i++)for(const c of [x,x-1]){const y=up?n-1-i:i;if(free[y][c])m[y][c]=stream[k++]||0}}
 const MASKS=[(x,y)=>(x+y)%2,(x,y)=>y%2,x=>x%3,(x,y)=>(x+y)%3,(x,y)=>((x/3|0)+(y/2|0))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
 const score=q=>{let s=0;for(const g of [q,q[0].map((_,i)=>q.map(r=>r[i]))])for(const r of g){const line=r.join('');for(const run of line.match(/0{5,}|1{5,}/g)||[])s+=run.length-2;s+=40*(line.match(/(?=00001011101|10111010000)/g)||[]).length}
  for(let y=1;y<n;y++)for(let x=1;x<n;x++)if(q[y][x]===q[y][x-1]&&q[y][x]===q[y-1][x]&&q[y][x]===q[y-1][x-1])s+=3;
  return s+10*Math.floor(Math.abs(q.flat().reduce((a,b)=>a+b)*20/n/n-10))};
 return MASKS.map((f,i)=>{const q=m.map((r,y)=>r.map((c,x)=>free[y][x]&&f(x,y)===0?1-c:c));format(q,i);return q}).reduce((a,b)=>score(b)<score(a)?b:a)};

window.Back=(()=>{
const K='#111',W='#fff',KRAFT='#CF9F66',{T,rect,plate,zigzag,sparkle,sticker,man,wave,ss}=Deck.kit;
// The code stands still through the whole loop, so a phone can read any frame.
const code=(x,y,size)=>{const q=qr(Site.page),n=q.length+8,u=size/n;return `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${W}"/><path shape-rendering="crispEdges" fill="#000" transform="translate(${x+4*u} ${y+4*u}) scale(${u})" d="${q.flatMap((r,j)=>r.map((c,i)=>c?`M${i} ${j}h1v1h-1z`:'')).join('')}"/>`};
const tape=(x,y,r,w)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="${-w/2}" y="-10" width="${w}" height="20" fill="#FFF6C9" opacity=".82" stroke="${K}" stroke-width="1.6"/></g>`;
const card=(svg,_,lang)=>{const x=DeckText[lang].cards[12],[host,path]=Site.page.replace(/^https?:\/\/|\/$/g,'').split(/\/(.*)/);
 svg.setAttribute('viewBox','0 0 360 640');svg.setAttribute('role','img');svg.setAttribute('aria-label',[x.name,...x.facts,Site.page,x.foot].join(' '));
 svg.innerHTML=`<rect width="360" height="640" fill="#FFE08A"/>${zigzag('#FBD268')}<g></g><path d="M54 154H316V506H54Z" fill="${K}"/><path d="M48 150${[...Array(26)].map((_,i)=>`l10.15 ${i%2?-6:6}`).join('')}V500H48Z" fill="${KRAFT}" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>
${plate(66,168,228,34,W)}${T(180,193,22,K,x.name,{w:900,max:210})}${T(180,220,14.5,K,x.facts[0],{max:236})}${T(180,237,14.5,K,x.facts[1],{max:236})}
${plate(104,246,152,152,W,6)}${code(107,249,146)}${T(180,417,16,K,host,{w:900,max:236})}${path?T(180,434,16,K,'/'+path,{w:900,max:236}):''}
${tape(58,172,-42,56)}${tape(306,470,-40,56)}${T(180,524,16,K,x.foot,{max:324})}<g></g>`;
 const [run,top]=svg.querySelectorAll(':scope > g:empty');
 return t=>{const a=2*Math.PI*t/Deck.LOOP,c=Math.cos(a),out=1-ss((t-9.4)/.5);run.innerHTML=man(180+96*Math.sin(a),.3,t*1.3,{},undefined,Math.max(.15,Math.min(1,Math.abs(c)*6))*(c<0?-1:1),152);
  top.innerHTML=sticker(60,476,x.rare,t,2.4,out)+sparkle(t,3,out)}};
return {card};
})();
