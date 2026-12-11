/* F1 Finance demo intro: a black jet with the F1 mark crosses in slow motion, goes supersonic
   (vapour cone, shockwave, a short shake), then "System starting" and the demo begins.
   window.F1_INTRO() returns a promise that settles when the intro is over (at once if it already
   played on this page, or if the visitor prefers reduced motion). "Skip intro" ends it at any time. */
(function () {
  'use strict';
  if (window.F1_INTRO) return;
  let done = null;
  const reduce = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const CAR = '<svg viewBox="0 0 620 170" aria-hidden="true">' +
    '<defs><linearGradient id="f1j-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fe6db"/><stop offset=".4" stop-color="#22a99a"/><stop offset="1" stop-color="#0b7d71"/></linearGradient>' +
    '<linearGradient id="f1j-fire" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff6d8"/><stop offset=".3" stop-color="#5fd0c3"/><stop offset="1" stop-color="#5fd0c3" stop-opacity="0"/></linearGradient></defs>' +
    '<ellipse cx="320" cy="158" rx="300" ry="7" fill="#0c3b43" opacity=".18"/>' +
    '<g class="f1j-fire"><path d="M44 96 L-160 93 L-160 103 L44 101 Z" fill="url(#f1j-fire)"/></g>' +
    '<path d="M58 54 L70 54 L78 104 L66 104 Z" fill="#0c3b43"/><path d="M22 30 L124 34 L122 50 L24 50 Z" fill="url(#f1j-body)"/><path d="M22 30 L124 34" stroke="#ffffff" stroke-width="3"/>' +
    '<path d="M44 92 L130 86 L210 80 L238 58 L292 54 L318 72 L360 80 L470 90 L560 98 L612 106 L606 116 L440 120 L150 122 L50 118 Z" fill="url(#f1j-body)"/>' +
    '<path d="M150 104 L470 104" stroke="#ffffff" stroke-width="2.5" opacity=".9"/>' +
    '<circle cx="332" cy="72" r="13" fill="#f4f7f8"/><path d="M322 70 h20" stroke="#0c3b43" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M300 80 Q336 46 384 84" fill="none" stroke="#0c3b43" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M548 118 L618 116 L618 128 L540 130 Z" fill="#0c3b43"/><path d="M560 116 L618 114" stroke="#ffffff" stroke-width="2.5"/>' +
    '<g transform="translate(196 76) skewX(-12)"><rect width="30" height="30" rx="6" fill="#0c3b43"/><path d="M6 6h11v3.2h-7v3.1h5.6v3.2h-5.6V24H6z" fill="#fff"/><path d="M18.5 9.2 21.4 6h3.2v18h-3.4V11.7l-2.6 1.7z" fill="#fff"/><path d="M6 26h19v1.8H6z" fill="#5fd0c3"/></g>' +
    '<g class="f1j-wheel"><circle cx="118" cy="124" r="36" fill="#0c3b43"/><circle cx="118" cy="124" r="30" fill="none" stroke="#155e66" stroke-width="5"/><circle cx="118" cy="124" r="19" fill="#e8f6f4"/><path d="M100 124 h36 M118 106 v36 M106 112 l25 25 M106 136 l25 -25" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/><circle cx="118" cy="124" r="4" fill="#0c3b43"/></g><g class="f1j-wheel"><circle cx="512" cy="128" r="31" fill="#0c3b43"/><circle cx="512" cy="128" r="25" fill="none" stroke="#155e66" stroke-width="5"/><circle cx="512" cy="128" r="17" fill="#e8f6f4"/><path d="M497 128 h31 M512 113 v31 M502 118 l21 21 M502 138 l21 -21" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/><circle cx="512" cy="128" r="4" fill="#0c3b43"/></g>' +
    '</svg>';
  const PLANE = '<svg viewBox="0 0 620 170" aria-hidden="true">' +
    '<defs><linearGradient id="f1j-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fe6db"/><stop offset=".35" stop-color="#22a99a"/><stop offset="1" stop-color="#0b7d71"/></linearGradient>' +
    '<linearGradient id="f1j-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#effdfb"/><stop offset=".5" stop-color="#8fd9cf"/><stop offset="1" stop-color="#2f8f86"/></linearGradient>' +
    '<linearGradient id="f1j-fire" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff6d8"/><stop offset=".25" stop-color="#ffb347"/><stop offset=".6" stop-color="#ff6a2b" stop-opacity=".7"/><stop offset="1" stop-color="#ff3d1f" stop-opacity="0"/></linearGradient></defs>' +
    '<g class="f1j-fire"><path d="M44 95 L-150 92 L-150 102 L44 101 Z" fill="url(#f1j-fire)"/><ellipse cx="40" cy="98" rx="10" ry="7" fill="#fff3c4"/></g>' +
    '<path d="M70 104 L150 102 L112 121 L60 118 Z" fill="#0c3b43"/>' +
    '<path d="M235 104 L372 103 L268 133 L214 133 Z" fill="#0c3b43"/>' +
    '<path d="M44 90 L95 84 L190 80 L300 76 L420 73 L500 75 L560 80 L612 89 L560 96 L500 100 L420 104 L300 106 L190 106 L95 104 L44 101 Z" fill="url(#f1j-body)"/>' +
    '<path d="M360 104 L440 103 L436 117 L366 118 Z" fill="#0c3b43"/><path d="M110 88 L540 80" stroke="#ffffff" stroke-width="1.2" opacity=".55"/>' +
    '<path d="M455 76 Q492 48 545 79 Q500 82 455 76 Z" fill="url(#f1j-glass)"/><path d="M470 70 Q495 56 520 66" stroke="#ffffff" stroke-width="2" fill="none" opacity=".45"/>' +
    '<path d="M78 86 L118 22 L160 22 L192 82 Z" fill="url(#f1j-body)"/>' +
    '<g transform="translate(117 33) skewX(-12)"><rect width="34" height="34" rx="6" fill="#0c3b43"/><path d="M7 7h12v3.6h-8v3.5h6.3v3.6h-6.3V27H7z" fill="#fff"/><path d="M20.8 10.3 24 7h3.6v20h-3.8V13.1l-2.9 1.9z" fill="#fff"/><path d="M7 29.2h21v2H7z" fill="#5fd0c3"/></g>' +
    '<path d="M228 100 L360 99 L262 140 L206 140 Z" fill="#0f4c55"/><rect x="34" y="88" width="16" height="16" rx="3" fill="#0c3b43"/>' +
    '</svg>';
  const SUPER = '<svg viewBox="0 0 620 170" aria-hidden="true">' +
    '<defs><linearGradient id="f1s-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fe6db"/><stop offset=".35" stop-color="#22a99a"/><stop offset="1" stop-color="#0b7d71"/></linearGradient>' +
    '<linearGradient id="f1s-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#effdfb"/><stop offset=".55" stop-color="#8fd9cf"/><stop offset="1" stop-color="#2f8f86"/></linearGradient>' +
    '<linearGradient id="f1j-fire" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#e9fffb"/><stop offset=".3" stop-color="#5fd0c3"/><stop offset="1" stop-color="#5fd0c3" stop-opacity="0"/></linearGradient></defs>' +
    '<ellipse cx="320" cy="158" rx="300" ry="7" fill="#0c3b43" opacity=".18"/>' +
    '<g class="f1j-fire"><path d="M34 104 L-160 101 L-160 111 L34 109 Z" fill="url(#f1j-fire)"/></g>' +
    '<path d="M28 124 L34 98 L78 86 L150 80 L238 58 L326 52 L398 66 L470 82 L560 94 L606 104 L612 120 L590 130 L30 132 Z" fill="url(#f1s-body)"/>' +
    '<path d="M248 64 L326 57 L388 70 L300 79 Z" fill="url(#f1s-glass)"/><path d="M262 66 L320 61" stroke="#ffffff" stroke-width="2" opacity=".4"/>' +
    '<path d="M180 100 L252 94 L244 114 L190 117 Z" fill="#0c3b43"/><path d="M60 104 Q300 96 590 106" fill="none" stroke="#ffffff" stroke-width="2.2" opacity=".9"/>' +
    '<path d="M30 96 L64 92" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".8"/><path d="M576 100 L604 106" stroke="#bff3ec" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M40 82 L96 80 L94 88 L40 90 Z" fill="#0c3b43"/>' +
    '<g transform="translate(300 86) skewX(-12)"><rect width="30" height="30" rx="6" fill="#0c3b43"/><path d="M6 6h11v3.2h-7v3.1h5.6v3.2h-5.6V24H6z" fill="#fff"/><path d="M18.5 9.2 21.4 6h3.2v18h-3.4V11.7l-2.6 1.7z" fill="#fff"/><path d="M6 26h19v1.8H6z" fill="#5fd0c3"/></g>' +
    '<g class="f1j-wheel"><circle cx="146" cy="128" r="31" fill="#0c3b43"/><circle cx="146" cy="128" r="19" fill="#e8f6f4"/><path d="M129 128 h34 M146 111 v34 M134 116 l24 24 M134 140 l24 -24" stroke="#0e9384" stroke-width="2.6" stroke-linecap="round"/><circle cx="146" cy="128" r="4" fill="#0c3b43"/></g><g class="f1j-wheel"><circle cx="500" cy="128" r="31" fill="#0c3b43"/><circle cx="500" cy="128" r="19" fill="#e8f6f4"/><path d="M483 128 h34 M500 111 v34 M488 116 l24 24 M488 140 l24 -24" stroke="#0e9384" stroke-width="2.6" stroke-linecap="round"/><circle cx="500" cy="128" r="4" fill="#0c3b43"/></g>' +
    '</svg>';
  const TRAIN = '<svg viewBox="0 0 620 170" aria-hidden="true"><defs><linearGradient id="f1x-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fe6db"/><stop offset=".35" stop-color="#22a99a"/><stop offset="1" stop-color="#0b7d71"/></linearGradient><linearGradient id="f1x-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#effdfb"/><stop offset=".55" stop-color="#8fd9cf"/><stop offset="1" stop-color="#2f8f86"/></linearGradient><linearGradient id="f1j-fire" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#e9fffb"/><stop offset=".3" stop-color="#5fd0c3"/><stop offset="1" stop-color="#5fd0c3" stop-opacity="0"/></linearGradient></defs><ellipse cx="320" cy="158" rx="300" ry="7" fill="#0c3b43" opacity=".16"/><path d="M0 140 H620" stroke="#0c3b43" stroke-width="2" opacity=".25"/><g class="f1j-fire"><path d="M2 96 L-170 93 L-170 103 L2 101 Z" fill="url(#f1j-fire)"/></g><path d="M0 66 L400 66 Q540 68 614 112 L614 126 L0 126 Z" fill="url(#f1x-body)"/><rect x="16" y="78" width="440" height="13" rx="6.5" fill="url(#f1x-glass)"/><path d="M470 76 Q540 80 582 100 L496 100 Z" fill="url(#f1x-glass)"/><path d="M0 104 L560 104 Q596 108 612 116" fill="none" stroke="#ffffff" stroke-width="3"/><g transform="translate(372 92) scale(0.800) skewX(-12)"><rect width="30" height="30" rx="6" fill="#0c3b43"/><path d="M6 6h11v3.2h-7v3.1h5.6v3.2h-5.6V24H6z" fill="#fff"/><path d="M18.5 9.2 21.4 6h3.2v18h-3.4V11.7l-2.6 1.7z" fill="#fff"/><path d="M6 26h19v1.8H6z" fill="#5fd0c3"/></g><g class="f1j-wheel"><circle cx="90" cy="130" r="12" fill="#0c3b43"/><circle cx="90" cy="130" r="7" fill="#e8f6f4"/><path d="M84 130 h13 M90 124 v13 M86 126 l9 9 M86 134 l9 -9" stroke="#0e9384" stroke-width="2.6" stroke-linecap="round"/><circle cx="90" cy="130" r="4" fill="#0c3b43"/></g><g class="f1j-wheel"><circle cx="140" cy="130" r="12" fill="#0c3b43"/><circle cx="140" cy="130" r="7" fill="#e8f6f4"/><path d="M134 130 h13 M140 124 v13 M136 126 l9 9 M136 134 l9 -9" stroke="#0e9384" stroke-width="2.6" stroke-linecap="round"/><circle cx="140" cy="130" r="4" fill="#0c3b43"/></g><g class="f1j-wheel"><circle cx="430" cy="130" r="12" fill="#0c3b43"/><circle cx="430" cy="130" r="7" fill="#e8f6f4"/><path d="M424 130 h13 M430 124 v13 M426 126 l9 9 M426 134 l9 -9" stroke="#0e9384" stroke-width="2.6" stroke-linecap="round"/><circle cx="430" cy="130" r="4" fill="#0c3b43"/></g><g class="f1j-wheel"><circle cx="480" cy="130" r="12" fill="#0c3b43"/><circle cx="480" cy="130" r="7" fill="#e8f6f4"/><path d="M474 130 h13 M480 124 v13 M476 126 l9 9 M476 134 l9 -9" stroke="#0e9384" stroke-width="2.6" stroke-linecap="round"/><circle cx="480" cy="130" r="4" fill="#0c3b43"/></g></svg>';
  const BIKE = '<svg viewBox="0 0 620 170" aria-hidden="true"><defs><linearGradient id="f1x-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fe6db"/><stop offset=".35" stop-color="#22a99a"/><stop offset="1" stop-color="#0b7d71"/></linearGradient><linearGradient id="f1x-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#effdfb"/><stop offset=".55" stop-color="#8fd9cf"/><stop offset="1" stop-color="#2f8f86"/></linearGradient><linearGradient id="f1j-fire" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#e9fffb"/><stop offset=".3" stop-color="#5fd0c3"/><stop offset="1" stop-color="#5fd0c3" stop-opacity="0"/></linearGradient></defs><ellipse cx="320" cy="158" rx="300" ry="7" fill="#0c3b43" opacity=".16"/><g class="f1j-fire"><path d="M150 100 L-60 97 L-60 107 L150 105 Z" fill="url(#f1j-fire)"/></g><g class="f1j-wheel"><circle cx="160" cy="124" r="36" fill="#0c3b43"/><circle cx="160" cy="124" r="22" fill="#e8f6f4"/><path d="M141 124 h39 M160 105 v39 M146 110 l28 28 M146 138 l28 -28" stroke="#0e9384" stroke-width="2.6" stroke-linecap="round"/><circle cx="160" cy="124" r="4" fill="#0c3b43"/></g><g class="f1j-wheel"><circle cx="470" cy="124" r="36" fill="#0c3b43"/><circle cx="470" cy="124" r="22" fill="#e8f6f4"/><path d="M451 124 h39 M470 105 v39 M456 110 l28 28 M456 138 l28 -28" stroke="#0e9384" stroke-width="2.6" stroke-linecap="round"/><circle cx="470" cy="124" r="4" fill="#0c3b43"/></g><path d="M160 120 L260 76 L370 62 L452 72 L520 94 L472 104 L370 110 L262 118 Z" fill="url(#f1x-body)"/><path d="M436 62 L500 72 L470 82 Z" fill="url(#f1x-glass)"/><path d="M300 70 Q352 34 404 46 L392 72 Z" fill="#0c3b43"/><circle cx="404" cy="44" r="17" fill="#0c3b43"/><path d="M398 40 h20" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/><path d="M240 96 L470 92" stroke="#ffffff" stroke-width="2.4"/><g transform="translate(378 78) scale(0.800) skewX(-12)"><rect width="30" height="30" rx="6" fill="#0c3b43"/><path d="M6 6h11v3.2h-7v3.1h5.6v3.2h-5.6V24H6z" fill="#fff"/><path d="M18.5 9.2 21.4 6h3.2v18h-3.4V11.7l-2.6 1.7z" fill="#fff"/><path d="M6 26h19v1.8H6z" fill="#5fd0c3"/></g></svg>';
  const ROCKET = '<svg viewBox="0 0 620 170" aria-hidden="true"><defs><linearGradient id="f1x-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fe6db"/><stop offset=".35" stop-color="#22a99a"/><stop offset="1" stop-color="#0b7d71"/></linearGradient><linearGradient id="f1x-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#effdfb"/><stop offset=".55" stop-color="#8fd9cf"/><stop offset="1" stop-color="#2f8f86"/></linearGradient><linearGradient id="f1j-fire" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff6d8"/><stop offset=".25" stop-color="#ffb347"/><stop offset=".6" stop-color="#ff6a2b" stop-opacity=".7"/><stop offset="1" stop-color="#ff3d1f" stop-opacity="0"/></linearGradient></defs><g class="f1j-fire"><path d="M60 90 L-170 84 L-170 116 L60 110 Z" fill="url(#f1j-fire)"/><ellipse cx="56" cy="100" rx="12" ry="11" fill="#fff3c4"/></g><path d="M70 72 L20 34 L120 72 Z" fill="#0c3b43"/><path d="M70 128 L20 166 L120 128 Z" fill="#0c3b43"/><path d="M60 70 L460 70 Q560 76 614 100 Q560 124 460 130 L60 130 Z" fill="url(#f1x-body)"/><path d="M60 112 L560 112" stroke="#ffffff" stroke-width="3"/><circle cx="470" cy="94" r="14" fill="url(#f1x-glass)" stroke="#ffffff" stroke-width="2"/><g transform="translate(240 78) scale(1.000) skewX(-12)"><rect width="30" height="30" rx="6" fill="#0c3b43"/><path d="M6 6h11v3.2h-7v3.1h5.6v3.2h-5.6V24H6z" fill="#fff"/><path d="M18.5 9.2 21.4 6h3.2v18h-3.4V11.7l-2.6 1.7z" fill="#fff"/><path d="M6 26h19v1.8H6z" fill="#5fd0c3"/></g></svg>';
  const CSS =
    '.f1i{position:fixed;inset:0;z-index:2147483600;overflow:hidden;background:transparent;pointer-events:none;font-family:Jost,"Segoe UI",system-ui,sans-serif;color:#0c3b43}' +
    '.f1i-jet{position:absolute;left:0;top:44%;width:min(28vw,330px);transform:translate(-120%,-50%);filter:drop-shadow(0 12px 12px #0c3b432b)}' +
    '.f1i-jet svg{display:block;width:100%;height:auto;overflow:visible}' +
    '.f1i-jet .f1j-fire{transform-box:fill-box;transform-origin:100% 50%;transform:scaleX(.15);opacity:.0}' +
    '.f1i-jet .f1j-wheel{transform-box:fill-box;transform-origin:50% 50%}' +
    '.f1i-trail{position:absolute;top:44%;height:2px;left:-10%;width:0;background:linear-gradient(90deg,transparent,#0c3b4333);transform:translateY(18px)}' +
    '.f1i-cone{position:absolute;width:min(22vw,260px);height:min(22vw,260px);border-radius:50%;top:44%;opacity:0;transform:translate(-50%,-50%) scaleX(.45);background:radial-gradient(closest-side,transparent 55%,#9fb3bccc 70%,#9fb3bc33 82%,transparent)}' +
    '.f1i-ring{position:absolute;top:44%;width:40px;height:40px;border-radius:50%;border:3px solid #0c3b4366;opacity:0;transform:translate(-50%,-50%)}' +
    
    '.f1i-title{position:absolute;left:0;right:0;top:64%;margin:0 auto;width:min(92vw,600px);box-sizing:border-box;padding:22px 18px 20px;text-align:center;opacity:0;background:#ffffffeb;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border:1px solid #0c3b431f;border-radius:18px;box-shadow:0 24px 60px -28px #0c3b4366}' +
    '.f1i-title b{display:block;font-weight:600;font-size:clamp(26px,3.4vw,44px);letter-spacing:.32em;text-indent:.32em}' +
    '.f1i-title span{display:block;margin-top:10px;font-size:clamp(12px,1.2vw,15px);letter-spacing:.42em;text-indent:.42em;text-transform:uppercase;color:#0e9384}' +
    '.f1i-skip{position:absolute;right:22px;bottom:20px;font:600 13px/1 Jost,"Segoe UI",sans-serif;letter-spacing:.08em;color:#0c3b43;background:#ffffffe6;border:1px solid #0c3b4333;border-radius:999px;padding:10px 16px;cursor:pointer;pointer-events:auto;box-shadow:0 6px 18px -10px #0c3b4380}' +
    '.f1i-skip:hover{background:#fff}';

  // rotate six fast machines (race car, jet, supercar, bullet train, superbike, rocket), visit by visit
  const pick = () => { let n = 0; try { n = (+localStorage.getItem('f1Intro') || 0) + 1; localStorage.setItem('f1Intro', String(n)); } catch (e) { n = Date.now(); } const all = [CAR, PLANE, SUPER, TRAIN, BIKE, ROCKET]; return all[(n - 1) % all.length]; };
  window.F1_INTRO = function () {
    if (done) return done;
    if (reduce() || !document.body || !Element.prototype.animate) return (done = Promise.resolve());
    done = new Promise(resolve => {
      const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      const o = document.createElement('div'); o.className = 'f1i'; o.setAttribute('role', 'presentation');
      o.innerHTML = '<div class="f1i-trail"></div><div class="f1i-jet">' + pick() + '</div><div class="f1i-cone"></div><div class="f1i-ring"></div>' +
        '<div class="f1i-title"><b>F1 FINANCE</b><span>System starting</span></div><button type="button" class="f1i-skip">Skip intro ›</button>';
      document.body.appendChild(o);
      const $ = s => o.querySelector(s), W = innerWidth, jet = $('.f1i-jet'), jw = jet.getBoundingClientRect().width;
      const anims = [];
      const A = (el, k, opt) => { const a = el.animate(k, Object.assign({fill: 'forwards'}, opt)); anims.push(a); return a; };
      let over = false;
      const finish = () => { if (over) return; over = true; anims.forEach(a => { try { if (a.effect && a.effect.target === document.body) a.cancel(); else a.pause(); } catch (e) {} });
        const f = o.animate([{opacity: 1}, {opacity: 0}], {duration: 420, fill: 'forwards'}); let gone = false; const end = () => { if (gone) return; gone = true; o.remove(); st.remove(); resolve(); }; f.onfinish = end; setTimeout(end, 700); }; // the timer covers a phone that pauses animations
      $('.f1i-skip').addEventListener('click', finish);
      const T0 = 2300, BOOM = 2520; // slow-motion pass, then the break
      const x = p => (p * W - jw / 2) + 'px';
      A(jet, [{transform: 'translate(' + (-jw * 1.1) + 'px,-50%)'}, {transform: 'translate(' + x(.30) + ',-50%)', offset: .55}, {transform: 'translate(' + x(.46) + ',-50%)'}], {duration: T0, easing: 'cubic-bezier(.15,.7,.3,1)'});
      A($('.f1i-trail'), [{width: '0%'}, {width: '52%'}], {duration: T0, easing: 'cubic-bezier(.15,.7,.3,1)'});
      A(jet, [{transform: 'translate(' + x(.46) + ',-50%)'}, {transform: 'translate(' + (W * 1.35) + 'px,-50%)'}], {delay: T0, duration: 420, easing: 'cubic-bezier(.7,0,.9,.4)'});
      A(jet.querySelector('.f1j-fire'), [{transform: 'scaleX(.15)', opacity: 0}, {transform: 'scaleX(1.6)', opacity: .9}], {delay: T0 - 180, duration: 260, easing: 'ease-in'});
      A($('.f1i-trail'), [{width: '52%', opacity: 1}, {width: '120%', opacity: 0}], {delay: T0, duration: 700, easing: 'ease-out'});
      jet.querySelectorAll('.f1j-wheel').forEach(w => { A(w, [{transform: 'rotate(0)'}, {transform: 'rotate(540deg)'}], {duration: T0, easing: 'cubic-bezier(.15,.7,.3,1)'}); A(w, [{transform: 'rotate(540deg)'}, {transform: 'rotate(2700deg)'}], {delay: T0, duration: 420, easing: 'ease-in'}); });
      const bx = (W * .5 + jw * .45) + 'px'; $('.f1i-cone').style.left = bx; $('.f1i-ring').style.left = bx;
      A($('.f1i-cone'), [{opacity: 0, transform: 'translate(-50%,-50%) scaleX(.3) scaleY(.7)'}, {opacity: .95, transform: 'translate(-50%,-50%) scaleX(.5) scaleY(1)', offset: .25}, {opacity: 0, transform: 'translate(-50%,-50%) scaleX(.9) scaleY(1.5)'}], {delay: T0 + 40, duration: 520, easing: 'ease-out'});
      A($('.f1i-ring'), [{opacity: .9, transform: 'translate(-50%,-50%) scale(.2)'}, {opacity: 0, transform: 'translate(-50%,-50%) scale(' + (W / 22) + ')'}], {delay: BOOM, duration: 900, easing: 'cubic-bezier(.1,.7,.3,1)'});
      A(document.body, [{transform: 'translate(0,0)'}, {transform: 'translate(-7px,4px)'}, {transform: 'translate(6px,-5px)'}, {transform: 'translate(-4px,3px)'}, {transform: 'translate(2px,-1px)'}, {transform: 'translate(0,0)'}], {delay: BOOM, duration: 360, fill: 'none'});
      A($('.f1i-title'), [{opacity: 0, transform: 'translateY(14px)', letterSpacing: '.5em'}, {opacity: 1, transform: 'none', letterSpacing: '.32em'}], {delay: BOOM + 260, duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)'});
      setTimeout(finish, BOOM + 1900);
    });
    return done;
  };
})();
