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
