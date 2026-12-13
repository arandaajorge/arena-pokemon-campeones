
(() => {
  'use strict';

  const el = id => document.getElementById(id);

  const root = el('racing');

  if (!root || el('trMenu')) return;

  const canvas = el('raceCanvas');
  const modeSelect = el('raceMode');
  const finish = el('raceFinish');

  const driving = root.querySelector(
    '.race-driving'
  );

  const startActions = root.querySelector(
    '.race-actions'
  );

  const finishActions = root.querySelector(
    '.race-top-actions'
  );

  if (
    !canvas ||
    !modeSelect ||
    !finish ||
    !driving ||
    !startActions ||
    !finishActions
  ) return;

  function node(tag,text,cls) {
    const n = document.createElement(tag);

    if (text != null) n.textContent = text;

    if (cls) n.className = cls;

    return n;
  }

  const title = root.querySelector('h2');

  const stats = el('raceStats');

  const garageItems = el('garageItems');

  const garageTitle = root.querySelector('h3');

  const modeLabel = modeSelect.closest('label');

  const champ = el('champControls');

  const armorText = el('armorText');

  const armorBar = el('armorBar').parentElement;

  const message = el('raceMsg');

  const oldTop = el('raceTop');

  const oldHud = el('raceHud');

  const keyboard = Array.from(
    root.querySelectorAll('p')
  ).find(p =>
    p.textContent.startsWith('Teclado:')
  );

  const back = Array.from(
    root.querySelectorAll('button')
  ).find(b =>
    b.textContent.includes('Volver a minijuegos')
  );

  let tab = 'race';

  const menu = node('div',null,'tr-menu');

  menu.id = 'trMenu';

  const raceTab = node(
    'button','🏁 Carreras'
  );

  const garageTab = node(
    'button','🔧 Garaje'
  );

  raceTab.type = 'button';
  garageTab.type = 'button';

  menu.append(raceTab,garageTab);

  const configuration = node(
    'div',null,'tr-configuration'
  );

  configuration.append(
    modeLabel,
    champ
  );

  const garage = node(
    'div',null,'tr-garage'
  );

  if (garageTitle) garage.append(garageTitle);

  garage.append(garageItems);

  const customizations = node(
    'div',null,'tr-customizations'
  );

  for (const id of [
    'paint',
    'wing',
    'neon',
    'neonColor'
  ]) {
    const input = el(id);

    const label = input?.closest('label');

    if (label) customizations.append(label);
  }

  const preview = node('figure', null, 'tr-car-preview');
  const previewCanvas = createCarCanvas();
  const previewLabel = node('figcaption');
  const previewTurbo = node('button', 'Ver nitro');
  previewTurbo.type = 'button';
  previewTurbo.setAttribute('aria-pressed', 'false');
  preview.append(previewCanvas, previewLabel, previewTurbo);
  garage.append(customizations, preview);

  let showPreviewTurbo = false;

  function createCarCanvas() {
    const surface = node('canvas');
    surface.width = 320;
    surface.height = 156;
    surface.setAttribute('aria-hidden', 'true');
    return surface;
  }

  function paintCar(surface, model, options, boost = false) {
    const context = surface.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, surface.width, surface.height);
    drawPlayerCar(context, 160, 100, 2.15, model, options, boost);
  }

  function renderPreview() {
    const model = selectedRaceCar();
    previewLabel.textContent = `${model.name} equipado · ${model.speed} km/h`;
    paintCar(previewCanvas, model, {
      ...car,
      color: el('paint').value,
      wing: el('wing').checked,
      neon: el('neon').checked,
      neonColor: el('neonColor').value
    }, showPreviewTurbo);
  }

  previewTurbo.onclick = () => {
    showPreviewTurbo = !showPreviewTurbo;
    previewTurbo.setAttribute('aria-pressed', String(showPreviewTurbo));
    renderPreview();
  };
  customizations.addEventListener('input', renderPreview);
  customizations.addEventListener('change', renderPreview);
  garageItems.addEventListener('click', renderPreview);


  const shop = node('section', null, 'tr-car-shop');
  const shopHeading = node('h3', 'Tienda de carros');
  const shopBalance = node('p');
  const shopStatus = node('p');
  shopStatus.setAttribute('role', 'status');
  const shopItems = node('div', null, 'tr-car-items');
  shop.append(shopHeading, shopBalance, shopItems, shopStatus);
  garage.append(shop);

  function renderCarShop() {
    const selected = selectedRaceCar();
    renderPreview();
    shopBalance.textContent = `Monedas de Liamcito GameStore: ${state.coins}`;
    shopItems.replaceChildren(...raceCars.map(model => {
      const owned = model.price === 0 || car.ownedCars.includes(model.id);
      const item = node('div');
      const thumbnail = createCarCanvas();
      const colors = {starter:'#278bbc', street:'#f39c36', track:'#7c66fa', super:'#ef4444'};
      paintCar(thumbnail, model, {color:colors[model.id], tires:0});
      item.append(thumbnail);
      item.append(node('strong', `${model.name} · ${model.speed} km/h`));

      const button = node('button', model.id === selected.id ? 'Equipado' :
        owned ? 'Equipar' : `Comprar · ${model.price} 🪙`);
      button.type = 'button';
      button.disabled = model.id === selected.id;
      button.onclick = () => {
        if (isRunning()) return;
        if (!owned) {
          if (state.coins < model.price) {
            shopStatus.textContent = 'Te faltan monedas para este carro.';
            return;
          }
          state.coins -= model.price;
          car.ownedCars.push(model.id);
        }
        car.selectedCar = model.id;
        save();
        renderCarShop();
        shopStatus.textContent = `Carro equipado: ${model.name}.`;
      };
      item.append(button);
      return item;
    }));
  }


  const hud = node(
    'div',null,'tr-hud'
  );

  function stat(label,value) {

    const box = node(
      'div',null,'tr-stat'
    );

    box.append(node('small',label));

    const number = node(
      'strong',value
    );

    box.append(number);

    hud.append(box);

    return number;
  }

  const speedValue = stat(
    'VELOCIDAD','0 km/h'
  );

  const distanceValue = stat(
    'DISTANCIA','0.00 km'
  );

  const livesValue = stat(
    'VIDAS','❤️ 3/3'
  );

  const scenario = node(
    'div',
    'Preparando pista',
    'tr-scenario'
  );

  const armor = node(
    'div',null,'tr-armor'
  );

  armor.append(armorText,armorBar);

  const playArea = node(
    'div',null,'tr-play-area'
  );

  const controlArea = node(
    'div',null,'tr-control-area'
  );

  controlArea.append(
    driving,
    finishActions
  );

  const stage = node('div',null,'tr-immersive-stage');
  stage.setAttribute('aria-label','Pista de Turbo Racing local');
  const fullscreen = node('button','⛶ Pantalla completa','tr-fullscreen');
  fullscreen.type='button';
  const goalBar = el('goalBar')?.parentElement;
  if(goalBar) { goalBar.classList.add('tr-goal'); goalBar.hidden=true; }
  playArea.append(canvas,controlArea);
  stage.append(hud,scenario,armor);
  if(goalBar) stage.append(goalBar);
  stage.append(playArea,startActions,fullscreen,message);
  function immersive(){return document.fullscreenElement===stage||stage.classList.contains('tr-fullscreen-fallback');}
  function updateFullscreen(){fullscreen.textContent=immersive()?'✕ Salir de pantalla completa':'⛶ Pantalla completa';fullscreen.setAttribute('aria-pressed',String(immersive()));}
  async function exitFullscreen(){
    stage.classList.remove('tr-fullscreen-fallback');
    document.body.classList.remove('tr-immersive-body');
    if(document.fullscreenElement===stage){try{await document.exitFullscreen();}catch(error){console.warn(error);}}
    updateFullscreen();
  }
  fullscreen.onclick=async()=>{
    if(immersive()){await exitFullscreen();return;}
    try{
      if(!stage.requestFullscreen)throw Error('Fullscreen no disponible');
      await stage.requestFullscreen();
    }catch(error){
      stage.classList.add('tr-fullscreen-fallback');
      document.body.classList.add('tr-immersive-body');
    }
    updateFullscreen();
  };
  document.addEventListener('fullscreenchange',updateFullscreen);
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&stage.classList.contains('tr-fullscreen-fallback'))exitFullscreen();});
  updateFullscreen();

  const raceView = node(
    'div',null,'tr-race-view'
  );

  raceView.append(
    configuration,
    stage
  );

  if (keyboard) {
    keyboard.classList.add('tr-keyboard');
    raceView.append(keyboard);
  }

  /*
    Reutilizamos los nodos originales.
    Conservamos sus eventos, identificadores
    y referencias al motor de carreras.
  */

  root.replaceChildren(
    title,
    stats,
    menu,
    raceView,
    garage,
    oldTop,
    oldHud
  );

  if (back) {
    back.hidden = true;
    root.append(back);
  }

  function isRunning() {
    return !finish.disabled;
  }

  function renderLayout() {

    const active = isRunning();

    root.classList.toggle(
      'tr-running',active
    );

    if (active) tab = 'race';
    if(goalBar)goalBar.hidden=modeSelect.value!=='championship';

    raceView.hidden = tab !== 'race';

    garage.hidden =
      active || tab !== 'garage';

    driving.hidden = !active;

    finishActions.hidden = !active;

    raceTab.classList.toggle(
      'selected',tab === 'race'
    );

    garageTab.classList.toggle(
      'selected',tab === 'garage'
    );

    raceTab.setAttribute(
      'aria-pressed',
      String(tab === 'race')
    );

    garageTab.setAttribute(
      'aria-pressed',
      String(tab === 'garage')
    );
  }

  raceTab.onclick = () => {
    tab = 'race';
    renderLayout();
  };

  garageTab.onclick = () => {
    if (isRunning()) return;

    tab = 'garage';
    shopStatus.textContent = '';
    renderCarShop();

    renderLayout();
  };

  function updateHud() {

    if (root.classList.contains('hidden')) {
      return;
    }

    const top = oldTop.textContent || '';

    const current = oldHud.textContent || '';

    const distance = top.match(
      /([\d.]+)\s*km/
    );

    const lives = top.match(
      /(\d+)\s*\/\s*3/
    );

    const speed = current.match(
      /(\d+)\s*km\/h/
    );

    const bonus = top.match(
      /🪙\s*(\d+)/
    );

    distanceValue.textContent =
      (distance?.[1] || '0.00')+' km';

    livesValue.textContent =
      '❤️ '+(lives?.[1] || '3')+'/3';

    speedValue.textContent =
      (speed?.[1] || '0')+' km/h';

    const nitroActive =
      current.includes('Nitro activo');

    const nitroButton =
      driving.children[1];

    nitroButton.classList.toggle(
      'tr-nitro-active',
      nitroActive
    );

    const nitroLabel =
      nitroButton.querySelector('small');

    if (nitroLabel) {
      nitroLabel.textContent =
        nitroActive
          ?'Nitro activo'
          :'Nitro listo';
    }

    const location =
      modeSelect.value === 'championship'
        ? (
          el('raceStage').selectedOptions[0]
            ?.textContent || 'Campeonato'
        )
        : (
          current.split(' · ')[0]
          || 'Infinito'
        );

    scenario.textContent =
      location+
      ' · 🪙 '+(bonus?.[1] || '0');
  }

  /*
    Observamos el estado de carrera sin
    modificar las funciones originales.
  */

  const observer = new MutationObserver(
    () => {
      renderLayout();
      updateHud();
    }
  );

  observer.observe(finish,{
    attributes:true,
    attributeFilter:['disabled']
  });

  document.addEventListener(
    'arena:section-change',
    event => {

      if (event.detail?.section !== 'racing') {
        if(immersive())exitFullscreen();
        return;
      }

      tab = 'race';

      renderLayout();
      updateHud();
    }
  );

  modeSelect.addEventListener(
    'change',()=>{renderLayout();updateHud();}
  );

  el('raceStage').addEventListener(
    'change',updateHud
  );

  /*
    Actualizamos el HUD a 10 Hz.
    El motor conserva su frecuencia original.
  */

  setInterval(updateHud,100);

  renderLayout();
  updateHud();

  console.info(
    'Turbo Racing V5 · Interfaz móvil cargada'
  );

})();
