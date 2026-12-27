/* One music player for the catalogue and the reader. Links still open local files without JS. */
(() => {
  'use strict';
  function connect() {
    const section = document.getElementById('recordings');
    const dock = document.querySelector('.tam-music');
    if (!section || !dock) return;
    const get = selector => section.querySelector(selector);
    const remote = key => dock.querySelector('.tam-music-' + key);
    const playlist = [...dock.querySelectorAll('ol li button')];
    const links = [...section.querySelectorAll('.mc-track')];
    const player = remote('toggle'), volume = remote('volume');
    if (!player || !volume || !playlist.length || playlist.length !== links.length) return;
    const deck = get('.mc-deck'), primary = get('.mc-main');
    const progress = get('.mc-seek'), level = get('.mc-volume');
    const [play, pause] = [...get('.mc-words').children].map(node => node.textContent);
    const isCurrent = node => node.getAttribute('aria-current') === 'true';
    const pressed = node => node.getAttribute('aria-pressed') === 'true';
    const notice = remote('notice');
    const status = document.createElement('p');
    status.className = 'mc-status';
    status.setAttribute('role','status');
    deck.appendChild(status);
    if (notice) new MutationObserver(() => {
      status.textContent = notice.textContent;
    }).observe(notice, {childList:true, characterData:true, subtree:true});
    const audio = () => window.tamPages?.music?.element() || dock.querySelector('audio');
    const timecode = time => Math.floor(time / 60) + ':' + String(Math.floor(time % 60)).padStart(2, '0');
    // The original playlist places focus back on its trigger. Retain the visitor's place here.
    function activate(target, origin) {
      target.click();
      origin.focus({preventScroll: true});
    }
    const rows = links.map((link, index) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = link.className;
      row.append(...link.childNodes);
      row.addEventListener('click', () => {
        if (isCurrent(playlist[index])) player.click();
        else activate(playlist[index], row);
      });
      link.replaceWith(row);
      return row;
    });
    let selected = -1;
    function clock() {
      const track = audio();
      const ready = track && !track.error && track.readyState > 0 && Number.isFinite(track.duration) && track.duration > 0;
      const elapsed = ready ? track.currentTime : 0;
      progress.disabled = !ready;
      progress.max = ready ? String(Math.ceil(track.duration)) : '1';
      progress.value = String(Math.floor(elapsed));
      get('.mc-elapsed').textContent = timecode(elapsed);
      if (selected < 0) return;
      const total = rows[selected].querySelector('.mc-length').textContent;
      get('.mc-end').textContent = total;
      progress.setAttribute('aria-valuetext', timecode(elapsed) + ' / ' + total);
    }
    function syncLevel() {
      level.value = String(Math.round(Number(volume.value) * 100));
      level.setAttribute('aria-valuetext', Math.round(Number(level.value) / Number(level.max) * 100) + '%');
    }
    function sync() {
      const index = playlist.findIndex(isCurrent);
      if (index < 0) return;
      const on = pressed(player);
      const current = rows[index];
      const title = current.querySelector('.mc-piece').textContent;
      if (selected !== index) {
        selected = index;
        get('.mc-title').textContent = title;
        get('.mc-current small').textContent = current.querySelector('small').textContent;
        get('.mc-index').textContent = String(index + 1).padStart(2, '0') + ' / ' + rows.length;
      }
      primary.classList.toggle('mc-running', on);
      primary.setAttribute('aria-label', (on ? pause : play) + ' · ' + title);
      primary.setAttribute('aria-pressed', String(on));
      for (const [i, row] of rows.entries()) {
        const playing = i === index && on;
        row.classList.toggle('mc-running', playing);
        row.setAttribute('aria-current', String(i === index));
        row.setAttribute('aria-label', [playing ? pause : play, row.querySelector('.mc-piece').textContent,
          row.querySelector('small').textContent, row.querySelector('.mc-length').textContent].join(' · '));
      }
      syncLevel();
      clock();
    }
    get('.mc-back').addEventListener('click', () => remote('prev').click());
    get('.mc-forward').addEventListener('click', () => remote('next').click());
    primary.addEventListener('click', () => player.click());
    progress.addEventListener('input', () => {
      const track = audio();
      if (track && !progress.disabled) {
        track.currentTime = Math.min(track.duration, Number(progress.value));
        clock();
      }
    });
    level.addEventListener('input', () => {
      volume.value = String(Number(level.value) / 100);
      volume.dispatchEvent(new Event('input', {bubbles:true}));
    });
    volume.addEventListener('input', syncLevel);
    // The audio element is created only on first play. Capture its non-bubbling events.
    for (const name of ['loadedmetadata','timeupdate','durationchange','emptied','seeked','error']) {
      if (window.tamPages?.music) window.tamPages.on(document.body,name,clock,true);
      else dock.addEventListener(name,clock,true);
    }
    new MutationObserver(sync).observe(dock, {subtree:true, attributes:true, attributeFilter:['aria-current','aria-pressed']});
    sync();
    deck.hidden = false;
    section.classList.add('mc-ready');
    // An edition with an asynchronous dictionary may finish layout after fragment navigation.
    const dest = document.getElementById(location.hash.slice(1));
    if (dest && section.contains(dest)) requestAnimationFrame(() => dest.scrollIntoView({block:dest.matches('li') ? 'center' : 'start'}));
  }
  if (window.readingReady) window.readingReady.then(connect);
  else connect();
})();
