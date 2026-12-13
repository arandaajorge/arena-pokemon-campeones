
(() => {
  'use strict';

  if (window.LiamcitoLocalPackEffects) return;

  const el = id => document.getElementById(id);

  const dialog = el('rewardDialog');
  const name = el('rewardName');
  const title = el('rewardTitle');

  if (!dialog || !name || !title) return;

  const art = document.createElement('div');
  art.hidden = true;
  art.setAttribute('aria-hidden','true');
  art.style.cssText='margin:14px auto;width:min(100%,220px);aspect-ratio:4/3;border:2px solid #facc15;border-radius:18px;background:radial-gradient(circle,#6d50b5,#20183e);font-size:clamp(60px,20vw,110px);place-items:center;box-shadow:0 0 24px #facc1544';
  title.after(art);
  let stage = null;
  let timer = null;
  let showing = false;

  function cleanup() {
    clearTimeout(timer);
    stage?.remove();
    stage = null;
    showing = false;
    art.hidden = true;
    art.style.display = 'none';

    name.hidden = false;

    const detail = el('rewardDetail');
    if (detail) detail.hidden = false;

    const button = dialog.querySelector('button');
    if (button) button.hidden = false;
  }

  dialog.addEventListener('close', cleanup);

  function animateLocalPack() {
    if (!dialog.open || showing) return;

    showing = true;

    const detail = el('rewardDetail');
    const button = dialog.querySelector('button');

    art.hidden = true;
    art.style.display = 'none';
    name.hidden = true;
    if (detail) detail.hidden = true;
    if (button) button.hidden = true;

    stage = document.createElement('div');
    stage.className = 'lg-pack-stage';
    stage.tabIndex = 0;
    stage.setAttribute('role', 'button');
    stage.setAttribute(
      'aria-label',
      'Toca el regalo para abrirlo'
    );

    stage.innerHTML = `
      <div class="lg-pack-envelope">🎁</div>
      <div class="lg-pack-hint">
        <span class="lg-pack-hand">👆</span>
        <strong>¡TOCA EL REGALO PARA ABRIRLO!</strong>
      </div>
    `;

    title.after(stage);

    let opened = false;

    function openGift() {
      if (opened) return;
      opened = true;

      stage.classList.add('burst');

      window.LiamcitoEffects?.particles(
        stage, '#facc15', 30
      );

      timer = setTimeout(() => {
        stage?.remove();
        stage = null;

        art.hidden = false;
        art.style.display = 'grid';
        name.hidden = false;
        if (detail) detail.hidden = false;

        name.style.animation =
          'reveal .6s ease-out';

        timer = setTimeout(() => {
          if (button) button.hidden = false;
          showing = false;
        }, 1000);
      }, 500);
    }

    stage.addEventListener('click', openGift);

    stage.addEventListener('keydown', event => {
      if (
        event.key === 'Enter' ||
        event.key === ' '
      ) {
        event.preventDefault();
        openGift();
      }
    });
  }

  // Solo se activa cuando la recompensa
  // corresponde a un sobre local.
  const originalPack = window.pack;

  if (typeof originalPack !== 'function') return;

    window.pack = function(index) {
    if (dialog.open || showing) return;
    cleanup();
    originalPack(index);

    // Animar únicamente si la compra generó
    // una recompensa nueva.
    if (
      dialog.open &&
      title.textContent.includes('¡Nueva carta!')
    ) {
      art.textContent = title.textContent.split('¡Nueva carta!')[0].trim() || '✨';
      animateLocalPack();
    }
  };
  window.LiamcitoLocalPackEffects = {
    animateLocalPack,
    cleanup
  };
})();
