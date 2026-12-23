// Shared behaviour. Pages are complete without it; it never touches the scroll itself.
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // menus: any button with aria-controls
  $$('[aria-controls][aria-expanded]').forEach((b) => {
    const panel = document.getElementById(b.getAttribute('aria-controls'));
    if (!panel) return;
    const set = (open) => {
      b.setAttribute('aria-expanded', open); panel.classList.toggle('open', open);
      if (b.dataset.lock !== undefined) { document.documentElement.style.overflow = open ? 'hidden' : ''; document.body.classList.toggle('menu-open', open); }
    };
    b.addEventListener('click', () => set(b.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && b.getAttribute('aria-expanded') === 'true') { set(false); b.focus(); } });
    document.addEventListener('click', (e) => { if (!panel.contains(e.target) && !b.contains(e.target)) set(false); });
    panel.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  });

  // header state and phone bar
  const head = document.querySelector('[data-head]'), bar = document.querySelector('[data-bar]');
  const main = document.querySelector('[data-hero] .btn'), end = document.getElementById('contact');
  const jobs = [() => {
    head?.classList.toggle('stuck', scrollY > 24);
    if (bar && main) { const past = main.getBoundingClientRect().bottom < 0; const at = end && end.getBoundingClientRect().top < innerHeight * .7; bar.classList.toggle('on', past && !at); }
  }];
  let queued = false;
  const run = () => { queued = false; jobs.forEach((j) => j()); };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
  window.onFrame = (fn) => { jobs.push(fn); fn(); };
  window.calm = calm;

  // pointer depth: sets --mx and --my (-1 to 1) on [data-depth], eased
  if (!calm && matchMedia('(hover: hover) and (pointer: fine)').matches) $$('[data-depth]').forEach((el) => {
    let tx = 0, ty = 0, x = 0, y = 0, on = false;
    const step = () => { x += (tx - x) * .08; y += (ty - y) * .08; el.style.setProperty('--mx', x.toFixed(4)); el.style.setProperty('--my', y.toFixed(4)); on = Math.abs(tx - x) + Math.abs(ty - y) > .002; if (on) requestAnimationFrame(step); };
    const go = () => { if (!on) { on = true; requestAnimationFrame(step); } };
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1; go(); });
    el.addEventListener('pointerleave', () => { tx = ty = 0; go(); });
  });

  // form: checks fields, sends nothing
  $$('[data-form]').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault(); let first;
    $$('.f', f).forEach((w) => { const i = w.querySelector('[required]'); if (!i) return; const bad = !i.value.trim() || (i.type === 'tel' && i.value.replace(/\D/g, '').length < 10); w.classList.toggle('bad', bad); w.querySelector('.err').hidden = !bad; i.setAttribute('aria-invalid', bad); if (bad) first ||= i; });
    if (first) return first.focus();
    f.querySelector('.done').hidden = false;
  }));
  run();
})();
