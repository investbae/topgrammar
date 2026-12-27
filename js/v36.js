'use strict';
/* v36: 첫 쪽 머리말을 종이 위에서 투명하게 · 효과(움직임을 허용한 화면에서만) */
(() => {
  const d = document, r = d.documentElement, hero = d.querySelector('.tg-hero');
  if (hero) {
    let t = 0; const on = () => { t = 0; r.classList.toggle('v-top', scrollY < 24); };
    addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => requestAnimationFrame(on)); }, { passive: true }); on();
  }
  /* 움직임: 기기 설정을 따르고, 줄인 화면에서는 «움직임 켜기»로 스스로 켤 수 있다 */
  const mq = matchMedia('(prefers-reduced-motion: reduce)'), key = 'tg-motion'; let saved = null; try { saved = localStorage.getItem(key); } catch (e) {}
  const ok = () => !mq.matches || r.classList.contains('fx');
  const SEL = '.global-hero-media,.tg-pcard,.tge__c--a,.tge__bars,.tgf-seals,.f3-us--a,.tg-mira,.c8-st,.curriculum-stepper__step,.tg-director__ph,.tg-director__b,.tg-camp,.tg-final,.sn-home'; let io = null;
  const seen = e => e.classList.add('v-in');   /* 선과 사진만 움직인다. 숫자와 글은 처음부터 끝까지 제 값이다 */
  const watch = () => {
    if (!ok() || io || !('IntersectionObserver' in window)) return;
    const L = [...d.querySelectorAll(SEL)]; if (!L.length) return;
    L.forEach(e => { if (e.getBoundingClientRect().top < innerHeight * .9) e.classList.add('v-in'); });
    io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { seen(x.target); io.unobserve(x.target); } }), { rootMargin: '0px 0px -14% 0px', threshold: .06 });
    L.forEach(e => { if (!e.classList.contains('v-in')) io.observe(e); }); r.classList.add('v-io');
  };
  if (mq.matches && saved === '1') r.classList.add('fx');
  const bar = d.querySelector('.institute-ribbon');
  if (mq.matches && hero && bar) {
    const b = d.createElement('button'); b.type = 'button'; b.className = 'v-fx';
    const set = () => { const on = r.classList.contains('fx'); b.setAttribute('aria-pressed', on); b.innerHTML = (on ? '움직임 끄기' : '움직임 켜기') + '<i aria-hidden="true"></i>'; };
    b.addEventListener('click', () => { const on = r.classList.toggle('fx'); try { localStorage.setItem(key, on ? '1' : '0'); } catch (e) {} set(); if (on) { if (io) { io.disconnect(); io = null; } d.querySelectorAll('.v-in').forEach(e => e.classList.remove('v-in')); watch(); } else r.classList.remove('v-io'); });
    set(); (bar.firstElementChild || bar).appendChild(b);
  }
  watch();
  d.querySelectorAll('[data-until]').forEach(e => { if (Date.now() >= Date.parse(e.dataset.until + 'T00:00:00+09:00')) e.remove(); });
})();
