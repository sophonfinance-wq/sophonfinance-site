'use strict';

const demoFrame = document.getElementById('eliteDemoFrame');
if (demoFrame) {
  let observer;
  function resizeDemo() {
    const page = demoFrame.contentDocument;
    const app = page?.body;
    // Until the demo arrives the frame holds an empty page whose height follows
    // the frame; fitting to that would shrink the frame step by step.
    if (!app || !page.location.pathname.startsWith('/elite-fitness-demo')) return;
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

// Each guide's cover has its own play button and both logos, so the browser's
// controls stay hidden until the guide is started.
document.querySelectorAll('.mmx-elite-guides video').forEach((guide) => {
  guide.controls = false;
  guide.tabIndex = 0;
  guide.setAttribute('role', 'button');
  guide.style.cursor = 'pointer';
  const start = (event) => {
    if (guide.controls) return;
    event.preventDefault();
    guide.controls = true;
    guide.removeAttribute('role');
    guide.style.cursor = '';
    guide.play().catch(() => {});
  };
  guide.addEventListener('click', start);
  guide.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') start(event);
  });
});
