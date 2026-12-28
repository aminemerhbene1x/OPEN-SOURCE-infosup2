/* ==========================================================================
   app.js: Open Source Showcase (vanilla JS + GSAP/ScrollTrigger + Lucide)
   Sections: helpers, editable content, hero morph, matchups, arena, init.
   Only transform / opacity / clip-path style properties are animated.
   ========================================================================== */
(() => {
  'use strict';

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = s => (reduce ? 0 : s);                        // zero-length tweens when motion is reduced
  const icons = () => window.lucide && lucide.createIcons();
  gsap.registerPlugin(ScrollTrigger);
  const t = k => window.I18N ? I18N.t(k) : k;               // i18n.js loads first; strings below are keys

  /* ---------- editable content ---------- */
  const GAMES = {
    original: { src: './games/hextris-original/index.html', badge: 'badge.orig' },
    modified: { src: './games/hextris-modified/index.html', badge: 'badge.mod' }
  };
  // item = [icon, i18n key]; key = label, key.o = what the original does, key.m = what the fork does (see i18n.js)
  const UPGRADES = [
    { name: 'up.p1', icon: 'palette', items: [['palette', 'up.theme'], ['sparkles', 'up.clears'], ['activity', 'up.impact']] },
    { name: 'up.p2', icon: 'gamepad-2', items: [['timer', 'up.slow'], ['flame', 'up.combo'], ['gauge', 'up.diff']] }
  ];

  /* ---------- scroll progress hairline ---------- */
  const bar = $('#progress');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- sliding segmented control: the pill is measured from the pressed button ----------
     Labels differ in length per language and wrap on phones, so columns aren't equal: never assume i * 100%. */
  function seg(root, onChange, init) {
    const pill = $('i', root), btns = $$('button', root);
    pill.style.left = '0';
    const place = (i, animate) => gsap.to(pill, {
      x: btns[i].offsetLeft, width: btns[i].offsetWidth, duration: animate ? T(.4) : 0, ease: 'power3.out'
    });
    const set = (i, animate) => {
      root.dataset.s = i;
      btns.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
      onChange(i, animate);                                 // may change neighbouring text (badge), so measure after
      place(i, animate);
    };
    const settle = () => place(+root.dataset.s || 0, false);   // re-measure when the labels' widths change
    addEventListener('resize', settle);
    document.addEventListener('langchange', settle);
    if (document.fonts) document.fonts.ready.then(settle);
    btns.forEach((b, i) => b.addEventListener('click', () => { if (+root.dataset.s !== i) set(i, true); }));
    if (init) set(0, false); else settle();
    return set;
  }

  /* ---------- chapter 1: kinetic headline, scrubbed morph, parallax, reveals ---------- */
  const split = () => $$('[data-split]').forEach(el => {   // wrap each word so it can slide up out of a mask
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, i) => {
      const outer = document.createElement('span'), inner = document.createElement('span');
      outer.className = 'w'; inner.textContent = w; outer.append(inner);
      el.append(outer, i < words.length - 1 ? ' ' : '');
    });
  });
  split();
  document.addEventListener('langchange', () => {          // i18n.js rewrote the headline: wrap the new words
    split();
    ScrollTrigger.refresh();                                // line lengths changed, so the scroll positions did too
  });

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from('.w > span', { yPercent: 115, duration: .9, stagger: .06, ease: 'power4.out', delay: .2 });

    // monthly-fee ticker: what the lock costs you over 3 years, looping
    const t = { v: 0 }, tick = $('#tick');
    gsap.to(t, { v: 827.64, duration: 7, ease: 'none', repeat: -1, onUpdate: () => (tick.textContent = '$' + t.v.toFixed(2)) });

    // locked black box -> open architecture, scrubbed by scroll through the tall sticky hero
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: .6 } })
      .to('.lock-c', { scale: .5, opacity: 0, duration: .12 }, 0)
      .to('.unlock-c', { opacity: 1, duration: .1 }, .06)
      .to('.door.l', { xPercent: -105, opacity: 0, duration: .3 }, .18)
      .to('.door.r', { xPercent: 105, opacity: 0, duration: .3 }, .18)
      .to('.unlock-c', { opacity: 0, scale: 1.4, duration: .12 }, .3)
      .to('.fee-a, .cap-a', { opacity: 0, duration: .12 }, .3)
      .fromTo('.mod', { scale: .6, opacity: 0 }, { scale: 1, opacity: 1, stagger: .05, duration: .15 }, .34)
      .to('.ring', { opacity: 1, duration: .12 }, .5)
      .to('.fee-b, .cap-b', { opacity: 1, duration: .12 }, .55)
      .fromTo('.fork', { opacity: 0 }, { opacity: 1, stagger: .06, duration: .12 }, .62)
      .to({}, { duration: .12 });                           // hold the final state briefly

    // scrubbed parallax on the background glows
    gsap.to('.px-a', { yPercent: -40, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.px-b', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });

    // scroll-triggered reveals (section headers and the large blocks only)
    $$('[data-reveal]').forEach(el => gsap.from(el, { y: 40, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
  });
  mm.add('(prefers-reduced-motion: reduce)', () => { $('#hero').classList.add('static'); });

  /* ---------- chapter 2: proprietary <-> open matchups ---------- */
  function matchup(m) {
    const swaps = $$('[data-pro]', m), rows = $$('.row', m), pops = $$('.pop', m), ph = $('.ph b', m);
    gsap.set($$('.fill', m), { scaleX: 0 });
    gsap.set(pops, { opacity: 0 });

    const set = seg($('.seg', m), i => {
      const mode = i ? 'open' : 'pro', k = i ? 'o' : 'p', changed = m.dataset.mode !== mode;
      m.dataset.mode = mode;                                // CSS swaps --acc (crimson <-> emerald)

      if (changed) swaps.forEach(el => {                    // cross-fade copy to the other edition
        const txt = el.dataset[mode];
        gsap.timeline().to(el, { opacity: 0, y: -6, duration: T(.12) }).add(() => (el.textContent = txt)).to(el, { opacity: 1, y: 0, duration: T(.25) });
      });

      rows.forEach(r => {                                   // animated bars + number counters
        const d = r.dataset, val = $('.val', r), o = { v: +val.dataset.cur || 0 };
        gsap.to($('.fill', r), { scaleX: +d['w' + k] / 100, duration: T(1), ease: 'power3.out' });
        gsap.to(o, { v: +d['v' + k], duration: T(1), ease: 'power2.out', onUpdate: () => { val.dataset.cur = o.v; val.textContent = d.pre + o.v.toFixed(+d.dec) + d.suf; } });
      });

      gsap.fromTo(pops, { opacity: 0, scale: .96, y: 8 }, { opacity: 1, scale: 1, y: 0, stagger: .05, duration: T(.4), ease: 'power2.out' });

      if (ph) {                                             // compositor playhead: stuttery 1-thread vs smooth multi-core
        if (m._ph) m._ph.kill();
        if (!reduce) m._ph = gsap.fromTo(ph, { xPercent: -100 }, { xPercent: 0, duration: i ? 3 : 7, ease: i ? 'none' : 'steps(14)', repeat: -1 });
      }
    });

    ScrollTrigger.create({ trigger: m, start: 'top 75%', once: true, onEnter: () => set(0, false) });   // play bars in on first view
  }

  /* ---------- chapter 3: Hextris arena ---------- */
  function renderUpgrades(modified, animate) {
    $('#upTitle').textContent = t(modified ? 'up.mod' : 'up.orig');
    $('#upCards').innerHTML = UPGRADES.map(p => `
      <div>
        <h4 class="pillar"><i data-lucide="${p.icon}"></i>${t(p.name)}</h4>
        <div class="grid gap-2 mt-2">${p.items.map(([ic, k]) => `
          <div class="uc ${modified ? 'on' : 'off'}"><i data-lucide="${ic}"></i><div><b>${t(k)}</b>${t(k + (modified ? '.m' : '.o'))}</div></div>`).join('')}
        </div>
      </div>`).join('');
    icons();
    if (animate) gsap.from('#upCards .uc', { opacity: 0, x: 14, stagger: .05, duration: T(.35) });
  }

  function arena() {
    const frame = $('#game'), wrap = $('#frameWrap'), setup = $('#setup'), badge = $('#badge');
    const KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'PageUp', 'PageDown']);
    let key = 'original', entered = false, token = 0, focusAfter = false, armed = false;

    const block = e => { if (KEYS.has(e.key)) e.preventDefault(); };
    const focusGame = () => { frame.focus(); try { frame.contentWindow.focus(); } catch (e) { /* cross-origin */ } };

    // Probe the file first so a missing folder shows a setup card instead of a browser 404.
    async function load(k) {
      const g = GAMES[k], mine = ++token;
      setup.classList.add('hidden');
      let ok = true;
      try { ok = (await fetch(g.src)).ok; } catch (e) { /* file:// can't be probed: try the iframe anyway */ }
      if (mine !== token) return;                           // a newer tab click superseded this load
      if (!ok) {
        frame.removeAttribute('src');
        $('#needPath').textContent = g.src;
        setup.classList.remove('hidden');
        gsap.from(setup.firstElementChild, { opacity: 0, y: 16, duration: T(.4) });
        return;
      }
      frame.src = g.src;
    }

    // Tabs: snappy swap, glow crossfade (slate <-> neon), badge + breakdown panel update.
    seg($('#gameTabs'), (i, animate) => {
      key = i ? 'modified' : 'original';
      badge.textContent = t(GAMES[key].badge);
      badge.classList.toggle('neon', !!i);
      renderUpgrades(!!i, animate);
      gsap.to('.g1', { opacity: i, duration: T(.5) });
      gsap.to('.g0', { opacity: 1 - i, duration: T(.5) });
      if (!animate) return;
      gsap.fromTo(badge, { scale: .85 }, { scale: 1, duration: T(.4), ease: 'back.out(3)' });
      gsap.timeline()
        .to(wrap, { opacity: 0, scale: .97, duration: T(.18), ease: 'power2.in' })
        .add(() => entered && load(key))
        .to(wrap, { opacity: 1, scale: 1, duration: T(.45), ease: 'back.out(1.7)' });
    }, true);

    document.addEventListener('langchange', () => {        // re-render the JS-built panel in the new language, same tab
      badge.textContent = t(GAMES[key].badge);
      renderUpgrades(key === 'modified', false);
    });

    // Don't load (or run) the game until the section is near the viewport.
    ScrollTrigger.create({ trigger: '#live-fork', start: 'top 85%', once: true, onEnter: () => { entered = true; load(key); } });

    // Utility buttons
    $('#restart').onclick = () => {
      const s = frame.getAttribute('src');
      focusAfter = true;
      if (!s) return load(key);
      frame.src = 'about:blank';
      setTimeout(() => (frame.src = s), 60);
    };
    $('#focus').onclick = focusGame;
    $('#full').onclick = () => { const f = wrap.requestFullscreen || wrap.webkitRequestFullscreen; if (f) f.call(wrap); };
    document.addEventListener('fullscreenchange', () => setTimeout(focusGame, 50));

    // Keyboard: stop arrows / Space from scrolling the parent page while playing.
    frame.addEventListener('load', () => {
      try { frame.contentWindow.addEventListener('keydown', block, true); } catch (e) { /* cross-origin */ }
      if (focusAfter && frame.getAttribute('src') !== 'about:blank') { focusAfter = false; focusGame(); }
    });
    addEventListener('keydown', e => { if (armed) block(e); });
    wrap.addEventListener('pointerenter', () => (armed = true));
    wrap.addEventListener('pointerleave', () => (armed = document.activeElement === frame));
    addEventListener('blur', () => (armed = document.activeElement === frame));   // focus moved into the iframe
    addEventListener('focus', () => (armed = wrap.matches(':hover')));
  }

  /* ---------- language switcher (EN / FR / AR), same sliding pill as the other toggles ---------- */
  function langSwitch() {
    const root = $('#langSwitch');
    if (!root || !window.I18N) return;
    const codes = $$('button', root).map(b => b.dataset.lang);
    const set = seg(root, i => I18N.setLang(codes[i]));
    set(Math.max(0, codes.indexOf(I18N.lang)), false);     // show the language i18n.js picked on load
  }

  /* ---------- init ---------- */
  langSwitch();
  $$('.match').forEach(matchup);
  arena();
  icons();
  addEventListener('load', () => ScrollTrigger.refresh());
})();
