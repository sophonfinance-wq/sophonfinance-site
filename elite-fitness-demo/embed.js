'use strict';

const demoFrame = document.getElementById('eliteDemoFrame');
if (demoFrame) {
  let observer;
  function resizeDemo() {
    const app = demoFrame.contentDocument?.body;
    if (!app) return;
    observer?.disconnect();
    const fit = () => {
      const pixels = Math.ceil(app.getBoundingClientRect().height);
      if (pixels) demoFrame.style.height = pixels + 'px';
    };
    observer = new ResizeObserver(fit);
    observer.observe(app);
    fit();
  }
  demoFrame.addEventListener('load', resizeDemo);
  if (demoFrame.contentDocument?.readyState === 'complete') resizeDemo();
}

// One film at a time: starting one pauses the others.
const eliteFilms = document.querySelectorAll('.mmx-elite-films video');
eliteFilms.forEach((film) => {
  film.addEventListener('play', () => {
    eliteFilms.forEach((other) => { if (other !== film) other.pause(); });
  });
});
