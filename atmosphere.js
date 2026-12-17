/* Nobody Town: transparent, layered animation over the original artwork. */
const Atmosphere=(()=>{
let clean=null,plane=null;
const rnd=(n)=>{let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function make(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function prepare(room){
 if(clean||!room.naturalWidth)return;
 clean=make(2172,724);let c=clean.getContext('2d');c.drawImage(room,0,0);
 // Extract the red airplane from the supplied illustration, then conceal its
 // original static position with a feathered sample of adjacent painted sky.
 plane=make(76,51);let p=plane.getContext('2d');p.save();p.beginPath();
 [[0,18],[72,4],[45,39],[25,32],[5,46],[12,26]].forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();p.clip();p.drawImage(room,1054,130,76,51,0,0,76,51);p.restore();
 let patch=make(132,94),q=patch.getContext('2d');q.drawImage(room,1030,81,110,43,0,0,132,94);q.globalCompositeOperation='destination-in';q.save();q.translate(66,47);q.scale(66,47);let m=q.createRadialGradient(0,0,0,0,0,1);m.addColorStop(0,'#000');m.addColorStop(.67,'#000');m.addColorStop(1,'transparent');q.fillStyle=m;q.fillRect(-1,-1,2,2);q.restore();c.drawImage(patch,1026,108);
}
function glow(c,x,y,r,color,strength){c.save();c.globalAlpha=strength;let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
function pathWindows(c){c.beginPath();[[652,81,238,71],[652,167,238,149],[920,80,354,332],[1300,81,47,70],[1300,166,43,207]].forEach(a=>c.rect(...a));c.clip()}
function draw(c,room,t){
 prepare(room);c.drawImage(clean||room,0,0,2172,724);
 // The clouds drift above the skyline, with no parallax movement of furniture.
 c.save();pathWindows(c);
 c.save();c.beginPath();c.rect(921,80,353,155);c.clip();
 for(let i=0;i<5;i++){
 let xx=920+((i*104+t*(5+i*1.1))%530)-90,yy=106+i*12+Math.sin(t*.13+i)*4;
 c.save();c.translate(xx,yy);c.scale(1.9,.26);glow(c,0,0,55,'rgba(169,145,214,.45)',.50);c.restore();
 }c.restore();
 // Moving paper plane from the original cover-inspired artwork.
 let u=(t%12)/12;let px=900+u*380,py=147+Math.sin(u*Math.PI*2)*34+Math.sin(t*1.3)*7;
 if(plane){c.save();c.translate(px,py);c.rotate(Math.sin(t*1.1)*.18-.03);c.globalAlpha=Math.min(1,u*15,(1-u)*15);c.drawImage(plane,-38,-25,76,51);c.restore()}
 // Rain beyond the glass. Two layers of different speeds and droplet lengths.
 c.lineCap='round';
 for(let layer=0;layer<2;layer++){c.beginPath();for(let i=0;i<(layer?37:80);i++){let seed=i+layer*151,xx=640+((rnd(seed)*800-t*(layer?26:13)+8000)%800),yy=76+((rnd(seed+301)*370+t*(layer?235:155))%370);let len=layer?15+13*rnd(seed+802):7+12*rnd(seed+802);c.moveTo(xx,yy);c.lineTo(xx-3-layer*2,yy+len)}c.strokeStyle=layer?'rgba(181,195,255,.25)':'rgba(148,155,219,.14)';c.lineWidth=layer?1.3:.7;c.stroke()}
 // Rare trickles across the central glass.
 for(let i=0;i<8;i++){let x=932+rnd(i+500)*330,y=90+((t*(15+rnd(i+700)*23)+i*57)%310);c.strokeStyle='rgba(180,188,234,.18)';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+.8,y+7,x-.5,y+17);c.stroke()}
 c.restore();
 // Windows in the distant buildings subtly flicker; the neon sign breathes.
 let lamps=[[950,323],[967,324],[1019,320],[1051,386],[1077,394],[1124,386],[1217,342],[1228,357],[1340,338]];
 for(let i=0;i<lamps.length;i++){let lit=.14+.28*Math.pow(.5+.5*Math.sin(t*.67+i*2.7),5);glow(c,lamps[i][0],lamps[i][1],9,'rgba(255,176,112,.58)',lit)}
 glow(c,1092,320,68,'rgba(244,47,255,.26)',.40+.16*Math.sin(t*1.6));
 // Warm lamps, with restrained bloom. Completely local and deterministic.
 glow(c,108,177,130,'rgba(255,162,70,.20)',.55+.035*Math.sin(t*3));
 glow(c,642,345,103,'rgba(255,173,85,.22)',.55+.055*Math.sin(t*2.3));
 glow(c,2084,155,70,'rgba(255,178,85,.24)',.52+.08*Math.sin(t*2.7));
 // The CRT has moving scan lines, a faint glow, and a slow phosphor sweep.
 c.save();c.beginPath();[[667,352],[770,348],[773,414],[671,418]].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();c.fillStyle='rgba(92,202,255,.045)';c.fillRect(662,346,115,74);
 for(let y=350+(t*12)%4;y<420;y+=4){c.fillStyle='rgba(6,15,50,.12)';c.fillRect(663,y,115,1)}
 let sweep=348+(t*17)%75,g=c.createLinearGradient(0,sweep-12,0,sweep+12);g.addColorStop(0,'transparent');g.addColorStop(.5,'rgba(128,217,255,.17)');g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(662,sweep-12,115,24);c.restore();glow(c,718,383,85,'rgba(50,164,255,.24)',.25+.08*Math.sin(t*1.2));
 // Lava lamp: illuminated rising blobs, clipped to the glass.
 c.save();c.beginPath();[[1462,288],[1474,288],[1484,313],[1490,343],[1486,366],[1446,366],[1449,342],[1457,314]].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();
 for(let i=0;i<4;i++){let y=370-((t*(4+i*.5)+i*23)%82);glow(c,1468+Math.sin(t*.6+i)*7,y,12+i%2*4,'rgba(255,225,91,.85)',.6)}
 c.restore();glow(c,1467,338,62,'rgba(255,62,143,.25)',.52+.08*Math.sin(t*.7));
 // Animated digital clock (the original clock housing remains untouched).
 c.save();c.fillStyle='#061d38';c.fillRect(1555,369,82,24);
 const minutes=197+Math.floor(t/18);let str=String(Math.floor(minutes/60)%24).padStart(2,'0')+((Math.floor(t*2)%2)?':':' ')+String(minutes%60).padStart(2,'0');
 c.font='bold 22px monospace';c.textAlign='center';c.textBaseline='middle';c.shadowColor='#36bbff';c.shadowBlur=6;c.fillStyle='#51d7ff';c.fillText(str,1595,381,77);c.restore();glow(c,1595,382,43,'rgba(35,167,255,.20)',.35);
 // Fine room dust only where it catches a lamp's warm light.
 for(let i=0;i<20;i++){let xx=42+rnd(i+82)*1990,yy=160+((rnd(i+102)*440-t*(1+rnd(i+12)*3)+4400)%440);let a=.08+.07*Math.sin(t*.9+i);c.fillStyle='rgba(255,221,193,'+a+')';c.beginPath();c.arc(xx+Math.sin(t*.4+i)*7,yy,.65+rnd(i+339),0,Math.PI*2);c.fill()}
}
return {draw};
})();

/* Street atmosphere: all animated light and sky layers stay in the coordinate
   system of the original reference art, so they follow the scrolling camera. */
const StreetAtmosphere=(()=>{
 const P1=2167/1536,P2=2333/1536;
 let cleanSecond=null,plane=null;
 const make=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
 const pulse=(t,phase=0)=>.72+.21*Math.sin(t*.92+phase)+.07*Math.sin(t*5.1+phase*2);
 function glow(c,x,y,rx,ry,rgb,alpha){
   c.save();c.translate(x,y);c.scale(rx,ry);
   const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,'rgba('+rgb+','+alpha+')');g.addColorStop(.4,'rgba('+rgb+','+alpha*.48+')');g.addColorStop(1,'rgba('+rgb+',0)');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 function polygon(c,points){c.beginPath();for(let i=0;i<points.length;i++){const [x,y]=points[i];i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath()}
 function prep(im){
   if(cleanSecond||!im.complete||!im.naturalWidth)return;
   cleanSecond=make(1536,477);const c=cleanSecond.getContext('2d');c.drawImage(im,0,0,1536,477);
   // Extract the very same red airplane from the supplied image; no duplicate.
   plane=make(33,25);const p=plane.getContext('2d');
   polygon(p,[[2,9],[30,1],[23,14],[18,19],[13,16],[5,23],[9,14],[4,13]]);p.clip();
   p.drawImage(cleanSecond,1029,35,33,25,0,0,33,25);
   // Feather an adjacent sky swatch over the original airplane.
   const patch=make(60,43),q=patch.getContext('2d');
   // Make the central portion fully opaque while retaining a feathered rim.
   const mask=make(60,43),m=mask.getContext('2d');m.translate(30,21.5);m.scale(30,21.5);
   const gr=m.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,'#000');gr.addColorStop(.68,'#000');gr.addColorStop(1,'transparent');
   m.fillStyle=gr;m.fillRect(-1,-1,2,2);
   q.globalCompositeOperation='source-over';q.clearRect(0,0,60,43);q.drawImage(cleanSecond,975,24,60,43,0,0,60,43);q.globalCompositeOperation='destination-in';q.drawImage(mask,0,0);
   c.drawImage(patch,1015,24);
 }
 function lamp(c,x,y,floor,t,phase=0,power=1){
   const f=pulse(t,phase)*power;
   // A warm pool around the bulb, soft cone, and wet pavement reflection.
   glow(c,x,y,55,50,'255,174,79',.37*f);
   glow(c,x,y,17,14,'255,231,173',.56*f);
   c.save();polygon(c,[[x-5,y+5],[x+5,y+5],[x+109,floor],[x-109,floor]]);c.clip();
   const g=c.createLinearGradient(0,y,0,floor);g.addColorStop(0,'rgba(255,178,85,'+.13*f+')');g.addColorStop(.45,'rgba(255,162,94,'+.075*f+')');g.addColorStop(1,'rgba(255,147,70,0)');
   c.fillStyle=g;c.fillRect(x-120,y,240,floor-y);c.restore();
   glow(c,x,floor,92,11,'255,162,75',.37*f);
   glow(c,x+Math.sin(t*1.6+phase)*8,floor+5,45,2.4,'255,222,141',.2*f);
 }
 function neon(c,x,y,w,h,t,phase,rgb){
   const f=.66+.25*Math.sin(t*1.65+phase)+.09*Math.sin(t*9.2+phase);
   glow(c,x,y,w,h,rgb,.24*f);
   glow(c,x,y+210,w*.8,9,rgb,.16*f);
 }
 function windows(c,coords,t){
   coords.forEach(([x,y,w,h],i)=>{
     const f=.13+.22*Math.pow(.5+.5*Math.sin(t*.78+i*1.83),3);
     c.save();c.beginPath();c.rect(x-w/2,y-h/2,w,h);c.clip();glow(c,x,y,w,h,'255,172,87',f);c.restore();
   });
 }
 function screens(c,t){
   [[448,325,54,46],[405,371,39,42],[519,374,54,34]].forEach(([x,y,w,h],i)=>{
     c.save();c.beginPath();c.rect(x-w/2,y-h/2,w,h);c.clip();
     glow(c,x,y,w,h,'92,190,255',.24+.12*Math.sin(t*2+i));
     for(let q=(t*14+i)%4;q<h;q+=4){c.fillStyle='rgba(12,21,65,.24)';c.fillRect(x-w/2,y-h/2+q,w,1)}
     const yy=y-h/2+(t*22+i*12)%h;glow(c,x,yy,w,3,'154,229,255',.34);c.restore();
   });
 }
 function sky(c,t){
   c.save(); // Follow the skyline contour so the effects never float over brickwork.
   polygon(c,[[910,0],[1163,0],[1163,115],[1153,115],[1153,92],[1134,92],[1134,123],[1118,123],[1118,102],[1100,102],[1100,135],[1083,135],[1083,83],[1070,83],[1070,137],[1048,137],[1048,101],[1035,101],[1035,139],[1015,139],[1015,92],[1000,92],[1000,121],[980,121],[980,43],[965,43],[965,57],[936,57],[936,94],[910,94]]);c.clip();
   // Slow drifting banks of translucent indigo and silver clouds.
   for(let i=0;i<5;i++){
     let x=840+((t*(3.3+i*.42)+i*93)%455),y=13+i*19+Math.sin(t*.32+i)*5;
     glow(c,x,y,71+i*7,10+i*2,'165,148,223',.17);
     glow(c,x+26,y+7,49,9,'84,66,158',.29);
   }
   if(plane){
     const u=(t%15)/15,x=895+u*290,y=49+Math.sin(u*Math.PI*2)*16+Math.sin(t*1.45)*3;
     c.save();c.globalAlpha=Math.min(1,u*12,(1-u)*12);c.translate(x,y);c.rotate(Math.sin(t*.9)*.13);c.drawImage(plane,-16.5,-12.5,33,25);c.restore();
   }
   c.restore();
 }
 function draw(c,imgs,t){
   if(imgs[0].complete&&imgs[0].naturalWidth){
     c.drawImage(imgs[0],0,0);c.save();c.scale(P1,P1);
     [[190,130,54,12],[491,45,57,51],[819,35,75,60],[901,42,63,69],[800,294,74,60],[911,286,57,66],[1366,109,66,73],[1396,36,64,55],[1501,153,41,77]].forEach(([x,y,w,h],i)=>windows(c,[[x,y,w,h]],t+i*.55));
     lamp(c,195,131,450,t,0);lamp(c,433,267,450,t,1.3,.7);
     lamp(c,1108,255,450,t,2.6,.7);lamp(c,1292,184,450,t,3.8,1.15);
     c.save();polygon(c,[[1080,282],[1120,283],[1156,301],[1184,344],[1184,407],[1081,407]]);c.clip();for(let i=0;i<3;i++){let px=1038+((t*4+i*58)%194);glow(c,px,307+i*17,54,10,'156,127,221',.15)}c.restore();
     neon(c,565,157,150,33,t,.5,'220,127,244');
     screens(c,t);c.restore();
   }
   if(imgs[1].complete&&imgs[1].naturalWidth){
     prep(imgs[1]);c.save();c.translate(2167,0);c.scale(P2,P2);
     if(cleanSecond)c.drawImage(cleanSecond,0,0);else c.drawImage(imgs[1],0,0,1536,477);
     sky(c,t);
     windows(c,[[104,38,64,47],[316,45,58,77],[596,30,65,58],[782,138,63,67],[1270,48,38,67],[1340,35,48,67]],t);
     lamp(c,148,234,418,t,.3,.85);lamp(c,269,133,418,t,1.1,.7);
     lamp(c,546,200,418,t,2.1,.7);lamp(c,731,220,418,t,3.3,.8);
     lamp(c,934,242,418,t,1.7);lamp(c,1185,230,418,t,4.2);lamp(c,1450,127,418,t,5.1,1.15);
     neon(c,380,163,122,30,t,.9,'255,139,220');
     neon(c,150,211,42,21,t,1,'255,196,108');
     neon(c,1459,207,74,28,t,2.2,'251,177,106');
     glow(c,1045,330,150,55,'255,139,56',.17*pulse(t,3));c.restore();
   }
 }
 return {draw};
})();
