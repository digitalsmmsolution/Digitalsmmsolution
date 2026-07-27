document.addEventListener('DOMContentLoaded', () => {
  const $ = s => document.querySelector(s);
  const $$ = s => document.querySelectorAll(s);

  // CURSOR GLOW
  const glow = $('#cursor-glow');
  let mx = 0, my = 0, gx = 0, gy = 0;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  (function anim() { gx += (mx - gx) * 0.08; gy += (my - gy) * 0.08; glow.style.left = gx + 'px'; glow.style.top = gy + 'px'; requestAnimationFrame(anim); })();

  // THEME TOGGLE
  const toggle = $('#theme-toggle');
  const saved = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  toggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });

  // NAVBAR
  const navbar = $('#navbar');
  window.addEventListener('scroll', () => navbar.classList.toggle('scrolled', scrollY > 50));

  // MOBILE MENU
  const navToggle = $('#nav-toggle');
  const navLinks = $('#nav-links');
  navToggle.addEventListener('click', () => { navToggle.classList.toggle('active'); navLinks.classList.toggle('open'); });
  $$('.nav-links a:not(.nav-dropdown > a)').forEach(a => a.addEventListener('click', () => { navToggle.classList.remove('active'); navLinks.classList.remove('open'); }));

  // MOBILE DROPDOWN
  $$('.nav-dropdown').forEach(dd => {
    dd.querySelector('a').addEventListener('click', e => {
      if (window.innerWidth <= 768) { e.preventDefault(); dd.classList.toggle('open'); }
    });
  });

  // ACTIVE NAV
  const sections = $$('section[id]');
  const navObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        $$('.nav-links a').forEach(a => a.classList.remove('active'));
        const a = $(`.nav-links a[href="#${entry.target.id}"]`);
        if (a) a.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -60% 0px' });
  sections.forEach(s => navObs.observe(s));

  // SCROLL REVEAL
  const reveals = $$('[class*="reveal-"]');
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); revObs.unobserve(e.target); } });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
  reveals.forEach(el => revObs.observe(el));

  // METRIC COUNTER
  const metricObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const el = e.target, par = el.closest('.metric-item');
        if (par) par.classList.add('visible');
        const target = parseFloat(el.dataset.target), suffix = el.dataset.suffix || '', dec = parseInt(el.dataset.decimal) || 0;
        const dur = 2000, start = performance.now();
        (function upd(now) { const p = Math.min((now - start) / dur, 1), v = (1 - Math.pow(1 - p, 4)) * target; el.textContent = (dec ? v.toFixed(dec) : Math.floor(v)) + suffix; if (p < 1) requestAnimationFrame(upd); })(start);
        metricObs.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  $$('.metric-value').forEach(el => metricObs.observe(el));

  // SERVICE EXPAND
  $$('.service-expand-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.target, det = document.getElementById(t);
      btn.classList.toggle('active');
      det.classList.toggle('open');
    });
  });

  // PRICING EXPAND
  $$('.pricing-expand-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.target, det = document.getElementById(t);
      btn.classList.toggle('active');
      det.classList.toggle('open');
    });
  });

  // CLIENT TABS
  $$('.client-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.client-tab').forEach(t => t.classList.remove('active'));
      $$('.client-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      const panel = $(`#panel-${tab.dataset.tab}`);
      if (panel) {
        panel.classList.add('active');
        panel.querySelectorAll('[class*="reveal-"]').forEach(el => { el.classList.remove('visible'); setTimeout(() => el.classList.add('visible'), 50); });
      }
    });
  });

  // FAQ
  $$('.faq-item').forEach(item => {
    item.querySelector('.faq-question').addEventListener('click', () => {
      const was = item.classList.contains('active');
      $$('.faq-item').forEach(i => { i.classList.remove('active'); i.querySelector('.faq-question').setAttribute('aria-expanded', 'false'); });
      if (!was) { item.classList.add('active'); item.querySelector('.faq-question').setAttribute('aria-expanded', 'true'); }
    });
  });

  // CONTACT FORM
  const form = $('#contact-form'), modal = $('#success-modal');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    let ok = true;
    ['form-name','form-email','form-phone','form-business','form-message'].forEach(id => {
      const inp = document.getElementById(id); inp.classList.remove('error');
      if (!inp.value.trim()) { inp.classList.add('error'); ok = false; }
      if (id === 'form-email' && inp.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim())) { inp.classList.add('error'); ok = false; }
    });
    if (!ok) return;
    const btn = $('#submit-btn'), bt = $('#btn-text'), bi = $('#btn-icon');
    bt.textContent = 'Sending...'; bi.style.display = 'none'; btn.disabled = true;
    try {
      const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } });
      if (r.ok) { modal.classList.add('active'); form.reset(); } else { const d = await r.json(); alert(d.errors ? d.errors.map(x => x.message).join(', ') : 'Error'); }
    } catch { alert('Network error.'); } finally { bt.textContent = 'Send Request'; bi.style.display = ''; btn.disabled = false; }
  });
  $$('input,textarea').forEach(el => el.addEventListener('input', () => el.classList.remove('error')));

  // MODAL
  $('#modal-close').addEventListener('click', () => modal.classList.remove('active'));
  modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('active'); });

  // NEWSLETTER
  $('#newsletter-form').addEventListener('submit', e => {
    e.preventDefault(); const b = e.target.querySelector('button'), i = e.target.querySelector('input');
    b.textContent = 'Subscribed!'; b.style.background = 'linear-gradient(135deg,#22c55e,#06b6d4)'; i.value = '';
    setTimeout(() => { b.textContent = 'Subscribe'; b.style.background = ''; }, 2500);
  });

  // MAGNETIC BUTTONS
  $$('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', e => { const r = btn.getBoundingClientRect(); btn.style.transform = `translate(${(e.clientX-r.left-r.width/2)*0.2}px,${(e.clientY-r.top-r.height/2)*0.2}px)`; });
    btn.addEventListener('mouseleave', () => { btn.style.transform = 'translate(0,0)'; });
  });

  // SMOOTH SCROLL
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = $(a.getAttribute('href')); if (t) t.scrollIntoView({ behavior: 'smooth' }); }));

  // HERO STAGGER
  setTimeout(() => { $$('.hero .reveal-up').forEach((el, i) => setTimeout(() => el.classList.add('visible'), i * 120)); }, 200);
});
