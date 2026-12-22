/* Shared behaviour for the four mockups. No scroll is ever taken over. */
(() => {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.PL = { calm, clamp: (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp: (a, b, t) => a + (b - a) * t };
  root.classList.add('js');

  // header turns solid after the first scroll
  const hd = document.querySelector('.hd');
  const solid = () => hd.classList.toggle('solid', scrollY > 24);
  addEventListener('scroll', solid, { passive: true }); solid();

  // practice-area panel: click, Escape, click outside
  const mb = document.querySelector('[data-mega]'), mega = document.querySelector('.mega');
  const setMega = (on) => { mega.classList.toggle('open', on); mb.setAttribute('aria-expanded', on); hd.classList.toggle('menu', on); };
  if (mb) {
    mb.addEventListener('click', () => setMega(!mega.classList.contains('open')));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && mega.classList.contains('open')) { setMega(false); mb.focus(); } });
    document.addEventListener('click', (e) => { if (!hd.contains(e.target) || e.target.closest('.mega a')) setMega(false); });
    mega.addEventListener('focusout', (e) => { if (e.relatedTarget && !mega.contains(e.relatedTarget) && e.relatedTarget !== mb) setMega(false); });
  }

  // phone menu uses a real dialog, so focus and Escape are handled by the browser
  const sheet = document.querySelector('.sheet');
  document.querySelector('.hd__menu')?.addEventListener('click', () => { sheet.showModal(); document.body.style.overflow = 'hidden'; });
  sheet?.addEventListener('close', () => { document.body.style.overflow = ''; });
  sheet?.addEventListener('click', (e) => { if (e.target.closest('a[href^="#"], [data-close]')) sheet.close(); });

  // arrivals
  const rise = document.querySelectorAll('[data-rise]');
  if (calm || !('IntersectionObserver' in window)) rise.forEach((e) => e.classList.add('in'));
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rise.forEach((e) => io.observe(e));
  }

  // phone action bar
  const bar = document.querySelector('.bar'), hero = document.querySelector('[data-hero]'), form = document.querySelector('#contact');
  if (bar && hero) {
    const vis = new Map();
    const io = new IntersectionObserver((es) => { es.forEach((e) => vis.set(e.target, e.isIntersecting)); bar.classList.toggle('on', !vis.get(hero) && !vis.get(form) && !vis.get(foot)); });
    const foot = document.querySelector('footer');
    [hero, form, foot].forEach((e) => e && io.observe(e));
  }

  // 3D tilt for elements that ask for it; mouse only
  if (!calm && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    document.querySelectorAll('[data-tilt]').forEach((el) => {
      const max = +el.dataset.tilt || 6;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--rx', ((0.5 - y) * max).toFixed(2) + 'deg'); el.style.setProperty('--ry', ((x - 0.5) * max).toFixed(2) + 'deg');
        el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
  }

  // smooth pointer position for hero depth, -1 to 1
  window.PL.pointer = (cb) => {
    if (calm || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    let tx = 0, ty = 0, x = 0, y = 0, run = false;
    const tick = () => { x += (tx - x) * .07; y += (ty - y) * .07; cb(x, y); if (Math.abs(tx - x) + Math.abs(ty - y) > .001) requestAnimationFrame(tick); else run = false; };
    addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; if (!run) { run = true; requestAnimationFrame(tick); } }, { passive: true });
  };

  // mockup form: checks the fields, sends nothing
  document.querySelectorAll('.form').forEach((f) => {
    f.noValidate = true;
    const ok = (i) => { const good = i.checkValidity(); i.closest('.field').classList.toggle('bad', !good); i.setAttribute('aria-invalid', !good); return good; };
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = [...f.querySelectorAll('[required]')].filter((i) => !ok(i));
      if (bad.length) { bad[0].focus(); return; }
      f.classList.add('sent'); f.querySelector('.done').focus();
    });
    f.addEventListener('focusout', (e) => { if (e.target.required && e.target.value) ok(e.target); });
  });
})();
