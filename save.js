// Saves cards as PNG or MP4, 1080 x 1920, and the poster as one big PNG, all in the browser. Every frame is drawn on its own, so a slow computer drops nothing.
window.Saver=(()=>{
const W=1080,H=1920,FPS=30;
// An SVG inside an image cannot see the fonts of the page, so the parts of the font that the cards use travel inside it.
const fonts={};
// An error page must never pass for a font: the text would quietly change its look.
const get=async(url,again=true)=>{const r=await fetch(url,again?{}:{cache:'reload'}).catch(()=>null);if(r?.ok&&!/html/.test(r.headers.get('content-type')))return r;if(again)return get(url,false);throw Error('no font')};
const font=async text=>{const css=await(await get(document.querySelector('link[href*="fonts.googleapis"]').href)).text(),used=[...new Set(text)].map(c=>c.codePointAt(0)),out={};
 for(const [,face] of css.matchAll(/@font-face\s*{([^}]+)}/g)){const url=/url\((.+?)\)/.exec(face)[1],weight=/font-weight:\s*(\d+)/.exec(face)[1],range=/unicode-range:\s*([^;]+)/.exec(face)?.[1]||'U+0-10FFFF';
  const has=range.split(',').some(r=>{const [a,b=a]=r.trim().slice(2).split('-').map(x=>parseInt(x,16));return used.some(c=>c>=a&&c<=b)});if(!has)continue;
  fonts[url]??=get(url).then(r=>r.blob()).then(b=>new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=no;f.readAsDataURL(b)})).catch(e=>{delete fonts[url];throw e});
  (out[url]??={range,data:await fonts[url],w:[]}).w.push(+weight)}
 return Object.values(out).map(f=>`@font-face{font-family:Onest;font-weight:${Math.min(...f.w)} ${Math.max(...f.w)};src:url(${f.data});unicode-range:${f.range}}`).join('')+'text{font-family:Onest,sans-serif}'};

const picture=async(svg,css,w=W,h=H)=>{svg.setAttribute('width',w);svg.setAttribute('height',h);const xml=new XMLSerializer().serializeToString(svg).replace(/>/,`><style>${css}</style>`);
 const url=URL.createObjectURL(new Blob([xml],{type:'image/svg+xml'})),img=new Image();img.src=url;try{await img.decode()}finally{URL.revokeObjectURL(url)}return img};
const canvas=(w=W,h=H)=>{const c=Object.assign(document.createElement('canvas'),{width:w,height:h});return [c,c.getContext('2d',{alpha:false})]};
// cards: [{make,scene}]. A card is built again on its own SVG, apart from the one on the screen.
const build=(cards,lang)=>cards.map(c=>{const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');return {svg,draw:c.make(svg,c.scene,lang)}});
const words=set=>set.map(c=>[0,3,5,8].map(t=>{c.draw(t);return c.svg.textContent}).join('')).join('')+'0123456789.,:%';

const png=async(card,lang,t)=>{const set=build([card],lang),css=await font(words(set));set[0].draw(t);
 // An iPhone cannot draw a canvas above 16.7 million pixels, so a tall poster gets a smaller scale.
 const [vw,vh]=set[0].svg.getAttribute('viewBox').split(' ').slice(2).map(Number),k=Math.min(3,Math.sqrt(16e6/vw/vh)),w=Math.round(vw*k),h=Math.round(vh*k),[c,x]=canvas(w,h);
 // Safari paints the first image before its fonts are ready.
 x.drawImage(await picture(set[0].svg,css,w,h),0,0,w,h);await new Promise(r=>setTimeout(r,150));x.drawImage(await picture(set[0].svg,css,w,h),0,0,w,h);
 return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('no picture')),'image/png'))};

const config=async()=>{if(!window.VideoEncoder)return null;for(const codec of ['avc1.640028','avc1.4D0028','avc1.42E028']){const c={codec,width:W,height:H,framerate:FPS,bitrate:6e6,avc:{format:'avc'}};
 try{if((await VideoEncoder.isConfigSupported(c)).supported)return c}catch{}}return null};

const mp4=async(cards,lang,{tick,signal})=>{const conf=await config();if(!conf)throw Error('no encoder');
 const set=build(cards,lang),css=await font(words(set)),[c,x]=canvas(),each=Deck.LOOP*FPS,total=set.length*each,frames=[];let desc,color,broken;
 const enc=new VideoEncoder({output:(k,meta)=>{const d=new Uint8Array(k.byteLength);k.copyTo(d);frames.push({d,key:k.type==='key',at:k.timestamp});const m=meta?.decoderConfig;if(m?.description){const s=m.description;desc=ArrayBuffer.isView(s)?new Uint8Array(s.buffer,s.byteOffset,s.byteLength):new Uint8Array(s);color=m.colorSpace}},error:e=>broken=e});
 enc.configure(conf);
 // Some devices say they can encode and then never return a frame.
 const until=async done=>{let n=frames.length,since=performance.now();while(!done()){await new Promise(r=>setTimeout(r,15));if(signal.aborted)throw new DOMException('','AbortError');if(broken)throw broken;
  if(frames.length>n){n=frames.length;since=performance.now()}else if(performance.now()-since>12000)throw Object.assign(Error('stuck'),{stuck:true})}};
 try{const AHEAD=6,line=[];let next=0;const ask=()=>{const card=set[Math.floor(next/each)];card.draw(next%each/FPS);next++;const p=picture(card.svg,css);p.catch(()=>{});line.push(p)};
  await picture(set[0].svg,css);await new Promise(r=>setTimeout(r,150));
  for(let i=0;i<total;i++){while(next<total&&line.length<AHEAD)ask();const img=await line.shift();if(signal.aborted)throw new DOMException('','AbortError');if(broken)throw broken;
   x.drawImage(img,0,0,W,H);const f=new VideoFrame(c,{timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS)});enc.encode(f,{keyFrame:i%(2*FPS)===0});f.close();
   if(enc.encodeQueueSize>8)await until(()=>enc.encodeQueueSize<=8);
   if(i%5===0)tick(i/total)}
  let flushed=false;enc.flush().then(()=>flushed=true,e=>broken??=e);await until(()=>flushed)}finally{if(enc.state!=='closed')enc.close()}
 return new Blob(mux(frames,desc,color),{type:'video/mp4'})};

// The smallest MP4 that phones accept: one H.264 track, the index first, one chunk per frame.
const mux=(frames,desc,color)=>{const n=frames.length,SCALE=30000,STEP=SCALE/FPS,u32=(...v)=>v.flatMap(x=>[x>>>24&255,x>>>16&255,x>>>8&255,x&255]),u16=(...v)=>v.flatMap(x=>[x>>8&255,x&255]),str=s=>[...s].map(c=>c.charCodeAt(0)),zero=k=>Array(k).fill(0);
 const box=(name,...kids)=>{const b=kids.flat();return [...u32(b.length+8),...str(name),...b]},ONE=0x10000,unit=u32(ONE,0,0,0,ONE,0,0,0,0x40000000),long=n*STEP;
 const shift=frames.map((f,i)=>Math.round(f.at*SCALE/1e6)-i*STEP),P={bt709:1,smpte170m:6,bt470bg:5},M={rgb:0,bt709:1,bt470bg:5,smpte170m:6},R={bt709:1,smpte170m:6,'iec61966-2-1':13};
 // H.264 from browsers has the normal video range. Safari reports the full range here, and white would turn grey.
 const colr=color?.primaries?box('colr',str('nclx'),u16(P[color.primaries]??2,R[color.transfer]??2,M[color.matrix]??2),[0]):[];
 const avc1=box('avc1',zero(6),u16(1),zero(16),u16(W,H),u32(0x480000,0x480000,0),u16(1),zero(32),u16(24,0xffff),box('avcC',[...desc]),colr);
 const head=box('ftyp',str('isom'),u32(512),str('isomiso2avc1mp41'));
 const moov=from=>{let at=from;const offs=frames.map(f=>{const o=at;at+=f.d.length;return o});
  return box('moov',box('mvhd',u32(0,0,0,SCALE,long,ONE),u16(256),zero(10),unit,zero(24),u32(2)),
   box('trak',box('tkhd',u32(3,0,0,1,0,long),zero(8),zero(8),unit,u32(W*ONE,H*ONE)),
    box('mdia',box('mdhd',u32(0,0,0,SCALE,long),u16(0x55c4,0)),box('hdlr',u32(0,0),str('vide'),zero(12),str('video'),[0]),
     box('minf',box('vmhd',u32(1),zero(8)),box('dinf',box('dref',u32(0,1),box('url ',u32(1)))),
      box('stbl',box('stsd',u32(0,1),avc1),box('stts',u32(0,1,n,STEP)),shift.some(Boolean)?box('ctts',u32(ONE*256,n),shift.flatMap(s=>u32(1,s))):[],
       box('stss',u32(0,frames.filter(f=>f.key).length),frames.flatMap((f,i)=>f.key?u32(i+1):[])),box('stsc',u32(0,1,1,1,1)),box('stsz',u32(0,0,n),frames.flatMap(f=>u32(f.d.length))),box('stco',u32(0,n),offs.flatMap(o=>u32(o))))))))};
 const size=moov(0).length,data=frames.reduce((s,f)=>s+f.d.length,0);
 return [new Uint8Array([...head,...moov(head.length+size+8),...u32(data+8),...str('mdat')]),...frames.map(f=>f.d)]};
return {png,mp4,video:config};
})();
