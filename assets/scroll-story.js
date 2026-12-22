// Scroll story: the pinned picture follows the step being read.
// It only watches what is on screen; it never touches the scroll itself.
(() => {
  if (!('IntersectionObserver' in window)) return;

  document.querySelectorAll('[data-story]').forEach((story) => {
    const steps = [...story.querySelectorAll('.story__step')];
    if (!steps.length || steps.some((s) => !s.querySelector('img'))) return;

    const stage = document.createElement('div');
    stage.className = 'story__stage';
    stage.setAttribute('aria-hidden', 'true'); // the same pictures and words are already in the steps
    const shots = steps.map((step) => {
      const img = step.querySelector('img').cloneNode();
      img.alt = '';
      img.removeAttribute('id');
      img.loading = 'lazy';
      stage.append(img);
      return img;
    });
    const label = document.createElement('p');
    label.className = 'story__label';
    const bar = document.createElement('span');
    bar.className = 'story__bar';
    stage.append(label, bar);

    function show(i) {
      steps.forEach((s, n) => s.classList.toggle('is-on', n === i));
      shots.forEach((s, n) => s.classList.toggle('is-on', n === i));
      label.textContent = steps[i].dataset.label || '';
      stage.style.setProperty('--story-progress', (i + 1) / steps.length);
    }

    story.append(stage);
    story.classList.add('is-live');
    show(0);

    // A step is "current" when it crosses the middle of the screen.
    const watch = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) show(steps.indexOf(e.target)); });
    }, { rootMargin: '-50% 0px -50% 0px' });
    steps.forEach((s) => watch.observe(s));
  });
})();
