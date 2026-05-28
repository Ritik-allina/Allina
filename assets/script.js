/* nav scroll state */
const nav = document.getElementById('nav');
const onScroll = () => {
  if (window.scrollY > 60) nav.classList.add('scrolled'); else nav.classList.remove('scrolled');
};
document.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* mobile menu */
document.getElementById('menuToggle').addEventListener('click', () => {
  document.getElementById('navLinks').classList.toggle('open');
});
document.querySelectorAll('#navLinks a').forEach(a => a.addEventListener('click', () => {
  document.getElementById('navLinks').classList.remove('open');
}));

/* reveal on scroll — robust: defaults to visible, JS opts in to the animation */
(function setupReveal(){
  // Opt-in: only hide reveals if everything is wired up.
  document.documentElement.classList.add('js-reveal-ready');

  const promote = (el) => el.classList.add('in');
  const inViewport = (el) => {
    const r = el.getBoundingClientRect();
    return r.top < window.innerHeight && r.bottom > 0;
  };

  // Pass 1: immediately reveal anything already in viewport (covers the hero)
  document.querySelectorAll('.reveal').forEach(el => { if (inViewport(el)) promote(el); });

  // Pass 2: IntersectionObserver for scroll-triggered reveals
  let ioWorking = false;
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      ioWorking = true;
      entries.forEach(e => {
        if (e.isIntersecting) { promote(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -10px 0px' });
    document.querySelectorAll('.reveal:not(.in)').forEach(el => io.observe(el));
  }

  // Pass 3: scroll-listener fallback in case IO never fires
  const onScroll = () => {
    document.querySelectorAll('.reveal:not(.in)').forEach(el => {
      if (inViewport(el)) promote(el);
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  // Pass 4: belt-and-braces — if IO hasn't worked after 1.5s, force-promote anything in view
  setTimeout(() => {
    if (!ioWorking) {
      document.querySelectorAll('.reveal:not(.in)').forEach(el => {
        if (inViewport(el)) promote(el);
      });
    }
  }, 1500);

  // Pass 5: absolute safety net — after 4s, just show everything no matter what
  setTimeout(() => {
    document.querySelectorAll('.reveal:not(.in)').forEach(promote);
  }, 4000);
})();

/* project filter chips */
const projFilters = document.querySelectorAll('.proj-filter .chip');
const projCards = document.querySelectorAll('.proj-grid .proj');
projFilters.forEach(btn => {
  btn.addEventListener('click', () => {
    projFilters.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected','false'); });
    btn.classList.add('active');
    btn.setAttribute('aria-selected','true');
    const f = btn.dataset.filter;
    projCards.forEach(c => {
      if (f === 'all' || c.dataset.filter === f) c.classList.remove('hidden');
      else c.classList.add('hidden');
    });
  });
});

/* metrics group tabs */
const groupTabs = document.querySelectorAll('.group-tab');
const groupPanels = document.querySelectorAll('.metrics-group');
groupTabs.forEach(t => {
  t.addEventListener('click', () => {
    groupTabs.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected','false'); });
    t.classList.add('active');
    t.setAttribute('aria-selected','true');
    const g = t.dataset.group;
    groupPanels.forEach(p => p.classList.toggle('active', p.id === 'met-' + g));
  });
});

/* animated metric counters */
const counters = document.querySelectorAll('[data-count]');
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const dur = 1800;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = target * eased;
      el.textContent = (target % 1 === 0 ? Math.round(val) : val.toFixed(1)) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.4 });
counters.forEach(c => counterObserver.observe(c));

/* case studies slider auto-rotate */
const csSlides = document.querySelectorAll('.cs-slide');
const csDots = document.querySelectorAll('.cs-dot');
let csIdx = 0;
function csShow(i){
  csSlides.forEach((s, idx) => s.classList.toggle('active', idx === i));
  csDots.forEach((d, idx) => d.classList.toggle('active', idx === i));
}
if (csSlides.length){
  csShow(0);
  setInterval(() => { csIdx = (csIdx + 1) % csSlides.length; csShow(csIdx); }, 4200);
  csDots.forEach((d, i) => d.addEventListener('click', () => { csIdx = i; csShow(i); }));
}
