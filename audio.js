/* Section narration. Self-contained: remove its <script> tag to undo. */
(() => {
  'use strict';
  const TRACKS = [
    { id: 'hero',        ch: 1, files: ['./audio1.mp3', './audio2.mp3'] },   // introduction
    { id: 'comparisons', ch: 2, files: ['./audio3.mp3'] },
    { id: 'live-fork',   ch: 3, files: ['./audio4.mp3'] },
    { id: 'built',       ch: 4, files: ['./audio5.mp3'] }
  ];
  const TEXT = {
    en: { play: 'Listen', stop: 'Stop', intro: 'Introduction', ch: 'Chapter' },
    fr: { play: 'Écouter', stop: 'Arrêter', intro: 'Introduction', ch: 'Chapitre' },
    ar: { play: 'استمع', stop: 'إيقاف', intro: 'المقدمة', ch: 'الفصل' }
  };

  const style = document.createElement('style');
  style.textContent = `
    #narr{position:fixed;inset-inline-end:1rem;bottom:calc(1rem + env(safe-area-inset-bottom,0px));z-index:55;
      padding:.8rem 1.2rem;border:0;border-radius:999px;background:linear-gradient(90deg,#22D3EE,#34D399);color:#04121A;
      font-family:inherit;font-weight:700;font-size:.9rem;cursor:pointer;box-shadow:0 6px 30px -6px #22D3EE}
    #narr[hidden]{display:none}`;
  document.head.appendChild(style);

  const btn = document.createElement('button');
  btn.id = 'narr'; btn.type = 'button'; btn.hidden = true;
  document.body.appendChild(btn);

  const player = new Audio();   // one player, so audios never overlap
  player.preload = 'auto';
  let here = null;              // section in the middle of the screen
  let owner = null;             // section the loaded audio belongs to
  let part = 0;
  let stopped = false;          // visitor pressed Stop
  const done = new Set();       // sections already heard: no automatic replay

  function draw() {
    const s = player.paused ? here : owner;
    btn.hidden = !s;
    if (!s) return;
    const t = TEXT[document.documentElement.lang] || TEXT.en;
    const name = s.ch === 1 ? t.intro : `${t.ch} ${s.ch}`;
    btn.textContent = player.paused ? `▶ ${t.play}: ${name}` : `■ ${t.stop}: ${name}`;
  }

  function start(s) {
    if (owner !== s || done.has(s)) {
      owner = s; part = 0; done.delete(s);
      player.src = s.files[0];
    }
    player.play().catch(() => draw());   // blocked until the first click: the button stays on "Listen"
  }

  btn.addEventListener('click', () => {
    if (!player.paused) { stopped = true; player.pause(); }
    else if (here) { stopped = false; start(here); }
  });

  // Browsers only allow sound after a click or key press.
  ['click', 'keydown'].forEach(type => document.addEventListener(type, e => {
    if (here && !stopped && player.paused && !done.has(here) && e.target !== btn) start(here);
  }));

  player.addEventListener('playing', draw);
  player.addEventListener('pause', draw);
  player.addEventListener('ended', () => {
    if (++part < owner.files.length) { player.src = owner.files[part]; player.play().catch(draw); }
    else { done.add(owner); draw(); }
  });
  document.addEventListener('langchange', draw);

  const watcher = new IntersectionObserver(entries => {
    entries.filter(e => !e.isIntersecting).forEach(e => {
      const s = TRACKS.find(x => x.id === e.target.id);
      if (here === s) here = null;
      if (owner === s) player.pause();
    });
    entries.filter(e => e.isIntersecting).forEach(e => {
      here = TRACKS.find(x => x.id === e.target.id);
      if (!stopped && !done.has(here)) start(here);
    });
    draw();
  }, { rootMargin: '-50% 0px -50% 0px' });
  TRACKS.forEach(s => { const el = document.getElementById(s.id); if (el) watcher.observe(el); });
})();
