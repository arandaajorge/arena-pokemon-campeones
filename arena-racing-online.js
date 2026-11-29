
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
<div id="onlineRaceSetup">
<label>Distancia <select id="onlineRaceLength"><option value="500">500 m</option><option value="1000" selected>1 km</option><option value="2000">2 km</option><option value="5000">5 km</option></select></label>
<label><input type="checkbox" id="onlineRaceTraffic" checked> Tráfico</label>
<button id="onlineRaceStart" type="button">Iniciar salida</button>
</div>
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
let matchId=null;
let checkpointKey=null;
let lastCheckpoint=0;


let accelerating=false;
let raceSpeed=0;
let raceDistance=0;

let rivalDistance=0;

let rivalSpeed=0;
let raceConnected=false;
let config=null, rivalReady=false, startAt=0, finishTime=null, rivalFinish=null;
let lastStateSent=0, lastPeerAt=0;
const setup=panel.querySelector('#onlineRaceSetup');
const startButton=panel.querySelector('#onlineRaceStart');
const lengths=[500,1000,2000,5000];
const notice=panel.querySelector('#onlineRaceNotice');
let hitCars=new Set();
function saveCheckpoint(){
  if(!checkpointKey||!config)return;
  try{sessionStorage.setItem(checkpointKey,JSON.stringify({config,startAt,lane,raceDistance,finishTime,hitCars:[...hitCars]}));}
  catch(error){console.warn('No se pudo guardar la recuperación local',error);}
}
function restoreCheckpoint(){
  if(!checkpointKey)return;
  try{
    const data=JSON.parse(sessionStorage.getItem(checkpointKey)||'null');
    if(!data||!lengths.includes(data.config?.length)||typeof data.config.traffic!=='boolean'||!Number.isFinite(data.startAt))return;
    if(!Number.isFinite(data.raceDistance)||data.raceDistance<0||data.raceDistance>data.config.length)return;
    config=data.config;
    startAt=data.startAt;
    lane=[0,1,2].includes(data.lane)?data.lane:1;
    raceDistance=data.raceDistance;
    finishTime=raceDistance===config.length&&Number.isFinite(data.finishTime)&&data.finishTime>=0?data.finishTime:null;
    hitCars=new Set(Array.isArray(data.hitCars)?data.hitCars.filter(Number.isInteger):[]);
    notice.textContent='Partida local recuperada · esperando al rival';
  }catch(error){console.warn('No se pudo recuperar la partida local',error);}
}
window.addEventListener('pagehide',saveCheckpoint);
function obstacles(distance, length){
  const cars=[];
  for(let i=Math.max(0,Math.floor((distance-160)/85)); i*85+100<=Math.min(length-15,distance+180);i++){
    const pos=100+i*85;
    if(pos>=distance-15) cars.push({id:i,pos,lane:(Math.imul(i+1,2654435761)>>>0)%3});
  }
  return cars;
}
function peerOnline(){return rivalReady&&Date.now()-lastPeerAt<=3000;}
function activeRace(){return raceConnected&&peerOnline()&&config&&startAt&&Date.now()>=startAt&&finishTime===null;}
function transmit(event,payload){
  if(raceConnected&&raceChannel)raceChannel.send({type:'broadcast',event,payload:{...payload,player_number:number,match_id:matchId}}).catch(console.error);
}
startButton.addEventListener('click',()=>{
  if(number!==1||!raceConnected||!rivalReady||Date.now()-lastPeerAt>3000||config)return;
  const length=Number(panel.querySelector('#onlineRaceLength').value);
  if(!lengths.includes(length))return;
  config={length,traffic:panel.querySelector('#onlineRaceTraffic').checked};
  startAt=Date.now()+5000;
  setup.hidden=true;
  saveCheckpoint();
  transmit('race_config',{...config,startAt});
});
function refreshSetup(){
  setup.hidden=!!config||number!==1;
  startButton.disabled=!raceConnected||!rivalReady||Date.now()-lastPeerAt>3000||!!config;
}

let speedFrame=0;
let lastSpeedTime=0;


const accelerateButton=panel.querySelector('#onlineRaceAccelerate');
  accelerateButton.style.touchAction='none';
accelerateButton.style.userSelect='none';
const speedDisplay=panel.querySelector('#onlineRaceSpeed');

function setAccelerating(value){
  accelerating=Boolean(value)&&!panel.hidden&&activeRace();
  accelerateButton.textContent=accelerating
    ?'🔥 ACELERANDO...'
    :'🔥 MANTENER PARA ACELERAR';
}



let activePointer=null;

accelerateButton.addEventListener('pointerdown',e=>{
  if(panel.hidden || activePointer!==null || !activeRace())return;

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

function updateRaceLeader(){
  const leader=panel.querySelector('#onlineRaceLeader');

  if(finishTime!==null&&rivalFinish!==null){
    const tie=Math.abs(finishTime-rivalFinish)<30;
    const won=finishTime<rivalFinish;
    leader.textContent=tie?'🤝 Empate':won?'🏆 ¡Ganaste!':'🏁 Ganó '+names[number===1?1:0];
    const format=ms=>(ms/1000).toFixed(2)+' s';
    notice.textContent='Resultado local: Tú '+format(finishTime)+' · Rival '+format(rivalFinish);
    return;
  }
  if(!raceConnected){leader.textContent='Conectando…';return;}
  if(!peerOnline()){leader.textContent='⏸ Esperando al rival';return;}
  if(finishTime!==null){leader.textContent='🏁 Meta completada · esperando rival';return;}
  if(rivalFinish!==null){leader.textContent='🏁 Rival en meta · termina tu carrera';return;}
  if(!config){leader.textContent='Esperando configuración';return;}
  if(Date.now()<startAt){leader.textContent='Salida en '+Math.ceil((startAt-Date.now())/1000);return;}
  if(Math.abs(raceDistance-rivalDistance)<1){
    leader.textContent='🤝 ¡Van empatados!';
  }else if(raceDistance>rivalDistance){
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

    if(activeRace()){
      const previous=raceDistance;
      raceSpeed=Math.max(0,Math.min(180,raceSpeed+(accelerating?35:-24)*dt));
      raceDistance=Math.min(config.length,raceDistance+raceSpeed/3.6*dt);
      if(config.traffic){
        for(const car of obstacles(previous,config.length)){
          if(car.lane===lane&&!hitCars.has(car.id)&&previous<=car.pos+3&&raceDistance>=car.pos-3){
            hitCars.add(car.id);
            raceSpeed*=0.35;
            notice.textContent='⚠️ Choque con tráfico: velocidad reducida';
          }
        }
      }
      if(raceDistance>=config.length){finishTime=Date.now()-startAt;stopAccelerating();raceSpeed=0;saveCheckpoint();}
    }else{raceSpeed=0;if(accelerating||activePointer!==null)stopAccelerating();}
    panel.querySelector('#onlineRaceDistance').textContent='🏁 '+Math.floor(raceDistance)+' / '+(config?.length||'—')+' m';
    speedDisplay.textContent='Velocidad: '+Math.round(raceSpeed)+' km/h';
    updateRaceLeader();
    if(time-lastCheckpoint>=1000){lastCheckpoint=time;saveCheckpoint();}
    if(time-lastStateSent>=200){
      lastStateSent=time;
      transmit('race_state',{lane,speed:raceSpeed,distance:raceDistance,finishTime});
      if(number===1&&config)transmit('race_config',{...config,startAt});
      refreshSetup();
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

  if(connectedRoom===roomId+':'+matchId && raceChannel)return;
  raceConnected=false;

  if(raceChannel){
    await db.removeChannel(raceChannel);
    raceChannel=null;
  }

  connectedRoom=roomId+':'+matchId;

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

  channel.on('broadcast',{event:'race_config'},({payload})=>{
    if(roomId!==currentRoom||raceChannel!==channel||payload?.match_id!==matchId||number!==2||Number(payload?.player_number)!==1||config)return;
    if(!lengths.includes(payload.length)||typeof payload.traffic!=='boolean'||!Number.isFinite(payload.startAt))return;
    config={length:payload.length,traffic:payload.traffic};
    startAt=payload.startAt;
    saveCheckpoint();
    refreshSetup();
    notice.textContent='Meta: '+config.length+' m · Tráfico '+(config.traffic?'activado':'desactivado');
  });
  channel.on('broadcast',{event:'race_state'},({payload})=>{
    if(roomId!==currentRoom||raceChannel!==channel||payload?.match_id!==matchId||Number(payload?.player_number)!==(number===1?2:1))return;
    rivalReady=true;
    lastPeerAt=Date.now();
    if(!config)return;
    if(Number.isInteger(payload.lane)&&payload.lane>=0&&payload.lane<=2)otherLane=payload.lane;
    if(Number.isFinite(payload.distance)&&payload.distance>=0&&payload.distance<=config.length)rivalDistance=Math.max(rivalDistance,payload.distance);
    if(Number.isFinite(payload.speed)&&payload.speed>=0&&payload.speed<=180)rivalSpeed=payload.speed;
    if(rivalFinish===null&&payload.distance===config.length&&Number.isFinite(payload.finishTime)&&payload.finishTime>=0)rivalFinish=payload.finishTime;
    panel.querySelector('#onlineRivalDistance').textContent='🏎️ Rival: '+Math.floor(rivalDistance)+' m';
    panel.querySelector('#onlineRivalSpeed').textContent='Rival: '+Math.round(rivalSpeed)+' km/h';
    updateRaceLeader();
  });

  channel.subscribe((state,err)=>{
    if(roomId!==currentRoom || raceChannel!==channel)return;
    if(state==='SUBSCRIBED'){
      raceConnected=true;
      console.log('🏁 Carrera conectada en tiempo real');
      panel.querySelector('#onlineRaceNotice').textContent=
        '🟢 Conexión online activa';
    }

    if(state==='CHANNEL_ERROR' || state==='TIMED_OUT' || state==='CLOSED'){
      raceConnected=false;
      console.error('Error Realtime:',err);
      panel.querySelector('#onlineRaceNotice').textContent=
        '⚠️ No se pudo conectar la carrera online';
    }
  });
}

function move(delta){
  if(panel.hidden)return;

  if(!activeRace())return;
  lane=Math.max(0,Math.min(2,lane+delta));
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
  ctx.lineDashOffset=-(raceDistance*2)%42;

  for(let i=1;i<3;i++){
    ctx.beginPath();
    ctx.moveTo(155+i*30,158);
    ctx.lineTo(10+i*(380/3),h);
    ctx.stroke();
  }

  ctx.setLineDash([]);

  function car(x,y,color,label){
    ctx.save();
    ctx.translate(x,y);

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

  if(config?.traffic){
    for(const vehicle of obstacles(raceDistance,config.length).reverse()){
      const gap=vehicle.pos-raceDistance;
      if(gap<0||gap>180)continue;
      const scale=1-gap/220;
      const y=380-gap*1.15;
      const x=200+(vehicle.lane-1)*125*scale;
      ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);car(0,0,'#f59e0b','');ctx.restore();
    }
  }
  const myX=75+lane*125;

  car(
    75+otherLane*125,
    255,
    number===1?'#22d3ee':'#fb7185',
    names[number===1?1:0]
  );

  car(
    myX,
    380,
    number===1?'#fb7185':'#22d3ee',
    'TÚ · '+names[number-1]
  );

  ctx.fillStyle='white';
  ctx.font='bold 16px sans-serif';
  ctx.fillText('TURBO RACING · ONLINE',10,25);

  animation=requestAnimationFrame(draw);
}


function update(detail){
  if(
    !detail||
    detail.game_type!=='racing'||
    detail.room_status!=='playing'||!detail.match_id||![1,2].includes(Number(detail.player_number))
  ){
    if(isRaceFullscreen())exitRaceFullscreen();
    panel.hidden=true;
    stopAccelerating();
    raceConnected=false;
    saveCheckpoint();
    roomId=null;
    matchId=null;
    checkpointKey=null;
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

  const nextMatch=detail.match_id;
  const nextNumber=Number(detail.player_number);
  if(roomId!==nextId||matchId!==nextMatch||number!==nextNumber){
    saveCheckpoint();
    roomId=nextId;
    matchId=nextMatch;
    number=nextNumber;
    checkpointKey='liamcito:racing:v1:'+matchId+':'+number;
    lastCheckpoint=0;
    config=null;startAt=0;finishTime=null;rivalFinish=null;lastStateSent=0;lastPeerAt=0;rivalReady=false;hitCars=new Set();
    lane=1;
    otherLane=1;
    frame=0;
    raceSpeed=0;
    raceDistance=0;
    rivalSpeed=0;
    rivalDistance=0;
    lastSpeedTime=0;
    raceConnected=false;
    stopAccelerating();
    speedDisplay.textContent='Velocidad: 0 km/h';
    panel.querySelector('#onlineRaceDistance').textContent='🏁 Distancia: 0 m';
    panel.querySelector('#onlineRivalDistance').textContent='🏎️ Rival: 0 m';
    panel.querySelector('#onlineRivalSpeed').textContent='Rival: 0 km/h';
    panel.querySelector('#onlineRaceLeader').textContent='🏁 Carrera en progreso';
    restoreCheckpoint();
  }

  number=Number(detail.player_number);
  if(number!==1&&number!==2){panel.hidden=true;return;}
  refreshSetup();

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
    saveCheckpoint();
    stopAccelerating();
    cancelAnimationFrame(animation);
    animation=0;
  }
});

})();
