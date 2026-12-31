// The whole recap in one picture: the pack, the totals and the QR code on top, the story cards below.
window.Poster=(()=>{
const W=1800,TOP=690,K='#111',{T,plate}=Deck.kit;
const TEXT={
 en:{title:['A year of running,','one big frame'],totals:(v,f)=>[['Runs',f.num(v.runs)],['Distance',f.km(v.km)],['Hours on the run',f.num(v.hours,v.hours<100?1:0)],['Total climb',f.m(v.climb)]]},
 uk:{title:['Рік бігу','одним кадром'],totals:(v,f)=>[['Забігів',f.num(v.runs)],['Дистанція',f.km(v.km)],['Годин бігу',f.num(v.hours,v.hours<100?1:0)],['Набір висоти',f.m(v.climb)]]}};
const box=(x,y,[label,value])=>plate(x,y,340,150,'#fff',18)+`<rect x="${x+16}" y="${y-18}" width="308" height="44" rx="12" fill="${K}"/>`+T(x+170,y+12,25,'#fff',label,{max:290})+T(x+170,y+109,68,K,value,{w:900,max:300});
const middle=(x,v,lang,climb)=>{const {title,totals}=TEXT[lang],n=['runs','km','hours','climb'],list=totals({...v,runs:v.runs||0,km:v.km||0,hours:v.hours||0,climb:v.climb||0},Recap.formats(lang)).filter((_,i)=>v[n[i]]>0&&(i<3||climb)),down=[230,130,100,0,0][list.length];
 return title.map((l,i)=>T(x+355,120+down+i*86,84,K,l,{w:900,max:710})).join('')+list.map((r,i)=>box(x+(i===list.length-1&&i%2===0?185:i%2*370),290+down+(i>>1)*200,r)).join('')};
// Rows are as even as they can be, so one card never sits alone under five.
const rows=cards=>{const n=Math.ceil(cards.length/5),out=[];let i=0;for(let r=0;r<n;r++){const k=Math.ceil((cards.length-i)/(n-r));out.push(cards.slice(i,i+k));i+=k}return out};
// cards: [{id,make,scene}]. The result is made and saved like one card, but it stands still.
const card=(cards,v)=>({make:(svg,_,lang)=>{
 const find=id=>cards.find(c=>c.id===id),grid=rows(cards.filter(c=>!['intro','back'].includes(c.id))),s=grid.length?Math.min(1.4,1750/350/grid[0].length):1,H=Math.ceil(TOP+(grid.length?grid.length*478*s+14:0));
 let zig='';for(let y=20;y<H+20;y+=40)zig+=`M-20 ${y}`+'l20-14l20 14'.repeat(47);
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=`<rect width="${W}" height="${H}" fill="#FFE08A"/><path d="${zig}" fill="none" stroke="#FBD268" stroke-width="9"/>`;
 const add=(c,x,y,k,vx,vy,w,h)=>{const e=document.createElementNS('http://www.w3.org/2000/svg','svg');c.make(e,c.scene,lang)(Deck.still(c.scene));
  // Every card starts with its page: a full rect and the pattern after it. The poster has its own page.
  const page=e.querySelector(':scope>rect[width="360"]');page.nextElementSibling.remove();page.remove();
  for(const [n,a] of Object.entries({x,y,width:w*k,height:h*k,viewBox:`${vx} ${vy} ${w} ${h}`,overflow:'visible'}))e.setAttribute(n,a);svg.append(e)};
 const pack=find('intro'),back=find('back');let x=(W-710-(pack?495:0)-(back?535:0))/2;
 if(pack){add(pack,x,18,1.38,20,88,330,430);x+=495}
 svg.insertAdjacentHTML('beforeend',middle(x,v,lang,!!find('mountain')));x+=750;
 if(back)add(back,x,18,1.5,20,93,330,430);
 grid.forEach((row,r)=>row.forEach((c,i)=>add(c,(W-row.length*350*s)/2+5*s+i*350*s,TOP+r*478*s,s,10,72,340,468)));
 return()=>{}}});
return {card};
})();
