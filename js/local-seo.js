'use strict';
// 학교별 내신 안내·영어 공부 길잡이: 고정 칩 막대 위치(머리 높이)와 현재 구역 표시. 실패해도 쪽은 그대로 읽힌다.
(() => {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const setHead = () => {
    if (!header) return;
    const h = Math.round(header.getBoundingClientRect().height);
    root.style.setProperty('--ls-header-h', h + 'px');
    root.style.setProperty('--ls-hero-offset', (getComputedStyle(header).position === 'fixed' ? h : 0) + 'px');
  };
  setHead();
  window.addEventListener('resize', setHead, {passive: true});
  const chips = Array.from(document.querySelectorAll('.ls-chip[href^="#"]'));
  if (!chips.length || !('IntersectionObserver' in window)) return;
  const byId = new Map(chips.map(c => [c.getAttribute('href').slice(1), c]));
  const seen = new Map();
  const mark = () => {
    let best = null;
    seen.forEach((top, id) => { if (best === null || top < seen.get(best)) best = id; });
    chips.forEach(c => { const on = best !== null && c === byId.get(best); c.classList.toggle('is-active', on); if (on) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current'); });
  };
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) seen.set(e.target.id, e.boundingClientRect.top); else seen.delete(e.target.id); });
    mark();
  }, {rootMargin: '-30% 0px -60% 0px'});
  byId.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
})();
