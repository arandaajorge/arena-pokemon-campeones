
(()=>{
'use strict';

const root=document.getElementById('onlineRoom');
if(!root)return;

const panel=document.createElement('section');
panel.id='onlineRacingTrack';
panel.hidden=true;
panel.style.cssText='margin:18px 0;padding:14px;border:2px solid #38bdf8;border-radius:18px;background:#0c1739;text-align:center';

panel.innerHTML=`
<h3>🏁 Turbo Racing · Dos jugadores</h3>
<p id="onlineRaceNames"></p>
<p style="color:#fde68a;font-size:13px">
Carrera online · Carriles, velocidad y distancia sincronizados.
</p>
<canvas id="onlineRaceCanvas" width="400" height="460"
style="display:block;width:100%;max-width:400px;margin:auto;border-radius:14px;background:#111827"></canvas>
<div style="display:flex;gap:8px;justify-content:center;margin-top:12px">
<button id="onlineRaceLeft" type="button">◀ Izquierda</button>
<button id="onlineRaceRight" type="button">Derecha ▶</button>
</div>

<div style="margin:12px auto;max-width:400px">
  <button
    id="onlineRaceAccelerate"
    type="button"
    style="width:100%;background:linear-gradient(135deg,#22c55e,#eab308);touch-action:none;user-select:none"
  >
    🔥 MANTENER PARA ACELERAR
  </button>
  <p id="onlineRaceSpeed" style="font-weight:bold">
    Velocidad: 0 km/h
  </p>
  <p id="onlineRivalSpeed" style="color:#67e8f9;font-weight:bold">
  Rival: 0 km/h
</p>

<p id="onlineRaceDistance"
   style="color:#facc15;font-size:20px;font-weight:bold">
  🏁 Distancia: 0 m
</p>

<p id="onlineRivalDistance"
   style="color:#67e8f9;font-weight:bold">
  🏎️ Rival: 0 m
</p>

<p id="onlineRaceLeader"
   style="color:#86efac;font-size:18px;font-weight:bold">
  🏁 Carrera en progreso
</p>

</div>

<p id="onlineRaceNotice" aria-live="polite">
Prueba los controles de tu vehículo.
</p>`;

// Paso 47: escenario inmersivo con HUD y controles dentro de la pista.
// Se conservan los mismos IDs y los eventos multijugador existentes.
const immersiveCSS=document.createElement('style');
immersiveCSS.id='onlineRacingImmersiveStyles';
immersiveCSS.textContent=`
#onlineRacingTrack[hidden]{display:none!important}
#onlineRacingTrack .race-stage{position:relative;width:100%;max-width:1100px;aspect-ratio:16/9;min-height:310px;margin:12px auto 0;overflow:hidden;border:2px solid #38bdf8;border-radius:18px;background:#101827;isolation:isolate;color:white;touch-action:manipulation}
#onlineRacingTrack .race-stage canvas{display:block!important;width:100%!important;height:100%!important;max-width:none!important;border-radius:0!important}
#onlineRacingTrack .race-hud{position:absolute;inset:0;z-index:2;pointer-events:none;display:flex;flex-direction:column;justify-content:space-between;padding:clamp(8px,1.8vw,20px);text-shadow:0 2px 5px #000}
#onlineRacingTrack .race-hud-top{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;padding-right:48px}
#onlineRacingTrack .race-hud-top>div{display:grid;gap:4px;text-align:left}
#onlineRacingTrack .race-hud-top>div:last-child{text-align:right}
#onlineRacingTrack .race-hud p{margin:0;font-size:clamp(11px,1.6vw,19px);font-weight:800;line-height:1.25;background:#091529a8;padding:4px 8px;border-radius:9px}
#onlineRacingTrack #onlineRaceSpeed{font-size:clamp(17px,3.2vw,36px)}
#onlineRacingTrack #onlineRaceDistance{font-size:clamp(15px,2.6vw,27px)}
#onlineRacingTrack .race-hud-bottom{display:flex;justify-content:center;align-items:center;padding-bottom:clamp(68px,12vw,98px)}
#onlineRacingTrack #onlineRaceLeader{font-size:clamp(12px,1.8vw,20px)}
#onlineRacingTrack .race-stage-controls{position:absolute;z-index:4;bottom:clamp(8px,2vw,18px);left:clamp(8px,2vw,18px);right:clamp(8px,2vw,18px);display:grid;grid-template-columns:minmax(50px,1fr) minmax(110px,2fr) minmax(50px,1fr);gap:clamp(6px,2vw,16px);align-items:end}
#onlineRacingTrack .race-stage-controls button{width:100%;min-width:0;min-height:54px;padding:10px 5px;font-size:clamp(12px,2vw,19px);touch-action:none;user-select:none;-webkit-user-select:none;box-shadow:0 4px 12px #0009}
#onlineRacingTrack .race-fullscreen{position:absolute;z-index:5;right:8px;top:8px;padding:8px 10px;font-size:13px;background:#0e2445e8;color:white;border:1px solid #67e8f9}
#onlineRacingTrack .race-stage:fullscreen{width:100vw;height:100dvh;max-width:none;min-height:0;aspect-ratio:auto;margin:0;border:0;border-radius:0}
#onlineRacingTrack .race-stage:fullscreen .race-hud{padding:clamp(10px,2vw,28px)}
#onlineRacingTrack .race-stage:fullscreen .race-stage-controls{bottom:max(12px,env(safe-area-inset-bottom))}
#onlineRacingTrack .race-stage:fullscreen .race-hud-bottom{padding-bottom:clamp(65px,12vh,110px)}
#onlineRacingTrack .race-stage.race-fullscreen-fallback{position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;max-width:none!important;min-height:0!important;aspect-ratio:auto!important;margin:0!important;border:0!important;border-radius:0!important;z-index:99999!important}
body.race-immersive-fallback{overflow:hidden!important}
@media(max-width:600px) and (orientation:portrait){#onlineRacingTrack .race-stage:not(:fullscreen):not(.race-fullscreen-fallback){aspect-ratio:3/4;min-height:350px}#onlineRacingTrack .race-hud-top{gap:4px}#onlineRacingTrack .race-hud p{font-size:11px;padding:3px 5px}#onlineRacingTrack #onlineRaceSpeed{font-size:18px}#onlineRacingTrack #onlineRaceDistance{font-size:15px}#onlineRacingTrack .race-stage-controls button{font-size:12px}}
@media(max-height:440px) and (orientation:landscape){#onlineRacingTrack .race-stage-controls button{min-height:44px;padding:5px}#onlineRacingTrack .race-hud-bottom{padding-bottom:52px}#onlineRacingTrack .race-hud p{font-size:12px}#onlineRacingTrack #onlineRaceSpeed{font-size:23px}}
`;
document.head.append(immersiveCSS);

const stage=document.createElement('div');
stage.id='onlineRaceStage';
stage.className='race-stage';
stage.setAttribute('aria-label','Pista de Turbo Racing Online');
const originalCanvas=panel.querySelector('#onlineRaceCanvas');
originalCanvas.parentNode.insertBefore(stage,originalCanvas);
stage.append(originalCanvas);
const hud=document.createElement('div');
hud.className='race-hud';
const hudTop=document.createElement('div');
hudTop.className='race-hud-top';
const hudLeft=document.createElement('div');
const hudRight=document.createElement('div');
for(const id of ['onlineRaceSpeed','onlineRivalSpeed'])hudLeft.append(panel.querySelector('#'+id));
for(const id of ['onlineRaceDistance','onlineRivalDistance'])hudRight.append(panel.querySelector('#'+id));
hudTop.append(hudLeft,hudRight);
const hudBottom=document.createElement('div');
hudBottom.className='race-hud-bottom';
hudBottom.append(panel.querySelector('#onlineRaceLeader'));
hud.append(hudTop,hudBottom);
stage.append(hud);
const stageControls=document.createElement('div');
stageControls.className='race-stage-controls';
for(const id of ['onlineRaceLeft','onlineRaceAccelerate','onlineRaceRight']){
  const button=panel.querySelector('#'+id);
  if(id==='onlineRaceLeft')button.textContent='◀ IZQUIERDA';
  if(id==='onlineRaceRight')button.textContent='DERECHA ▶';
  stageControls.append(button);
}
stage.append(stageControls);
const fullButton=document.createElement('button');
fullButton.id='onlineRaceFullscreen';
fullButton.className='race-fullscreen';
fullButton.type='button';
fullButton.textContent='⛶ Pantalla completa';
fullButton.setAttribute('aria-label','Alternar pantalla completa de la carrera');
stage.append(fullButton);

function isRaceFullscreen(){
  return document.fullscreenElement===stage || stage.classList.contains('race-fullscreen-fallback');
}
function refreshFullscreenButton(){
  fullButton.textContent=isRaceFullscreen()?'✕ Salir':'⛶ Pantalla completa';
}
function closeFallbackFullscreen(){
  stage.classList.remove('race-fullscreen-fallback');
  document.body.classList.remove('race-immersive-fallback');
  refreshFullscreenButton();
}
async function exitRaceFullscreen(){
  closeFallbackFullscreen();
  if(document.fullscreenElement===stage){
    try{await document.exitFullscreen();}catch(err){console.warn('No se pudo salir de pantalla completa',err);}
  }
  try{if(screen.orientation?.unlock)screen.orientation.unlock();}catch(err){}
  refreshFullscreenButton();
}
fullButton.addEventListener('click',async()=>{
  if(isRaceFullscreen()){
    await exitRaceFullscreen();
    return;
  }
  try{
    if(!stage.requestFullscreen)throw new Error('Fullscreen API no disponible');
    await stage.requestFullscreen();
    try{if(screen.orientation?.lock)await screen.orientation.lock('landscape');}catch(err){
      // Algunos navegadores no permiten bloquear la orientación.
    }
  }catch(err){
    stage.classList.add('race-fullscreen-fallback');
    document.body.classList.add('race-immersive-fallback');
  }
  refreshFullscreenButton();
});
document.addEventListener('fullscreenchange',refreshFullscreenButton);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && stage.classList.contains('race-fullscreen-fallback'))closeFallbackFullscreen();
});

root.append(panel);

const canvas=panel.querySelector('canvas');
const ctx=canvas.getContext('2d');
const left=panel.querySelector('#onlineRaceLeft');
const right=panel.querySelector('#onlineRaceRight');

let lane=1;
let otherLane=1;
let number=1;
let names=['Jugador 1','Jugador 2'];
let animation=0;
let frame=0;
let roomId=null;


let accelerating=false;
let raceSpeed=0;
let raceTopSpeed=180;
let raceDistance=0;

let rivalDistance=0;
let lastDistanceSent=0;

let rivalSpeed=0;
let lastSpeedSent=0;
let raceConnected=false;
let speedFrame=0;
let lastSpeedTime=0;


const accelerateButton=panel.querySelector('#onlineRaceAccelerate');
  accelerateButton.style.touchAction='none';
accelerateButton.style.userSelect='none';
const speedDisplay=panel.querySelector('#onlineRaceSpeed');

function setAccelerating(value){
  accelerating=Boolean(value)&&!panel.hidden;
  accelerateButton.textContent=accelerating
    ?'🔥 ACELERANDO...'
    :'🔥 MANTENER PARA ACELERAR';
}



let activePointer=null;

accelerateButton.addEventListener('pointerdown',e=>{
  if(panel.hidden || activePointer!==null)return;

  e.preventDefault();

  activePointer=e.pointerId;
  setAccelerating(true);

  try{
    accelerateButton.setPointerCapture(e.pointerId);
  }catch(error){
    console.warn('No se pudo capturar el toque:',error);
  }
});

function stopAccelerating(e){
  if(
    e &&
    activePointer!==null &&
    e.pointerId!==activePointer
  )return;

  activePointer=null;
  setAccelerating(false);
}

for(const eventName of [
  'pointerup',
  'pointercancel',
  'lostpointercapture'
]){
  accelerateButton.addEventListener(
    eventName,
    stopAccelerating
  );
}

window.addEventListener('pointerup',stopAccelerating);
window.addEventListener('pointercancel',stopAccelerating);

window.addEventListener('blur',()=>{
  stopAccelerating();
});

document.addEventListener('visibilitychange',()=>{
  if(document.hidden)stopAccelerating();
});

function raceGap(){
  return raceDistance-rivalDistance;
}

function updateRaceLeader(){
  const leader=panel.querySelector('#onlineRaceLeader');

  if(Math.abs(raceGap())<1){
    leader.textContent='🤝 ¡Van empatados!';
  }else if(raceGap()>0){
    leader.textContent='🏆 ¡VAS GANANDO!';
  }else{
    leader.textContent='🏎️ ¡EL RIVAL VA ADELANTE!';
  }
}

function updateRaceSpeed(time){
  const dt=lastSpeedTime
    ?Math.min((time-lastSpeedTime)/1000,0.05)
    :0;

  lastSpeedTime=time;

  if(!panel.hidden &&
     !document.getElementById('online').classList.contains('hidden')){

    const acceleration=accelerating?35:-24;

    raceSpeed=Math.max(
      0,
      Math.min(raceTopSpeed,raceSpeed+acceleration*dt)
    );

raceDistance += (raceSpeed / 3.6) * dt;

panel.querySelector('#onlineRaceDistance').textContent =
  '🏁 Distancia: ' + Math.floor(raceDistance) + ' m';

updateRaceLeader();

if(
  raceConnected &&
  raceChannel &&
  time-lastDistanceSent>=200
){
  lastDistanceSent=time;

  raceChannel.send({
    type:'broadcast',
    event:'car_distance',
    payload:{
      player_number:number,
      distance:raceDistance
    }
  }).catch(console.error);
}

    speedDisplay.textContent=
      'Velocidad: '+Math.round(raceSpeed)+' km/h';
    

if(
  raceConnected &&
  raceChannel &&
  time-lastSpeedSent>=200
){
  lastSpeedSent=time;

  raceChannel.send({
    type:'broadcast',
    event:'car_speed',
    payload:{
      player_number:number,
      speed:Math.round(raceSpeed)
    }
  }).catch(console.error);
}


  }else{
    setAccelerating(false);
    lastSpeedTime=0;
  }

  
  speedFrame=requestAnimationFrame(updateRaceSpeed);
}

speedFrame=requestAnimationFrame(updateRaceSpeed);

let raceChannel=null;
let connectedRoom=null;


async function connectRaceRealtime(){
  if(!roomId || !number)return;

  const db=window.arenaOnlineSupabase;

  if(!db){
    console.warn('Supabase todavía no está disponible');
    return;
  }

  if(connectedRoom===roomId && raceChannel)return;
  raceConnected=false;

  if(raceChannel){
    await db.removeChannel(raceChannel);
    raceChannel=null;
  }

  connectedRoom=roomId;

  const currentRoom=roomId;

  const channel=db.channel(
    'racing-room-'+currentRoom,
    {
      config:{
        private:true
      }
    }
  );

  raceChannel=channel;

  channel.on('broadcast',{
    event:'car_move'
  },({payload})=>{
    if(roomId!==currentRoom)return;
    if(Number(payload?.player_number)===number)return;

    const nextLane=Number(payload?.lane);

    if(!Number.isInteger(nextLane))return;
    if(nextLane<0 || nextLane>2)return;

    otherLane=nextLane;
  });

channel.on('broadcast',{
  event:'car_distance'
},({payload})=>{
  if(roomId!==currentRoom)return;
  if(Number(payload?.player_number)===number)return;

  const distance=Number(payload?.distance);

  if(!Number.isFinite(distance) || distance<0)return;

  rivalDistance=Math.max(rivalDistance,distance);

  panel.querySelector('#onlineRivalDistance').textContent=
    '🏎️ Rival: '+Math.floor(rivalDistance)+' m';

  updateRaceLeader();
});

  channel.on('broadcast',{
    event:'car_speed'
  },({payload})=>{
    if(roomId!==currentRoom)return;
  
    if(Number(payload?.player_number)===number)return;
  
    const speed=Number(payload?.speed);
  
    if(!Number.isFinite(speed))return;
    if(speed<0 || speed>300)return;
  
    rivalSpeed=speed;
  
    panel.querySelector('#onlineRivalSpeed').textContent=
      'Rival: '+Math.round(rivalSpeed)+' km/h';
  });

  channel.subscribe((state,err)=>{
    if(roomId!==currentRoom || raceChannel!==channel)return;
    if(state==='SUBSCRIBED'){
      raceConnected=true;
      console.log('🏁 Carrera conectada en tiempo real');
      panel.querySelector('#onlineRaceNotice').textContent=
        '🟢 Conexión online activa';
    }

    if(state==='CHANNEL_ERROR' || state==='TIMED_OUT'){
      raceConnected=false;
      console.error('Error Realtime:',err);
      panel.querySelector('#onlineRaceNotice').textContent=
        '⚠️ No se pudo conectar la carrera online';
    }
  });
}

function sendRaceMove(){
  if(!raceConnected || !raceChannel || !roomId)return;

  raceChannel.send({
    type:'broadcast',
    event:'car_move',
    payload:{
      player_number:number,
      lane:lane
    }
  }).catch(console.error);
}

function move(delta){
  if(panel.hidden)return;

  lane=Math.max(0,Math.min(2,lane+delta));
sendRaceMove();
  panel.querySelector('#onlineRaceNotice').textContent=
    'Tu carril: '+(lane+1)+' de 3';
}


function setupSteeringButton(button, direction){

  button.style.touchAction='none';
  button.style.userSelect='none';

  button.addEventListener('pointerdown',e=>{
    if(panel.hidden)return;

    e.preventDefault();
    move(direction);
  });

  button.addEventListener('click',e=>{
    // Evitar doble movimiento en pantallas táctiles.
    if(e.detail!==0)return;
    move(direction);
  });
}

setupSteeringButton(left,-1);
setupSteeringButton(right,1);

document.addEventListener('keydown',e=>{
  if(
    panel.hidden||
    document.getElementById('online').classList.contains('hidden')
  )return;

  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();

    if(!e.repeat){
      move(e.key==='ArrowLeft'?-1:1);
    }
  }
});

function draw(){
  if(
    panel.hidden||
    document.getElementById('online').classList.contains('hidden')
  ){
    animation=0;
    return;
  }

  frame++;

  const w=canvas.width;
  const h=canvas.height;

  const sky=ctx.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,'#16285e');
  sky.addColorStop(.55,'#5a2c83');
  sky.addColorStop(1,'#13162b');

  ctx.fillStyle=sky;
  ctx.fillRect(0,0,w,h);

  ctx.fillStyle='#fcd34d';
  ctx.beginPath();
  ctx.arc(315,72,34,0,Math.PI*2);
  ctx.fill();

  for(let i=0;i<11;i++){
    ctx.fillStyle=i%2?'#192447':'#273665';
    ctx.fillRect(i*42,125-(i%4)*22,32,100);
  }

  ctx.fillStyle='#2b3348';
  ctx.beginPath();
  ctx.moveTo(155,158);
  ctx.lineTo(245,158);
  ctx.lineTo(390,h);
  ctx.lineTo(10,h);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle='#f8fafc';
  ctx.lineWidth=4;
  ctx.setLineDash([22,20]);
  ctx.lineDashOffset=-(frame*2)%42;

  for(let i=1;i<3;i++){
    ctx.beginPath();
    ctx.moveTo(155+i*30,158);
    ctx.lineTo(10+i*(380/3),h);
    ctx.stroke();
  }

  ctx.setLineDash([]);

  function car(x,y,color,label,scale){
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scale,scale);

    ctx.fillStyle='#090d1c';
    ctx.fillRect(-27,-19,10,50);
    ctx.fillRect(17,-19,10,50);

    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.roundRect(-22,-32,44,64,10);
    ctx.fill();

    ctx.fillStyle='#bceaff';
    ctx.fillRect(-15,-17,30,16);

    ctx.fillStyle='#fff7c2';
    ctx.fillRect(-16,23,10,5);
    ctx.fillRect(6,23,10,5);

    ctx.font='bold 15px sans-serif';
    ctx.textAlign='center';
    ctx.fillStyle='white';
    ctx.fillText(label,0,-43);

    ctx.restore();
  }

  const gap=raceGap();
  const offset=Math.abs(gap)<1?0:Math.sign(gap)*Math.min(90,26+Math.abs(gap)*2);
  const racers=[
    {lane:otherLane,y:325+offset,color:number===1?'#22d3ee':'#fb7185',
      label:names[number===1?1:0]},
    {lane,y:325-offset,color:number===1?'#fb7185':'#22d3ee',
      label:'TÚ · '+names[number-1]}
  ];

  racers.sort((first,second)=>first.y-second.y);
  racers.forEach((racer,index)=>{
    const perspective=(racer.y-158)/(h-158);
    const scale=.55+perspective*.55;
    const laneX=200+(racer.lane-1)*(30+(380/3-30)*perspective);
    const tieOffset=offset===0 && lane===otherLane ? (index===0?-24:24) : 0;
    car(laneX+tieOffset,racer.y,racer.color,racer.label,scale);
  });

  ctx.fillStyle='white';
  ctx.font='bold 16px sans-serif';
  ctx.fillText('TURBO RACING · ONLINE',10,25);

  animation=requestAnimationFrame(draw);
}


function update(detail){
  if(
    !detail||
    detail.game_type!=='racing'||
    detail.room_status!=='playing'
  ){
    if(isRaceFullscreen())exitRaceFullscreen();
    panel.hidden=true;
    setAccelerating(false);
    raceConnected=false;
    roomId=null;
    connectedRoom=null;
    if(raceChannel){
      const oldChannel=raceChannel;
      raceChannel=null;
      window.arenaOnlineSupabase?.removeChannel(oldChannel).catch(console.error);
    }

    if(animation)cancelAnimationFrame(animation);
    animation=0;
    return;
  }

  const nextId=detail.room_id;

  if(roomId!==nextId){
    roomId=nextId;
    lane=1;
    otherLane=1;
    frame=0;
    raceSpeed=0;
    raceTopSpeed=selectedRaceCar().speed;
    raceDistance=0;
    rivalSpeed=0;
    rivalDistance=0;
    lastSpeedSent=0;
    lastDistanceSent=0;
    lastSpeedTime=0;
    raceConnected=false;
    setAccelerating(false);
    speedDisplay.textContent='Velocidad: 0 km/h';
    panel.querySelector('#onlineRaceDistance').textContent='🏁 Distancia: 0 m';
    panel.querySelector('#onlineRivalDistance').textContent='🏎️ Rival: 0 m';
    panel.querySelector('#onlineRivalSpeed').textContent='Rival: 0 km/h';
    panel.querySelector('#onlineRaceLeader').textContent='🏁 Carrera en progreso';
  }

  number=Number(detail.player_number)||1;

  const ps=detail.players||[];

  names=[
    ps.find(p=>Number(p.player_number)===1)?.nickname||'Jugador 1',
    ps.find(p=>Number(p.player_number)===2)?.nickname||'Jugador 2'
  ];

  panel.querySelector('#onlineRaceNames').textContent=
    names[0]+' 🆚 '+names[1];

  panel.hidden=false;

  connectRaceRealtime();

  if(!animation)draw();
}

document.addEventListener(
  'arena:online-racing-session',
  e=>update(e.detail)
);

document.addEventListener('arena:section-change',e=>{
  if(e.detail?.section==='online'){
    if(!panel.hidden&&!animation)draw();
  }else if(animation){
    cancelAnimationFrame(animation);
    animation=0;
  }
});

})();
