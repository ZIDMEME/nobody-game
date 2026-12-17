'use strict';
const $=id=>document.getElementById(id), canvas=$('game'), ctx=canvas.getContext('2d');
let W=2172; const H=724,FLOOR=635, SAVE='zid-nobody-prologue-v2';
const STREET_W=4500, SPLIT=2167;
let scene='apartment', clues={}, fade=0;
const street=Array.from({length:2},(_,i)=>{const im=new Image();im.src='assets/street-'+(i+1)+'.webp';return im});
const spots=[{id:'home',x:285,label:'Return home'},{id:'repair',x:810,label:'Inspect repair shop'},{id:'alley',x:1560,label:'Look down the alley'},{id:'phone',x:2390,label:'Answer the telephone'},{id:'cafe',x:2680,label:'Inspect café'},{id:'subway',x:3770,label:'Inspect subway'},{id:'poster',x:4100,label:'Read THE NETWORK poster'},{id:'square',x:4370,label:'Continue to Nobody Square'}];
const room=new Image();room.src='assets/apartment.webp';
// One consistent high-resolution atlas. No tiny, enlarged idle frame.
const atlas=Array.from({length:5},(_,i)=>{const im=new Image();im.src='assets/zid-v4-row'+i+'.webp';return im});
const headCenters=[183,181,159,156,168,164,153,146,168,164,153,147,184,174,165,164,183,174,166,162];
const baselines=[272,270,270,271,256,256,256,256,256,256,256,256,253,253,253,253,253,253,253,253];
const poseGroups={idle:[0],anticipate:[1],walk:[4,5,6,7,8,9,10,11],run:[12,13,14,15,16,17,18,19],jump:[2],fall:[3],land:[1]};
let jumpPrep=0, motionSpeed=0;
let vertical=0, gait=0;
let state='menu', x=285,y=FLOOR,vx=0,vy=0,facing=1,ground=true,checked=false,picked=false,cam=0,zoom=1,viewW=1000,viewH=724,t=0,last=0,anim='idle',animTime=0,landTime=0,dialogue=[],dialogIndex=0,dialogAction=null,sound=true,audioCtx;
const keys=new Set(), pressed=new Set();
function tone(freq=440,dur=.1,vol=.035){if(!sound)return;try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();audioCtx.resume();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.setValueAtTime(freq,audioCtx.currentTime);g.gain.setValueAtTime(vol,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+dur);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+dur);}catch{}}
function readSave(){try{return JSON.parse(localStorage.getItem(SAVE)||localStorage.getItem('zid-nobody-prologue-v1'))}catch{return null}}
function save(){try{localStorage.setItem(SAVE,JSON.stringify({scene,x,checked,picked,clues,complete:state==='ending'}))}catch{}}
function show(id,on){$(id).hidden=!on}
function ui(){for(const id of ['menu','pauseScreen','controls','ending','hud','hint','touch','dialog','prompt'])show(id,false);if(state==='menu'){show('menu',true);show('continue',!!readSave()&&!readSave()?.complete)}else if(state==='controls'){show('controls',true)}else if(state==='pause'){show('pauseScreen',true)}else if(state==='ending'){show('ending',true)}else{show('hud',true);show('hint',state==='play');show('touch',true);show('dialog',state==='dialog')}refresh()}
function refresh(){$('objective').textContent=scene==='street'?(clues.phone?'Follow the sign to Nobody Square':'Explore Nobody Street'):checked?'Leave the apartment':'Check your computer';$('count').textContent=picked?'1':'0';$('sceneLabel').textContent=scene==='street'?'NOBODY STREET':'APARTMENT';$('pauseChapter').textContent=scene==='street'?'CHAPTER 02':'CHAPTER 01';}
function begin(restore=false,direct=false){const s=restore?readSave():null;scene=direct?'street':s?.scene==='street'?'street':'apartment';W=scene==='street'?STREET_W:2172;clues=s?.clues||{};fade=1;x=s?.x??285;y=FLOOR;vx=vy=0;ground=true;checked=direct||!!s?.checked;picked=!!s?.picked;facing=1;state='play';gait=0;jumpPrep=0;landTime=0;anim='idle';animTime=0;motionSpeed=0;keys.clear();pressed.clear();cam=Math.max(0,x-viewW/2);save();ui();tone(220,.15)}
function menu(){state='menu';scene='apartment';W=2172;keys.clear();ui()}
function enterScene(next,position){scene=next;W=next==='street'?STREET_W:2172;x=position;y=FLOOR;vx=vy=0;ground=true;gait=0;jumpPrep=0;landTime=0;motionSpeed=0;anim='idle';cam=Math.max(0,Math.min(W-viewW,x-viewW*.48));fade=1;keys.clear();pressed.clear();save();ui();tone(180,.2)}
function pause(){if(state==='play'){state='pause';keys.clear();save();ui()}else if(state==='pause'){state='play';ui()}}
function talk(lines,action){dialogue=lines;dialogIndex=0;dialogAction=action;state='dialog';vx=0;anim='idle';animTime=0;keys.clear();renderDialog();ui();tone(280,.15)}
function renderDialog(){$('speaker').textContent=dialogue[dialogIndex][0];$('line').textContent=dialogue[dialogIndex][1]}
function next(){if(state!=='dialog')return;tone(400,.07);if(++dialogIndex<dialogue.length){renderDialog();return}state='play';dialogAction?.();dialogAction=null;save();ui()}
function interaction(){if(scene==='street'){return spots.find(s=>Math.abs(x-s.x)<115)?.id||null}if(Math.abs(x-738)<135)return 'computer';if(x>1920)return 'door';return null}
function interact(){if(state==='dialog'){next();return}if(state!=='play')return;const target=interaction();if(scene==='street'){streetInteract(target);return}if(target==='computer'){talk(checked?[['CRT TERMINAL','No new messages. The city is waiting.']]:[['CRT TERMINAL','03:17 AM — NOBODY TOWN'],['THE NETWORK','Your profile is incomplete. Register to become somebody.'],['ZID','...'],['CRT TERMINAL','Registration declined. One unread message: Nobody Square.']],()=>{checked=true;refresh();tone(520,.18)})}else if(target==='door'){if(!checked){talk([['ZID','Better check the computer first.']]);return}enterScene('street',285)}}
function streetInteract(target){
 if(target==='home'){enterScene('apartment',1940);return}
 const seen=id=>{clues[id]=true;refresh()};
 const lines={repair:[['ZID','Still awake, even at this hour.'],['SHOP WINDOW','A row of old monitors flickers in the rain.']],alley:[['ZID','...'],['NOBODY STREET','Somewhere beyond the arch, the city keeps moving.']],phone:[['TELEPHONE','Rrrrring…'],['UNKNOWN','Nobody Square. Follow the signs.'],['TELEPHONE','Click.']],cafe:[['CAFÉ','Closed.'],['ZID','Not even a coffee.']],subway:[['SUBWAY','Service suspended.'],['ZID','Guess I’m walking.']],poster:[['THE NETWORK','Everyone deserves an identity. Register today.'],['ZID','No thanks.']]};
 if(target==='square'){state='ending';save();ui();tone(330,.5);return}
 if(lines[target])talk(lines[target],()=>seen(target));
}
$('start').onclick=()=>begin();$('chapter2').onclick=()=>begin(false,true);$('continue').onclick=()=>begin(true);$('help').onclick=()=>{state='controls';ui()};$('back').onclick=menu;$('audio').onclick=()=>{sound=!sound;$('audio').textContent='Sound: '+(sound?'on':'off')};$('pause').onclick=pause;$('resume').onclick=pause;$('restart').onclick=()=>begin(false,scene==='street');$('mainmenu').onclick=menu;$('next').onclick=next;$('replay').onclick=()=>begin(false,true);$('endmenu').onclick=menu;
function down(code){if(!keys.has(code))pressed.add(code);keys.add(code);if(code==='Escape'){pause()}if(code==='KeyE'&&pressed.has(code))interact()}
window.addEventListener('keydown',e=>{if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyE','ShiftLeft','ShiftRight'].includes(e.code))e.preventDefault();if(!e.repeat)down(e.code.startsWith('Shift')?'Shift':e.code)});
window.addEventListener('keyup',e=>keys.delete(e.code.startsWith('Shift')?'Shift':e.code));window.addEventListener('blur',()=>{keys.clear();if(state==='play')pause()});document.querySelectorAll('[data-key]').forEach(b=>{const code=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);down(code)});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>keys.delete(code))});
function resize(){const d=Math.min(devicePixelRatio||1,3),w=canvas.clientWidth,h=canvas.clientHeight;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);const framing=w/h<1.1?860:1450;zoom=Math.min(canvas.height/H,canvas.width/framing,d*1.25);vertical=(canvas.height-H*zoom)/2;viewW=canvas.width/zoom;viewH=H;cam=Math.max(0,Math.min(W-viewW,cam))}
window.addEventListener('resize',resize);resize();
function update(dt){
 t+=dt;fade=Math.max(0,fade-dt*1.5);
 if(state==='play'){
 const dir=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
 const requestedRun=keys.has('Shift'), target=dir*(requestedRun?315:180);
 // Braking, pivot and acceleration follow real velocity, not just input.
 const reversing=dir&&Math.sign(vx)!==dir&&Math.abs(vx)>12;
 const accel=reversing?1650:dir?1050:1400;
 const diff=target-vx;vx+=Math.sign(diff)*Math.min(Math.abs(diff),accel*dt);
 if(Math.abs(vx)>12)facing=Math.sign(vx);else if(dir)facing=dir;
 if(ground&&jumpPrep===0&&pressed.has('Space')){jumpPrep=.064;landTime=0}
 if(jumpPrep>0){jumpPrep=Math.max(0,jumpPrep-dt);if(jumpPrep===0){vy=-675;ground=false;tone(160,.11)}}
 if(!ground){vy+=1600*dt;y+=vy*dt;if(y>=FLOOR){y=FLOOR;vy=0;ground=true;landTime=.115;tone(110,.07)}}
 let oldX=x;x=Math.max(85,Math.min(W-65,x+vx*dt));
 let dist=Math.abs(x-oldX);motionSpeed+=(Math.abs(vx)-motionSpeed)*(1-Math.exp(-dt*12));
 // Stance-cycle distance is calibrated to sprite foot travel. No looping
 // while standing at a wall, and no animation reset when Shift is pressed.
 let stride=motionSpeed>245?230:196;
 if(ground&&dist>0.02)gait=(gait+dist*8/stride)%8;
 landTime=Math.max(0,landTime-dt);
 const moving=dist>0.06&&Math.abs(vx)>10;
 const want=jumpPrep>0?'anticipate':!ground?(vy<0?'jump':'fall'):landTime>0?'land':moving?(motionSpeed>250?'run':'walk'):'idle';
 if(want!==anim){if(want==='idle')gait=0;anim=want;animTime=0}animTime+=dt;
 if(scene==='apartment'&&!picked&&Math.abs(x-1410)<65&&Math.abs(y-(FLOOR-95))<100){picked=true;refresh();save();tone(740,.2)}
 const targetId=interaction();show('prompt',!!targetId);if(targetId)$('prompt').querySelector('span').textContent=scene==='street'?spots.find(s=>s.id===targetId)?.label:targetId==='computer'?'Inspect computer':'Open door';
 const targetCam=Math.max(0,Math.min(Math.max(0,W-viewW),x-viewW*.48));cam+=(targetCam-cam)*(1-Math.exp(-dt*6));
 }else if(state==='menu'){cam=Math.max(0,Math.min(W-viewW,800+Math.sin(t*.09)*130))}
 pressed.clear();
}
function drawZid(){
 const poses=poseGroups[anim]||poseGroups.idle;
 const index=poses.length===1?0:Math.min(poses.length-1,Math.floor(gait));
 const pose=poses[index],row=Math.floor(pose/4),col=pose%4,im=atlas[row];
 if(!im.complete||!im.naturalWidth)return;
 const sx=Math.round(col*im.naturalWidth/4),sw=Math.round((col+1)*im.naturalWidth/4)-sx,sh=im.naturalHeight;
 const k=1.015;
 const lead=anim==='run'?24:10;
 const anchor=headCenters[pose]-lead, base=baselines[pose];
 const bob=anim==='run'?Math.sin(gait*Math.PI/2)*2:anim==='walk'?Math.sin(gait*Math.PI/2)*1.0:0;
 ctx.save();ctx.translate(x,y-bob);ctx.scale(facing,1);
 // The idle pose is held instead of cycling between almost-identical images.
 // The high-resolution original is sampled directly, without crossfade/blur.
 ctx.drawImage(im,sx,0,sw,sh,-anchor*k,-base*k,sw*k,sh*k);
 ctx.restore();
}
function drawStreet(){
 ctx.fillStyle='#100b20';ctx.fillRect(0,0,W,H);
 StreetAtmosphere.draw(ctx,street,t);
 const rnd=n=>{const z=Math.sin(n*127.1+311.7)*43758.5453;return z-Math.floor(z)};
 for(let layer=0;layer<2;layer++){ctx.beginPath();for(let i=0;i<130;i++){let px=cam-35+((rnd(i+layer*151)*Math.max(viewW,200)-t*(layer?105:65))%Math.max(viewW,200)+Math.max(viewW,200))%Math.max(viewW,200);let py=(rnd(i+900)*H+t*(layer?420:270))%H;let len=layer?17:10;ctx.moveTo(px,py);ctx.lineTo(px-4,py+len)}ctx.strokeStyle=layer?'rgba(207,200,255,.28)':'rgba(175,163,227,.14)';ctx.lineWidth=layer?1.3:.8;ctx.stroke()}
 for(let i=0;i<70;i++){let px=rnd(i+382)*W,py=638+rnd(i+633)*17; if(px<cam-20||px>cam+viewW+20)continue;let q=(t*1.3+rnd(i+800))%1;ctx.beginPath();ctx.ellipse(px,py,1+q*7,.4+q*1.4,0,0,Math.PI*2);ctx.strokeStyle='rgba(216,189,255,'+.23*(1-q)+')';ctx.stroke()}
}
function draw(){const cw=canvas.width,ch=canvas.height;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#100b20';ctx.fillRect(0,0,cw,ch);const offset=Math.max(0,(viewW-W)/2);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.setTransform(zoom,0,0,zoom,(offset-cam)*zoom,vertical);ctx.save();ctx.beginPath();ctx.rect(cam-offset,0,viewW,H);ctx.clip();if(scene==='street'){drawStreet()}else if(room.complete&&room.naturalWidth)Atmosphere.draw(ctx,room,t);else{ctx.fillStyle='#29203d';ctx.fillRect(0,0,W,H)}if(state!=='menu'&&state!=='controls'){if(scene==='apartment'&&!picked){ctx.save();ctx.translate(1410,FLOOR-69+Math.sin(t*3)*7);ctx.rotate(-.5);ctx.shadowBlur=22;ctx.shadowColor='#69ffb4';ctx.beginPath();ctx.roundRect(-17,-8,34,16,8);ctx.fillStyle='#f0f3db';ctx.fill();ctx.save();ctx.clip();ctx.fillStyle='#35d485';ctx.fillRect(0,-8,18,16);ctx.restore();ctx.restore()}ctx.save();ctx.globalAlpha=.35;ctx.fillStyle='#120b1d';ctx.beginPath();ctx.ellipse(x,FLOOR+2,65*(ground?1:.65),10,0,0,Math.PI*2);ctx.fill();ctx.restore();drawZid();if(state==='play'){let target=scene==='street'?(clues.phone?4370:2390):checked?2020:738;ctx.save();ctx.translate(target,FLOOR-310+Math.sin(t*3)*5);ctx.fillStyle='#f0d7b3';ctx.shadowColor='#f9b979';ctx.shadowBlur=12;ctx.beginPath();ctx.moveTo(-8,-5);ctx.lineTo(8,-5);ctx.lineTo(0,7);ctx.closePath();ctx.fill();ctx.restore()}}// atmospheric glimmer, not a blocking layer
ctx.restore();ctx.setTransform(1,0,0,1,0,0);if(fade>0){ctx.fillStyle='rgba(12,7,22,'+fade+')';ctx.fillRect(0,0,cw,ch);}}
function tick(ms){let dt=Math.min(.045,(ms-(last||ms))/1000);last=ms;update(dt);draw();requestAnimationFrame(tick)}
ui();requestAnimationFrame(tick);
