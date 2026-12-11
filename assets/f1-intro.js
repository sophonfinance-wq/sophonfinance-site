/* F1 Finance demo intro: a black jet with the F1 mark crosses in slow motion, goes supersonic
   (vapour cone, shockwave, a short shake), then "System starting" and the demo begins.
   window.F1_INTRO() returns a promise that settles when the intro is over (at once if it already
   played on this page, or if the visitor prefers reduced motion). "Skip intro" ends it at any time. */
(function () {
  'use strict';
  if (window.F1_INTRO) return;
  let done = null;
  const reduce = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const JET = '<svg viewBox="0 0 620 170" aria-hidden="true">' +
    '<defs><linearGradient id="f1j-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a434d"/><stop offset=".35" stop-color="#141a21"/><stop offset="1" stop-color="#05080b"/></linearGradient>' +
    '<linearGradient id="f1j-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7f97a8"/><stop offset=".5" stop-color="#1d2a35"/><stop offset="1" stop-color="#0a1016"/></linearGradient>' +
    '<linearGradient id="f1j-fire" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff6d8"/><stop offset=".25" stop-color="#ffb347"/><stop offset=".6" stop-color="#ff6a2b" stop-opacity=".7"/><stop offset="1" stop-color="#ff3d1f" stop-opacity="0"/></linearGradient></defs>' +
    '<g class="f1j-fire"><path d="M44 95 L-150 92 L-150 102 L44 101 Z" fill="url(#f1j-fire)"/><ellipse cx="40" cy="98" rx="10" ry="7" fill="#fff3c4"/></g>' +
    '<path d="M70 104 L150 102 L112 121 L60 118 Z" fill="#0b1015"/>' +
    '<path d="M235 104 L372 103 L268 133 L214 133 Z" fill="#0a0e13"/>' +
    '<path d="M44 90 L95 84 L190 80 L300 76 L420 73 L500 75 L560 80 L612 89 L560 96 L500 100 L420 104 L300 106 L190 106 L95 104 L44 101 Z" fill="url(#f1j-body)"/>' +
    '<path d="M360 104 L440 103 L436 117 L366 118 Z" fill="#070a0d"/><path d="M110 88 L540 80" stroke="#56616c" stroke-width="1.2" opacity=".55"/>' +
    '<path d="M455 76 Q492 48 545 79 Q500 82 455 76 Z" fill="url(#f1j-glass)"/><path d="M470 70 Q495 56 520 66" stroke="#c9d6df" stroke-width="2" fill="none" opacity=".45"/>' +
    '<path d="M78 86 L118 22 L160 22 L192 82 Z" fill="url(#f1j-body)"/>' +
    '<g transform="translate(117 33) skewX(-12)"><rect width="34" height="34" rx="6" fill="#0c3b43"/><path d="M7 7h12v3.6h-8v3.5h6.3v3.6h-6.3V27H7z" fill="#fff"/><path d="M20.8 10.3 24 7h3.6v20h-3.8V13.1l-2.9 1.9z" fill="#fff"/><path d="M7 29.2h21v2H7z" fill="#5fd0c3"/></g>' +
    '<path d="M228 100 L360 99 L262 140 L206 140 Z" fill="#11171d"/><rect x="34" y="88" width="16" height="16" rx="3" fill="#1c242c"/>' +
    '</svg>';
  const CSS =
    '.f1i{position:fixed;inset:0;z-index:2147483600;overflow:hidden;background:radial-gradient(120% 90% at 50% 45%,#0f4a54 0%,#082a31 45%,#041318 100%);font-family:Jost,"Segoe UI",system-ui,sans-serif;color:#e8f6f4}' +
    '.f1i::before{content:"";position:absolute;inset:0;background-image:linear-gradient(#ffffff0a 1px,transparent 1px),linear-gradient(90deg,#ffffff0a 1px,transparent 1px);background-size:64px 64px;-webkit-mask-image:radial-gradient(70% 60% at 50% 50%,#000,transparent);mask-image:radial-gradient(70% 60% at 50% 50%,#000,transparent)}' +
    '.f1i-horizon{position:absolute;left:0;right:0;top:62%;height:1px;background:linear-gradient(90deg,transparent,#5fd0c355,transparent)}' +
    '.f1i-jet{position:absolute;left:0;top:44%;width:min(46vw,560px);transform:translate(-120%,-50%);filter:drop-shadow(0 24px 22px #0008)}' +
    '.f1i-jet svg{display:block;width:100%;height:auto;overflow:visible}' +
    '.f1i-jet .f1j-fire{transform-box:fill-box;transform-origin:100% 50%;transform:scaleX(.25);opacity:.85}' +
    '.f1i-trail{position:absolute;top:44%;height:2px;left:-10%;width:0;background:linear-gradient(90deg,transparent,#ffffff66);transform:translateY(18px)}' +
    '.f1i-cone{position:absolute;width:min(22vw,260px);height:min(22vw,260px);border-radius:50%;top:44%;opacity:0;transform:translate(-50%,-50%) scaleX(.45);background:radial-gradient(closest-side,transparent 55%,#ffffffcc 70%,#ffffff22 82%,transparent)}' +
    '.f1i-ring{position:absolute;top:44%;width:40px;height:40px;border-radius:50%;border:3px solid #ffffffcc;opacity:0;transform:translate(-50%,-50%)}' +
    '.f1i-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}' +
    '.f1i-title{position:absolute;left:0;right:0;top:66%;text-align:center;opacity:0}' +
    '.f1i-title b{display:block;font-weight:600;font-size:clamp(26px,3.4vw,44px);letter-spacing:.32em;text-indent:.32em}' +
    '.f1i-title span{display:block;margin-top:10px;font-size:clamp(12px,1.2vw,15px);letter-spacing:.42em;text-indent:.42em;text-transform:uppercase;color:#5fd0c3}' +
    '.f1i-skip{position:absolute;right:22px;bottom:20px;font:600 13px/1 Jost,"Segoe UI",sans-serif;letter-spacing:.08em;color:#cfe9e5;background:#ffffff14;border:1px solid #ffffff33;border-radius:999px;padding:10px 16px;cursor:pointer}' +
    '.f1i-skip:hover{background:#ffffff24}';

  window.F1_INTRO = function () {
    if (done) return done;
    if (reduce() || !document.body || !Element.prototype.animate) return (done = Promise.resolve());
    done = new Promise(resolve => {
      const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      const o = document.createElement('div'); o.className = 'f1i'; o.setAttribute('role', 'presentation');
      o.innerHTML = '<div class="f1i-horizon"></div><div class="f1i-trail"></div><div class="f1i-jet">' + JET + '</div><div class="f1i-cone"></div><div class="f1i-ring"></div><div class="f1i-flash"></div>' +
        '<div class="f1i-title"><b>F1 FINANCE</b><span>System starting</span></div><button type="button" class="f1i-skip">Skip intro ›</button>';
      document.body.appendChild(o);
      const $ = s => o.querySelector(s), W = innerWidth, jet = $('.f1i-jet'), jw = jet.getBoundingClientRect().width;
      const anims = [];
      const A = (el, k, opt) => { const a = el.animate(k, Object.assign({fill: 'forwards'}, opt)); anims.push(a); return a; };
      let over = false;
      const finish = () => { if (over) return; over = true; anims.forEach(a => { try { a.pause(); } catch (e) {} });
        const f = o.animate([{opacity: 1}, {opacity: 0}], {duration: 420, fill: 'forwards'}); f.onfinish = () => { o.remove(); st.remove(); resolve(); }; };
      $('.f1i-skip').addEventListener('click', finish);
      const T0 = 2300, BOOM = 2520; // slow-motion pass, then the break
      const x = p => (p * W - jw / 2) + 'px';
      A(jet, [{transform: 'translate(' + (-jw * 1.1) + 'px,-50%) rotate(-1.5deg)'}, {transform: 'translate(' + x(.30) + ',-52%) rotate(-.6deg)', offset: .55}, {transform: 'translate(' + x(.46) + ',-50%) rotate(0deg)'}], {duration: T0, easing: 'cubic-bezier(.15,.7,.3,1)'});
      A($('.f1i-trail'), [{width: '0%'}, {width: '52%'}], {duration: T0, easing: 'cubic-bezier(.15,.7,.3,1)'});
      A(jet, [{transform: 'translate(' + x(.46) + ',-50%)'}, {transform: 'translate(' + (W * 1.35) + 'px,-50%)'}], {delay: T0, duration: 420, easing: 'cubic-bezier(.7,0,.9,.4)'});
      A(jet.querySelector('.f1j-fire'), [{transform: 'scaleX(.25)', opacity: .85}, {transform: 'scaleX(1.6)', opacity: 1}], {delay: T0 - 180, duration: 260, easing: 'ease-in'});
      A($('.f1i-trail'), [{width: '52%', opacity: 1}, {width: '120%', opacity: 0}], {delay: T0, duration: 700, easing: 'ease-out'});
      const bx = (W * .5 + jw * .45) + 'px'; $('.f1i-cone').style.left = bx; $('.f1i-ring').style.left = bx;
      A($('.f1i-cone'), [{opacity: 0, transform: 'translate(-50%,-50%) scaleX(.3) scaleY(.7)'}, {opacity: .95, transform: 'translate(-50%,-50%) scaleX(.5) scaleY(1)', offset: .25}, {opacity: 0, transform: 'translate(-50%,-50%) scaleX(.9) scaleY(1.5)'}], {delay: T0 + 40, duration: 520, easing: 'ease-out'});
      A($('.f1i-ring'), [{opacity: .9, transform: 'translate(-50%,-50%) scale(.2)'}, {opacity: 0, transform: 'translate(-50%,-50%) scale(' + (W / 22) + ')'}], {delay: BOOM, duration: 900, easing: 'cubic-bezier(.1,.7,.3,1)'});
      A($('.f1i-flash'), [{opacity: 0}, {opacity: .5}, {opacity: 0}], {delay: BOOM, duration: 260, easing: 'ease-out'});
      A(o, [{transform: 'translate(0,0)'}, {transform: 'translate(-7px,4px)'}, {transform: 'translate(6px,-5px)'}, {transform: 'translate(-4px,3px)'}, {transform: 'translate(2px,-1px)'}, {transform: 'translate(0,0)'}], {delay: BOOM, duration: 360});
      A($('.f1i-title'), [{opacity: 0, transform: 'translateY(14px)', letterSpacing: '.5em'}, {opacity: 1, transform: 'none', letterSpacing: '.32em'}], {delay: BOOM + 260, duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)'});
      setTimeout(finish, BOOM + 1900);
    });
    return done;
  };
})();
