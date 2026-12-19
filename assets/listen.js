/* Playback uses visible editorial text only. Optional voices must be local. */
(() => {
  'use strict';
  const player = document.querySelector('[data-player]');
  if (!player) return;
  const nl = document.documentElement.lang.toLowerCase().startsWith('nl');
  const t = (en, dutch) => nl ? dutch : en;
  const lang = t('en-GB', 'nl-NL');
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
  function passages() {
    return Array.from(document.querySelectorAll('[data-say]'))
      .filter(el => el.getClientRects().length && !el.parentElement.closest('[data-say]'))
      .map(el => ({
        el, text: textOf(el).replace(/\s+/gu, ' ').trim(),
        role: el.dataset.say === 'q' ? 'q' : 'a',
        at: el.dataset.at?.trim() ? Number(el.dataset.at) : NaN
      })).filter(p => p.text);
  }
  const lines = passages();
  const interview = lines.some(p => p.role === 'q');
  const missing = t('No listening text is available.', 'Er is geen luistertekst beschikbaar.');
  if (!lines.length) { player.textContent = missing; return; }
  const last = lines.length - 1;
  const recording = player.dataset.recording || '';
  const cuesValid = lines.every((p,i) => Number.isFinite(p.at) && (i ? p.at > lines[i - 1].at : p.at === 0));
  const audio = recording && cuesValid ? new Audio() : null;
  const browser = t('Local synthetic voice', 'Lokale kunststem');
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
  const noRecording = t('No recording available.', 'Geen opname beschikbaar.');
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
  const toggle = el('toggle'), mode = el('mode'), speed = el('rate'), bar = player.querySelector('input');
  if (recording) mode.add(new Option(original,'audio'));
  mode.add(new Option(browser,'speech'));
  el('modes').hidden = !recording;
  for (const x of [0.8, 0.9, 1, 1.15, 1.3]) speed.add(new Option(x.toLocaleString(lang)+'×', String(x)));
  const recorded = () => mode.value === 'audio';
  // Persist explicit speed and voice choices only, never listening history.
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
  const rows = lines.map((p,i) => {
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
  });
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
  // Do not silently substitute another narrator for an unavailable
  // answer voice in this language. Ignore preferences for other languages.
  function sameLanguage(key) {
    try {
      const row = JSON.parse(key);
      return Array.isArray(row) && row.length === 3 && row.every(v => typeof v === 'string') &&
        locale({lang: row[2]}).split('-')[0] === lang.slice(0,2);
    } catch { return false; }
  }
  let missingAnswer = false;
  function defaults() {
    missingAnswer = false;
    const find = id => voices.find(v => matched(v) === id);
    const saved = role => find(overrides[role] ?? recall('voice.'+role));
    let a = saved('a');
    if (!dialogue) return {a: a || voices.find(v => likely(v,'a')) || voices[0]};
    let q = saved('q');
    const requested = overrides.a ?? recall('voice.a') ?? readSetting(inheritedVoice);
    const previous = find(requested);
    missingAnswer = !previous && sameLanguage(requested);
    if (!a && previous && previous !== q && !likely(previous,'q')) a = previous;
    if (!q && !a) a = voices.find(v => likely(v,'a'));
    q = q || voices.find(v => v !== a && likely(v,'q')) || voices.find(v => v !== a) || a;
    a = a || voices.find(v => v !== q && likely(v,'a')) || voices.find(v => v !== q) || q;
    if (missingAnswer || (journal && a && !saved('a') && likely(a,'q'))) a = null;
    return {q,a};
  }
  function refreshVoices() {
    voices = [...new Map(localVoices().map(v => [matched(v),v])).values()]
      .sort((a,b) => score(b)-score(a));
    const chosen = defaults();
    for (const role of roles) {
      const field = el(role);
      field.replaceChildren(new Option(voices.length ? t('Choose voice','Kies een stem') : t('No local voice','Geen lokale stem'),''));
      for (const v of voices) {
        field.add(new Option(v.name+' ('+v.lang+')',matched(v)));
      }
      field.value = chosen[role] ? matched(chosen[role]) : '';
      field.disabled = !voices.length;
    }
  }
  function settingsOpen(show) {
    el('settings').hidden = !show;
    el('controls').setAttribute('aria-expanded',String(show));
    render();
  }
  function render() {
    const isAudio = recorded();
    const kind = isAudio ? original : browser;
    const label = active ? t('Pause','Pauze') : started ? t('Resume','Hervat') : listen;
    if (toggle.dataset.state !== label+kind) {
      toggle.innerHTML = icon(active ? 'pause' : 'play')+'<span>'+label+'</span><span class="lp-kind">'+kind+'</span>';
      toggle.dataset.state = label+kind;
    }
    toggle.setAttribute('aria-label',label+' · '+kind);
    toggle.disabled = isAudio && !ready;
    el('tools').hidden = !started && el('settings').hidden;
    el('progress').hidden = el('tools').hidden && !isAudio;
    el('stop').disabled = !started;
    el('prev').disabled = !position || (isAudio && !ready);
    el('next').disabled = position === last || (isAudio && !ready);
    el('retry').hidden = started;
    el('voices').hidden = isAudio;
    const policy = t('Only voices marked as local by your browser are offered. Your voice and speed choices stay on this device.',
      'Alleen stemmen die je browser als lokaal markeert zijn beschikbaar. Je stemkeuze en snelheid blijven op dit apparaat.');
    el('note').textContent = isAudio ? '' : (recording ? '' : noRecording+' ') + policy;
    el('hint').textContent = isAudio && !ready ? t('Transcript only.','Alleen transcript.') :
      (recording ? '' : noRecording+' ') + t('Select a passage to move to it.', 'Kies een passage om erheen te gaan.');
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
  function cancel() {
    token++;
    clearTimeout(timer);
    if (speech) {
      speech = null;
      synth.cancel();
      if (synth.paused) synth.resume();
    }
    if (audio) audio.pause();
    active = false;
  }
  function stop(message='') {
    cancel();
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
  const segmenter = typeof Intl.Segmenter === 'function' ?
    new Intl.Segmenter(lang,{granularity:'sentence'}) : null;
  function chunks(text) {
    let sentences = segmenter ? Array.from(segmenter.segment(text),p => p.segment.trim()) : [text];
    if (sentences.join(' ') !== text) sentences = [text];
    const result = [];
    for (const sentence of sentences) {
      let chunk = '';
      for (const word of sentence.split(' ')) {
        if (chunk && chunk.length + 1 + word.length > 220) {
          result.push(chunk);
          chunk = '';
        }
        chunk += (chunk ? ' ' : '') + word;
      }
      if (chunk) result.push(chunk);
    }
    return result;
  }
  function speak(ticket) {
    if (!active || ticket !== token) return;
    const line = lines[position];
    if (!line.el.getClientRects().length || textOf(line.el).replace(/\s+/gu,' ').trim() !== line.text) {
      stop(changed); return;
    }
    const parts = line.parts ??= chunks(line.text);
    const voice = localVoices().find(v => matched(v) === selected[line.role]);
    if (!voice) { stop(choose); refreshVoices(); settingsOpen(true); return; }
    const utterance = new SpeechSynthesisUtterance(parts[part]);
    speech = utterance;
    utterance.lang = voice.lang;
    utterance.voice = voice;
    utterance.rate = Number(speed.value);
    utterance.pitch = dialogue ? 1 : 0.78;
    utterance.volume = 1;
    const current = () => token === ticket && speech === utterance;
    utterance.onend = () => {
      if (!current()) return;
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
    };
    utterance.onerror = () => {
      if (current()) { stop(t('Voice unavailable. Try again.','Stem niet beschikbaar. Probeer opnieuw.')); settingsOpen(true); }
    };
    try { synth.speak(utterance); } catch { utterance.onerror(); }
  }
  function start() {
    const check = passages();
    if (check.length !== lines.length || check.some((p,i) => p.el !== lines[i].el || p.text !== lines[i].text ||
          p.role !== lines[i].role || (recorded() && p.at !== lines[i].at))) {
      stop(changed);
      return;
    }
    if (recorded() && (!ready || !authorised() || audio.error)) return failed();
    if (!recorded()) {
      if (!voices.length) refreshVoices();
      if (!voices.length || roles.some(role => !el(role).value)) {
        const unavailable = t('Saved answer voice unavailable. Choose a local voice or read the transcript.',
          'De bewaarde antwoordstem is niet beschikbaar. Kies een lokale stem of lees het transcript.');
        stop(missingAnswer ? unavailable : voices.length ? choose : noVoice);
        settingsOpen(true);
        return;
      }
      const available = localVoices().map(matched);
      if (roles.some(role => !available.includes(el(role).value))) {
        stop(choose); refreshVoices(); settingsOpen(true); return;
      }
      for (const role of roles) selected[role] = el(role).value;
    }
    active = started = true;
    status('');
    render();
    if (recorded()) {
      audio.playbackRate = Number(speed.value);
      const ticket = ++token;
      audio.play().catch(() => { if (token === ticket && active) { stop(badAudio); settingsOpen(true); } });
    } else if (speech) synth.resume();
    else speak(++token);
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
    clearTimeout(timer);
    if (recorded()) audio.pause();
    else if (speech) synth.pause();
    render();
  };
  el('stop').onclick = () => stop();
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
    overrides[role] = el(role).value;
    remember('voice.'+role,el(role).value);
    refreshVoices();
    if (started) jump(position);
  };
  el('controls').setAttribute('aria-controls','listen-options');
  el('controls').onclick = () => settingsOpen(el('settings').hidden);
  el('retry').onclick = () => { stop(); initialise(); };
  function showText(show) {
    el('text').hidden = !show;
    el('transcript').setAttribute('aria-expanded',String(show));
    if (show) el('lines').scrollTop = rows[position].offsetTop;
  }
  el('transcript').onclick = () => showText(el('text').hidden);
  el('locate').onclick = () => {
    const target = lines[position].el;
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
  if (synth) synth.addEventListener('voiceschanged',() => {
    if (recorded()) return;
    if (started) {
      const live = localVoices().map(matched);
      if (roles.every(role => live.includes(selected[role]))) return;
      stop(choose); settingsOpen(true);
    }
    refreshVoices();
  });
  document.addEventListener('listen:stop',() => stop());
  document.addEventListener('input',evt => {
    if (started && !player.contains(evt.target)) stop();
  });
  document.addEventListener('click',evt => {
    if (started && evt.target.closest('.pager button, .finder .clear, .lang a, a[href*="index.html"], a[href^="#/"]')) stop();
  },true);
  window.addEventListener('pagehide',() => { stop(); discardAudio(); });
  window.addEventListener('pageshow',evt => { if (evt.persisted) initialise(); });
  settingsOpen(false);
  initialise();
})();
