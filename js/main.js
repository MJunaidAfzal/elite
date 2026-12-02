/* Elite Beauty Skincare — interactions */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!window.gsap;

  /* ---------- split headings into words ---------- */
  $$('[data-split]').forEach(el => {
    const out = document.createDocumentFragment();
    const addWords = (text, grad) => {
      text.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { out.appendChild(document.createTextNode(' ')); return; }
        const w = document.createElement('span'); w.className = 'w';
        const i = document.createElement('span'); i.className = 'wi' + (grad ? ' g' : '');
        i.textContent = part; w.appendChild(i); out.appendChild(w);
      });
    };
    el.childNodes.forEach(n => {
      if (n.nodeType === 3) addWords(n.textContent, false);
      else if (n.nodeName === 'EM') addWords(n.textContent, true);
      else if (n.nodeName === 'BR') out.appendChild(document.createElement('br'));
      else addWords(n.textContent, false);
    });
    el.innerHTML = ''; el.appendChild(out);
  });

  /* ---------- no GSAP fallback ---------- */
  if (!hasGsap) {
    document.documentElement.classList.remove('js');
    body.classList.remove('loading');
    const l = $('#loader'); if (l) l.remove();
  }

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  if (hasGsap && !reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
    window.__lenis = lenis;
  }

  /* ---------- anchors ---------- */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id === '#') return;
    const target = id === '#top' ? 0 : $(id);
    if (target === null) return;
    e.preventDefault();
    closeMenu();
    if (lenis) lenis.scrollTo(target, { offset: id === '#top' ? 0 : -60, duration: 1.5 });
    else if (target === 0) scrollTo({ top: 0, behavior: 'smooth' });
    else target.scrollIntoView({ behavior: 'smooth' });
  }));

  /* ---------- mobile menu ---------- */
  const burger = $('#burger');
  function closeMenu() { if (body.classList.contains('menu-open')) { body.classList.remove('menu-open'); lenis && lenis.start(); } }
  burger && burger.addEventListener('click', () => {
    const open = body.classList.toggle('menu-open');
    if (lenis) open ? lenis.stop() : lenis.start();
  });

  /* ---------- nav show / hide ---------- */
  const nav = $('#nav'); let lastY = 0;
  const onScroll = y => {
    nav.classList.toggle('solid', y > 60);
    if (!body.classList.contains('menu-open')) nav.classList.toggle('hide', y > lastY && y > 500);
    lastY = y;
  };
  if (lenis) lenis.on('scroll', e => onScroll(e.scroll)); else addEventListener('scroll', () => onScroll(scrollY), { passive: true });

  /* ---------- loader + hero intro ---------- */
  function heroIn() {
    if (!hasGsap) return;
    const tl = gsap.timeline();
    tl.to('.hero-bg img', { scale: 1, duration: 2.2, ease: 'power3.out' }, 0)
      .to('.hero-h .ln>span', { yPercent: 0, duration: 1.3, stagger: .13, ease: 'power4.out' }, .1)
      .to(['.hero .lab', '.hero-p', '.hero-cta'], { opacity: 1, y: 0, duration: 1, stagger: .1, ease: 'power3.out' }, .35)
      .to('.hero-ft>div', { opacity: 1, y: 0, duration: .9, stagger: .08, ease: 'power3.out' }, .6)
      .to('#nav', { y: 0, opacity: 1, duration: 1, ease: 'power3.out' }, .3);
    return tl;
  }
  if (hasGsap) {
    gsap.set('.hero-bg img', { scale: 1.22 });
    gsap.set('.hero-h .ln>span', { yPercent: 110 });
    gsap.set(['.hero .lab', '.hero-p', '.hero-cta', '.hero-ft>div'], { opacity: 0, y: 30 });
    gsap.set('#nav', { y: -30, opacity: 0 });

    const loader = $('#loader'), num = $('#ldNum'), bar = $('.ld-bar i');
    const p = { v: 0 };
    const upd = () => { num.textContent = Math.round(p.v); bar.style.transform = `scaleX(${p.v / 100})`; };
    gsap.to('.ld-logo', { opacity: 1, scale: 1, duration: 1, ease: 'power3.out' });
    gsap.to(p, { v: 88, duration: 1.4, ease: 'power2.out', onUpdate: upd });
    const loaded = new Promise(r => { if (document.readyState === 'complete') r(); else addEventListener('load', r); setTimeout(r, 6000); });
    const minTime = new Promise(r => setTimeout(r, 1500));
    Promise.all([loaded, minTime]).then(() => {
      gsap.to(p, { v: 100, duration: .35, ease: 'power1.out', onUpdate: upd, onComplete: () => {
        const t = gsap.timeline({ onComplete: () => { loader.remove(); body.classList.remove('loading'); lenis && lenis.start(); ScrollTrigger.refresh(); } });
        t.to('.ld-in', { opacity: 0, y: -24, duration: .5, ease: 'power2.in' })
          .to('.ld-panel.p1', { yPercent: -100, duration: 1.05, ease: 'power4.inOut' }, '-=.05')
          .to('.ld-panel.p2', { yPercent: 100, duration: 1.05, ease: 'power4.inOut' }, '<')
          .add(heroIn(), '-=.7');
      } });
    });
  }

  if (!hasGsap) return;

  /* ---------- hero scroll parallax ---------- */
  gsap.to('.hero-bg', { yPercent: 16, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-in', { y: -90, opacity: .15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- split word reveals ---------- */
  $$('[data-split]').forEach(el => {
    const w = $$('.wi', el);
    gsap.set(w, { yPercent: 105, y: 0 });
    gsap.to(w, { yPercent: 0, duration: 1.15, stagger: .045, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
  });

  /* ---------- fade-up reveals ---------- */
  ScrollTrigger.batch('[data-rv]', {
    start: 'top 90%', once: true,
    onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 1.1, stagger: .1, ease: 'power3.out', overwrite: true })
  });

  /* ---------- image parallax ---------- */
  $$('.px').forEach(el => {
    const img = $('img', el); if (!img) return;
    gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('[data-speed]').forEach(el => {
    const s = parseFloat(el.dataset.speed) || 0;
    gsap.to(el, { y: () => s * innerHeight, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  });
  gsap.fromTo('.band-bg', { yPercent: -10 }, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.club-ph img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.club', start: 'top bottom', end: 'center center', scrub: true } });

  /* ---------- treatments horizontal scroll (desktop) ---------- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 761px)', () => {
    const sec = $('.treat'), track = $('#treatTrack'), fill = $('#tpFill');
    const dist = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
    const tw = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: sec, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
        start: () => sec.offsetHeight > innerHeight ? 'bottom bottom' : 'top top',
        end: () => '+=' + dist(),
        onUpdate: s => gsap.set(fill, { scaleX: s.progress })
      }
    });
    return () => { tw.scrollTrigger && tw.scrollTrigger.kill(); tw.kill(); gsap.set(track, { x: 0 }); };
  });
  mm.add('(max-width: 760px)', () => {
    const t = gsap.utils.toArray('.tc').map(c => gsap.from(c, { opacity: 0, y: 50, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%', once: true } }));
    return () => t.forEach(x => x.kill());
  });

  /* ---------- process line ---------- */
  gsap.to('#prFill', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.pr-g', start: 'top 80%', end: 'bottom 60%', scrub: true } });

  /* ---------- counters ---------- */
  $$('.cnt').forEach(el => {
    const to = +el.dataset.to; const from = el.hasAttribute('data-plain') ? to - 27 : 0;
    const o = { v: from }; el.textContent = from;
    gsap.to(o, { v: to, duration: 2, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true }, onUpdate: () => el.textContent = Math.round(o.v) });
  });

  /* ---------- shop: filter + add to bag ---------- */
  const bagCount = $('#bagCount'); let bag = 0;
  $$('.tabs button').forEach(b => b.addEventListener('click', () => {
    $$('.tabs button').forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset.f;
    $$('.pc').forEach(pc => {
      const show = f === 'all' || pc.dataset.cat === f;
      pc.classList.toggle('out', !show);
      if (show) gsap.fromTo(pc, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .7, ease: 'power3.out' });
    });
    ScrollTrigger.refresh();
  }));
  $$('.add').forEach(b => b.addEventListener('click', () => {
    bag++; bagCount.textContent = bag;
    gsap.fromTo('.bag', { scale: 1.25 }, { scale: 1, duration: .7, ease: 'elastic.out(1,.4)' });
    b.classList.add('done'); b.textContent = 'Added ✓';
    setTimeout(() => { b.classList.remove('done'); b.textContent = 'Add to bag'; }, 1600);
  }));

  /* ---------- booking form ---------- */
  const pick = $('#pick');
  const setPick = name => $$('button', pick).forEach(b => b.classList.toggle('on', b.textContent === name));
  $$('button', pick).forEach(b => b.addEventListener('click', () => setPick(b.textContent)));
  $$('[data-pick]').forEach(a => a.addEventListener('click', () => {
    const v = a.dataset.pick; setPick(v.startsWith('Glow Club') ? 'Glow Club' : v);
  }));
  const form = $('#bookForm');
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    ['name', 'email'].forEach(n => {
      const i = form.elements[n]; const bad = !i.value.trim() || (n === 'email' && !/^\S+@\S+\.\S+$/.test(i.value));
      i.classList.toggle('err', bad); if (bad) ok = false;
    });
    if (!ok) return;
    form.classList.add('sent'); form.reset(); setPick('The Elite Facial');
    gsap.from('#ctOk', { opacity: 0, y: 10, duration: .6 });
  });

  /* ---------- reviews slider ---------- */
  const track = $('#rvTrack'), cards = $$('.rv', track); let idx = 0, timer;
  const perView = () => innerWidth <= 760 ? 1 : innerWidth <= 1180 ? 2 : 3;
  const go = i => {
    const max = cards.length - perView(); idx = i > max ? 0 : i < 0 ? max : i;
    const step = cards[0].offsetWidth + 20; track.style.transform = `translateX(${-idx * step}px)`;
  };
  $('#rvNext').addEventListener('click', () => { go(idx + 1); restart(); });
  $('#rvPrev').addEventListener('click', () => { go(idx - 1); restart(); });
  const restart = () => { clearInterval(timer); timer = setInterval(() => go(idx + 1), 5000); };
  restart(); addEventListener('resize', () => go(idx));
  let sx = null;
  track.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  track.addEventListener('touchend', e => { if (sx === null) return; const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 40) { go(idx + (d < 0 ? 1 : -1)); restart(); } sx = null; });

  /* ---------- FAQ ---------- */
  $$('.qa').forEach(q => {
    const a = $('.qa-a', q);
    if (q.classList.contains('open')) a.style.height = a.scrollHeight + 'px';
    $('button', q).addEventListener('click', () => {
      const open = q.classList.contains('open');
      $$('.qa').forEach(x => { x.classList.remove('open'); $('.qa-a', x).style.height = 0; });
      if (!open) { q.classList.add('open'); a.style.height = a.scrollHeight + 'px'; }
      setTimeout(() => ScrollTrigger.refresh(), 650);
    });
  });
  addEventListener('resize', () => $$('.qa.open .qa-a').forEach(a => a.style.height = a.scrollHeight + 'px'));
})();
