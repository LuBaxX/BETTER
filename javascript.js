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
    {name:'Garder le cap', hook:'Choisir ton attention', desc:'Distinguer ce qui compte du bruit autour et savoir quand faire une pause.', color:'#a1c8ff', icon:'compass'},
    {name:'Oser', desc:'Poser ta question, entrer dans la salle ou proposer une idée, même avec le trac.', color:'#ffb788', icon:'wing'},
    {name:'Créer', desc:'Détourner un objet familier, un bug ou un trait de travers pour inventer un monde.', color:'#d9b3ff', icon:'brush'},
    {name:'Rebondir', desc:'Rejouer le moment où ça a coincé et chercher une nouvelle prise.', color:'#9ce3ce', icon:'rise'},
    {name:'Se connaître', desc:'Remarquer ce qui te ressemble, ce qui te surprend et ce qui a changé.', color:'#ffc7ee', icon:'mirror'},
    {name:'Se rapprocher', desc:'Retrouver un ami, ouvrir une conversation ou faire une place à quelqu’un.', color:'#ffc699', icon:'people'},
    {name:'Ralentir', desc:'Faire une vraie pause et retrouver les petits détails qui passent trop vite.', color:'#7ae4ff', icon:'sea'},
    {name:'Apprendre', desc:'Tester ce que tu as compris et trouver la question qui fera la différence.', color:'#85f7ce', icon:'scope'},
    {name:'Transmettre', desc:'Partager un geste, une histoire ou l’astuce que tu aurais aimé connaître.', color:'#ffdb87', icon:'gift'}
  ];
  const all = indices(chapters.length);
  const collections = ['Origines','Élan','Horizons'].map((name,i)=>({name, ids:all.slice(i*4,i*4+4)}));
  const totalStories = tales.reduce((n,t)=>n+t.stories.length,0);
  const songDuration = 147;
  const spotify = 'https://open.spotify.com/intl-fr/track/1aQVtfrvRqHV4SbTtlCYkE';
  const pace = fast => fast ? 3 : 1;
  const minTime = fast => fast ? 1.65 : 2.4;
  const icons = {
    wing:'<path d="M22 2 3 10l8 3 3 8 8-19ZM11 13 22 2"/>',
    brush:'<path d="M10 14c-2-2-5-1-6 2l-2 5c4 1 11-1 8-7Zm-2-1L19 2l3 3-11 11"/>',
    rise:'<path d="M3 19 10 12l4 4 7-10m-6 0h6v6M3 14l6-6"/>',
    mirror:'<circle cx="12" cy="12" r="9"/><path d="M12 3a5 5 0 0 1 0 9 5 5 0 0 0 0 9M9 8h.1M15 16h.1"/>',
    people:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a6 6 0 0 1 6-5h2a6 6 0 0 1 6 5v2m1-17a4 4 0 0 1 0 8m1 3a6 6 0 0 1 4 6"/>',
    sea:'<path d="M2 6q3-3 7 0t7 0 6 0M2 12q3-3 7 0t7 0 6 0M2 18q3-3 7 0t7 0 6 0"/>',
    scope:'<path d="m3 13 3-2-2-4 13-5 4 9-14 3-1-3m6 3-4 7m5-7 4 7M14 4l3 8"/>',
    gift:'<path d="M4 13v8h16v-8M2 8h20v5H2Zm10 0v13m0-13C1 8 5-4 12 8c7-12 11 0 0 0Z"/>',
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
    return {prefs:{auto:true, fast:true, novel:true, calm:motion.matches, large:false, volume:0.66}, bags:{}, recent:{}, saved:[], excerpts:{}, entries:[], visited:[], voyages:0, completed:0, checkpoint:null, thread:null};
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

  const nextCollection = () => collections[(db.departures || 0) % collections.length];
  const pendingChapter = point => point.plan
    ? Roman.placeAt(point.plan,point.index)
    : point.ids[Math.floor(point.index/3)][0];
  let page = '', selection = [...nextCollection().ids], length = 2, filter = -1, maxMinutes = 10, tab = 'recents';
  let task = null, timerId, remaining, until, activeTimer = false;
  let run = null, result = null, raf, autoReturn = false, previousPage = 'accueil';
  let track = null, localTrack = null, fileToken = 0, loadingTrack = false, external = false;
  let storingTrack = false;
  const scored = () => Boolean(track?.yara || external);
  const cycleTime = () => track?.capture || external ? songDuration : track?.audio.duration;
  function durationFor(n,fast=db.prefs.fast) {
    if (fast && (!track || scored())) return Engine.fastTime(n,cycleTime());
    if (scored()) return cycleTime()*Engine.passes(n);
    return track?.audio.duration || songDuration*n/24;
  }
  const soundName = () => track ? esc(track.name) : external ? 'Chrono' : 'YARARARA';
  const wave = '<span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
  function musicButton() {
    $$('.music').forEach(el => {
      el.innerHTML = `${wave}<span>${soundName()}</span>${icon('down',15)}`;
      el.classList.toggle('enabled',Boolean(track || external));
      el.setAttribute('aria-label',track?'Musique activée · '+track.name:external?'Musique · Chrono manuel':'Musique · Activer YARARARA');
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
    const novel = db.prefs.novel;
    const active = novel && db.thread;
    const n = 24 * pace(db.prefs.fast);
    const lengthText = timeLabel(durationFor(n));
    main.innerHTML = `<div class="shell home">
      <section class="hero" aria-labelledby="hero-title">
        <div class="hero-copy">
          ${brow(novel?'La ligne 18':'Voyage intérieur')}
          <h1 id="hero-title">BETTER</h1>
          <p>${novel ? active ? 'Le jeu est resté ouvert.<br>Lou t’attend.' : 'Huit mois sans un mot.<br>Ce soir, Lou t’invite à jouer.' : 'Un peu mieux qu’hier.<br>Un pas à la fois.'}</p>
          <div class="row hero-actions">
            ${action('begin',active?'Continuer':'Commencer','play','primary')}
            ${action('custom','Personnaliser','sliders')}
          </div>
          <div class="meta">${pending ? `<button class="link" data-do="resume">${icon('repeat',16)} Reprendre · ${chapters[pendingChapter(pending)].name} ${icon('right',14)}</button>` :
            `${icon('clock',15)} ${db.prefs.auto || external || track ? lengthText : 'Lecture libre'}<b></b>${nextCollection().name}<b></b>${n} phrases`}</div>
        </div>
      </section>
      <section class="explore" aria-labelledby="explore-heading">
        <div class="section-head"><h2 id="explore-heading">Les ${all.length} chapitres</h2>
          <button type="button" class="link" data-do="random">${icon('shuffle',18)}Au hasard</button>
        </div>
        ${novel?'<p class="route-hint">Choisis un lieu. L’histoire continue là où tu en es.</p>':''}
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
      ${heading('Parcours','Ton voyage',db.prefs.novel?'Choisis une collection ou touche « Tout retirer », puis les lieux dans l’ordre que tu veux. La même histoire te suit partout.':'Choisis une collection de quatre chapitres ou compose ta propre sélection.')}
      <div class="chips presets" role="group" aria-label="Sélections de chapitres">
        ${[...collections.map(c=>c.name),'Les 12','Surprise','Tout retirer'].map((name,i)=>`<button data-do="preset" data-id="${i}">${i===4?icon('shuffle',15):''}${name}</button>`).join('')}
      </div>
      <div class="builder">
        <div class="selection">${all.map(i => `<button class="scene" style="${tint(i)}" data-do="select" data-id="${i}" aria-pressed="${selection.includes(i)}">
          <span class="num">${two(i+1)} ${icon(chapters[i].icon,19)}</span><span class="tick">${icon('check',16)}</span>
          <strong>${chapters[i].name}</strong><span>${db.prefs.novel?`<em>${Roman.place(i)}</em> · `:''}${chapters[i].desc}</span>
        </button>`).join('')}
        <button class="btn primary jump-options" data-do="options"></button></div>
        <section class="surface customize">
          <h2>À ton rythme</h2>
          <fieldset><legend>Durée par chapitre</legend>
          <div class="choices">${[[1,'Éclair'],[2,'Classique'],[4,'Intense']].map(([n,label])=>`<button data-do="length" data-id="${n}" aria-pressed="${length===n}">${label}<small>${n} ${n===1?'récit':'récits'}</small></button>`).join('')}</div></fieldset>
          <div class="reading-options">
            ${toggle('Rythme vif ×3','fast',db.prefs.fast,'Désactive pour lire à un rythme plus posé.')}
            ${toggle('Lecture automatique','auto',db.prefs.auto,'Mets sur pause à tout moment.')}
          </div>
          <button class="sound-row" data-do="music">${wave}<span>${track?soundName():external?'YARARARA · chrono':'Choisir la musique'}</span>${icon('right',17)}</button>
          <div id="recap" aria-live="polite"></div>
          ${action('launch','Lancer le voyage','play','primary wide')}
        </section>
      </div>
    </div>`;
    updateSelection();
  }
  function updateSelection() {
    const multiplier = pace(db.prefs.fast);
    const n = selection.length * length * 3 * multiplier;
    const secs = durationFor(n);
    const auto = db.prefs.auto || external || Boolean(track);
    const loops = scored() ? Engine.passes(n,db.prefs.fast) : 1;
    const repeat = loops>1 ? (external ? ' · Chrono en boucle' : ' · Piste en boucle') : '';
    $('#recap').textContent = n ? `${selection.length} ${selection.length===1?'chapitre':'chapitres'}   ·   ${n} phrases   ·   ${auto?timeLabel(secs):'Lecture libre'}${repeat}` : 'Choisis au moins un chapitre.';
    $$('[data-do="preset"]').forEach((el,i)=>{
      if (i<4) el.setAttribute('aria-pressed',String(selection)===String(collections[i]?.ids || all));
    });
    $('[data-do="launch"]').disabled = !n;
    const shortcut=$('[data-do="options"]');
    shortcut.innerHTML=`${selection.length} ${selection.length===1?'chapitre':'chapitres'} · Continuer ${icon('down',17)}`;
    shortcut.disabled=!n;
    $$('[data-do="select"]').forEach(btn => {
      const rank=selection.indexOf(+btn.dataset.id);
      btn.setAttribute('aria-pressed',rank!==-1);
      $('.tick',btn).textContent=rank===-1?'':String(rank+1);
      btn.setAttribute('aria-label',chapters[+btn.dataset.id].name+(rank===-1?'':' · Étape '+(rank+1)));
    });
    $$('[data-do="length"]').forEach(btn => {
      const count = +btn.dataset.id * multiplier * 3;
      btn.setAttribute('aria-pressed',length===+btn.dataset.id);
      $('small',btn).textContent = count + ' phrases';
    });
    $('[data-pref="fast"]',main).checked = db.prefs.fast;
    const input = $('[data-pref="auto"]',main);
    input.checked = auto;
    input.disabled = Boolean(track || external);
    input.closest('label').querySelector('small').textContent = track || external ? 'Activée par la synchro musicale.' : 'Mets sur pause à tout moment.';
  }

  // Reader. The audio element is the only time source when a file is active.
  function setCues() {
    run.duration = durationFor(run.slides.length,run.fast);
    const classic = !track && !external && db.prefs.auto && run.slides.length===24;
    // Keep every original cue even when a detour changes the word count.
    const base=run.plan?.stops ? Roman.slides({...run.plan,stops:null}) : run.slides;
    if (run.fast && (!track || scored())) run.score = Engine.fastScore(base,cycleTime());
    else run.score = scored() || classic ? Engine.score(base,cycleTime()) : null;
    run.cues = run.score?.cues || timeline(base, run.duration, track?.peaks);
    if (base!==run.slides) syncWords();
    run.pulse = -1;
    run.pass = 0;
  }
  function syncWords() {
    if (!run.score) return;
    const {score,cues,fast}=run;
    score.parts=run.slides.map(({text},i)=>fast ? [{text,at:cues[i]}] :
      Engine.groups(text,score.pulses.filter(t=>t>=cues[i] && t<cues[i+1])));
  }
  function choosePlace(chapter) {
    if (!run.plan) return seekTo(run.cues[run.slides.findIndex(s=>s.chapter===chapter)]+0.001);
    const {plan,index,slides,visited}=run;
    if (slides[index].chapter===chapter) return;
    (plan.stops ??= {})[index]=chapter;
    const seen=new Set(visited);
    run.slides=Roman.slides(plan);
    run.visited=run.slides.filter((s,i)=>seen.has(slides[i].key)).map(s=>s.key);
    syncWords();
    run.index=-1;
    updateSlide(index);
    updateProgress();
  }
  function alignFile() {
    if (!track) return;
    run.pass = Math.floor(run.t / cycleTime());
    const local = run.t - run.pass*cycleTime();
    track.audio.currentTime = track.capture ? Engine.capture.fileTime(local) : local;
  }
  function endPass() {
    if (!run?.playing || !track) return;
    const next = (run.pass+1)*cycleTime();
    if (next >= run.duration-0.01) { finish(); return; }
    pause();
    seekTo(next);
    play();
  }
  function launch(parts, length, pending = null, rotate = false, novel = db.prefs.novel) {
    if (!parts.length) return;
    if (loadingTrack) { toast('Lecture du fichier en cours…'); return; }
    // A checkpoint keeps the original tempo and IDs, including 3.1 saves.
    const plan = pending ? pending.plan : novel ? Roman.planFor(parts,length,db.prefs.fast,db.thread) : null;
    const fast = plan ? plan.fast : pending ? pending.ids[0][1] >= tales[pending.ids[0][0]].fastStart : db.prefs.fast;
    const count = length * pace(fast);
    const n = plan ? plan.order.length * plan.length * pace(fast) * 3 : (pending?.ids.length || parts.length * count) * 3;
    if (track && !scored() && track.audio.duration < n * minTime(fast)) {
      modal('Piste trop courte',`<p>Cette piste laisse moins de ${String(minTime(fast)).replace('.',',')} seconde${fast?'':'s'} par phrase. Choisis un voyage plus court ou une autre piste.</p>
        <div class="row">${action('music','Musique','volume','primary')}${action('custom','Parcours','route')}</div>`);
      return;
    }
    if (!pending && db.checkpoint?.plan) {
      const {plan:old,visited} = db.checkpoint;
      keepPassage(old,visited);
    }
    const picks = plan ? null : pending || draw(tales,parts,count,db,fast);
    if (!pending && rotate) db.departures = (db.departures || 0)+1;
    if (!pending && picks) {
      db.bags = picks.bags;
      db.recent = picks.recent;
    }
    const ids = picks?.ids;
    const slides = plan ? Roman.slides(plan) : lines(tales, ids);
    const order = plan ? plan.order : [...new Set(ids.map(pair => pair[0]))];
    run = {plan, ids, slides, order, fast, count:slides.length/3/order.length, index:-1, t:0, playing:false, visited:pending?.visited || []};
    setCues();
    run.t = run.cues[pending?.index || 0];
    alignFile();
    if (page !== 'bilan' && page !== 'lecture') previousPage = page;
    go('lecture',page === 'bilan');
    if ((db.prefs.auto || track) && !external) play();
  }

  function reader() {
    clearTimeout(toastId);
    $('#toast').classList.remove('visible');
    main.innerHTML = `<section class="reader${run.fast?' fast':''}${run.plan?' novel':''}" aria-label="Lecture immersive">
      <div class="scenery" aria-hidden="true"></div>
      <div class="read-head">
        <button class="link exit" data-do="exit">${icon('back')}<span>Quitter</span></button>
        <div class="stage-links ${run.order.length>4?'many':''}">${run.order.map(ch => `<button data-do="jump" data-id="${ch}" title="${run.plan?Roman.place(ch):chapters[ch].name}" aria-label="${run.plan?'Changer de lieu · '+Roman.place(ch):'Aller au chapitre '+chapters[ch].name}">${two(ch+1)}<i></i></button>`).join('')}</div>
        <div class="tools">
          <button type="button" class="music" data-do="music" aria-label="Musique et synchronisation"></button>
          ${document.fullscreenEnabled ? round('fullscreen','expand','Plein écran') : ''}
        </div>
      </div>
      <div class="stage">
        <div id="current-chapter" class="eyebrow"></div>
        ${run.plan?'<div class="landmark"></div>':''}
        <div class="line-wrap">
          ${run.fast?'<div class="echo" aria-hidden="true"><div></div><div></div></div>':''}
          <h1 id="current-phrase" aria-live="polite" aria-atomic="true"></h1>
        </div>
        ${run.plan?'<div class="path-progress" aria-hidden="true"><i></i></div>':'<div class="beat" aria-hidden="true"><i></i><i></i><i></i></div>'}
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
        ${external?`<div class="calibration">
          <button data-do="nudge" data-id="-1" aria-label="Reculer le texte de 0,2 seconde">− 0,2 s</button>
          <button data-do="anchor" title="Appuie au départ du passage que tu entends"></button>
          <button data-do="nudge" data-id="1" aria-label="Avancer le texte de 0,2 seconde">+ 0,2 s</button>
        </div>`:''}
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
    const slide = run.slides[index];
    const {chapter, text, beat, story, key} = slide;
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
      if (run.plan) {
        $('.landmark').textContent=Roman.transition(slide.from,chapter);
      }
    }
    run.index = index;
    if (!run.visited.includes(key)) run.visited.push(key);
    if (run.plan) {
      db.thread = Roman.cursor(run.plan,slide);
      db.checkpoint = {plan:run.plan, index, visited:run.visited};
    } else {
      const storyKey = chapter + '-' + story;
      if (!db.visited.includes(storyKey) && [0,1,2].every(n=>run.visited.includes(storyKey+'-'+n))) db.visited.push(storyKey);
      db.checkpoint = {ids:run.ids, index, visited:run.visited};
    }
    save();
    const line = $('#current-phrase');
    if (run.fast) {
      const echo = $('.echo');
      echo.firstElementChild.textContent = run.plan ? slide.echo.at(-2)||'' : beat===2 ? run.slides[index-2].text : '';
      echo.lastElementChild.textContent = run.plan ? slide.echo.at(-1)||'' : beat ? run.slides[index-1].text : '';
      line.classList.toggle('ending',run.plan?slide.accent:beat===2);
    }
    run.pulse = -1;
    line.replaceChildren();
    if (run.score) {
      const fragments = document.createDocumentFragment();
      for (const part of run.score.parts[index]) {
        const el=document.createElement('span');
        el.textContent=part.text;
        el.className='lyric-part';
        fragments.append(el);
      }
      line.append(fragments);
    } else line.textContent = text;
    if (!db.prefs.calm && line.animate) {
      line.getAnimations().forEach(a=>a.cancel());
      if (run.fast || run.score) line.animate([{opacity:.78,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:run.fast?100:125,easing:'ease-out'});
      else line.animate([{opacity:0,transform:'translateY(12px)',filter:'blur(3px)'},{opacity:1,transform:'none',filter:'none'}],{duration:420,easing:'ease-out'});
    }
    $$('.beat i').forEach((el,i) => el.classList.toggle('here',i===beat));
    $$('[data-do="jump"]').forEach(el => {
      const ch = +el.dataset.id;
      el.setAttribute('aria-current',ch===chapter?'step':'false');
      el.classList.toggle('past',ch!==chapter && run.order.indexOf(ch)<(slide.slot ?? run.order.indexOf(chapter)));
      if (ch===chapter && run.order.length>4) {
        const bar=el.parentElement;
        bar.scrollLeft=el.offsetLeft-(bar.clientWidth-el.offsetWidth)/2;
      }
    });
    $('[data-do="prev"]').disabled = index === 0;
    const next = $('[data-do="next"]');
    const end = index === run.slides.length - 1;
    next.innerHTML = icon(end?'check':'next');
    next.title = end ? 'Terminer le voyage' : 'Phrase suivante';
    next.setAttribute('aria-label',next.title);
    const localIndex = index - run.slides.findIndex(s=>s.chapter === chapter);
    const label = run.plan ? 'La ligne 18' : `Récit ${1+Math.floor(localIndex/3)} / ${run.count}`;
    $('#position').textContent = `Phrase ${two(index+1)} / ${two(run.slides.length)}   ·   ${label}`;
    updateLike();
  }
  function updateLike() {
    const saved = db.saved.includes(run.slides[run.index].key);
    const btn = $('[data-do="like"]');
    btn.setAttribute('aria-pressed',saved);
    btn.title = saved ? 'Retirer des favoris' : 'Garder cette phrase';
    btn.setAttribute('aria-label',btn.title);
  }
  const anchors = [[0,'Premier vers'],[15,'Premier refrain'],[27,'Reprise'],[44,'Dernier pont'],[48,'Refrain final']]
    .map(([i,label])=>[Engine.vocals[i],label]);
  function updateVerse() {
    if (!run.score) return;
    const i=indexAt(run.score.pulses,run.t);
    if (run.pulse===i) return;
    run.pulse=i;
    const parts=run.score.parts[run.index];
    $$('.lyric-part').forEach((el,k)=>{
      const active=parts[k].at<=run.t;
      el.classList.toggle('lit',active);
      el.classList.toggle('accent',active && (!parts[k+1] || parts[k+1].at>run.t));
    });
    const dot=$('.beat .here');
    if (!db.prefs.calm && dot?.animate) {
      dot.animate([{transform:'scale(1.25)',boxShadow:'0 0 16px var(--tone)'},{transform:'scale(1)',boxShadow:'0 0 0 transparent'}],{duration:370,easing:'ease-out'});
    }
    if (external) {
      const t=run.t%songDuration;
      const base = Math.floor(run.t/songDuration)*songDuration;
      const remaining = anchors.filter(([a])=>base+a < run.duration);
      const [at,label]=remaining.find(([a])=>a+6>t) || remaining.at(-1) || [0,'Départ'];
      const button=$('[data-do="anchor"]');
      button.dataset.at=String(at+base);
      button.textContent=label+' · '+clock(at);
      if (!run.playing) updatePlay();
    }
  }
  function updateProgress() {
    updateVerse();
    const seek = $('#seek');
    if (run.plan) {
      const {local,per}=run.slides[run.index];
      const progress = (run.t-run.cues[run.index])/(run.cues[run.index+1]-run.cues[run.index]);
      $('.path-progress i').style.transform='scaleX('+clamp((local+progress)/per,0,1)+')';
    }
    seek.value = run.t;
    seek.style.setProperty('--progress', (run.t / run.duration * 100) + '%');
    const time = clock(run.t);
    const label = `${time} / ${clock(Math.round(run.duration))}`;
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
      ? (run.playing ? 'Chrono · Touche le nom d’un passage pour recaler le texte.' : run.t<1 ? 'Lance le chrono ou touche « Premier vers » au début du chant.' : 'Chrono en pause · Utilise les boutons pour ajuster le texte.')
      : track?.yara ? (track.capture?'Synchro des vers · Capture locale':'Synchro des vers · YARARARA') : track ? `Synchro locale · ${track.name}` : run.playing ? '' : 'À ton rythme · Utilise les flèches pour avancer.';
  }
  function position() {
    if (!track) return (performance.now()-run.start)/1000;
    let t=track.audio.currentTime;
    if (track.capture) {
      const rec=Engine.capture;
      if(t>=rec.start+rec.splice && t<rec.start+rec.splice+rec.skip-0.001) {
        // The two takes overlap. Skip the pause and the repeated passage.
        t=rec.fileTime(rec.splice)+Math.min(.1,t-rec.start-rec.splice);
        track.audio.currentTime=t;
      }
      t=rec.songTime(t);
    }
    return run.pass*cycleTime()+clamp(t,0,cycleTime());
  }
  function frame() {
    if (!run?.playing) return;
    run.t = Math.min(position(),run.duration);
    if (track && (track.audio.ended || run.t >= (run.pass+1)*cycleTime())) { endPass(); return; }
    if (run.t >= run.duration) { finish(); return; }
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
          toast(err.name==='NotAllowedError'?'Appuie sur Lecture pour démarrer la musique.':'Lecture impossible. Vérifie le fichier ou passe en mode silencieux.');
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
    alignFile();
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
  function keepPassage(plan,visited,complete=false) {
    const visible = new Set(visited);
    const read=[], places=[];
    Roman.slides(plan).forEach((s,i)=>{
      if (!visible.has(s.key)) return;
      if (s.chapter!==places.at(-1)) places.push(s.chapter);
      read.push(i);
    });
    return entry('voyage',{plan,places,read:complete?undefined:read,done:complete,title:'La ligne 18 · '+Roman.pageTitle(plan),seen:visited.length,note:''});
  }
  function finish() {
    if (!run) return;
    const {ids,order,count,visited,slides,fast,plan} = run;
    leave();
    const done = visited.length === slides.length;
    db.checkpoint = null;
    if (done) db.voyages++;
    const record = plan ? keepPassage(plan,visited,done) :
      entry('voyage',{ids,done,title:order.map(i=>chapters[i].name).join(' · '),seen:visited.length,note:''});
    const options = shuffle(challengeList.filter(t=>order.includes(t.ch)));
    result = {order,count:count/pace(fast),record,options,option:0};
    go('bilan',true);
  }
  function bilan() {
    const {order,record,options,option} = result;
    const item = options[option];
    main.innerHTML = `<div class="shell inner summary">
      ${record.plan?`<div class="intro">${brow('La ligne 18')}<h1>Prochain arrêt</h1>
        <p>Ta place est gardée. La suite t’attend ${Roman.renderArrival((db.thread.last+1)%all.length)}.</p>
        <div class="row follow">${action('continue','Lire la suite','play','primary')}${action('custom','Choisir les lieux','route','glass')}</div>
      </div>`:heading('Fin du voyage','Et maintenant ?',`${record.seen} phrases parcourues. Choisis une chose à essayer aujourd’hui.`)}
      <div class="builder">
        <section class="spotlight" style="${tint(item.ch)}">
          <div class="row">${icon('flag')}Défi proposé · ${item.min} min</div>
          <h2>${item.name}</h2><p>${item.task}</p>
          <div class="row">${action('challenge','Relever le défi','play',record.plan?'glass':'primary',`data-key="${item.key}"`)}
          ${round('another','shuffle','Proposer un autre défi')}</div>
        </section>
        <section class="surface">
          <h2>Un mot pour demain</h2>
          <p>Qu’est-ce que tu veux retenir de ce voyage ?</p>
          ${action('reflect',record.note?'Modifier ma note':'Écrire dans mon journal','note','glass wide')}
          <hr>
          ${record.plan?'':action('again','Nouveau voyage','repeat','primary wide')}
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
  function bookmark(slide,keep) {
    if (keep) {
      db.saved.unshift(slide.key);
      if (slide.echo) db.excerpts[slide.key]={ch:slide.chapter,text:slide.text,scene:[...slide.echo,slide.text],beat:slide.echo.length};
    } else {
      db.saved=db.saved.filter(k=>k!==slide.key);
      delete db.excerpts[slide.key];
    }
    save();
  }
  const favoriteLine = key => {
    if (key.startsWith('l-')) return db.excerpts[key] || Roman.excerpt(key);
    const [ch,story,beat]=key.split('-').map(Number);
    return {ch,text:tales[ch].stories[story][beat],scene:tales[ch].stories[story],beat};
  };
  function passageList() {
    return db.entries.map((item,i)=>item.plan?`<article class="entry" style="${tint(item.plan.order[0])}">
      <div><small>${date(item.at)} · ${item.seen} ${item.seen===1?'phrase':'phrases'}</small>
      <h3>${esc(item.title)}</h3><p>${(item.places||item.plan.order).map(Roman.place).join(' → ')}</p>
      <button class="link" data-do="read-page" data-id="${i}">${icon('book',15)}Relire ce passage</button></div>
    </article>`:'').join('');
  }
  let reading=[];
  function readPassage(item) {
    const seen=item.read ? new Set(item.read) : null;
    reading=Roman.slides(item.plan).filter((s,i)=>!seen||seen.has(i));
    const body=reading.map((s,i)=>{
      const heading = s.chapter!==reading[i-1]?.chapter ? `<h3>${Roman.place(s.chapter)}</h3>`:'';
      const saved=db.saved.includes(s.key);
      return heading+`<div class="replay-line"><p>${esc(s.text)}</p>${round('pin','heart',saved?'Retirer des favoris':'Garder cette phrase',`aria-pressed="${saved}" data-id="${i}" data-key="${s.key}"`)}</div>`;
    });
    modal(item.title,body.join(''),'replay');
  }
  function journal() {
    const count=db.entries.filter(e=>e.plan).length;
    const stats = [[db.voyages,'Voyages complets'],db.prefs.novel?[count,'Passages gardés']:[`${db.visited.length} / ${totalStories}`,'Récits lus'],[db.completed,'Défis relevés'],[db.saved.length,'Favoris']];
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
      const archive=`<p class="sky-help">Chaque récit court lu en entier allume une étoile. Touche-la pour relire la scène. Les quatre premières rangées correspondent aux récits posés, les quatre suivantes au rythme vif.</p>
        <div class="star-maps">${all.map(starMap).join('')}</div>`;
      $('#entries').innerHTML = db.prefs.novel ? `<p class="sky-help">Tu peux relire ces passages de La ligne 18 sans déplacer ton marque-page.</p>
        ${passageList()||'<p class="sky-help">Termine une étape ou change de parcours pour la retrouver ici.</p>'}
        <details><summary>Les anciens récits · ${db.visited.length} / ${totalStories}</summary>${archive}</details>` : archive+passageList();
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
        ${e.plan?`<button class="link" data-do="read-page" data-id="${i}">${icon('book',15)}Relire ce passage</button>`:''}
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
      <button class="link" data-do="archive" data-id="${ch}">${count===stars.length?'Rejouer':'Explorer'} ${icon('arrow',17)}</button>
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
      ${toggle('La ligne 18','novel',db.prefs.novel,'Une histoire continue avec Lou. Désactive pour retrouver les anciens récits au prochain départ.')}
      ${toggle('Rythme vif ×3','fast',db.prefs.fast,'Au prochain départ, 72 phrases courtes au lieu de 24 sur le voyage classique.')}
      ${toggle('Lecture automatique','auto',db.prefs.auto,'Au départ, sans synchronisation musicale.')}
      ${toggle('Mouvements réduits','calm',db.prefs.calm,'Désactive les animations et les particules.')}
      ${toggle('Grand texte','large',db.prefs.large,'Agrandit les phrases pendant la lecture.')}
      </div>
      ${db.thread && !run?action('restart','Relire La ligne 18 depuis le début','repeat','plain wide'):''}
      <details><summary>Comment jouer ?</summary>
        <p>Dans La ligne 18, le récit avance à travers les douze lieux. Tu peux reprendre la phrase en cours ou choisir un autre chapitre pour lire la suivante. Ton premier paysage laissera une trace dans l’histoire.</p>
        <p>Commencer alterne entre trois collections de quatre chapitres. Choisis une image pour découvrir un seul thème, ou compose ton voyage dans Parcours.</p>
        <p>Dans La ligne 18, touche un numéro pour changer de décor jusqu’à la prochaine étape. La phrase en cours et la musique gardent leur place.</p>
        <p>En lecture, balaie le texte ou utilise les flèches du clavier. Espace lance ou met en pause. Le cœur garde la phrase dans ton journal. Échap quitte la lecture.</p>
        <p>Quitter garde ta position. Un nouveau départ remplace la reprise. Retrouve les passages lus de La ligne 18 dans Journal → Récits. Après le trajet principal, les lettres des passagers se succèdent dans un ordre variable.</p>
      </details>
      <details><summary>À propos de BETTER</summary>
        <p>Le progrès peut ressembler à une page raturée, à des excuses sincères ou à un peu de repos. À toi de décider du prochain pas.</p>
        <h3>3.3 · Décembre 2026</h3><p>La ligne 18 relie les douze paysages dans l’ordre de ton choix. L’histoire garde sa place entre deux voyages et dans les deux rythmes de lecture.</p>
        <h3>3.2 · Décembre 2026</h3><p>288 nouvelles scènes en trois temps, soit ${totalStories} récits à découvrir. Le rythme vif suit les départs de vers de YARARARA et garde les lignes précédentes à l’écran.</p>
        <h3>3.1 · Décembre 2026</h3><p>Douze paysages, 288 récits et ${challengeList.length} défis. Les phrases s’éclairent au fil des vers de YARARARA.</p>
        <h3>3.0 · Décembre 2026</h3><p>Quatre paysages, 96 récits, 40 défis, un journal et un lecteur synchronisé.</p>
        <h3>2.0 · Automne 2026</h3><p>Les quatre thèmes se rejoignent dans une lecture continue de 48 phrases. YARARARA accompagne le voyage.</p>
        <h3>1.1 et 1.2 · Août 2026</h3><p>Les phrases sont réorganisées, l’introduction évolue et la première recommandation musicale arrive.</p>
        <h3>1.0 · 28 juillet 2026</h3><p>BETTER débute avec six lettres, six parties et deux cœurs blancs. 🤍🤍</p>
        <p>Typographies <a href="outfit-OFL.txt" target="_blank" rel="noopener">Outfit</a> et <a href="manrope-OFL.txt" target="_blank" rel="noopener">Manrope</a>.</p>
      </details>
      <details><summary>Mes données</summary>
        <p>BETTER conserve ta progression, tes favoris, tes notes et tes réglages dans ce navigateur. Ton fichier reste dans cet onglet, sauf si tu choisis de le mémoriser. « Tout effacer » supprime aussi la copie mémorisée.</p>
        <div class="row">${action('export','Exporter','download')}${action('wipe','Tout effacer','trash','danger',run?'disabled':'')}</div>
        ${run?'<p>Quitte la lecture pour effacer tes données.</p>':''}
      </details>`, 'settings');
  }
  function music() {
    const file = localTrack;
    const busy = loadingTrack || storingTrack;
    const lock = busy ? 'disabled' : '';
    modal('Musique',`<div class="album">
      <div class="cover">${wave}</div><div><h3>YARARARA</h3><small>AnythingBecomeMoe · 2 min 27</small></div>
      <a class="spotify-link" href="${spotify}" target="_blank" rel="noopener noreferrer" aria-label="Écouter YARARARA sur Spotify">Spotify ${icon('diagonal',15)}</a>
      </div>
      <section class="mode ${track?'selected':''}">
        ${toggle(!file || file.yara?'Activer YARARARA':'Activer la musique','localPlay',Boolean(track),'La musique démarre avec chaque voyage.')}
        ${file?`<p class="track-label">${esc(file.name)} · ${clock(file.capture?songDuration:file.audio.duration)}</p>
          <div class="volume">${icon('volume',18)}<input type="range" min="0" max="1" step="0.01" value="${db.prefs.volume}" id="volume" aria-label="Volume"></div>
          <p>${file.capture?'La coupure et le passage répété de la capture sont sautés.':file.yara?'Le texte s’éclaire au départ des vers.':'La lecture suit le fichier'+(file.peaks?' et ses accents sonores':'')+'.'}</p>
          ${!file.capture && Math.abs(file.audio.duration-songDuration)<=2 ? toggle('Vers de YARARARA','lyrics',file.yara,'Pour la version de 2 min 27.') : ''}
          ${toggle('Mémoriser ce fichier','rememberTrack',Boolean(db.prefs.audioStored),
            'Copie locale '+(file.video?'de toute la vidéo':'du fichier')+' dans ce navigateur'+(location.hostname?' pour '+esc(location.hostname):'')+'. Aucun envoi.')}
          <div class="file-actions">${action('file',busy?'En cours…':'Changer de fichier','upload','glass',lock)}${round('removeFile','trash','Retirer le fichier de BETTER',lock)}</div>`:
          `<p>Choisis un fichier audio que tu peux utiliser ou ta capture MP4. Il reste sur ton appareil.</p>
           ${action('file',loadingTrack?'Analyse en cours…':'Choisir un fichier','upload','primary wide',lock)}`}
        <div id="audio-error" role="alert"></div>
      </section>
      <section class="mode ${external?'selected':''}">
        <h3>Chrono manuel</h3>
        <p>Sans fichier, cale le texte toi-même avec « Premier vers ». Le chrono ne lance aucun son.</p>
        ${action('external',external?'Chrono activé · Recaler':'Utiliser le chrono de 2 min 27','clock','glass wide',lock)}
      </section>
      <details class="offline-info"><summary>Écouter hors connexion</summary>
       <p>Pour écouter le titre dans Spotify avec Premium, ajoute-le à une playlist et télécharge-la dans l’appli. BETTER ne peut pas importer ce téléchargement. <a href="https://support.spotify.com/fr/article/listen-offline/" rel="noopener noreferrer" target="_blank">Aide Spotify ${icon('diagonal',13)}</a></p>
      </details>
      ${track || external ? action('silence','Continuer sans musique','mute','plain wide',lock):action('dismiss','Continuer sans musique','mute','plain wide')}`, 'music');
    if(busy) $$('.toggle input',panel).forEach(el=>el.disabled=true);
  }
  // Only an explicit opt-in stores a local file. No request is made to
  // Spotify or any remote host to start a journey.
  function localFileStore(operation, record) {
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open('better.audio.v1',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('selection');
      request.onerror=()=>reject(request.error);
      request.onsuccess=()=>{
        const database=request.result;
        try {
          const tx=database.transaction('selection',operation==='get'?'readonly':'readwrite');
          const files=tx.objectStore('selection');
          const job=operation==='get'?files.get('track'):operation==='put'?files.put(record,'track'):files.delete('track');
          tx.oncomplete=()=>resolve(job.result);
          tx.onabort=()=>reject(tx.error);
        } catch(e) { reject(e); }
        finally { database.close(); }
      };
    });
  }
  function showFileError(message) {
    if(panel.open && panel.dataset.kind==='music') $('#audio-error').textContent=message;
    else toast(message);
  }
  async function rememberFile(on) {
    if (!localTrack || storingTrack || loadingTrack) return;
    storingTrack=true;
    music();
    let problem='';
    try {
      if(on && !storageOK) throw new Error();
      await localFileStore(on?'put':'delete',on?{file:localTrack.file}:undefined);
      db.prefs.audioStored=on;
      db.prefs.audioEnabled=on && Boolean(track);
      db.prefs.audioVerses=on && localTrack.yara;
      save();
      if(on && !storageOK) {
        await localFileStore('delete');
        db.prefs.audioStored=false;
        throw new Error();
      }
    } catch {
      problem=on?'Stockage local indisponible. Le fichier reste utilisable dans cet onglet.':'Impossible de retirer la copie locale. Réessaie depuis ce navigateur.';
    } finally {
      storingTrack=false;
      if (panel.open && panel.dataset.kind==='music') music();
      if (problem) showFileError(problem);
    }
  }
  async function forgetFile(wipe=false) {
    if(storingTrack) return;
    fileToken++;
    loadingTrack=false;
    storingTrack=true;
    try {
      if (db.prefs.audioStored) await localFileStore('delete');
      if (localTrack) release(localTrack);
      localTrack=null;
      db.prefs.audioStored=db.prefs.audioEnabled=db.prefs.audioVerses=false;
      if(wipe) {
        track=null;
        external=false;
        db=defaults();result=null;tab='recents';selection=[...nextCollection().ids];length=2;
        save();applyPrefs();dismiss();go('accueil',true);toast('Données effacées.');
      } else {
        save();
        changeMusic(null,external);
        toast('Fichier retiré de BETTER.');
      }
    } catch {
      if(wipe) dismiss();
      showFileError('La copie locale n’a pas pu être retirée. Réessaie dans tes réglages.');
    } finally { storingTrack=false; }
  }
  function release(old) {
    old.audio.pause();
    old.audio.onended = null;
    old.audio.onerror = null;
    old.audio.removeAttribute('src');
    URL.revokeObjectURL(old.url);
  }
  function changeMusic(next, useTimer, stay=false) {
    fileToken++;
    loadingTrack=false;
    track?.audio.pause();
    if (next && localTrack && next!==localTrack) release(localTrack);
    if (next) localTrack=next;
    const ratio = run ? clamp((run.t-run.cues[run.index])/(run.cues[run.index+1]-run.cues[run.index]),0,.999) : 0;
    track=next;
    external=useTimer;
    if(db.prefs.audioStored) {
      db.prefs.audioEnabled=Boolean(track);
      save();
    }
    if (track) {
      track.audio.volume=db.prefs.volume;
      track.audio.onended=endPass;
      track.audio.onerror=()=>{ if (run) pause(); toast('Erreur de lecture. Choisis un autre fichier audio.'); };
    }
    if (run) {
      setCues();
      run.t=run.cues[run.index]+ratio*(run.cues[run.index+1]-run.cues[run.index]);
      alignFile();
      reader();
    } else refresh();
    musicButton();
    if (stay) {music();return;}
    dismiss(false);
    if (run && !external && (track || db.prefs.auto)) play();
  }
  async function loadFile(file, restoring=false) {
    if (!file || storingTrack) return;
    const token=++fileToken;
    const url=URL.createObjectURL(file);
    const audio=new Audio();
    loadingTrack=true;
    if (!restoring) music();
    try {
      await new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>reject(new Error('Lecture trop longue. Essaie un autre fichier.')),14000);
        audio.onloadedmetadata=()=>{clearTimeout(timeout);resolve();};
        audio.onerror=()=>{clearTimeout(timeout);reject(new Error('Fichier illisible. Essaie un MP3, un WAV ou un autre format compatible.'));};
        audio.preload='auto';
        audio.src=url;
      });
      if (!Number.isFinite(audio.duration) || audio.duration < 8) throw new Error('Choisis un morceau d’au moins 8 secondes avec une durée lisible.');
      const capture = /\.mp4$/i.test(file.name) && file.size===22371289 && Math.abs(audio.duration-199.431)<0.15;
      const yara = capture || (Math.abs(audio.duration-songDuration)<=2 && (restoring?db.prefs.audioVerses:/yara[\s_-]*ra[\s_-]*ra|ヤラララ/i.test(file.name)));
      if (run && !yara && audio.duration/run.slides.length<minTime(run.fast)) throw new Error('Cette piste est trop courte pour le voyage en cours.');
      let peaks = null;
      if (!capture && window.OfflineAudioContext && file.size<45000000 && audio.duration<=600) {
        try {
          const context = new OfflineAudioContext(1,1,16000);
          peaks = Engine.attacks(await context.decodeAudioData(await file.arrayBuffer()));
        } catch { /* Playback time remains authoritative if analysis is unavailable. */ }
      }
      if (token!==fileToken || (!restoring && (!panel.open || panel.dataset.kind!=='music'))) return;
      const next={url,audio,file,peaks,yara,capture,video:file.type.startsWith('video/') || /\.mp4$/i.test(file.name),name:capture?'YARARARA · Capture':file.name.replace(/\.[^.]+$/,'') || 'Ma piste'};
      if(restoring) {
        loadingTrack=false;
        localTrack=next;
        if(db.prefs.audioEnabled && !run && !external) {
          track=next;
          track.audio.volume=db.prefs.volume;
          track.audio.onended=endPass;
          track.audio.onerror=()=>{ if(run)pause();toast('Fichier illisible. Choisis une autre piste.'); };
          if(page==='accueil'||page==='parcours')refresh();
          musicButton();
        }
        if(panel.open && panel.dataset.kind==='music')music();
        return;
      }
      // Replacing a file never silently saves the new selection.
      if (db.prefs.audioStored) {
        await localFileStore('delete');
        db.prefs.audioStored=db.prefs.audioEnabled=db.prefs.audioVerses=false;
        save();
        if(token!==fileToken || !panel.open || panel.dataset.kind!=='music') return;
      }
      changeMusic(next,false);
      toast(yara?'YARARARA · Synchro des vers activée.':run?'Lecture synchronisée.':'Piste prête. Lance ton voyage.');
    } catch (error) {
      if (restoring && token===fileToken) {
        loadingTrack=false;
        if(panel.open && panel.dataset.kind==='music') music();
        showFileError('Fichier indisponible. Choisis-le de nouveau ou efface la copie dans Réglages.');
      } else if (panel.open && token===fileToken && $('#audio-error')) {
        loadingTrack=false;
        music();
        $('#audio-error').textContent=error.message;
      }
    } finally {
      if (localTrack?.url!==url) URL.revokeObjectURL(url);
      if (token===fileToken) loadingTrack=false;
    }
  }
  async function restoreFile() {
    const token=++fileToken;
    loadingTrack=true;
    try {
      const record=await localFileStore('get');
      if (fileToken!==token) return;
      if (!record?.file) {
        db.prefs.audioStored=db.prefs.audioEnabled=db.prefs.audioVerses=false;
        save();
        throw new Error();
      }
      await loadFile(record.file,true);
    } catch {
      if(fileToken!==token) return;
      loadingTrack=false;
      if(panel.open && panel.dataset.kind==='music')music();
      showFileError('Fichier local indisponible. Sélectionne à nouveau ta musique.');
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
      case 'begin': launch(nextCollection().ids,2,null,true); break;
      case 'custom': go('parcours'); break;
      case 'random': launch(shuffle(all).slice(0,1),4); break;
      case 'chapter': launch([id],4); break;
      case 'archive': launch([id],4,null,false,false); break;
      case 'restart':
        modal('Revenir à l’invitation ?',`<p>Le prochain voyage commencera au début de La ligne 18. Ton journal, tes favoris et tes anciens passages resteront disponibles.</p><div class="row">${action('dismiss','Annuler')}${action('restartStory','Recommencer','repeat','primary')}</div>`);break;
      case 'restartStory':
        if (db.checkpoint?.plan) {
          keepPassage(db.checkpoint.plan,db.checkpoint.visited);
          db.checkpoint=null;
        }
        db.thread=null;result=null;db.prefs.novel=true;db.departures=0;selection=[...nextCollection().ids];
        save();dismiss();go('accueil',true);break;
      case 'options':
        $('.customize').scrollIntoView({block:'start',behavior:db.prefs.calm?'instant':'smooth'});
        $('.choices [aria-pressed=true]').focus({preventScroll:true});
        break;
      case 'resume': launch(all,2,db.checkpoint); break;
      case 'preset':
        selection=id<3?[...collections[id].ids]:id===3?[...all]:id===4?shuffle(all).slice(0,4):[];
        updateSelection();
        break;
      case 'select':
        selection=selection.includes(id)?selection.filter(i=>i!==id):[...selection,id];
        updateSelection();
        break;
      case 'length': length=id; updateSelection(); break;
      case 'launch': launch(selection,length); break;
      case 'settings': settings(); break;
      case 'music': music(); break;
      case 'file': $('#audio-file').click(); break;
      case 'removeFile': forgetFile(); break;
      case 'silence': changeMusic(null,false); break;
      case 'external':
        changeMusic(null,true);
        if(!run) toast('Le chrono attendra ton départ dans le lecteur.');
        break;
      case 'dismiss': dismiss(); break;
      case 'exit': go(previousPage,true); break;
      case 'toggle': run.playing?pause():play(); break;
      case 'anchor': seekTo(+target.dataset.at); play(); break;
      case 'nudge': seekTo(run.t+id*0.2); break;
      case 'prev': step(-1); break;
      case 'next': step(1); break;
      case 'jump': choosePlace(id); break;
      case 'fullscreen':
        (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())
          .catch(()=>toast('Plein écran indisponible sur cet appareil.'));
        break;
      case 'like': {
        const slide = run.slides[run.index];
        bookmark(slide,!db.saved.includes(slide.key));
        updateLike();
        break;
      }
      case 'another': result.option=(result.option+1)%result.options.length; bilan(); break;
      case 'again': launch(result.order,result.count,null,false,false); break;
      case 'continue': {
        const start=((db.thread?.last ?? result.order.at(-1))+1)%all.length;
        const parts=indices(result.order.length).map(i=>(start+i)%all.length);
        launch(parts,result.count,null,false,true);break;
      }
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
      case 'read-page': readPassage(db.entries[id]); break;
      case 'pin': {
        const keep=!db.saved.includes(key);
        bookmark(key.startsWith('l-')?reading[id]:{key},keep);
        target.setAttribute('aria-pressed',keep);
        target.title=keep?'Retirer des favoris':'Garder cette phrase';
        target.setAttribute('aria-label',target.title);
        journal();
        break;
      }
      case 'context': {
        const {ch,scene,beat}=favoriteLine(key);
        modal(chapters[ch].name,scene.map((l,i)=>`<p class="excerpt ${i===beat?'highlight':''}">${esc(l)}</p>`).join(''));
        break;
      }
      case 'unlike': bookmark({key},false);journal();break;
      case 'export': exportJournal();break;
      case 'remove': modal('Supprimer cette entrée ?',`<p>Sa note sera également supprimée.</p><div class="row">${action('dismiss','Annuler')}${action('confirmRemove','Supprimer','trash','danger',`data-id="${id}"`)}</div>`); break;
      case 'confirmRemove': removeEntry(id); break;
      case 'wipe': modal('Effacer tes données ?',`<p>Cette action efface le journal, les favoris, la progression, les réglages et toute copie musicale mémorisée par BETTER dans ce navigateur.</p><div class="row">${action('dismiss','Annuler')}${action('confirmWipe','Tout effacer','trash','danger')}</div>`);break;
      case 'confirmWipe': forgetFile(true);break;
    }
  });
  document.addEventListener('input',event=>{
    const el=event.target;
    if (el.id==='seek') seekTo(+el.value);
    if (el.id==='note') el.setCustomValidity('');
    if (el.id==='volume' && localTrack) {localTrack.audio.volume=+el.value;db.prefs.volume=+el.value;save();}
  });
  document.addEventListener('change',event=>{
    const el=event.target;
    if(el.id==='duration') {maxMinutes=+el.value;listTasks();}
    if(el.id==='audio-file') {
      const file=el.files[0];
      el.value='';
      loadFile(file);
    }
    if(el.dataset.pref==='rememberTrack') {
      rememberFile(el.checked);
    } else if (el.dataset.pref==='localPlay') {
      if(el.checked && !localTrack) {
        el.checked=false;
        $('#audio-file').click();
      } else if (el.checked && run && !localTrack.yara && localTrack.audio.duration/run.slides.length<minTime(run.fast)) {
        el.checked=false;
        showFileError('Cette piste est trop courte pour le voyage en cours.');
      } else {
        changeMusic(el.checked?localTrack:null,false,true);
      }
    } else if(el.dataset.pref==='lyrics' && localTrack) {
      if (!el.checked && run && track && track.audio.duration/run.slides.length<minTime(run.fast)) {
        el.checked=true;
        showFileError('Choisis un voyage plus court pour désactiver la synchro des vers.');
        return;
      }
      const ratio=run?run.t/run.duration:0;
      localTrack.yara=el.checked;
      if(db.prefs.audioStored){db.prefs.audioVerses=el.checked;save();}
      if (run && track) {
        setCues();
        run.t=Math.min(run.duration-.01,ratio*run.duration);
        alignFile();
        reader();
      } else if(!run) refresh();
      music();
    } else if(el.dataset.pref) {
      db.prefs[el.dataset.pref]=el.checked;
      save();
      applyPrefs();
      if(page==='parcours') {
        if (el.dataset.pref==='novel') parcours();
        else updateSelection();
      }
      if(page==='journal' && el.dataset.pref==='novel') journal();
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
  if(db.prefs.audioStored) restoreFile();
  if (!storageOK) toast('Stockage indisponible. Tes souvenirs restent dans cet onglet.');
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
    navigator.serviceWorker.register('./service-worker.js').catch(()=>console.warn('BETTER · Mode hors ligne indisponible.'));
  }
}
