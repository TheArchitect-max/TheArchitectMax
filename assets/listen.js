;(()=>{
const readerURL=document.currentScript?.src;
const site=window.tamPages;
function reader(){
const on=site?.on || ((target,...args)=>target.addEventListener(...args));
const listenNow=()=>{
/* Playback uses visible editorial text only. Optional voices must be local. */
(() => {
  'use strict';
  const player = document.querySelector('[data-player]');
  if (!player) return;
  const nl = document.documentElement.lang.toLowerCase().startsWith('nl');
  const t = (en, dutch) => nl ? dutch : (window.readWord?window.readWord(en):en);
  // Keep the existing transports and their keyboard shortcuts together in the masthead.
  const mast = document.querySelector('header#top .bar');
  const audioBar = document.createElement('div');
  audioBar.className = 'header-media';
  let expanded = null;
  function collapse(restore = false) {
    if (!expanded) return;
    const {trigger,panel} = expanded;
    expanded = null;
    panel.hidden = true;
    trigger.setAttribute('aria-expanded','false');
    if (restore) trigger.focus({preventScroll:true});
  }
  function mountTransport(id,label,options,inner,path) {
    const group = document.createElement('div'), panel = document.createElement('div');
    group.className = 'media-group media-'+id;
    const key = document.createElement('button'), trigger = document.createElement('button');
    key.type = trigger.type = 'button';
    key.className = 'media-key'; trigger.className = 'media-more';
    key.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg><svg class="media-pause" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M5 4h5v16H5zm9 0h5v16h-5z"/></svg>';
    key.append(label);
    trigger.title = options;
    trigger.setAttribute('aria-label',options);
    trigger.innerHTML = '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m3 6 5 5 5-5"/></svg>';
    panel.className = 'media-popup'; panel.id = 'media-'+id; panel.hidden = true;
    trigger.setAttribute('aria-controls',panel.id);
    trigger.setAttribute('aria-expanded','false');
    group.append(key,trigger,panel);
    panel.append(inner);
    audioBar.append(group);
    function open() {
      if (!panel.hidden) return;
      collapse();
      const menu=mast.querySelector('.allmenu');
      if (menu && !mast.closest('.portal-home')) menu.open=false;
      expanded={trigger,panel,group};
      panel.hidden=false;
      trigger.setAttribute('aria-expanded','true');
    }
    trigger.addEventListener('click',()=>panel.hidden?open():collapse());
    function state(on,description) {
      key.setAttribute('aria-pressed',String(on));
      key.title=description;
      key.setAttribute('aria-label',description.startsWith(label) ? description : label+' · '+description);
    }
    return {key,open,state,panel};
  }
  function dismiss(e) { if (expanded && !expanded.group.contains(e.target)) collapse(); }
  if(mast) {
    mast.querySelector('.tools').before(audioBar);
    on(document,'click',dismiss);
    on(document,'focusin',dismiss);
    on(document,'keydown',e=>{ if (e.key==='Escape' && expanded) collapse(true); });
    on(window,'pagehide',()=>collapse());
  }
  // Music and speech have separate, language-independent preferences.
  const levelLabels = ({
    nl:['Muziekvolume','Stemvolume','Muziek dempen','Muziek weer hoorbaar maken','Stem dempen','Stem weer hoorbaar maken'],
    de:['Musiklautstärke','Sprachlautstärke','Musik stummschalten','Musik wieder einschalten','Stimme stummschalten','Stimme wieder einschalten'],
    fr:['Volume de la musique','Volume de la voix','Couper la musique','Rétablir la musique','Couper la voix','Rétablir la voix'],
    es:['Volumen de la música','Volumen de la voz','Silenciar música','Activar sonido de la música','Silenciar voz','Activar sonido de la voz'],
    it:['Volume della musica','Volume della voce','Disattiva audio della musica','Riattiva audio della musica','Disattiva audio della voce','Riattiva audio della voce']
  })[document.documentElement.lang.slice(0,2)] ||
    ['Music volume','Voice volume','Mute music','Unmute music','Mute voice','Unmute voice'];
  function storedLevel(key,fallback,max=1) {
    try {
      const v = localStorage.getItem(key);
      if (v?.trim() && +v >= 0 && +v <= max) return +v;
    } catch {}
    return fallback;
  }
  function saveLevel(key,value) {
    try { localStorage.setItem(key,String(value)); } catch {}
  }
  function levelControl(dock,channel,initial,change,commit) {
    if (!dock) return;
    const voice = channel === 'speech';
    const name = levelLabels[voice ? 1 : 0];
    const key = 'TAM.level.v1.'+channel+'.last';
    let previous = storedLevel(key,initial,100) || initial;
    const strip = document.createElement('div');
    strip.className = 'media-level';
    strip.innerHTML =
      '<button class="level-mute" type="button"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+
      '<path d="M3 9h4l5-4v14l-5-4H3z"/><path class="waves" d="M16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/><path class="silent" d="m16 9 6 6m0-6-6 6"/></svg></button>'+
      '<input type="range" min="0" max="100" step="'+(voice ? 1 : 2)+'"><span aria-hidden="true"></span>';
    const [mute,range,value] = strip.children;
    range.setAttribute('aria-label',name);
    dock.panel.before(strip);
    function show(percent) {
      range.value = String(percent);
      const n = Number(range.value);
      if (n && n !== previous) {
        previous = n;
        saveLevel(key,n);
      }
      value.textContent = n+'%';
      range.style.setProperty('--level',value.textContent);
      range.setAttribute('aria-valuetext',value.textContent);
      range.title = name+' · '+value.textContent;
      mute.title = levelLabels[(voice ? 4 : 2)+(n ? 0 : 1)];
      mute.setAttribute('aria-label',mute.title);
      mute.classList.toggle('muted',!n);
    }
    range.addEventListener('input',()=>change(Number(range.value)));
    if (commit) range.addEventListener('change',commit);
    mute.addEventListener('click',()=>{
      change(Number(range.value) ? 0 : previous);
      commit?.();
    });
    return show;
  }
  // Background music is independent of speech. Load one track only after opt-in.
  function installMusic() {
    const script = readerURL;
    if (!script || !/^(?:https?|file):/.test(script)) return null;
    const tracks = [{"file":"bach-bwv-854.mp3","length":"1:45","en":["Bach · BWV 854","J. S. Bach · Prelude in E major","BWV 854 · Kimiko Ishizaka"],"nl":["Bach · BWV 854","J. S. Bach · Prélude in E majeur","BWV 854 · Kimiko Ishizaka"],"gain":0.707946},{"file":"mendelssohn-venetian-gondola-song-op30-6.mp3","length":"3:06","en":["Mendelssohn","F. Mendelssohn · Gondellied","Op. 30 № 6 · Membeth"],"nl":["Mendelssohn","F. Mendelssohn · Gondellied","Op. 30 № 6 · Membeth"],"gain":0.707946},{"file":"bach-bwv-846.mp3","length":"2:43","en":["Bach · BWV 846","J. S. Bach · Prelude in C major","BWV 846 · Kimiko Ishizaka"],"nl":["Bach · BWV 846","J. S. Bach · Prélude in C majeur","BWV 846 · Kimiko Ishizaka"],"gain":0.660693},{"file":"satie-gymnopedie-1.mp3","length":"3:25","en":["Satie · Gymnopédie 1","Erik Satie · Gymnopédie № 1","Teknopazzo"],"nl":["Satie · Gymnopédie 1","Erik Satie · Gymnopédie № 1","Teknopazzo"],"gain":0.57544},{"file":"bach-bwv-849.mp3","length":"2:58","en":["Bach · BWV 849","J. S. Bach · Prelude in C-sharp minor","BWV 849 · Kimiko Ishizaka"],"nl":["Bach · BWV 849","J. S. Bach · Prélude in cis mineur","BWV 849 · Kimiko Ishizaka"],"gain":0.699842},{"file":"chopin-nocturne-9-2.mp3","length":"3:56","en":["Chopin · Nocturne","F. Chopin · Nocturne in E-flat major","Op. 9 № 2 · Membeth"],"nl":["Chopin · Nocturne","F. Chopin · Nocturne in Es majeur","Op. 9 № 2 · Membeth"],"gain":0.668344},{"file":"bach-bwv-869.mp3","length":"2:28","en":["Bach · BWV 869","J. S. Bach · Prelude in B minor","Kimiko Ishizaka · piano"],"nl":["Bach · BWV 869","J. S. Bach · Prelude in b klein","Kimiko Ishizaka · piano"],"gain":0.933254},{"file":"bach-bwv-863.mp3","length":"2:02","en":["Bach · BWV 863","J. S. Bach · Prelude in G-sharp minor","Kimiko Ishizaka · piano"],"nl":["Bach · BWV 863","J. S. Bach · Prelude in gis klein","Kimiko Ishizaka · piano"],"gain":0.933254},{"file":"bach-bwv-857.mp3","length":"2:53","en":["Bach · BWV 857","J. S. Bach · Prelude in F minor","Kimiko Ishizaka · piano"],"nl":["Bach · BWV 857","J. S. Bach · Prelude in f klein","Kimiko Ishizaka · piano"],"gain":0.933254},{"file":"bach-goldberg-21.mp3","length":"3:55","en":["Bach · Var. 21","J. S. Bach · Goldberg Variation 21","Kimiko Ishizaka · piano"],"nl":["Bach · Var. 21","J. S. Bach · Goldbergvariatie 21","Kimiko Ishizaka · piano"],"gain":0.944061},{"file":"bach-goldberg-15.mp3","length":"4:33","en":["Bach · Var. 15","J. S. Bach · Goldberg Variation 15","Kimiko Ishizaka · piano"],"nl":["Bach · Var. 15","J. S. Bach · Goldbergvariatie 15","Kimiko Ishizaka · piano"],"gain":0.933254},{"file":"bach-bwv-867.mp3","length":"2:28","en":["Bach · BWV 867","J. S. Bach · Prelude in B-flat minor","Kimiko Ishizaka · piano"],"nl":["Bach · BWV 867","J. S. Bach · Prelude in bes klein","Kimiko Ishizaka · piano"],"gain":0.933254},{"file":"bach-goldberg-25.mp3","length":"9:18","en":["Bach · Var. 25","J. S. Bach · Goldberg Variation 25","Kimiko Ishizaka · piano"],"nl":["Bach · Var. 25","J. S. Bach · Goldbergvariatie 25","Kimiko Ishizaka · piano"],"gain":0.707946},{"file":"bach-goldberg-aria.mp3","length":"5:00","en":["Bach · Aria","J. S. Bach · Goldberg · Aria","BWV 988 · Kimiko Ishizaka"],"nl":["Bach · Aria","J. S. Bach · Goldberg · Aria","BWV 988 · Kimiko Ishizaka"],"gain":0.699842}].map(row => {
      const [short,name,credit] = nl ? row.nl : row.en.map(label => /(?:major$|minor$|Goldberg .*Variation |^Guitar · )/.test(label) ? t(label,label) : label);
      return {file:row.file,short,name,credit,length:row.length,gain:row.gain};
    });
    const duration = tracks.reduce((sum, item) => {
      const [m, s] = item.length.split(':').map(Number);
      return sum + m * 60 + s;
    }, 0);
    const total = Math.floor(duration / 60) + ':' + String(duration % 60).padStart(2, '0');
    // Resume only when the bookmarked recording is still available.
    const prior = site?.music?.release();
    const channel = new AbortController();
    const storage = 'TAM.bwv1007.v1.';
    const store = key => key === 'volume' ? localStorage : sessionStorage;
    function load(key) {
      try { return store(key).getItem(storage+key); } catch { return null; }
    }
    function save(key, value) {
      try { store(key).setItem(storage+key,String(value)); } catch { /* Optional. */ }
    }
    const defaultMusic = .20;
    const readLevel = () => storedLevel(storage+'volume',defaultMusic,.5);
    const readTrack = () => Math.max(0,tracks.findIndex(item => item.file === load('track')));
    let level = prior?.level ?? readLevel(), index = prior?.index ?? readTrack(), reading = false;
    const readOffset = () => tracks[index].file === load('track') ? Number(load('time')) : 0;
    let track = prior?.track, request = 0, trying = false, lastSaved = 0, offset = prior?.offset ?? readOffset();
    const title = t('Background music','Achtergrondmuziek');
    const listLabel = t('Playlist','Afspeellijst');
    const box = document.createElement('div');
    box.className = 'tam-music';
    box.setAttribute('role','group');
    box.setAttribute('aria-label',title);
    const icon = path => '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor"><path d="'+path+'"/></svg>';
    const control = (key,label,path) => '<button type="button" class="tam-music-'+key+'" title="'+label+'" aria-label="'+label+'">'+icon(path)+'</button>';
    box.innerHTML =
      control('prev',t('Previous track','Vorig nummer'),'M5 5h2v14H5zM19 5L8 12l11 7z') +
      '<button type="button" class="tam-music-toggle" aria-pressed="false">' +
      icon('M8 5v14l11-7z') + icon('M6 5h4v14H6zm8 0h4v14h-4z') +
      '<span><span class="tam-music-state"></span><span class="tam-music-name" aria-live="polite"></span></span></button>' +
      control('next',t('Next track','Volgend nummer'),'M17 5h2v14h-2zM5 5v14l11-7z') +
      '<input type="range" min="0" max="0.5" step="0.01" class="tam-music-volume">' +
      control('stop',t('Stop','Stop'),'M5 5h14v14H5z') +
      control('list',listLabel,'M3 5h18v2H3zm0 6h11v2H3zm0 6h11v2H3zm14-7l6 5-6 5z') +
      '<div class="tam-music-panel" id="tam-music-panel" hidden>' +
      '<div class="tam-music-heading"><strong>'+listLabel+'</strong>' +
      '<span class="tam-music-total">'+tracks.length+' · '+total+'</span>' +
      control('close',t('Close playlist','Afspeellijst sluiten'),'M5 6.4L6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12z') +
      '</div><ol></ol></div><span class="tam-music-notice" role="status"></span>';
    const find = name => box.querySelector('.tam-music-'+name);
    const button = find('toggle'), slider = find('volume'), notice = find('notice');
    const list = find('list'), panel = find('panel');
    slider.setAttribute('aria-label',t('Background music volume','Volume van de achtergrondmuziek'));
    const dock = mast && mountTransport('music',t('Music','Muziek'),title+' · '+listLabel,box,
      '<path d="M9 17V5l12-3v12M9 9l12-3"/><ellipse cx="5.6" cy="17.8" rx="3.4" ry="2.8"/><ellipse cx="17.6" cy="14.8" rx="3.4" ry="2.8"/>');
    if(dock) dock.key.onclick=()=>button.click();
    // Give immediate feedback even while the browser is waiting for audio.
    const musicLabel = dock?.key.lastChild;
    const musicText = musicLabel?.textContent;
    const loadingText = ({nl:'Muziek laden…',de:'Musik wird geladen…',fr:'Chargement de la musique…',
      es:'Cargando música…',it:'Caricamento della musica…'})[document.documentElement.lang.slice(0,2)] || 'Loading music…';
    function pending(on) {
      if (musicLabel) {
        musicLabel.textContent = musicText + (on ? '…' : '');
        dock.key.setAttribute('aria-busy',String(on));
      }
      button.setAttribute('aria-busy',String(on));
      if (on) {
        find('state').textContent = loadingText;
        notice.textContent = loadingText;
        dock?.state(false,loadingText);
      }
    }
    const showMusic = levelControl(dock,'music',defaultMusic*200,percent=>{
      // All three music controls (header, playlist and catalogue) share this input.
      slider.value = String(percent/200);
      slider.dispatchEvent(new Event('input',{bubbles:true}));
    });
    function describeVolume() {
      showMusic?.(Math.round(level*200));
      slider.setAttribute('aria-valuetext', Math.round(level / Number(slider.max) * 100) + '%');
    }
    slider.value = String(level);
    describeVolume();
    list.setAttribute('aria-expanded','false');
    list.setAttribute('aria-controls',panel.id);
    const items = tracks.map((item,i) => {
      const row = document.createElement('li'), entry = document.createElement('button');
      entry.type = 'button';
      const label = (tag,css,text) => {
        const node = document.createElement(tag);
        if (css) node.className = 'tam-music-'+css;
        node.textContent = text;
        return node;
      };
      const name = label('span','',item.name);
      name.appendChild(label('small','',item.credit));
      entry.append(label('span','number',String(i+1).padStart(2,'0')),name,
        label('span','length',item.length));
      entry.addEventListener('click',() => {
        // A catalogue row delegates its selection here while the playlist is closed.
        // Leave focus in that row instead of scrolling the visitor to the footer.
        if (!panel.hidden) {
          showList(false);
          list.focus({preventScroll:true});
        }
        select(i,true);
      });
      row.appendChild(entry);
      panel.querySelector('ol').appendChild(row);
      return entry;
    });
    function focusTrack(i) {
      const item = items[i];
      item.focus({preventScroll:true});
      const r = item.getBoundingClientRect();
      const top = find('heading').getBoundingClientRect().bottom;
      const bottom = panel.getBoundingClientRect().bottom - 2;
      if (r.top < top) panel.scrollTop -= Math.ceil(top-r.top);
      else if (r.bottom > bottom) panel.scrollTop += Math.ceil(r.bottom-bottom);
    }
    function showList(open) {
      if(open) dock?.open();
      panel.hidden = !open;
      list.setAttribute('aria-expanded',String(open));
      if (open) {
        if(dock)dock.panel.scrollTop=0;
        focusTrack(index);
      }
    }
    list.addEventListener('click',() => showList(panel.hidden));
    find('close').addEventListener('click',() => { showList(false); list.focus(); });
    box.addEventListener('keydown',evt => {
      if (panel.hidden) return;
      if (evt.key === 'Escape') {
        evt.stopPropagation();
        showList(false);
        list.focus();
      } else if (items.includes(evt.target) && ['ArrowDown','ArrowUp','Home','End'].includes(evt.key)) {
        evt.preventDefault();
        const i = items.indexOf(evt.target), n = items.length;
        focusTrack(evt.key === 'Home' ? 0 : evt.key === 'End' ? n-1 : (i + (evt.key === 'ArrowDown' ? 1 : -1) + n) % n);
      }
    });
    function outside(evt) {
      if (!panel.hidden && !box.contains(evt.target)) showList(false);
    }
    on(document,'click',outside);
    on(document,'focusin',outside);
    box.addEventListener('focusout',evt => {
      if (!box.contains(evt.relatedTarget)) box.removeAttribute('data-retain');
    });
    function display(playing, message='') {
      pending(false);
      const item = tracks[index];
      const label = playing ? t('Pause background music','Achtergrondmuziek pauzeren') :
        t('Play background music','Achtergrondmuziek afspelen');
      // A paused or failed transport must not take keyboard focus off screen.
      if (playing) box.removeAttribute('data-retain');
      else if (button.getAttribute('aria-pressed') === 'true' && box.contains(document.activeElement)) box.dataset.retain = '';
      button.setAttribute('aria-pressed',String(playing));
      button.setAttribute('aria-label',label+' · '+item.name);
      button.title = item.name+' · '+item.credit;
      find('state').textContent = (playing ? t('Music on','Muziek aan') : t('Music off','Muziek uit'))+' · '+(index+1)+'/'+tracks.length;
      const name = find('name');
      if (name.textContent !== item.short) name.textContent = item.short;
      items.forEach((entry,i) => entry.setAttribute('aria-current',String(i===index)));
      dock?.state(playing,button.getAttribute('aria-label'));
      notice.textContent = message;
      if (message) dock?.open();
    }
    on(document,'scene-audio',()=>{pause();document.dispatchEvent(new Event('listen:stop'));});
    // Keep the user's slider independent of temporary narration gain.
    // Use a separate gain node only on devices with fixed media volume.
    let mixer=prior?.mixer, gainNode=prior?.gainNode, fade;
    function fixedLevelSupport() {
      const Audio = window.AudioContext || window.webkitAudioContext;
      try {
        track.volume = .5;
        if (track.volume === .5) return;
      } catch {}
      if (!Audio) return;
      try {
        mixer = new Audio();
        const levelNode = mixer.createGain();
        levelNode.connect(mixer.destination);
        mixer.createMediaElementSource(track).connect(levelNode);
        gainNode = levelNode;
      } catch {
        mixer?.close().catch(()=>{});
        mixer = null;
      }
    }
    function mix(speaking, immediate = false) {
      const changed = reading !== speaking;
      reading = speaking;
      if (!track) return;
      const target = tracks[index].gain * level * (reading ? .78 : 1);
      const duration = reading ? 110 : 280;
      if (gainNode) {
        const gain=gainNode.gain, now=mixer.currentTime;
        if (changed || immediate) {
          gain.cancelScheduledValues(now);
          if (immediate || track.paused) gain.setValueAtTime(target,now);
          else gain.setTargetAtTime(target,now,duration/4000);
        }
        return;
      }
      if (!changed && !immediate && fade) return;
      clearInterval(fade);
      fade = null;
      const from = track.volume;
      function set(value) {
        try { track.volume = value; } catch {}
      }
      if (immediate || track.paused || !changed || Math.abs(target-from)<.00001) {
        set(target);
        return;
      }
      const start = performance.now();
      fade = setInterval(()=>{
        const progress = Math.min(1,(performance.now()-start)/duration);
        if (progress === 1) {
          clearInterval(fade);fade=null;set(target);
        } else set(from+(target-from)*progress);
      },16);
    }
    function bookmark() {
      if (track && !track.error && Number.isFinite(track.duration) && track.readyState > 0) {
        offset = track.currentTime;
        save('track',tracks[index].file);
        save('time',offset);
      }
    }
    function setup() {
      track = document.createElement('audio');
      track.preload = 'none';
      fixedLevelSupport();
      track.setAttribute('playsinline','');
      track.hidden = true;
      if (site) document.body.appendChild(track);
      else box.appendChild(track);
      bindTrack();
    }
    function bindTrack() {
      const listen=(name,handler)=>track.addEventListener(name,handler,{signal:channel.signal});
      listen('playing',()=>{
        if (trying && !track.paused) { trying=false;display(true); }
      });
      listen('loadedmetadata',() => {
        if (offset > 0 && offset < track.duration) track.currentTime = offset;
      });
      listen('timeupdate',() => {
        if (Date.now() - lastSaved > 2500) { lastSaved = Date.now(); bookmark(); }
      });
      listen('pause',() => { if (track.paused && !trying && !track.error && !notice.textContent) display(false); });
      listen('error',() => {
        if (!track.error || !track.src) return;
        ++request;
        trying = false;
        display(false,t('Music unavailable. Try another track.','Muziek niet beschikbaar. Kies een ander nummer.'));
      });
      listen('ended',() => {
        if (!track.ended) return;
        select(index+1,true);
      });
    }
    async function play() {
      const current = ++request;
      trying = true;
      pending(true);
      try {
        if (!track) setup();
        const url = new URL(tracks[index].file,script).href;
        if (track.src !== url) track.src = url;
        else if (track.error) track.load();
        // Leave the first attack intact. Skip only the quiet lead-in on a fresh start.
        if (tracks[index].file === 'bach-bwv-854.mp3' && !offset && !track.currentTime) {
          try { track.currentTime = 0.66; } catch { /* Start normally on older players. */ }
        }
        mix(reading,true);
        if (mixer && mixer.state !== 'running') mixer.resume().catch(()=>{});
        await track.play();
        if (current !== request || track.paused) return;
        display(true);
      } catch (error) {
        if (current !== request) return;
        display(false,error.name === 'NotAllowedError' ?
          t('Select Music to resume playback.','Kies Muziek om verder te luisteren.') :
          t('Music unavailable. Try another track.','Muziek niet beschikbaar. Kies een ander nummer.'));
      } finally {
        if (current === request) trying = false;
      }
    }
    function pause() {
      ++request;
      trying = false;
      bookmark();
      if (track) track.pause();
      display(false);
    }
    function select(i, start) {
      const next = (i+tracks.length)%tracks.length;
      if (next !== index) {
        pause();
        index = next;
        offset = 0;
        save('time',0);
        save('track',tracks[index].file);
        if (track) { track.removeAttribute('src'); track.load(); }
        display(false);
      }
      if (start) play();
    }
    const running = () => trying || (track && !track.paused);
    find('prev').addEventListener('click',() => select(index-1,running()));
    find('next').addEventListener('click',() => select(index+1,running()));
    button.addEventListener('click',() => {
      if (running()) {
        pause();
      } else play();
    });
    find('stop').addEventListener('click',() => {
      pause();
      offset=0;
      if (track && track.readyState>0) track.currentTime=0;
      save('time',0);
    });
    slider.addEventListener('input',() => {
      level = Number(slider.value);
      describeVolume();
      save('volume',level);
      mix(reading,true);
    });
    display(false);
    if(!mast) document.body.append(box);
    box.classList.add('inline-player');
    document.body.classList.add('tam-has-music');
    function playlistLink() {
      if (['#afspeellijst','#playlist','#night','#nacht','#night-music'].includes(location.hash)) showList(true);
    }
    on(window,'hashchange',playlistLink);
    playlistLink();
    // Keep a single media element (and its optional Web Audio mixer) in this tab.
    // Rebuild only the controls and their translations on an internal visit.
    function release() {
      ++request;
      clearInterval(fade);
      channel.abort();
      return {track,mixer,gainNode,index,level,offset,trying};
    }
    const here = () => location.pathname+location.search;
    const handoff = url => save('destination',url.pathname+url.search);
    if (site) site.music={running,release,element:()=>track,handoff};
    function restore(fromCache) {
      const kind=performance.getEntriesByType?.('navigation')[0]?.type;
      const resume = load('playing')==='yes' &&
        (fromCache || kind==='reload' || kind==='back_forward' || load('destination')===here());
      save('destination','');
      save('playing','');
      display(false);
      if (resume) play();
    }
    on(window,'pagehide',evt => {
      save('playing',running()?'yes':'no');
      showList(false);pause();clearInterval(fade);fade=null;
      if (mixer && !evt.persisted) mixer.close().catch(()=>{});
    });
    on(window,'pageshow',evt => {
      if (!evt.persisted) return;
      index=readTrack();
      offset=readOffset();
      slider.value=String(readLevel());
      slider.dispatchEvent(new Event('input'));
      if (track) { track.removeAttribute('src'); track.load(); }
      restore(true);
    });
    if (prior) {
      if (track) {
        bindTrack();
        mix(false,true);
        if (track.ended) select(index+1,true);
        else if (track.error) display(false);
        else if (prior.trying && track.readyState<3) {
          trying=true;
          pending(true);
        } else display(!track.paused);
      }
    } else restore(false);
    return {box, mix};
  }
  const music = mast ? installMusic() : null;
  const lang = ({fr:'fr-FR',de:'de-DE',es:'es-ES',it:'it-IT'})[window.readingCode] || t('en-GB', 'nl-NL');
  const journal = player.dataset.kind === 'journal';
  const synth = 'SpeechSynthesisUtterance' in window && window.speechSynthesis;
  const ignore = 'sup,[aria-hidden="true"],[data-silent],[hidden],[inert],nav,header,footer,button,select,script,style,svg,[data-player],figcaption,h1,h2,h3,h4,h5,h6,input,textarea,form,table,code,pre';
  function visible(element) {
    if (element.closest(ignore)) return false;
    for (let node = element; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.visibility !== 'visible' || style.display === 'none' || style.opacity === '0') return false;
    }
    return true;
  }
  function textOf(node) {
    if (node.nodeType === 3) return node.nodeValue;
    if (node.nodeType !== 1 || !visible(node)) return '';
    if (node.tagName === 'BR') return ' ';
    return Array.from(node.childNodes, textOf).join('');
  }
  const projectIndex=document.querySelector('main .project-tree');
  function spokenText(el) {
    const text=projectIndex && el.matches('.leaf')
      ? [...el.children].map(c=>c.textContent.trim()).join('. ')
      : projectIndex ? el.innerText : textOf(el);
    return text.replace(/\s+/gu,' ').trim();
  }
  function passages() {
    if (projectIndex) {
      const shown=[...projectIndex.querySelectorAll('.sector:not([hidden]) > summary > span, .sector[open]:not([hidden]) .subfield:not([hidden]) > summary > span, .sector[open]:not([hidden]) .subfield[open]:not([hidden]) .leaf:not([hidden])')];
      if(!shown.length) shown.push(document.querySelector('.tree-count'));
      const stage=document.querySelector('main.atrium .project-stage');
      if(stage) shown.unshift(stage);
      return shown.map(el=>({
        el,role:'a',at:NaN,
        text:spokenText(el)
      }));
    }
    return Array.from(document.querySelectorAll('[data-say]'))
      .filter(el => el.getClientRects().length && !el.parentElement.closest('[data-say]'))
      .map(el => ({
        el, text: spokenText(el),
        role: el.dataset.say === 'q' ? 'q' : 'a',
        at: el.dataset.at?.trim() ? Number(el.dataset.at) : NaN
      })).filter(p => p.text);
  }
  const lines = passages();
  on(document,'feature:change',()=>{
    const fresh=passages();
    if(fresh.length===lines.length){
      lines.splice(0,lines.length,...fresh);
      rows.forEach((row,i)=>{row.querySelector('.lp-words').textContent=lines[i].text});
    }
  });
  const interview = lines.some(p => p.role === 'q');
  const missing = t('No listening text is available.', 'Er is geen luistertekst beschikbaar.');
  if (!lines.length) { player.textContent = missing; return; }
  let last = lines.length - 1;
  const recording = player.dataset.recording || '';
  const cuesValid = lines.every((p,i) => Number.isFinite(p.at) && (i ? p.at > lines[i - 1].at : p.at === 0));
  const audio = recording && cuesValid ? new Audio() : null;
  // Only the static Pages build includes the separate local worker and voices.
  const sourceURL = readerURL;
  const localModule = sourceURL && /^https?:/.test(sourceURL) &&
    new URL(sourceURL).origin === location.origin
    ? new URL('neural/synth.js?v=d5443127b49c',sourceURL).href : null;
  const Context = window.AudioContext || window.webkitAudioContext;
  const builtin = localModule && Context && window.Worker && window.WebAssembly &&
    window.DecompressionStream ? 'builtin:'+lang : '';
  const narrator = {
    'de-DE': 'Deutsch · Thorsten', 'fr-FR': 'Français · SIWIS',
    'es-ES': 'Español · SHARVARD', 'it-IT': 'Italiano · Paola'
  }[lang];
  const alternative = builtin && !narrator ? builtin + (nl ? ':deep' : ':warm') : '';
  const internal = key => !!builtin && (key === builtin || (!!alternative && key === alternative));
  const builtinLabel = narrator || t('British · Deep', 'Nederlands · Pim');
  const alternativeLabel = t('British · Warm','Nederlands · Alex');
  const browser = t('Local voice', 'Lokale stem');
  const original = player.hasAttribute('data-synthetic') ? t('Synthetic recording','Synthetische opname') : t('Recording','Opname');
  const listen = t('Listen', 'Luister');
  const clock = value => Math.floor(value/60) + ':' + String(Math.floor(value%60)).padStart(2,'0');
  const icons = {
    play:'<path d="M7 4l12 8-12 8Z"/>', pause:'<path d="M6 4h4v16H6zm8 0h4v16h-4z"/>',
    stop:'<rect x="5" y="5" width="14" height="14" rx="1"/>',
    prev:'<path d="M5 5h2v14H5zm14 0L8 12l11 7z"/>',
    next:'<path d="M17 5h2v14h-2zM5 5l11 7-11 7z"/>',
    controls:'<path fill="none" stroke="currentColor" stroke-width="1.7" d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.6"/><circle cx="15.5" cy="17" r="2.6"/>'
  };
  const icon = key => '<svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">'+icons[key]+'</svg>';
  const button = (key,label) => '<button type="button" class="lp-'+key+'" title="'+label+'" aria-label="'+label+'">'+icon(key)+'</button>';
  const settings = t('Listening options', 'Luisteropties');
  const retry = t('Retry', 'Opnieuw proberen');
  const noVoice = t('No local voice is available. You can read the transcript.', 'Er is geen lokale stem. Je kunt het transcript lezen.');
  const choose = t('Choose a voice in listening options.', 'Kies een stem bij de luisteropties.');
  const changed = t('The text has changed. Reload this page.','De tekst is gewijzigd. Laad de pagina opnieuw.');
  const transcript = t('Transcript','Transcript');
  const badAudio = t('The recording could not be played.', 'De opname kon niet worden afgespeeld.');
  const roles = interview ? ['q','a'] : ['a'];
  const roleName = role => role === 'q' ? t('Interviewer','Interviewer') : interview ? t('Answer','Antwoord') : t('Narrator','Verteller');
  const voiceControl = role => '<label>'+roleName(role)+'<select class="lp-'+role+'"></select></label>';
  player.setAttribute('role','group');
  player.setAttribute('aria-label',listen);
  player.innerHTML = `
    <div class="lp-row">
      <button type="button" class="lp-toggle"></button>
      <button type="button" class="lp-transcript" aria-controls="listen-text" aria-expanded="false">${transcript}</button>
      <span class="lp-tools" hidden>
        ${button('prev',t('Previous passage','Vorige passage'))}
        ${button('stop',t('Stop','Stop'))}
        ${button('next',t('Next passage','Volgende passage'))}
      </span>
      ${button('controls',settings)}
    </div>
    <div class="lp-progress" hidden>
      <input type="range" min="0" value="0" aria-label="${t('Position','Positie')}">
      <span class="lp-time"></span>
    </div>
    <div class="lp-settings" id="listen-options" hidden>
      <div class="lp-options">
        <label class="lp-modes">${t('Source','Bron')}<select class="lp-mode"></select></label>
        <label>${t('Speed','Snelheid')}<select class="lp-rate"></select></label>
        <div class="lp-voices">${roles.map(voiceControl).join('')}</div>
      </div>
      <p class="lp-note"></p>
      <button type="button" class="lp-retry">${retry}</button>
    </div>
    <div class="lp-text" id="listen-text" hidden>
      <div class="lp-hint"></div>
      <ol class="lp-lines" aria-label="${transcript}"></ol>
      <button type="button" class="lp-locate">${t('Show passage on page','Toon passage op de pagina')}</button>
    </div>
    <div role="status" class="lp-status"></div>`;
  const el = key => player.querySelector('.lp-'+key);
  const reader = mast && mountTransport('speech',t('Listen','Voorlezen'),settings+' · '+transcript,player,
    '<path d="M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1Z M12 6v14"/>');
  if(reader)reader.key.onclick=()=>el('toggle').click();
  const voiceKey = 'TAM.listen.v1.volume';
  const defaultVoice = .14;
  const readVolume = () => reader ? storedLevel(voiceKey,defaultVoice) : defaultVoice;
  let voiceLevel = readVolume();
  let voiceGain;
  function applyVoiceLevel() {
    showVoice?.(Math.round(100*voiceLevel));
    if (audio) { try { audio.volume = voiceLevel; } catch {} }
    if (voiceGain) {
      const gain = voiceGain.gain, now = voiceGain.context.currentTime;
      gain.cancelScheduledValues(now);
      if (!voiceLevel || voiceGain.context.state !== 'running') gain.setValueAtTime(voiceLevel,now);
      else gain.setTargetAtTime(voiceLevel,now,.012);
    }
  }
  // Device voices snapshot volume when queued. Re-queue only after a gesture
  // ends, from the last word boundary supplied by the device.
  function retuneDevice() {
    if (!speech || speech.builtIn || Math.abs(speech.volume-voiceLevel)<.00001) return;
    const offset = speech._offset || 0;
    cancelSpeech();
    if (active) speak(token,offset);
    else resumeOffset = offset;
  }
  const showVoice = levelControl(reader,'speech',defaultVoice*100,percent=>{
    voiceLevel = percent/100;
    saveLevel(voiceKey,voiceLevel);
    applyVoiceLevel();
    music?.mix(active && voiceLevel > 0);
    if (!voiceLevel) retuneDevice();
  },retuneDevice);
  applyVoiceLevel();
  if (alternative) {
    const samples = document.createElement('p');
    samples.className = 'lp-note';
    samples.append(t('Compare the narrators · ', 'Vergelijk de vertellers · '));
    for (const [file,label] of [['deep', t('Deep','Alex')],['warm',t('Warm','Pim')]]) {
      const link = document.createElement('a');
      link.textContent = label;
      link.href = new URL(lang.slice(0,2)+'-'+file+'.mp3?v=8020e68b92',localModule).href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.onclick = () => { if (active) toggle.click(); };
      if (file === 'warm') samples.append(' · ');
      samples.append(link);
    }
    el('note').after(samples);
  }
  const toggle = el('toggle'), mode = el('mode'), speed = el('rate'), bar = player.querySelector('input');
  if (recording) mode.add(new Option(original,'audio'));
  mode.add(new Option(browser,'speech'));
  el('modes').hidden = !recording;
  for (const x of [0.8, 0.9, 1, 1.15, 1.3]) speed.add(new Option(x.toLocaleString(lang)+'×', String(x)));
  const recorded = () => mode.value === 'audio';
  // Persist explicit speed, volume and voice choices only, never listening history.
  const preference = key => 'TAM.listen.v1.'+lang+'.'+key;
  function remember(key,value) {
    try {
      if (value) localStorage.setItem(preference(key),value);
      else localStorage.removeItem(preference(key));
    } catch { /* Storage is optional in private windows and local files. */ }
  }
  function readSetting(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  const recall = key => readSetting(preference(key));
  // Both portfolios share one GitHub Pages origin. Only read the two
  // existing speech settings. New choices remain scoped by language.
  const inheritedVoice = 'ta_portfolio_original_answer_voice_v2';
  const inheritedRate = 'ta_portfolio_narration_rate_v2';
  function setRate() {
    speed.value = recall(mode.value+'.rate') || '';
    if (!recorded() && !speed.value) {
      // The select only accepts the supported rates.
      speed.value = String(Number(readSetting(inheritedRate)));
    }
    if (!speed.value) speed.value = recorded() ? '1' : '0.9';
  }
  setRate();
  let active = false, started = false, position = 0, speech = null, timer = null, token = 0, part = 0;
  let highlighted, selected = {}, voices = [], ready = false;
  const status = text => { el('status').textContent = text; };
  const matched = voice => JSON.stringify([voice.voiceURI || '',voice.name || '',voice.lang || '']);
  const locale = voice => String(voice.lang || '').replace('_','-').toLowerCase();
  function localVoices() {
    try {
      return synth ? synth.getVoices().filter(v => v.localService === true &&
        locale(v).split('-')[0] === lang.slice(0,2)) : [];
    } catch { return []; }
  }
  function makeRow(p,i) {
    const item = document.createElement('li'), entry = document.createElement('button');
    entry.type = 'button';
    const cue = document.createElement('span'), body = document.createElement('span');
    cue.className = 'lp-cue';
    body.className = 'lp-words';
    body.textContent = p.text;
    entry.append(cue,body);
    item.append(entry);
    el('lines').append(item);
    entry.onclick = () => jump(i);
    return entry;
  }
  const rows=lines.map(makeRow);
  function refreshIndex() {
    const fresh=passages();
    if (lines.length===fresh.length && lines.every((p,i)=>p.el===fresh[i].el && p.text===fresh[i].text)) return;
    stop();
    position=0;cueIndex=-1;
    lines.splice(0,lines.length,...fresh);
    last=lines.length-1;
    el('lines').replaceChildren();
    rows.splice(0,rows.length,...lines.map(makeRow));
    render();
  }
  if(projectIndex){
    projectIndex.addEventListener('toggle',refreshIndex,true);
    document.querySelector('#tree-query').addEventListener('input',refreshIndex);
    document.querySelector('#tree-clear').addEventListener('click',refreshIndex);
    document.querySelectorAll('.project-tree summary > span,.project-tree .leaf,.tree-count').forEach(n=>n.dataset.say='');
  }
  let cueIndex = -1;
  function showCue() {
    if (cueIndex !== position) {
      rows[cueIndex]?.removeAttribute('aria-current');
      rows[position].setAttribute('aria-current','true');
      cueIndex = position;
      const panel = el('lines');
      if (!el('text').hidden && !panel.contains(document.activeElement)) {
        panel.scrollTop = rows[position].offsetTop;
      }
    }
  }
  // Names and URIs are hints only. Prefer two distinct local voices for
  // dialogue, and use the same answer selection for Journal narration.
  const names = {
    q: /\b(female|zira|samantha|victoria|karen|moira|serena|tessa|ava|allison|susan|hazel|aria|jenny|michelle|emma|olivia|sara|sarah|sophie|sonia|natasha|libby|joanna|amy|linda|heather|fiona|veena|catherine|katherine|anna|amelie|en-us-f|en-gb-f|colette|fenna|lotte|claire)\b/i,
    a: /\b(male|david|mark|guy|ryan|christopher|chris|eric|roger|davis|tony|jason|andrew|brian|thomas|alfie|elliot|ethan|noah|oliver|william|daniel|alex|arthur|fred|ralph|george|james|aaron|bruce|lee|henrik|mads|martin|peter|paul|michael|john|richard|robert|samuel|nathan|adam|jack|liam|owen|benjamin|charles|henry|en-us-m|en-gb-m|stefan|xander|ruben|maarten|frank)\b/i
  };
  const hints = v => v.name+' '+v.voiceURI;
  const likely = (v,role) => names[role].test(hints(v)) && !names[role === 'q' ? 'a' : 'q'].test(hints(v));
  const enhanced = /natural|enhanced|premium|neural/i;
  const dialogue = interview || journal;
  function score(v) {
    const language = locale(v), exact = language === lang.toLowerCase();
    if (dialogue) {
      return 8 * exact + 4 * (language === 'en-gb') + 16 * enhanced.test(v.name);
    }
    const label = hints(v);
    return (exact ? 40 : 30) + 18 * enhanced.test(label)
      + 5 * /microsoft|google|apple/i.test(label)
      + 100 * names.a.test(label) - 120 * names.q.test(label)
      + 4 * /en-gb|english.*(uk|united kingdom)/i.test(label+' '+language);
  }
  const overrides = {};
  // A stale preference may return later. Preserve it and announce the local substitute.
  function sameLanguage(key) {
    try {
      const row = JSON.parse(key);
      return Array.isArray(row) && row.length === 3 && row.every(v => typeof v === 'string') &&
        locale({lang: row[2]}).split('-')[0] === lang.slice(0,2);
    } catch { return false; }
  }
  let missingAnswer = false;
  const george = v => !nl && locale(v)==='en-gb' && /\bgeorge\b/i.test(v.name);
  function defaults() {
    const find = id => voices.find(v => matched(v) === id);
    const prefer = role => {
      const old = recall('voice.'+role);
      // An explicit choice takes precedence over the edition default.
      return overrides[role] ?? recall('narrator.'+role) ?? (old === builtin ? null : old);
    };
    const saved = role => internal(prefer(role)) ? prefer(role) : find(prefer(role));
    let a = saved('a'), q = saved('q');
    const requested = prefer('a') ?? (dialogue ? readSetting(inheritedVoice) : null);
    const previous = find(requested);
    missingAnswer = !previous && sameLanguage(requested);
    // Only the confirmed, same-language, local inventory is eligible here.
    // Editorial pronunciations belong to the built-in voices.
    // Preserve a listener's explicit local-voice preference.
    a ||= previous || builtin;
    const options = voices.filter(v => v !== q && george(v));
    a ||= options.find(v => /\bmicrosoft\b/i.test(v.name)) || options[0];
    a ||= voices.find(v => v !== q && likely(v,'a')) || voices.find(v => v !== q) || q || builtin;
    if (!dialogue) return {a};
    if (!q && internal(a)) q = builtin;
    q ||= voices.find(v => v !== a && likely(v,'q')) || voices.find(v => v !== a)
          || (nl ? a : builtin || a);
    return {q,a};
  }
  function refreshVoices() {
    voices = [...new Map(localVoices().map(v => [matched(v),v])).values()]
      .sort((a,b) => score(b)-score(a));
    const chosen = defaults();
    for (const role of roles) {
      const field = el(role);
      field.replaceChildren();
      for (const v of voices) {
        field.add(new Option(v.name+' ('+v.lang+')',matched(v)));
      }
      if (builtin) {
        const name = role === 'q' && !narrator ? t('British · Interviewer','Nederlands · Interviewer') : builtinLabel;
        field.add(new Option(name,builtin));
        if (role === 'a' && alternative) field.add(new Option(alternativeLabel,alternative));
      }
      if (!field.options.length) field.add(new Option(t('No local voice','Geen lokale stem'),''));
      const choice = chosen[role];
      field.value = internal(choice) ? choice : choice ? matched(choice) : builtin;
      field.disabled = !field.value;
    }
  }
  function useBuiltIn() {
    return builtin && roles.some(role => internal(el(role).value));
  }
  function selectionNotice() {
    if (!missingAnswer) return '';
    const choice = el('a').selectedOptions[0]?.textContent || '';
    return t('Saved voice unavailable. Using ', 'Bewaarde stem ontbreekt. Je hoort nu ')+choice+'.';
  }
  function settingsOpen(show) {
    if(show) reader?.open();
    el('settings').hidden = !show;
    el('controls').setAttribute('aria-expanded',String(show));
    render();
  }
  function render() {
    music?.mix(active && voiceLevel > 0);
    const isAudio = recorded();
    const answer = el('a').value;
    const kind = isAudio ? original : internal(answer)
      ? (answer === builtin ? builtinLabel : alternativeLabel)
      : voices.some(v => george(v) && matched(v) === answer) ? 'George' : browser;
    const label = active ? t('Pause','Pauze') : started ? t('Resume','Hervat') : listen;
    if (toggle.dataset.state !== label+kind) {
      toggle.innerHTML = icon(active ? 'pause' : 'play')+'<span>'+label+'</span><span class="lp-kind">'+kind+'</span>';
      toggle.dataset.state = label+kind;
    }
    toggle.setAttribute('aria-label',label+' · '+kind);
    toggle.disabled = isAudio && !ready;
    if(reader){
      reader.state(active,toggle.getAttribute('aria-label'));
      reader.key.disabled=toggle.disabled;
    }
    el('tools').hidden = !started && el('settings').hidden;
    el('progress').hidden = el('tools').hidden && !isAudio;
    el('stop').disabled = !started;
    el('controls').setAttribute('aria-expanded',String(!el('settings').hidden));
    el('prev').disabled = !position || (isAudio && !ready);
    el('next').disabled = position === last || (isAudio && !ready);
    el('retry').hidden = started;
    el('voices').hidden = isAudio;
    const policy = builtin
      ? t('Speech is generated on this device. The built-in voices load about 33 MB on first use. Your text stays here.',
          'Je apparaat maakt de spraak. De ingebouwde stemmen laden bij het eerste gebruik ongeveer 33 MB. Je tekst blijft hier.')
      : t('Choose a local voice on this device.', 'Kies een lokale stem op dit apparaat.');
    el('note').textContent = isAudio ? '' : policy;
    el('hint').textContent = isAudio && !ready ? t('Transcript only.','Alleen transcript.') :
      t('Select a passage to move to it.', 'Kies een passage om erheen te gaan.');
    rows.forEach((row,i) => {
      row.disabled = isAudio && !ready;
      const code = isAudio && ready ? clock(lines[i].at) : String(i+1).padStart(2,'0');
      const caption = code+(interview ? ' · '+roleName(lines[i].role) : '');
      if (row.firstChild.textContent !== caption) row.firstChild.textContent = caption;
    });
    showCue();
    if (highlighted && (!started || highlighted !== lines[position].el)) {
      highlighted.classList.remove('listening-now');
      highlighted = null;
    }
    if (started && !highlighted) {
      highlighted = lines[position].el;
      highlighted.classList.add('listening-now');
    }
    updateTime();
  }
  function updateTime() {
    const timed = recorded() && ready;
    const state = timed ? clock(audio.currentTime)+' / '+clock(audio.duration)
      : t('Passage ','Passage ')+(position+1)+' / '+lines.length;
    bar.disabled = recorded() ? !ready : !last;
    bar.max = timed ? audio.duration : Math.max(1,last);
    bar.step = timed ? '0.1' : '1';
    bar.value = timed ? audio.currentTime : position;
    bar.setAttribute('aria-valuetext',state);
    el('time').textContent = state;
  }
  function sync() {
    if (!recorded() || !ready || !started) return;
    if (!authorised()) return failed();
    let index = 0;
    while (index < last && lines[index + 1].at <= audio.currentTime) index++;
    if (position !== index) { position = index; render(); } else updateTime();
  }
  let context, engine, watchdog, prepared, resumeOffset = 0;
  function draft(index, offset) {
    const line = lines[index];
    if (!line || !internal(selected[line.role])) return;
    const parts = line.parts ??= chunks(line.text);
    // The Dutch narrator also reads the questions at a different pace.
    const variant = selected[nl ? 'a' : line.role] === alternative ? (nl ? 'deep' : 'warm') : 'base';
    return {text:parts[offset], lang, role:line.role, rate:Number(speed.value), variant};
  }
  function prepare(job) {
    const key = JSON.stringify(job);
    if (prepared?.key === key) return prepared.data;
    const data = engine.synthesize(job);
    data.catch(() => {}); // Playback reports a failed prefetch when it reaches that part.
    prepared = {key,data};
    return data;
  }
  function ahead(parts) {
    const job = part + 1 < parts.length ? draft(position,part+1) : draft(position+1,0);
    if (job) prepare(job);
  }
  function cancelSpeech() {
    clearTimeout(watchdog);
    const current = speech;
    speech = null;
    if (!current) return;
    if (current.builtIn) {
      if (current.source) {
        current.source.onended = null;
        current.source.stop();
        current.source.disconnect();
      }
    } else {
      synth.cancel();
      if (synth.paused) synth.resume();
    }
  }
  function cancel() {
    prepared = null;
    token++;
    resumeOffset = 0;
    clearTimeout(timer);
    cancelSpeech();
    if (audio) audio.pause();
    active = false;
  }
  function stop(message='') {
    cancel();
    engineFailed=false;
    failedVoices.clear();
    started = false;
    part = position = 0;
    if (ready) audio.currentTime = 0;
    selected = {};
    status(message);
    render();
  }
  // The player accepts only embedded or in-memory tracks. The renderer
  // may set the approval marker only after independent rights review. Bind the
  // exact track and the ordered, language-specific script (including cues).
  let loadId = 0, objectURL = '';
  function authorised() {
    const d = player.dataset;
    return d.audioApproval === 'approved' && d.recordingLang === lang &&
      (d.audioUntil === 'perpetual' ||
        (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(d.audioUntil) && Date.parse(d.audioUntil) > Date.now() &&
          new Date(d.audioUntil).toISOString().replace('.000Z','Z') === d.audioUntil));
  }
  async function digest(bytes) {
    const data = await crypto.subtle.digest('SHA-256',bytes);
    return Array.from(new Uint8Array(data),v => v.toString(16).padStart(2,'0')).join('');
  }
  function failed() {
    ready = false;
    if (recorded()) { stop(badAudio); settingsOpen(true); }
  }
  function discardAudio() {
    loadId++;
    ready = false;
    if (audio) { audio.pause(); audio.removeAttribute('src'); audio.load(); }
    if (objectURL) URL.revokeObjectURL(objectURL);
    objectURL = '';
  }
  async function loadApproved() {
    const request = loadId;
    if (!audio || !authorised() || !/^(?:blob:|data:audio\/(?:mpeg|ogg|mp4|wav|webm);base64,)/i.test(recording)) return failed();
    try {
      const script = JSON.stringify([lang,...lines.map(p=>[p.role,p.at,p.text])]);
      if (await digest(new TextEncoder().encode(script)) !== player.dataset.scriptSha256) throw Error();
      const response = await fetch(recording,{credentials:'omit',redirect:'error'});
      const track = await response.blob();
      if (!response.ok || !track.type.startsWith('audio/') || !track.size ||
          await digest(await track.arrayBuffer()) !== player.dataset.recordingSha256) throw Error();
      if (request !== loadId) return;
      if (!authorised()) return failed();
      objectURL = URL.createObjectURL(track);
      audio.preload = 'metadata';
      audio.src = objectURL;
      audio.load();
    } catch { if (request === loadId) failed(); }
  }
  function initialise() {
    discardAudio();
    if (recorded()) {
      status(t('Checking the recording…','De opname wordt gecontroleerd…'));
      loadApproved();
    } else refreshVoices();
    render();
  }
  if (audio) {
    audio.addEventListener('loadedmetadata',() => {
      if (!recorded() || !objectURL || audio.currentSrc !== objectURL) return;
      ready = authorised() && Number.isFinite(audio.duration) && audio.duration > lines[last].at;
      if (!ready) return failed();
      status('');
      render();
    });
    audio.addEventListener('timeupdate',sync);
    audio.addEventListener('seeked',sync);
    audio.addEventListener('ended',() => { if (recorded() && audio.ended) stop(); });
    audio.addEventListener('error',() => {
      if (objectURL) failed();
    });
  }
  function chunks(text) {
    const parts = [], limit = 155;
    const emit = sentence => {
      while (sentence.length > limit) {
        const end = Math.min(limit, sentence.length - 36);
        let cut = sentence.lastIndexOf(' ', end);
        for (let i = cut; i >= 55; i = sentence.lastIndexOf(' ', i - 1)) {
          if (/[,;:–—]["'’”»)]*$/.test(sentence.slice(0, i))) { cut = i; break; }
        }
        if (cut < 1) cut = sentence.lastIndexOf(' ', limit);
        if (cut < 1) cut = /[\uD800-\uDBFF]/.test(sentence[limit - 1]) ? limit - 1 : limit;
        parts.push(sentence.slice(0, cut));
        sentence = sentence.slice(cut).trimStart();
      }
      if (sentence) parts.push(sentence);
    };
    let start = 0;
    for (let i = text.indexOf(' '); i >= 0; i = text.indexOf(' ', i + 1)) {
      const tail = text.slice(Math.max(start, i - 14), i);
      if (!/[.!?…]["'’”»\])}]*$/.test(tail) || /\b(?:Dr|Mr|Mrs|Ms|Prof|St|e\.g|i\.e|[A-Z])\.$/.test(tail)) continue;
      if (/[.!?…]["'’”»]$/.test(tail) && /[a-z]/.test(text[i + 1])) continue;
      emit(text.slice(start, i));
      start = i + 1;
    }
    emit(text.slice(start));
    // French typography can leave a closing guillemet on its own after a question.
    return parts.length > 1 ? parts.filter(piece => !/^»\.?$/u.test(piece)) : parts;
  }
  // The model, engine and pronunciation data load only for built-in playback.
  function beginContext() {
    if (!context || context.state === 'closed') {
      context = new Context();
      voiceGain = context.createGain();
      voiceGain.gain.value = voiceLevel;
      voiceGain.connect(context.destination);
    }
    return context.state === 'running' ? Promise.resolve() : context.resume();
  }
  // Recover at the current fragment. Never send text to a remote voice
  // or alternate indefinitely between a failed engine and a failed device.
  const failedVoices = new Set();
  let engineFailed = false;
  function localFailure(error) {
    const ticket=token;
    engineFailed = true;
    cancelSpeech();
    prepared = null;
    engine?.dispose();
    engine = null;
    useDevice(ticket, error?.message === 'Unknown passage');
  }
  function useDevice(ticket, missingPassage = false) {
    if (ticket!==token) return;
    const available=localVoices().filter(v=>!failedVoices.has(matched(v))).sort((a,b)=>score(b)-score(a));
    if (!available.length) {
      stop(missingPassage ? t('This passage is unavailable in audio. Open the transcript to read it or select another passage.',
        'Voor deze passage is geen audio beschikbaar. Open het transcript om mee te lezen of kies een andere passage.') :
        engineFailed ? t('Could not start the built-in voice. Retry or open the transcript.',
        'De ingebouwde stem kon niet starten. Probeer opnieuw of open het transcript.') :
        (localVoices().length ? choose : noVoice));
      refreshVoices();
      settingsOpen(true);
      return;
    }
    refreshVoices();
    for (const role of roles) {
      if (!available.some(v=>matched(v)===selected[role])) {
        const voice=available.find(v=>likely(v,role)) || available[0];
        selected[role]=matched(voice);
      }
      el(role).value=selected[role];
    }
    missingAnswer=true;
    status(selectionNotice());
    render();
    if (active) speak(ticket);
  }
  function completed(ticket, line, parts) {
    clearTimeout(watchdog);
    speech = null;
    const newBlock = ++part === parts.length;
    if (newBlock) {
      part = 0;
      if (position === last) { stop(); return; }
      position++;
      render();
    }
    const turn = newBlock && (journal || (interview && line.role !== lines[position].role));
    if (active) timer = setTimeout(() => speak(ticket),turn ? 350 : 180);
  }
  async function speakBuiltIn(ticket, line, parts) {
    const job = {builtIn:true};
    speech = job;
    const current = () => token === ticket && speech === job;
    if (!engine) status(t('Preparing the voice on this device · about 33 MB on first use…',
      'De stem wordt op dit apparaat voorbereid · ongeveer 33 MB bij het eerste gebruik…'));
    watchdog = setTimeout(() => { if (current()) localFailure(); }, 120000);
    try {
      // Unlock playback in the original click, before a module or data request.
      const [, api] = await Promise.all([beginContext(), engine || import(localModule)]);
      if (!current()) return;
      engine = api;
      const pending = prepare(draft(position,part));
      const data = await pending;
      if (!current()) return;
      if (prepared?.data === pending) prepared = null;
      const buffer = await context.decodeAudioData(data);
      if (!current()) return;
      clearTimeout(watchdog);
      const source = job.source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(voiceGain);
      source.onended = () => {
        source.disconnect();
        if (current()) completed(ticket,line,parts);
      };
      status(selectionNotice());
      source.start();
      ahead(parts);
    } catch (error) {
      if (current()) localFailure(error);
    }
  }
  function fallback(ticket) {
    if (ticket !== token) return;
    if (speech && !speech.builtIn) failedVoices.add(selected[lines[position].role]);
    cancelSpeech();
    if (!builtin || engineFailed) return useDevice(ticket);
    // A provider can report an installed voice but still fail on first use.
    // Switch this reading only. Never invoke speech with an implicit voice.
    for (const role of roles) {
      if (role === lines[position].role || (!internal(selected[role]) &&
          !localVoices().some(v => matched(v) === selected[role]))) {
        selected[role] = builtin;
        el(role).value = builtin;
      }
    }
    missingAnswer = true;
    render();
    if (active) speak(ticket);
  }
  function speak(ticket,offset = 0) {
    if (!active || ticket !== token) return;
    const line = lines[position];
    if (!line.el.getClientRects().length || spokenText(line.el) !== line.text) {
      stop(changed); return;
    }
    const parts = line.parts ??= chunks(line.text);
    if (internal(selected[line.role])) {
      speakBuiltIn(ticket,line,parts);
      return;
    }
    const voice = localVoices().find(v => matched(v) === selected[line.role]);
    if (!voice) return fallback(ticket);
    try {
      const phrase = parts[part];
      if (offset >= phrase.length) offset = 0;
      const utterance = new SpeechSynthesisUtterance(phrase.slice(offset));
      utterance._offset = offset;
      utterance.onboundary = event => {
        if (event.charIndex >= 0 && offset+event.charIndex < phrase.length) {
          utterance._offset = offset+event.charIndex;
        }
      };
      speech = utterance;
      utterance.lang = voice.lang;
      utterance.voice = voice;
      utterance.rate = Number(speed.value);
      utterance.pitch = dialogue || george(voice) ? 1 : 0.78;
      utterance.volume = voiceLevel;
      const current = () => token === ticket && speech === utterance;
      utterance.onstart = () => { if (current()) { utterance._started = true; clearTimeout(watchdog); } };
      utterance.onend = () => { if (current()) completed(ticket,line,parts); };
      utterance.onerror = () => { if (current()) fallback(ticket); };
      watchdog = setTimeout(() => {
        if (active && current()) fallback(ticket);
      },builtin ? 5500 : 10000);
      synth.speak(utterance);
    } catch { fallback(ticket); }
  }
  function start() {
    if(projectIndex)refreshIndex();
    const check = passages();
    if (check.length !== lines.length || check.some((p,i) => p.el !== lines[i].el || p.text !== lines[i].text ||
          p.role !== lines[i].role || (recorded() && p.at !== lines[i].at))) {
      stop(changed);
      return;
    }
    if (recorded() && (!ready || !authorised() || audio.error)) return failed();
    if (!recorded() && !speech) {
      if (!started || !Object.keys(selected).length) refreshVoices();
      if (roles.some(role => !el(role).value)) {
        stop(noVoice);
        settingsOpen(true);
        return;
      }
      for (const role of roles) selected[role] = el(role).value;
    }
    active = started = true;
    status(recorded() ? '' : selectionNotice());
    render();
    if (recorded()) {
      audio.playbackRate = Number(speed.value);
      const ticket = ++token;
      audio.play().catch(() => { if (token === ticket && active) { stop(badAudio); settingsOpen(true); } });
    } else if (speech?.builtIn) {
      const current = speech;
      beginContext().catch(() => { if (speech === current) localFailure(); });
    } else if (speech) {
      const pending = speech, ticket = token;
      synth.resume();
      if (!pending._started) watchdog = setTimeout(() => {
        if (active && speech === pending) fallback(ticket);
      }, builtin ? 5500 : 10000);
    }
    else {
      if (useBuiltIn() && !internal(selected[lines[position].role])) beginContext().catch(() => {});
      speak(++token,resumeOffset);
      resumeOffset = 0;
    }
  }
  function jump(index, seconds) {
    if (recorded() && !ready) return;
    const playing = active;
    cancel();
    part = 0;
    position = Math.min(last,Math.max(0,index));
    started = true;
    if (recorded()) {
      audio.currentTime = seconds ?? lines[position].at;
      sync();
    }
    if (playing) start();
    else render();
  }
  toggle.onclick = () => {
    if (!active) { start(); return; }
    active = false;
    clearTimeout(watchdog);
    clearTimeout(timer);
    if (recorded()) audio.pause();
    else if (speech?.builtIn) {
      if (speech.source) context.suspend().catch(() => {});
      else cancelSpeech();
    } else if (speech) synth.pause();
    render();
  };
  el('stop').onclick = () => { stop(); toggle.focus({preventScroll:true}); };
  el('prev').onclick = () => jump(position-1);
  el('next').onclick = () => jump(position+1);
  bar.oninput = () => recorded() ? jump(position,Number(bar.value)) : jump(Number(bar.value));
  speed.onchange = () => {
    remember(mode.value+'.rate',speed.value);
    if (recorded() && audio) audio.playbackRate = Number(speed.value);
    else if (started) jump(position);
  };
  mode.onchange = () => {
    stop();
    setRate();
    initialise();
  };
  for (const role of roles) el(role).onchange = () => {
    engineFailed=false;failedVoices.clear();
    overrides[role] = el(role).value;
    remember('narrator.'+role,el(role).value);
    refreshVoices();
    if (started) jump(position);
    else { status(''); render(); }
  };
  el('controls').setAttribute('aria-controls','listen-options');
  el('controls').onclick = () => {
    if (!started && !recorded()) refreshVoices();
    settingsOpen(el('settings').hidden);
  };
  el('retry').onclick = () => { stop(); initialise(); };
  function showText(show) {
    el('text').hidden = !show;
    el('transcript').setAttribute('aria-expanded',String(show));
    if (show) el('lines').scrollTop = rows[position].offsetTop;
  }
  el('transcript').onclick = () => showText(el('text').hidden);
  el('locate').onclick = () => {
    const target = lines[position].el;
    collapse();
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex','-1');
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'center'});
  };
  player.addEventListener('keydown',evt => {
    if (evt.key === 'Escape') {
      if (!el('text').hidden && (el('text').contains(evt.target) || el('settings').hidden || evt.target === el('transcript'))) {
        evt.stopPropagation(); showText(false); el('transcript').focus();
      } else if (!el('settings').hidden) {
        evt.stopPropagation(); settingsOpen(false); el('controls').focus();
      }
    }
  });
  if (synth?.addEventListener) on(synth,'voiceschanged',() => {
    if (recorded()) return;
    if (started && Object.keys(selected).length) {
      const live = localVoices().map(matched);
      if (roles.every(role => internal(selected[role]) || live.includes(selected[role]))) return;
      clearTimeout(timer);
      if (engineFailed) { cancelSpeech();useDevice(token); } else fallback(token);
      return;
    }
    refreshVoices();
    if (voices.length && el('status').textContent === noVoice) status(selectionNotice());
    render();
  });
  on(document,'listen:stop',() => stop());
  on(document,'input',evt => {
    if (started && !player.contains(evt.target) && !music?.box.contains(evt.target) && !evt.target.closest('.mc-deck, .media-level')) stop();
  });
  on(document,'click',evt => {
    if (started && evt.target.closest('.pager button, .finder .clear, .lang a, a[href*="index.html"], a[href^="#/"]')) stop();
  },true);
  function disposeReader() {
    stop();
    discardAudio();
    engine?.dispose();
    if (context && context.state !== 'closed') context.close().catch(() => {});
    context = engine = voiceGain = null;
  }
  on(window,'pagehide',disposeReader);
  site?.signal.addEventListener('abort',disposeReader,{once:true});
  on(window,'pageshow',evt => {
    if (!evt.persisted) return;
    voiceLevel = readVolume();
    applyVoiceLevel();
    initialise();
  });
  settingsOpen(false);
  initialise();
})();

};
if(window.readingReady)window.readingReady.then(listenNow);else listenNow();
}
if (site) site.reader=reader;
reader();
})();
