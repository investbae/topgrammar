'use strict';
/* v35: 첫 쪽 머리말을 하늘 위에서 투명하게 · 읽는 후기의 아치에 불 켜기 · 효과(움직임을 허용한 화면에서만) */
(() => {
  const d = document, r = d.documentElement, hero = d.querySelector('.tg-hero'), arc = d.querySelector('.v-arc'), rv = [...d.querySelectorAll('.tg27-rv a')];
  if (hero) {
    let t = 0; const on = () => { t = 0; r.classList.toggle('v-top', scrollY < 24); if (arc) { const i = rv.findIndex(a => a.hasAttribute('aria-current')); if (i >= 0) [...arc.children].forEach((e, k) => e.classList.toggle('on', k === i)); } };
    addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => requestAnimationFrame(on)); }, { passive: true }); on();
  }
  /* 움직임: 기기 설정을 따르고, 줄인 화면에서는 «움직임 켜기»로 스스로 켤 수 있다 */
  const mq = matchMedia('(prefers-reduced-motion: reduce)'), key = 'tg-motion'; let saved = null; try { saved = localStorage.getItem(key); } catch (e) {}
  const ok = () => !mq.matches || r.classList.contains('fx');
  const SEL = '.v-n100,.tge__bars,.c8-st,.curriculum-stepper__step'; let io = null;
  const watch = () => {
    if (!ok() || io || !('IntersectionObserver' in window)) return;
    const L = [...d.querySelectorAll(SEL)]; if (!L.length) return;
    L.forEach(e => { if (e.getBoundingClientRect().top < innerHeight * .9) e.classList.add('v-in'); });
    io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('v-in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -14% 0px', threshold: .06 });
    L.forEach(e => { if (!e.classList.contains('v-in')) io.observe(e); }); r.classList.add('v-io');
  };
  const sky = d.querySelector('.v-sky');
  if (sky && matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)').matches) {
    let x = 0, y = 0, cx = 0, cy = 0, f = 0;
    const step = () => { cx += (x - cx) * .08; cy += (y - cy) * .08; sky.style.setProperty('--mx', cx.toFixed(3)); sky.style.setProperty('--my', cy.toFixed(3)); f = Math.abs(x - cx) + Math.abs(y - cy) > .004 ? requestAnimationFrame(step) : 0; };
    hero.addEventListener('pointermove', e => { if (!ok()) return; x = e.clientX / innerWidth * 2 - 1; y = e.clientY / innerHeight * 2 - 1; if (!f) f = requestAnimationFrame(step); }, { passive: true });
  }
  if (mq.matches && saved === '1') r.classList.add('fx');
  const bar = d.querySelector('.institute-ribbon');
  if (mq.matches && hero && bar) {
    const b = d.createElement('button'); b.type = 'button'; b.className = 'v-fx';
    const set = () => { const on = r.classList.contains('fx'); b.setAttribute('aria-pressed', on); b.innerHTML = (on ? '움직임 끄기' : '움직임 켜기') + '<i aria-hidden="true"></i>'; };
    b.addEventListener('click', () => { const on = r.classList.toggle('fx'); try { localStorage.setItem(key, on ? '1' : '0'); } catch (e) {} set(); if (on) { if (io) { io.disconnect(); io = null; } d.querySelectorAll('.v-in').forEach(e => e.classList.remove('v-in')); watch(); } else r.classList.remove('v-io'); });
    set(); (bar.firstElementChild || bar).appendChild(b);
  }
  watch();
})();
