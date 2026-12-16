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
 let xx=920+((i*104+t*(2+i*.4))%530)-90,yy=106+i*12+Math.sin(t*.13+i)*4;
 c.save();c.translate(xx,yy);c.scale(1.9,.26);glow(c,0,0,55,'rgba(169,145,214,.34)',.28);c.restore();
 }c.restore();
 // Moving paper plane from the original cover-inspired artwork.
 let u=(t%16)/16;let px=850+u*520,py=137+Math.sin(u*Math.PI*2)*28+Math.sin(t*.9)*4;
 if(plane){c.save();c.translate(px,py);c.rotate(Math.sin(t*.8)*.10-.03);c.drawImage(plane,-38,-25,76,51);c.restore()}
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
