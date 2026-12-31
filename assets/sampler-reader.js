// Only the public introduction is read. No sampler state, storage or workers.
(() => {
  'use strict';
  const base = document.currentScript.src;
  const button = document.getElementById('readIntro');
  const notice = document.getElementById('readNotice');
  const language = document.getElementById('lang');
  const labels = {
    en: ['Listen', 'Stop', 'The recording is unavailable.'],
    nl: ['Luister', 'Stop', 'De opname is niet beschikbaar.'],
    de: ['Anhören', 'Stopp', 'Die Aufnahme ist nicht verfügbar.'],
    fr: ['Écouter', 'Arrêter', 'L’enregistrement est indisponible.'],
    es: ['Escuchar', 'Detener', 'La grabación no está disponible.'],
    it: ['Ascolta', 'Interrompi', 'La registrazione non è disponibile.']
  };
  let playback;
  const words = () => labels[language.value];
  function finish(item, failed = false) {
    if (item !== playback) return;
    playback = null;
    button.textContent = words()[0];
    notice.textContent = failed ? words()[2] : '';
  }
  function stop() {
    const item = playback;
    finish(item);
    item?.pause();
  }
  function say() {
    if (playback) return stop();
    const lang = language.value;
    notice.textContent = '';
    button.textContent = words()[1];
    const item = playback = new Audio(new URL('neural/intro-' + lang + '.mp3?v=1b12428cfd', base).href);
    item.volume = 0.24;
    item.onended = () => finish(item);
    item.onerror = () => finish(item, true);
    item.play().catch(() => finish(item, true));
  }
  language.addEventListener('change', stop);
  window.addEventListener('pagehide', stop);
  button.addEventListener('click', say);
  stop();
  button.hidden = false;
})();
