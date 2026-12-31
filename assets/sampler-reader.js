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
    de: ['Anhören', 'Stopp', 'Keine lokale deutsche Stimme verfügbar.'],
    fr: ['Écouter', 'Arrêter', 'Aucune voix française locale disponible.'],
    es: ['Escuchar', 'Detener', 'No hay una voz local en español.'],
    it: ['Ascolta', 'Interrompi', 'Nessuna voce italiana locale disponibile.']
  };
  const synth = window.speechSynthesis;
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
    if (item instanceof Audio) item.pause();
    else if (item) synth.cancel();
  }
  const voice = () => synth?.getVoices().find(v => v.localService &&
    v.lang.toLowerCase().split(/[-_]/)[0] === language.value);
  function say() {
    if (playback) return stop();
    const lang = language.value;
    notice.textContent = '';
    button.textContent = words()[1];
    if (lang === 'en' || lang === 'nl') {
      const item = playback = new Audio(new URL('neural/intro-' + lang + '.mp3', base).href);
      item.volume = 0.24;
      item.onended = () => finish(item);
      item.onerror = () => finish(item, true);
      item.play().catch(() => finish(item, true));
      return;
    }
    const selected = voice();
    if (!selected || !window.SpeechSynthesisUtterance) return finish(playback, true);
    const text = [...document.querySelectorAll('.hero [data-say]')].map(p => p.textContent).join(' ');
    const item = playback = new SpeechSynthesisUtterance(text);
    item.voice = selected;
    item.lang = selected.lang;
    item.volume = 0.24;
    item.onend = () => finish(item);
    item.onerror = () => finish(item, true);
    synth.speak(item);
  }
  synth?.addEventListener('voiceschanged', () => { if (voice()) notice.textContent = ''; });
  language.addEventListener('change', stop);
  window.addEventListener('pagehide', stop);
  button.addEventListener('click', say);
  stop();
  button.hidden = false;
})();
