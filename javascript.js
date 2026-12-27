'use strict';

// Visitors with the 2.1 offline cache can still receive the old HTML once.
if (!document.querySelector('#main')) {
  const fresh = new URL(location.href);
  if (!fresh.searchParams.has('v')) {
    fresh.searchParams.set('v', '3');
    location.replace(fresh);
  }
} else init();

function init() {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const main = $('#main');
  const panel = $('#panel');
  const {indices, clamp, shuffle, draw, lines, timeline, indexAt} = Engine;
  const chapters = [
    {name:'Devenir', hook:'Trouver ton rythme', desc:'Poser le premier geste et revenir, même après un jour sans.', color:'#ffc493', icon:'sun'},
    {name:'Évoluer', hook:'Changer de regard', desc:'Explorer une autre piste et essayer ce que tu ne maîtrises pas encore.', color:'#82f0d7', icon:'leaf'},
    {name:'Respecter', hook:'Faire de la place', desc:'Écouter jusqu’au dernier mot, poser tes limites et réparer un faux pas.', color:'#ffb9df', icon:'heart'},
    {name:'Garder le cap', hook:'Choisir ton attention', desc:'Distinguer ce qui compte du bruit autour et savoir quand faire une pause.', color:'#a1c8ff', icon:'compass'}
  ];
  const all = indices(chapters.length);
  const songDuration = 147;
  const spotify = 'https://open.spotify.com/intl-fr/track/1aQVtfrvRqHV4SbTtlCYkE';
  const baseDuration = n => songDuration * n / 24;
  const icons = {
    home:'<path d="M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
    route:'<circle cx="6" cy="18" r="3"/><circle cx="18" cy="6" r="3"/><path d="M15 6H7a3 3 0 0 0 0 6h10a3 3 0 0 1 0 6H9"/>',
    flag:'<path d="M5 22V4m0 0c6-5 9 4 16 0v11c-8 4-10-5-16 0"/>',
    book:'<path d="M12 6C8 3 4 4 2 4v15c3 0 6-1 10 2 4-3 7-2 10-2V4c-3 0-6-1-10 2Zm0 0v15"/>',
    settings:'<circle cx="12" cy="12" r="3.3"/><path d="m9.5 4 .6-2h3.8l.6 2 2 .9 2-.9L21 6.7l-.9 2 .9 1.8 1 .5v2l-1.6.7-.8 2 .9 2-2.7 2.7-2-.9-1.8.8-.5 1.7h-3l-.6-1.7-2-.8-2 .9-2.7-2.7.9-2-.8-2-1.3-.6v-2.4l1.5-.6.8-2-.9-2 2.7-2.6 2 .9Z"/>',
    sliders:'<path d="M3 6h4m4 0h10M3 12h10m4 0h4M3 18h6m4 0h8"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="11" cy="18" r="2"/>',
    play:'<path fill="currentColor" stroke="none" d="M5.5 4.2a1.8 1.8 0 0 1 2.7-1.6l13 7.8a1.86 1.86 0 0 1 0 3.2l-13 7.8a1.8 1.8 0 0 1-2.7-1.6Z"/>',
    pause:'<path stroke-width="4.6" d="M7.5 5v14m9-14v14"/>',
    next:'<path fill="currentColor" d="m5 5 10 7L5 19Z"/><path d="M19 5v14" stroke-width="2.6"/>',
    prev:'<path fill="currentColor" d="M19 5 9 12l10 7Z"/><path d="M5 5v14" stroke-width="2.6"/>',
    arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
    diagonal:'<path d="M5 19 19 5M6 5h13v13"/>',
    back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    right:'<path d="m9 6 6 6-6 6"/>',
    shuffle:'<path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3.5-1.5 5-3.5m4-5c1.4-2 2.6-3.5 4-3.5h3m-3-3 3 3-3 3"/>',
    heart:'<path d="M12 21S2 15 2 8.5a5.4 5.4 0 0 1 10-3 5.4 5.4 0 0 1 10 3C22 15 12 21 12 21Z"/>',
    star:'<path fill="currentColor" stroke="none" d="M10 1C11 9 12 10.5 20 12C12 13.5 11 15 10 23C9 15 8 13.5 0 12C8 10.5 9 9 10 1ZM20 0Q20.5 3.5 24 4Q20.5 4.5 20 8Q19.5 4.5 16 4Q19.5 3.5 20 0Z"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    sun:'<path d="M2 18h20M6 21h12m-12-7a6 6 0 0 1 12 0M12 2v3M3 5l2 2m14 0 2-2M2 13h1m18 0h1"/>',
    leaf:'<path d="M5 19C0 10 8 4 21 3c0 12-4 19-16 16Zm-2 3L15 10"/>',
    compass:'<circle cx="12" cy="12" r="10"/><path d="m17 7-3 7-7 3 3-7Z"/>',
    expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
    shrink:'<path d="M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5"/>',
    mute:'<path d="M11 4 5 9H2v6h3l6 5zm5 5 6 6m-6 0 6-6"/>',
    volume:'<path d="M11 4 5 9H2v6h3l6 5Zm4 4q4 4 0 8m3-11q7 7 0 14"/>',
    upload:'<path d="M12 16V3m-5 5 5-5 5 5M3 15v5h18v-5"/>',
    download:'<path d="M12 3v13m-5-5 5 5 5-5M3 16v5h18v-5"/>',
    note:'<path d="M4 20v-4L17 3a1.5 1.5 0 0 1 2 0l2 2a1.5 1.5 0 0 1 0 2L8 20Zm10-14 4 4"/>',
    trash:'<path d="M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7"/>',
    repeat:'<path d="M4 10a8.3 8.3 0 1 1 1 7M4 4v6h6"/>',
    plus:'<path d="M12 4v16M4 12h16"/>'
  };
  const icon = (id, size=20) => `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true">${icons[id]}</svg>`;
  const esc = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const two = n => String(n).padStart(2, '0');
  const clock = seconds => `${Math.floor(seconds / 60)}:${two(Math.floor(seconds % 60))}`;
  const timeLabel = seconds => {
    const n = Math.round(seconds);
    return n >= 60 ? `${Math.floor(n/60)} min${n % 60 ? ' ' + two(n%60) : ''}` : `${n} s`;
  };
  const date = ts => new Date(ts).toLocaleDateString('fr-FR',{day:'numeric', month:'long',year:'numeric'});
  const round = (action, glyph, hint, extra='') => `<button type="button" class="circle" data-do="${action}" aria-label="${hint}" title="${hint}" ${extra}>${icon(glyph)}</button>`;
  const action = (act, label, glyph='', style='glass', extra='') => `<button type="button" class="btn ${style}" data-do="${act}" ${extra}>${glyph ? icon(glyph,19) : ''}${label}</button>`;
  const cover = id => `chapter-${id}.webp`;
  const tint = id => `--tone:${chapters[id].color};--art:url('${cover(id)}')`;
  const brow = label => `<div class="eyebrow">${icon('star',18)}${label}</div>`;
  const challengeList = tales.flatMap(({challenges}, ch) => challenges.map(([name, task, question, min], i) => ({key:`${ch}-${i}`, ch, name, task, question, min})));
  const findTask = key => challengeList.find(t => t.key === key);

  const storageKey = 'better.journey.3';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function defaults() {
    return {prefs:{auto:true, calm:motion.matches, large:false, volume:0.66}, bags:{}, recent:{}, saved:[], entries:[], visited:[], voyages:0, completed:0, checkpoint:null};
  }
  let db = defaults(), storageOK = true;
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (stored) db = {...db,...stored,prefs:{...db.prefs,...stored.prefs}};
  } catch { storageOK = false; }

  let toastId;
  function toast(message) {
    const box = $('#toast');
    box.textContent = message;
    box.classList.add('visible');
    clearTimeout(toastId);
    toastId = setTimeout(()=>box.classList.remove('visible'), 3200);
  }
  function save() {
    try { localStorage.setItem(storageKey,JSON.stringify(db)); }
    catch {
      if (storageOK) toast('Stockage indisponible. Tes changements restent dans cet onglet.');
      storageOK = false;
    }
  }
  function applyPrefs() {
    document.body.classList.toggle('calm', db.prefs.calm);
    document.body.classList.toggle('large', db.prefs.large);
  }
  function entry(kind, values) {
    const record = {kind, at:Date.now(), ...values};
    db.entries.unshift(record);
    save();
    return record;
  }

  let page = '', selection = [...all], length = 2, filter = -1, maxMinutes = 10, tab = 'recents';
  let task = null, timerId, remaining, until, activeTimer = false;
  let run = null, result = null, raf, autoReturn = false, previousPage = 'accueil';
  let track = null, fileToken = 0, loadingTrack = false, external = false;
  const durationFor = n => track?.audio.duration || (external ? songDuration : baseDuration(n));
  const soundName = () => track ? esc(track.name) : 'YARARARA';
  const wave = '<span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
  function musicButton() {
    $$('.music').forEach(el => {
      el.innerHTML = `${wave}<span>${soundName()}</span>${icon('down',15)}`;
      el.classList.toggle('enabled',Boolean(track || external));
    });
  }
  function chapterCard(i) {
    const c = chapters[i];
    return `<button type="button" data-do="chapter" data-id="${i}" class="chapter-card" style="${tint(i)}" aria-label="Lancer le chapitre ${i+1}, ${c.name}">
      <span class="card-pic"></span>
      <span class="card-top">${icon(c.icon,21)}<span>${two(i+1)}</span></span>
      <span class="card-foot"><span>${c.name}</span><span class="arrow-ring">${icon('arrow',18)}</span></span>
    </button>`;
  }

  function home() {
    const pending = db.checkpoint;
    const lengthText = timeLabel(durationFor(24));
    main.innerHTML = `<div class="shell home">
      <section class="hero" aria-labelledby="hero-title">
        <div class="hero-copy">
          ${brow('Voyage intérieur')}
          <h1 id="hero-title">BETTER</h1>
          <p>Un peu mieux qu’hier.<br>Un pas à la fois.</p>
          <div class="row hero-actions">
            ${action('begin','Commencer','play','primary')}
            ${action('custom','Personnaliser','sliders')}
          </div>
          <div class="meta">${pending ? `<button class="link" data-do="resume">${icon('repeat',16)} Reprendre · ${chapters[pending.ids[Math.floor(pending.index/3)][0]].name} ${icon('right',14)}</button>` :
            `${icon('clock',15)} ${db.prefs.auto || external || track ? lengthText : 'Lecture libre'}<b></b>4 chapitres<b></b>24 phrases`}</div>
        </div>
      </section>
      <section class="explore" aria-labelledby="explore-heading">
        <div class="section-head"><h2 id="explore-heading">Les chapitres</h2>
          <button type="button" class="link" data-do="random">${icon('shuffle',18)}Au hasard</button>
        </div>
        <div class="cards">${all.map(chapterCard).join('')}</div>
      </section>
    </div>`;
  }
  function heading(badge, title, lead) {
    return `<div class="intro">${brow(badge)}<h1>${title}</h1><p>${lead}</p></div>`;
  }
  function toggle(label, id, checked, text='') {
    return `<label class="toggle"><span>${label}${text ? `<small>${text}</small>` : ''}</span><input type="checkbox" data-pref="${id}" ${checked?'checked':''}><i></i></label>`;
  }
  function parcours() {
    main.innerHTML = `<div class="shell inner">
      ${heading('Parcours','Ton voyage','Choisis un ou plusieurs chapitres. Les scènes changent à chaque départ.')}
      <div class="builder">
        <div class="selection">${all.map(i => `<button class="scene" style="${tint(i)}" data-do="select" data-id="${i}" aria-pressed="${selection.includes(i)}">
          <span class="num">${two(i+1)} ${icon(chapters[i].icon,19)}</span><span class="tick">${icon('check',16)}</span>
          <strong>${chapters[i].name}</strong><span>${chapters[i].desc}</span>
        </button>`).join('')}</div>
        <section class="surface customize">
          <h2>À ton rythme</h2>
          <fieldset><legend>Récits par chapitre</legend>
          <div class="choices">${[[1,'Éclair'],[2,'Classique'],[4,'Intense']].map(([n,label])=>`<button data-do="length" data-id="${n}" aria-pressed="${length===n}">${label}<small>${n} ${n===1?'récit':'récits'}</small></button>`).join('')}</div></fieldset>
          ${toggle('Lecture automatique','auto',db.prefs.auto,'Mets sur pause à tout moment.')}
          <button class="sound-row" data-do="music">${wave}<span>${track?soundName():external?'YARARARA · chrono':'Choisir la musique'}</span>${icon('right',17)}</button>
          <div id="recap" aria-live="polite"></div>
          ${action('launch','Lancer le voyage','play','primary wide')}
        </section>
      </div>
    </div>`;
    updateSelection();
  }
  function updateSelection() {
    const n = selection.length * length * 3;
    const secs = durationFor(n);
    const auto = db.prefs.auto || external || Boolean(track);
    $('#recap').textContent = n ? `${selection.length} ${selection.length===1?'chapitre':'chapitres'}   ·   ${n} phrases   ·   ${auto?timeLabel(secs):'Lecture libre'}${auto && secs/n < 3.8 ? ' · Rythme rapide' : ''}` : 'Choisis au moins un chapitre.';
    $('[data-do="launch"]').disabled = !n;
    $$('[data-do="select"]').forEach(btn => btn.setAttribute('aria-pressed',selection.includes(+btn.dataset.id)));
    $$('[data-do="length"]').forEach(btn => btn.setAttribute('aria-pressed',length===+btn.dataset.id));
    const input = $('[data-pref="auto"]',main);
    input.checked = auto;
    input.disabled = Boolean(track || external);
    input.closest('label').querySelector('small').textContent = track || external ? 'Activée par la synchro musicale.' : 'Mets sur pause à tout moment.';
  }

  // Reader. The audio element is the only time source when a file is active.
  function setCues() {
    run.duration = durationFor(run.slides.length);
    run.cues = timeline(run.slides, run.duration, track?.peaks);
  }
  function launch(parts, count, pending = null) {
    if (!parts.length) return;
    if (loadingTrack) { toast('Lecture du fichier en cours…'); return; }
    if (track && track.audio.duration < (pending?.ids.length || parts.length * count) * 3 * 2.4) {
      modal('Piste trop courte',`<p>Cette piste laisse moins de 2,4 secondes par phrase. Choisis un voyage plus court ou une autre piste.</p>
        <div class="row">${action('music','Musique','volume','primary')}${action('custom','Parcours','route')}</div>`);
      return;
    }
    const picks = pending || draw(tales,parts,count,db);
    if (!pending) {
      db.bags = picks.bags;
      db.recent = picks.recent;
    }
    const ids = picks.ids;
    const slides = lines(tales, ids);
    const order = [...new Set(ids.map(pair => pair[0]))];
    run = {ids, slides, order, count:ids.length/order.length, index:-1, t:0, playing:false, visited:pending?.visited || []};
    setCues();
    run.t = run.cues[pending?.index || 0];
    if (track) track.audio.currentTime = run.t;
    if (page !== 'bilan' && page !== 'lecture') previousPage = page;
    go('lecture',page === 'bilan');
    if ((db.prefs.auto || track) && !external) play();
  }

  function reader() {
    main.innerHTML = `<section class="reader" aria-label="Lecture immersive">
      <div class="scenery" aria-hidden="true"></div>
      <div class="read-head">
        <button class="link exit" data-do="exit">${icon('back')}<span>Quitter</span></button>
        <div class="stage-links">${run.order.map(ch => `<button data-do="jump" data-id="${ch}" title="${chapters[ch].name}" aria-label="Aller au chapitre ${chapters[ch].name}">${two(ch+1)}<i></i></button>`).join('')}</div>
        <div class="tools">
          <button type="button" class="music" data-do="music" aria-label="Musique et synchronisation"></button>
          ${document.fullscreenEnabled ? round('fullscreen','expand','Plein écran') : ''}
        </div>
      </div>
      <div class="stage">
        <div id="current-chapter" class="eyebrow"></div>
        <div class="line-wrap"><h1 id="current-phrase" aria-live="polite" aria-atomic="true"></h1></div>
        <div class="beat" aria-hidden="true"><i></i><i></i><i></i></div>
      </div>
      <div class="console">
        <div class="read-stats"><span id="position"></span><span id="time"></span></div>
        <input id="seek" type="range" min="0" max="${run.duration}" step="0.01" value="${run.t}" aria-label="Position dans le voyage">
        <div class="transport">
          ${round('like','heart','Garder cette phrase')}
          <div class="playback">${round('prev','prev','Phrase précédente')}${round('toggle','play','Lecture')}${round('next','next','Phrase suivante')}</div>
          ${round('settings','settings','Réglages')}
        </div>
        <div id="sync-label"></div>
      </div>
    </section>`;
    run.index = -1;
    musicButton();
    updateSlide(indexAt(run.cues,run.t));
    updateProgress();
    updatePlay();
    let x,y;
    const stage = $('.stage');
    stage.addEventListener('touchstart', e => {
      x = e.touches[0].clientX;
      y = e.touches[0].clientY;
    },{passive:true});
    stage.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - x;
      if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - y)*1.6) step(dx<0?1:-1);
    },{passive:true});
  }
  function updateSlide(index) {
    if (!run || run.index === index) return;
    const {chapter, text, beat, story, key} = run.slides[index];
    const c = chapters[chapter];
    if (run.slides[run.index]?.chapter !== chapter) {
      $('.reader').style.setProperty('--tone',c.color);
      const old = $('.scenery');
      const bg = document.createElement('div');
      bg.className = 'scenery incoming';
      bg.setAttribute('aria-hidden','true');
      bg.style.backgroundImage = `url("${cover(chapter)}")`;
      old.before(bg);
      if (db.prefs.calm) old.remove();
      else {
        old.className = 'outgoing';
        setTimeout(() => old.remove(), 1000);
      }
      $('#current-chapter').innerHTML = `${icon(c.icon,22)}${c.name}`;
    }
    run.index = index;
    if (!run.visited.includes(key)) run.visited.push(key);
    const storyKey = chapter + '-' + story;
    if (!db.visited.includes(storyKey) && [0,1,2].every(n=>run.visited.includes(storyKey+'-'+n))) db.visited.push(storyKey);
    db.checkpoint = {ids:run.ids, index, visited:run.visited};
    save();
    const line = $('#current-phrase');
    line.textContent = text;
    if (!db.prefs.calm && line.animate) {
      line.getAnimations().forEach(a=>a.cancel());
      line.animate([{opacity:0,transform:'translateY(12px)',filter:'blur(3px)'},{opacity:1,transform:'none',filter:'none'}],{duration:420,easing:'ease-out'});
    }
    $$('.beat i').forEach((el,i) => el.classList.toggle('here',i===beat));
    $$('[data-do="jump"]').forEach(el => {
      const ch = +el.dataset.id;
      el.setAttribute('aria-current',ch===chapter?'step':'false');
      el.classList.toggle('past',run.order.indexOf(ch)<run.order.indexOf(chapter));
    });
    $('[data-do="prev"]').disabled = index === 0;
    const next = $('[data-do="next"]');
    const end = index === run.slides.length - 1;
    next.innerHTML = icon(end?'check':'next');
    next.title = end ? 'Terminer le voyage' : 'Phrase suivante';
    next.setAttribute('aria-label',next.title);
    const localIndex = index - run.slides.findIndex(s=>s.chapter === chapter);
    $('#position').textContent = `Phrase ${two(index+1)} / ${two(run.slides.length)}   ·   Récit ${1+Math.floor(localIndex/3)} / ${run.count}`;
    updateLike();
  }
  function updateLike() {
    const saved = db.saved.includes(run.slides[run.index].key);
    const btn = $('[data-do="like"]');
    btn.setAttribute('aria-pressed',saved);
    btn.title = saved ? 'Retirer des favoris' : 'Garder cette phrase';
    btn.setAttribute('aria-label',btn.title);
  }
  function updateProgress() {
    const seek = $('#seek');
    seek.value = run.t;
    seek.style.setProperty('--progress', (run.t / run.duration * 100) + '%');
    const time = clock(run.t);
    const label = `${time} / ${clock(run.duration)}`;
    if ($('#time').textContent !== label) {
      $('#time').textContent = label;
      seek.setAttribute('aria-valuetext',label);
    }
  }
  function updatePlay() {
    if (!run || !$('.reader')) return;
    const btn = $('[data-do="toggle"]');
    btn.innerHTML = icon(run.playing?'pause':'play',24);
    btn.title = run.playing?'Pause':'Lecture';
    btn.setAttribute('aria-label',btn.title);
    document.body.classList.toggle('playing',run.playing);
    $('#sync-label').textContent = external
      ? (run.playing ? 'Chrono Spotify · Ajuste le curseur pour recaler.' : 'Lance Spotify, puis appuie sur lecture ici.')
      : track ? `Synchro locale · ${track.name}` : run.playing ? '' : 'À ton rythme · Utilise les flèches pour avancer.';
  }
  function position() {
    return track ? track.audio.currentTime : (performance.now()-run.start)/1000;
  }
  function frame() {
    if (!run?.playing) return;
    run.t = Math.min(position(),run.duration);
    if (run.t >= run.duration || track?.audio.ended) { finish(); return; }
    updateSlide(indexAt(run.cues,run.t));
    updateProgress();
    raf = requestAnimationFrame(frame);
  }
  function play() {
    if (!run || run.playing) return;
    run.start = performance.now() - 1000 * run.t;
    run.playing = true;
    if (track) {
      const session = run;
      track.audio.play().catch(err=>{
        if (run===session && run.playing && err.name!=='AbortError') {
          pause();
          toast('Lecture impossible. Vérifie le fichier ou passe en mode silencieux.');
        }
      });
    }
    updatePlay();
    raf = requestAnimationFrame(frame);
  }
  function pause() {
    if (!run) return;
    cancelAnimationFrame(raf);
    if (run.playing) run.t = clamp(position(),0,run.duration);
    track?.audio.pause();
    run.playing = false;
    updatePlay();
  }
  function seekTo(time) {
    if (!run) return;
    run.t = clamp(time,0,run.duration-0.01);
    run.start = performance.now() - 1000 * run.t;
    if (track) track.audio.currentTime = run.t;
    updateSlide(indexAt(run.cues,run.t));
    updateProgress();
  }
  function step(dir) {
    if (!run) return;
    const i = run.index+dir;
    if (i >= run.slides.length) return finish();
    if (i >= 0) seekTo(run.cues[i]+0.001);
  }
  function leave() {
    pause();
    run = null;
    if (document.fullscreenElement) document.exitFullscreen().catch(()=>{});
  }
  function finish() {
    if (!run) return;
    const {ids,order,count,visited,slides} = run;
    leave();
    const done = visited.length === slides.length;
    db.checkpoint = null;
    if (done) db.voyages++;
    const record = entry('voyage',{ids,done,title:order.map(i=>chapters[i].name).join(' · '), seen:visited.length, note:''});
    const options = shuffle(challengeList.filter(t=>order.includes(t.ch)));
    result = {order,count,record,options,option:0};
    go('bilan',true);
  }
  function bilan() {
    const {order,record,options,option} = result;
    const item = options[option];
    main.innerHTML = `<div class="shell inner summary">
      ${heading('Fin du voyage','Et maintenant ?',`${record.seen} phrases parcourues. Choisis une chose à essayer aujourd’hui.`)}
      <div class="builder">
        <section class="spotlight" style="${tint(item.ch)}">
          <div class="row">${icon('flag')}Défi proposé · ${item.min} min</div>
          <h2>${item.name}</h2><p>${item.task}</p>
          <div class="row">${action('challenge','Relever le défi','play','primary',`data-key="${item.key}"`)}
          ${round('another','shuffle','Proposer un autre défi')}</div>
        </section>
        <section class="surface">
          <h2>Un mot pour demain</h2>
          <p>Qu’est-ce que tu veux retenir de ce voyage ?</p>
          ${action('reflect',record.note?'Modifier ma note':'Écrire dans mon journal','note','glass wide')}
          <hr>
          ${action('again','Nouveau voyage','repeat','primary wide')}
          ${action('stars','Revoir mes récits','star','plain wide')}
          <a class="link centered" href="#accueil">${icon('home',17)}Retour à l’accueil</a>
        </section>
      </div>
    </div>`;
  }

  function defis() {
    const now = new Date();
    const day = Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000;
    const daily = challengeList[(day*17)%challengeList.length];
    main.innerHTML = `<div class="shell inner">
      ${heading('Défis','À toi de jouer','Une à dix minutes pour essayer quelque chose, loin de l’écran.')}
      <section class="spotlight daily" style="${tint(daily.ch)}">
        <div class="row">${icon('flag')}Défi du jour · ${daily.min} min</div>
        <h2>${daily.name}</h2><p>${daily.task}</p>
        ${action('challenge','Relever le défi','play','primary',`data-key="${daily.key}"`)}
      </section>
      <div class="filters">
        <div class="chips">${[-1,...all].map(i=>`<button data-do="filter" data-id="${i}" aria-pressed="${i===filter}">${i===-1?'Tous':chapters[i].name}</button>`).join('')}</div>
        <label class="duration">${icon('clock',17)}<select id="duration" aria-label="Temps disponible">
          ${[1,2,3,5,10].map(n=>`<option value="${n}" ${maxMinutes===n?'selected':''}>${n} min max.</option>`).join('')}
        </select></label>
      </div>
      <div class="task-grid"></div>
    </div>`;
    listTasks();
  }
  function listTasks() {
    const tasks = challengeList.filter(t=> (filter<0 || t.ch===filter) && t.min<=maxMinutes);
    $$('[data-do="filter"]').forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.id===filter));
    $('.task-grid').innerHTML = tasks.map(t=>{
      const done = db.entries.some(e=>e.kind==='defi' && e.key===t.key);
      return `<button class="task-card" data-do="challenge" data-key="${t.key}" style="${tint(t.ch)}">
        <span>${icon(chapters[t.ch].icon,16)}${chapters[t.ch].name} · ${t.min} min${done?'<b>Fait</b>':''}</span>
        <strong>${t.name}</strong>${icon('arrow',18)}
      </button>`;
    }).join('') || '<p>Aucun défi pour cette durée. Essaie un peu plus de temps.</p>';
  }
  function challenge(key) {
    task = findTask(key);
    remaining = task.min*60;
    activeTimer = false;
    modal(task.name,`<div class="task-pic" style="${tint(task.ch)}">${icon(chapters[task.ch].icon)}${chapters[task.ch].name}</div>
      <p class="instruction">${task.task}</p>
      <div class="timer"><span id="counter" role="timer">${clock(remaining)}</span>${round('timer','play','Démarrer le minuteur')}${round('resetTimer','repeat','Réinitialiser')}</div>
      <p class="hint" id="timer-help" role="status">Le minuteur est facultatif. Garde cette fenêtre ouverte pour le laisser tourner.</p>
      ${action('done','Je l’ai fait','check','primary wide')}`,'challenge');
  }
  function tick() {
    if (!activeTimer) return;
    remaining = Math.max(0,Math.ceil((until-Date.now())/1000));
    $('#counter').textContent = clock(remaining);
    if (!remaining) {
      stopTimer();
      $('#timer-help').textContent = 'Temps écoulé. Prends le temps de finir si tu en as besoin.';
      $('[data-do="timer"]').disabled=true;
    }
  }
  function stopTimer() {
    clearInterval(timerId);
    activeTimer = false;
  }
  function timer(reset=false) {
    if (activeTimer || reset) stopTimer();
    else {
      until = Date.now()+remaining*1000;
      activeTimer=true;
      timerId = setInterval(tick,250);
    }
    const btn = $('[data-do="timer"]');
    btn.innerHTML = icon(activeTimer?'pause':'play');
    btn.title = activeTimer?'Pause':'Démarrer le minuteur';
    btn.setAttribute('aria-label',btn.title);
    if (reset) {
      remaining = task.min*60;
      $('#counter').textContent = clock(remaining);
      $('#timer-help').textContent = 'Le minuteur est facultatif.';
      btn.disabled=false;
    }
  }
  function completeTask() {
    stopTimer();
    db.completed++;
    const record = entry('defi',{title:task.name,key:task.key,note:''});
    if (page==='defis') listTasks();
    if (page==='journal') journal();
    noteDialog(record,task.question,'Défi relevé','Ton défi est enregistré. Tu peux ajouter une note.');
  }
  const favoriteLine = key => {
    const [ch,story,beat]=key.split('-').map(Number);
    return {ch,text:tales[ch].stories[story][beat],scene:tales[ch].stories[story],beat};
  };
  function journal() {
    const stats = [[db.voyages,'Voyages complets'],[`${db.visited.length} / 96`,'Récits lus'],[db.completed,'Défis relevés'],[db.saved.length,'Favoris']];
    main.innerHTML = `<div class="shell inner">
      <div class="section-head journal-head">
        ${heading('Journal','Ton chemin',storageOK?'Ces souvenirs restent dans ce navigateur.':'Stockage indisponible. Tes souvenirs restent dans cet onglet.')}
        <div class="row">${action('note','Écrire','note','primary')}${round('export','download','Exporter le journal')}</div>
      </div>
      <div class="stats surface">${stats.map(([n,s])=>`<div><strong>${n}</strong><span>${s}</span></div>`).join('')}</div>
      <div class="chips journal-tabs">${[['recents','Activité'],['stars','Récits'],['likes','Favoris'],['notes','Notes']].map(([key,title])=>`<button data-do="tab" data-key="${key}" aria-pressed="${key===tab}">${title}</button>`).join('')}</div>
      <section id="entries"></section>
    </div>`;
    listEntries();
  }
  function listEntries() {
    $$('[data-do="tab"]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.key===tab));
    if (tab==='stars') {
      $('#entries').innerHTML = `<p class="sky-help">Chaque récit lu en entier allume une étoile. Touche une étoile brillante pour relire la scène.</p>
        <div class="star-maps">${all.map(starMap).join('')}</div>`;
      return;
    }
    const likes = tab === 'likes';
    const html = likes ? db.saved.map(key=>{
      const {ch,text}=favoriteLine(key);
      return `<article class="entry" style="${tint(ch)}"><div><small>${chapters[ch].name}</small>
        <p>${esc(text)}</p>
        <button class="link" data-do="context" data-key="${key}">Relire la scène ${icon('right',15)}</button></div>
        ${round('unlike','heart','Retirer des favoris',`aria-pressed="true" data-key="${key}"`)}
      </article>`;
    }).join('') : db.entries.map((e,i)=>{
      if(tab==='notes' && !e.note) return '';
      return `<article class="entry"><div><small>${date(e.at)} · ${e.kind==='voyage'?(e.done?'Voyage complet':'Voyage parcouru'):e.kind==='defi'?'Défi relevé':'Note personnelle'}</small>
        ${e.title?`<h3>${esc(e.title)}</h3>`:''}${e.note?`<p>${esc(e.note)}</p>`:''}
        <div class="row"><button class="link" data-do="edit" data-id="${i}">${icon('note',15)}${e.note?'Modifier':'Ajouter une note'}</button>
        ${e.kind==='defi'?`<button class="link" data-do="challenge" data-key="${e.key}">Refaire le défi ${icon('arrow',16)}</button>`:''}</div></div>
        ${round('remove','trash','Supprimer cette entrée',`data-id="${i}"`)}</article>`;
    }).join('');
    $('#entries').innerHTML = html || `<div class="surface empty">${icon(likes?'heart':tab==='notes'?'note':'route',30)}
      <h2>${likes?'Les phrases qui te restent':tab==='notes'?'Une idée à garder ?':'Le premier pas'}</h2>
      <p>${likes?'Touche le cœur en pleine lecture pour garder une phrase ici.':tab==='notes'?'Garde une trace de ce que tu as envie d’essayer.':'Tes voyages et tes défis apparaîtront ici une fois terminés.'}</p>
      ${tab==='notes'?action('note','Écrire une note','plus'):action('begin','Commencer','play')}</div>`;
  }
  function starMap(ch) {
    const read = new Set(db.visited);
    const stars = indices(tales[ch].stories.length);
    const count = stars.filter(i=>read.has(ch+'-'+i)).length;
    const nodes = stars.map(i=>{
      const key = ch+'-'+i;
      const point = `--x:${Math.sin(i*7+ch*11)*11}px;--y:${Math.cos(i*13+ch*23)*9}px`;
      return read.has(key) ?
        `<button data-do="story" data-key="${key}" style="${point}" aria-label="Relire le récit ${i+1} du chapitre ${chapters[ch].name}" title="Récit ${two(i+1)}">${icon('star',21)}</button>` :
        `<span aria-hidden="true" style="${point}"></span>`;
    });
    return `<section class="star-map" style="${tint(ch)}">
      <div class="section-head"><h3>${chapters[ch].name}</h3><span>${count} / ${stars.length}</span></div>
      <div class="stars">${nodes.join('')}</div>
      <button class="link" data-do="chapter" data-id="${ch}">${count===stars.length?'Rejouer':'Explorer'} ${icon('arrow',17)}</button>
    </section>`;
  }
  function openStory(key) {
    const [ch,id] = key.split('-').map(Number);
    const rows = tales[ch].stories[id].map((line,beat)=>{
      const name = key+'-'+beat;
      const saved = db.saved.includes(name);
      return `<div class="replay-line"><p>${esc(line)}</p>${round('pin', 'heart', saved?'Retirer des favoris':'Garder cette phrase',`data-key="${name}" aria-pressed="${saved}"`)}</div>`;
    });
    modal(chapters[ch].name+' · '+two(id+1),rows.join(''),'replay');
  }
  let editTarget;
  function noteDialog(record=null, question='Qu’as-tu envie de retenir ?', title='Une note pour toi', hint='') {
    editTarget=record;
    modal(title,`<label class="note-label" for="note">${esc(question)}</label>
      <textarea id="note" rows="5" maxlength="1600" placeholder="Écris ici…" autofocus>${esc(record?.note || '')}</textarea>
      ${hint?`<p class="hint">${esc(hint)}</p>`:''}
      <div class="row">${action('store','Enregistrer','check','primary')}${action('dismiss',hint?'Passer':'Annuler')}</div>`, 'note');
  }
  function storeNote() {
    const note=$('#note').value.trim();
    if (!note) {
      $('#note').focus();
      $('#note').setCustomValidity('Écris quelques mots pour enregistrer ta note.');
      $('#note').reportValidity();
      return;
    }
    if (editTarget) {
      editTarget.note=note;
      save();
    } else entry('note',{note});
    dismiss();
    if (page==='journal') journal();
    if (page==='bilan') bilan();
    toast('Note enregistrée dans ton journal.');
  }
  function exportJournal() {
    const text = ['BETTER   ·   Mon journal',date(Date.now()),'',
      ...db.entries.map(e=>`${date(e.at)}   ${e.title || 'Note'}\n${e.note||''}`),'','Mes phrases',
      ...db.saved.map(k=>favoriteLine(k).text)].join('\n\n');
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'}));
    a.download='BETTER-journal.txt';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  }

  function modal(title, content, kind='other') {
    if (!panel.open) {
      autoReturn = Boolean(run?.playing);
      if (run) pause();
    }
    panel.dataset.kind = kind;
    panel.innerHTML = `<div class="dialog-body"><div class="section-head"><h2 id="modal-heading">${esc(title)}</h2>${round('dismiss','close','Fermer')}</div>${content}</div>`;
    if (!panel.open) panel.showModal();
    panel.scrollTop = 0;
    ($('[autofocus]',panel)||$('button',panel))?.focus({preventScroll:true});
  }
  function dismiss(resume=true) {
    stopTimer();
    panel.close();
    if (run && autoReturn && resume) play();
    autoReturn=false;
  }
  function settings() {
    modal('Réglages',`<div class="prefs">
      ${toggle('Lecture automatique','auto',db.prefs.auto,'Au départ, sans synchronisation musicale.')}
      ${toggle('Mouvements réduits','calm',db.prefs.calm,'Désactive les animations et les particules.')}
      ${toggle('Grand texte','large',db.prefs.large,'Agrandit les phrases pendant la lecture.')}
      </div>
      <details><summary>Comment jouer ?</summary>
        <p>Commencer lance les quatre chapitres. Choisis une image pour découvrir un seul thème, ou compose ton voyage dans Parcours.</p>
        <p>En lecture, balaie le texte ou utilise les flèches du clavier. Espace lance ou met en pause. Le cœur garde la phrase dans ton journal. Échap quitte la lecture.</p>
        <p>Quitter garde ta position. Un nouveau départ la remplace. Une fois la lecture terminée, tu peux choisir un défi concret.</p>
      </details>
      <details><summary>À propos de BETTER</summary>
        <p>Le progrès peut ressembler à une page raturée, à des excuses sincères ou à un peu de repos. À toi de décider du prochain pas.</p>
        <h3>3.0 · Décembre 2026</h3><p>Quatre paysages, 96 récits, 40 défis, un journal et un lecteur synchronisé.</p>
        <h3>2.0 · Automne 2026</h3><p>Les quatre thèmes se rejoignent dans une lecture continue de 48 phrases. YARARARA accompagne le voyage.</p>
        <h3>1.1 et 1.2 · Août 2026</h3><p>Les phrases sont réorganisées, l’introduction évolue et la première recommandation musicale arrive.</p>
        <h3>1.0 · 28 juillet 2026</h3><p>BETTER débute avec six lettres, six parties et deux cœurs blancs. 🤍🤍</p>
        <p>Typographies <a href="outfit-OFL.txt" target="_blank" rel="noopener">Outfit</a> et <a href="manrope-OFL.txt" target="_blank" rel="noopener">Manrope</a>.</p>
      </details>
      <details><summary>Mes données</summary>
        <p>Sur ce navigateur uniquement, BETTER conserve ta progression, tes favoris, tes notes et tes réglages. Ton fichier audio reste en mémoire jusqu’au retrait ou au rechargement.</p>
        <div class="row">${action('export','Exporter','download')}${action('wipe','Tout effacer','trash','danger',run?'disabled':'')}</div>
        ${run?'<p>Quitte la lecture pour effacer tes données.</p>':''}
      </details>`, 'settings');
  }
  function music() {
    modal('Musique',`<div class="album">
      <div class="cover">${wave}</div><div><h3>YARARARA</h3><small>AnythingBecomeMoe · 2 min 27</small></div>
      <a class="circle" href="${spotify}" target="_blank" rel="noopener noreferrer" aria-label="Ouvrir YARARARA sur Spotify">${icon('diagonal')}</a>
      </div>
      <section class="mode ${track?'selected':''}">
        <h3>${track?'Piste connectée':'Synchronisation automatique'}</h3>
        ${track?`<p class="track-label">${soundName()} · ${clock(track.audio.duration)}</p>
          <div class="volume">${icon('volume',18)}<input type="range" min="0" max="1" step="0.01" value="${db.prefs.volume}" id="volume" aria-label="Volume"></div>
          <p>La lecture suit le fichier${track.peaks?' et ses accents sonores':''}. Il reste sur ton appareil.</p>`:
          '<p>Choisis ton fichier de YARARARA ou un autre morceau. Le texte suivra la lecture, même après une pause ou un saut.</p>'}
        ${action('file',loadingTrack?'Analyse en cours…':track?'Changer de fichier':'Choisir un fichier audio','upload','glass wide',loadingTrack?'disabled':'')}
        <div id="audio-error" role="alert"></div>
      </section>
      <section class="mode ${external?'selected':''}">
        <h3>Avec Spotify · Calage manuel</h3>
        <p><a href="${spotify}" target="_blank" rel="noopener noreferrer">Ouvre YARARARA ${icon('diagonal',13)}</a>, puis démarre le chrono du voyage à la même seconde. Le curseur permet de recaler le texte. BETTER ne contrôle pas Spotify.</p>
        ${action('external',external?'Chrono activé · Recaler':'Utiliser le chrono de 2 min 27','clock','glass wide')}
      </section>
      ${track || external ? action('silence','Continuer sans musique','mute','glass wide'):action('dismiss','Continuer sans musique','mute','plain wide')}`, 'music');
  }
  function changeMusic(next, useTimer) {
    fileToken++;
    loadingTrack=false;
    const old = track;
    if (old) {
      old.audio.pause();
      old.audio.onended = null;
      old.audio.onerror = null;
      old.audio.removeAttribute('src');
      URL.revokeObjectURL(old.url);
    }
    const ratio = run ? run.t / run.duration : 0;
    track=next;
    external=useTimer;
    if (track) {
      track.audio.volume=db.prefs.volume;
      track.audio.onended=()=>{ if (run?.playing) finish(); };
      track.audio.onerror=()=>{ if (run) pause(); toast('Erreur de lecture. Choisis un autre fichier audio.'); };
    }
    if (run) {
      setCues();
      run.t=Math.min(run.duration-0.01,ratio*run.duration);
      if (track) track.audio.currentTime = run.t;
      reader();
    } else refresh();
    musicButton();
    dismiss(false);
    if (run && !external && (track || db.prefs.auto)) play();
  }
  async function loadFile(file) {
    if (!file) return;
    const token=++fileToken;
    const url=URL.createObjectURL(file);
    const audio=new Audio();
    loadingTrack=true;
    music();
    try {
      await new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>reject(new Error('Lecture trop longue. Essaie un autre fichier.')),14000);
        audio.onloadedmetadata=()=>{clearTimeout(timeout);resolve();};
        audio.onerror=()=>{clearTimeout(timeout);reject(new Error('Fichier illisible. Essaie un MP3, un WAV ou un autre format compatible.'));};
        audio.preload='auto';
        audio.src=url;
      });
      if (!Number.isFinite(audio.duration) || audio.duration < 8) throw new Error('Choisis un morceau d’au moins 8 secondes avec une durée lisible.');
      if (run && audio.duration/run.slides.length<2.4) throw new Error('Cette piste est trop courte pour le voyage en cours.');
      let peaks = null;
      if (window.OfflineAudioContext && file.size<45000000 && audio.duration<=600) {
        try {
          const context = new OfflineAudioContext(1,1,16000);
          peaks = Engine.attacks(await context.decodeAudioData(await file.arrayBuffer()));
        } catch { /* Playback time remains authoritative if analysis is unavailable. */ }
      }
      if (!panel.open || panel.dataset.kind!=='music' || token!==fileToken) return;
      changeMusic({url,audio,peaks,name:file.name.replace(/\.[^.]+$/,'') || 'Ma piste'}, false);
      toast(run?'Lecture synchronisée.':'Piste prête. Lance ton voyage.');
    } catch (error) {
      if (panel.open && token===fileToken && $('#audio-error')) {
        loadingTrack=false;
        music();
        $('#audio-error').textContent=error.message;
      }
    } finally {
      if (track?.url!==url) URL.revokeObjectURL(url);
      if (token===fileToken) loadingTrack=false;
    }
  }

  const screens = {accueil:home,parcours,defis,journal,lecture:reader,bilan};
  function refresh() { screens[page](); }
  function go(destination,replace=false) {
    if (panel.open) dismiss(false);
    if (!Object.hasOwn(screens,destination) || (destination==='lecture' && !run) || (destination==='bilan' && !result)) {
      destination='accueil';
      replace=true;
    }
    if (page==='lecture' && destination!=='lecture' && run) leave();
    if (location.hash!=='#'+destination) {
      history[replace?'replaceState':'pushState'](null,'','#'+destination);
    }
    page=destination;
    document.body.dataset.page=page;
    $('#site-header').hidden=page==='lecture';
    document.title=`BETTER · ${{accueil:'Voyage intérieur',parcours:'Parcours',defis:'Défis',journal:'Journal',lecture:'Lecture',bilan:'Fin du voyage'}[page]}`;
    $$('.tabs a').forEach(el=>el.setAttribute('aria-current',el.hash==='#'+page?'page':'false'));
    refresh();
    musicButton();
    window.scrollTo(0,0);
    main.focus({preventScroll:true});
  }
  function route() {
    if (location.hash==='#main') return;
    go(location.hash.slice(1)||'accueil',true);
  }
  function removeEntry(i) {
    const item = db.entries[i];
    if (item.kind==='defi') db.completed=Math.max(0,db.completed-1);
    if (item.kind==='voyage' && item.done) db.voyages=Math.max(0,db.voyages-1);
    db.entries.splice(i,1);
    if(result?.record===item) result=null;
    save();
    dismiss();
    journal();
  }

  document.addEventListener('click', event => {
    const target=event.target.closest('[data-do]');
    if (!target || target.disabled) return;
    const id=+target.dataset.id, key=target.dataset.key;
    switch(target.dataset.do) {
      case 'begin': launch(all,2); break;
      case 'custom': go('parcours'); break;
      case 'random': launch(shuffle(all).slice(0,1),4); break;
      case 'chapter': launch([id],4); break;
      case 'resume': launch(all,2,db.checkpoint); break;
      case 'select':
        selection=selection.includes(id)?selection.filter(i=>i!==id):[...selection,id].sort();
        updateSelection();
        break;
      case 'length': length=id; updateSelection(); break;
      case 'launch': launch(selection,length); break;
      case 'settings': settings(); break;
      case 'music': music(); break;
      case 'file': $('#audio-file').click(); break;
      case 'silence': changeMusic(null,false); break;
      case 'external':
        changeMusic(null,true);
        if(!run) toast('Le chrono attendra ton départ dans le lecteur.');
        break;
      case 'dismiss': dismiss(); break;
      case 'exit': go(previousPage,true); break;
      case 'toggle': run.playing?pause():play(); break;
      case 'prev': step(-1); break;
      case 'next': step(1); break;
      case 'jump': seekTo(run.cues[run.slides.findIndex(s=>s.chapter===id)]+0.001); break;
      case 'fullscreen':
        (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())
          .catch(()=>toast('Plein écran indisponible sur cet appareil.'));
        break;
      case 'like': {
        const name = run.slides[run.index].key;
        if (db.saved.includes(name)) db.saved=db.saved.filter(k=>k!==name);
        else db.saved.unshift(name);
        save();
        updateLike();
        break;
      }
      case 'another': result.option=(result.option+1)%result.options.length; bilan(); break;
      case 'again': launch(result.order,result.count); break;
      case 'reflect': noteDialog(result.record,'Quelle sera ta prochaine action ?'); break;
      case 'filter': filter=id; listTasks(); break;
      case 'challenge': challenge(key); break;
      case 'timer': timer(); break;
      case 'resetTimer': timer(true); break;
      case 'done': completeTask(); break;
      case 'note': noteDialog(); break;
      case 'store': storeNote(); break;
      case 'edit': noteDialog(db.entries[id]); break;
      case 'tab': tab=key; listEntries(); break;
      case 'stars': tab='stars'; go('journal'); break;
      case 'story': openStory(key); break;
      case 'pin': {
        const keep=!db.saved.includes(key);
        db.saved=keep?[key,...db.saved]:db.saved.filter(k=>k!==key);
        target.setAttribute('aria-pressed',keep);
        target.title=keep?'Retirer des favoris':'Garder cette phrase';
        target.setAttribute('aria-label',target.title);
        save();
        journal();
        break;
      }
      case 'context': {
        const {ch,scene,beat}=favoriteLine(key);
        modal(chapters[ch].name,scene.map((l,i)=>`<p class="excerpt ${i===beat?'highlight':''}">${esc(l)}</p>`).join(''));
        break;
      }
      case 'unlike': db.saved=db.saved.filter(k=>k!==key);save();journal();break;
      case 'export': exportJournal();break;
      case 'remove': modal('Supprimer cette entrée ?',`<p>Sa note sera également supprimée.</p><div class="row">${action('dismiss','Annuler')}${action('confirmRemove','Supprimer','trash','danger',`data-id="${id}"`)}</div>`); break;
      case 'confirmRemove': removeEntry(id); break;
      case 'wipe': modal('Effacer tes données ?',`<p>Cette action efface le journal, les favoris, la progression et les réglages de BETTER dans ce navigateur.</p><div class="row">${action('dismiss','Annuler')}${action('confirmWipe','Tout effacer','trash','danger')}</div>`);break;
      case 'confirmWipe':
        db=defaults();result=null;tab='recents';selection=[...all];length=2;
        save();applyPrefs();dismiss();go('accueil',true);toast('Données effacées.');
        break;
    }
  });
  document.addEventListener('input',event=>{
    const el=event.target;
    if (el.id==='seek') seekTo(+el.value);
    if (el.id==='note') el.setCustomValidity('');
    if (el.id==='volume' && track) {track.audio.volume=+el.value;db.prefs.volume=+el.value;save();}
  });
  document.addEventListener('change',event=>{
    const el=event.target;
    if(el.id==='duration') {maxMinutes=+el.value;listTasks();}
    if(el.id==='audio-file') {
      const file=el.files[0];
      el.value='';
      loadFile(file);
    }
    if(el.dataset.pref) {
      db.prefs[el.dataset.pref]=el.checked;
      save();
      applyPrefs();
      if(page==='parcours') updateSelection();
      if(page==='accueil') home();
    }
  });
  document.addEventListener('keydown',e=>{
    if (!run || panel.open || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key==='Escape') { e.preventDefault(); go(previousPage,true);return; }
    if (e.target.matches('input,textarea,select')) return;
    if (e.key==='ArrowRight' || e.key==='ArrowLeft') {
      e.preventDefault();step(e.key==='ArrowRight'?1:-1);
    }
    if (e.code==='Space' && !e.target.closest('button,a')) {
      e.preventDefault(); if (!e.repeat) run.playing?pause():play();
    }
  });
  document.addEventListener('fullscreenchange',()=>{
    const btn=$('[data-do="fullscreen"]');
    if (!btn) return;
    btn.innerHTML=icon(document.fullscreenElement?'shrink':'expand');
    btn.title=document.fullscreenElement?'Quitter le plein écran':'Plein écran';
    btn.setAttribute('aria-label',btn.title);
  });
  panel.addEventListener('cancel',e=>{ e.preventDefault(); dismiss(); });
  panel.addEventListener('click',e=>{ if(e.target===panel) dismiss(); });
  window.addEventListener('hashchange',route);
  window.addEventListener('pagehide',()=>{ if(run) pause(); });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && run && !external) pause();
    if (!document.hidden && activeTimer) tick();
  });
  $$('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
  $('#dust').innerHTML = indices(40).map(()=>`<i style="left:${Math.random()*99}%;top:${8+Math.random()*80}%;animation-delay:-${Math.random()*14}s;animation-duration:${7+Math.random()*7}s"></i>`).join('');
  applyPrefs();
  route();
  if (!storageOK) toast('Stockage indisponible. Tes souvenirs restent dans cet onglet.');
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
    navigator.serviceWorker.register('./service-worker.js').catch(()=>console.warn('BETTER · Mode hors ligne indisponible.'));
  }
}
