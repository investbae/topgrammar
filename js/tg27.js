'use strict';
/* TG27 — 하단 «찾기»·캠퍼스별 전화 고르기·구획 이동줄 표시 (2026-12-23)
   스크립트가 막혀도 원래 링크(전화·레벨테스트·메뉴)는 그대로 동작한다. */
(() => {
  const d = document, body = d.body, mq = matchMedia('(prefers-reduced-motion: reduce)');
  const CALLS = [['행신캠퍼스', '031-938-8889', '중앙로 559 그랑프리빌딩 2층'], ['화정캠퍼스', '031-994-3090', '중앙로 628 예일프라자 3층']];
  const here = location.pathname.split('/').pop();
  const only = { 'haengsin.html': 0, 'hwajeong.html': 1 }[here];

  /* 옆으로 미는 줄을 k번째 이름이 왼쪽 여백에 딱 맞게 세운다(끝이라 모자라면 뒤 여백을 그만큼 더한다) */
  const pads = new Map(), kept = new Map(); let ww = innerWidth;
  function snap(row, items, k, behavior) {
    kept.set(row, [items, k]);
    if (row.scrollWidth <= row.clientWidth && !pads.get(row)) return;
    const base = pads.get(row) || 0, max = row.scrollWidth - base - row.clientWidth, x0 = items[0].getBoundingClientRect().left + row.scrollLeft;
    const at = i => items[i].getBoundingClientRect().left + row.scrollLeft - x0;
    k = Math.max(0, k); let i = k;
    if (at(i) > max) { i = items.findIndex((_, n) => at(n) >= max); if (i < 0) i = k; }
    const need = Math.max(0, Math.ceil(at(i) - max)), last = items[items.length - 1].closest('li') || items[items.length - 1];
    last.style.marginRight = need ? need + 'px' : ''; pads.set(row, need);
    row.scrollTo({ left: at(i), behavior });
  }

  addEventListener('resize', () => {   /* 폭이 바뀌면(가로로 돌림) 더해 둔 여백을 걷고 다시 맞춘다 */
    if (innerWidth === ww) return; ww = innerWidth;
    kept.forEach(([items, k], row) => { (items[items.length - 1].closest('li') || items[items.length - 1]).style.marginRight = ''; pads.delete(row); snap(row, items, k, 'auto'); });
  });

  /* 메뉴 줄: 지금 쪽을 보이게, 끝까지 밀면 흐림 없앰 */
  const nav = d.querySelector('.site-nav');
  if (nav) {
    const on = () => { if (nav.inert) nav.inert = false; };   /* 옛 접이식 메뉴 코드가 휴대폰에서 메뉴를 잠그는 쪽(404)이 있다 */
    on(); addEventListener('load', on); new MutationObserver(on).observe(nav, { attributes: true, attributeFilter: ['inert'] });
    const now = [...nav.querySelectorAll('.site-nav__link')].find(a => a.getAttribute('href') === here);
    if (now) { now.setAttribute('aria-current', 'page'); if (nav.scrollWidth > nav.clientWidth) snap(nav, [...nav.querySelectorAll('.site-nav__link')], [...nav.querySelectorAll('.site-nav__link')].indexOf(now) - 1, 'auto'); }
  }
  /* 옆으로 밀리는 줄: 가려진 쪽 끝만 흐리게 해 더 있음을 알린다 */
  [nav, ...d.querySelectorAll('.academy-nav__row, .tg27-jump ul, .ls-chips__row, .tg27-rv ul')].filter(Boolean).forEach(r => {
    const f = () => { r.classList.toggle('has-l', r.scrollLeft > 6); r.classList.toggle('has-r', r.scrollLeft + r.clientWidth < r.scrollWidth - 6); };
    r.addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); addEventListener('load', f); f();
  });

  /* 시트 */
  const el = (h) => { const t = d.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
  const X = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  function sheet(id, title, inner) {
    let s = d.getElementById(id);
    if (!s) {
      s = el(`<dialog class="tg27-sheet" id="${id}" aria-labelledby="${id}-h"><div class="tg27-sheet__in"><div class="tg27-sheet__hd"><h2 id="${id}-h" tabindex="-1" autofocus>${title}</h2><button type="button" class="tg27-sheet__x" aria-label="닫기">${X}</button></div>${inner}</div></dialog>`);
      body.appendChild(s);
      s.addEventListener('click', e => { if (e.target === s || e.target.closest('.tg27-sheet__x') || e.target.closest('a')) s.close(); });
    }
    if (typeof s.showModal !== 'function') return false;
    s.showModal(); return true;
  }
  const callHtml = '<div class="tg27-call">' + CALLS.map(([n, t, a]) => `<a href="tel:${t}"><b>${n}</b><small>${a}</small><i>${t}</i></a>`).join('') + '</div>';
  const P = {
    paper: '<path class="f" d="M8 7h8v3H8z"/><path d="M5 3h14v18H5z"/><path d="M8.500 15l2.300 2.300L15.500 12.600"/>',
    school: '<path class="f" d="M3 10l9-5 9 5-9 5z"/><path d="M3 10l9-5 9 5-9 5z"/><path d="M7 12.4V17c3 2 7 2 10 0v-4.6"/>', clock: '<circle class="f" cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="8.500"/><path d="M12 7v5.200l3.400 2"/>',
    won: '<rect class="f" x="3" y="10" width="18" height="4"/><path d="M4 6l3.600 12L12 7l4.400 11L20 6M3 11.500h18"/>', star: '<path class="f" d="M12 4l2.400 5 5.400.700-4 3.800 1 5.400L12 16.300 7.200 18.900l1-5.400-4-3.800L9.600 9z"/><path d="M12 4l2.400 5 5.400.700-4 3.800 1 5.400L12 16.300 7.200 18.900l1-5.400-4-3.800L9.600 9z"/>',
    chat: '<path class="f" d="M7 8h10v5H7z"/><path d="M4 5h16v11H10l-4 3.500V16H4z"/>', pin: '<circle class="f" cx="12" cy="9.500" r="4"/><path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.300"/>' };
  const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;
  const H = here === '' || here === 'index.html' ? '' : 'index.html';
  const TILES = [['chat', '학생 후기', H + '#student-stories'], ['school', '우리 학교 내신', 'schools.html'], ['paper', '수능 영어 3개년 분석', 'suneung.html'], ['clock', '수업 시간표', 'curriculum.html#schedule'], ['won', '수강료', 'curriculum.html#pricing'], ['star', '성적 결과', H + '#proof'], ['pin', '오시는 길', 'campus.html']];
  const HS = [['백양고', 'baekyang-hs'], ['서정고', 'seojeong-hs'], ['화정고', 'hwajeong-hs'], ['행신고', 'haengsin-hs'], ['무원고', 'muwon-hs'], ['능곡고', 'neunggok-hs'], ['고양외고', 'goyang-fls']];
  const MS = [['화정중', 'hwajeong-ms'], ['지도중', 'jido-ms'], ['백양중', 'baekyang-ms'], ['무원중', 'muwon-ms']];
  const sch = l => l.map(([n, i]) => `<a href="schools.html#${i}">${n}</a>`).join('');
  const findHtml = `<ul class="tg27-tiles">${TILES.map(([k, t, h]) => `<li${k === 'paper' ? ' class="t-sn"' : ''}><a href="${h}">${ic(k)}<span>${t}</span></a></li>`).join('')}</ul><dl class="tg27-sch"><dt>고등학교</dt><dd>${sch(HS)}</dd><dt>중학교</dt><dd>${sch(MS)}</dd></dl>
  <ul class="tg27-menu"><li><a href="index.html">첫 화면</a></li><li><a href="about.html">학원소개</a></li><li><a href="about.html#director">원장 소개</a></li><li><a href="curriculum.html">커리큘럼</a></li><li><a href="curriculum.html#faq">자주 묻는 질문</a></li><li><a href="suneung.html">수능 영어 3개년 분석</a></li><li><a href="guide.html">영어 공부 길잡이</a></li><li><a href="haengsin.html">행신동 캠퍼스</a></li><li><a href="hwajeong.html">화정동 캠퍼스</a></li><li><a href="resources.html">공지사항</a></li><li><a href="payment.html">상담신청</a></li></ul>`;

  /* 하단 막대: 가운데에 «찾기», 전화는 캠퍼스를 고르게 */
  let bar = d.querySelector('.tg-sticky');
  if (!bar && d.querySelector('.site-header') && here !== '404.html') {   /* 막대가 없던 쪽에도 같은 막대 */
    bar = el('<div class="tg-sticky" data-nav27><a class="tg-sticky__btn tg-sticky__btn--call" href="tel:031-938-8889"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h3.500l1.500 4.500L8.700 9.200a12 12 0 0 0 6 6l1.800-2.200L21 14.500V18a2.500 2.500 0 0 1-2.700 2.500A16.500 16.500 0 0 1 3.500 5.700 2.500 2.500 0 0 1 6 3z"/></svg>전화 상담</a><a class="tg-sticky__btn tg-sticky__btn--test" href="leveltest.html">레벨테스트 신청 →</a></div>');
    d.querySelector('.site-footer, footer') ? d.querySelector('.site-footer, footer').before(bar) : body.appendChild(bar);
  }
  if (bar) {
    const call = bar.querySelector('.tg-sticky__btn--call');
    const find = el('<button type="button" class="tg-sticky__btn tg-sticky__btn--find" aria-haspopup="dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/></svg><span class="tg27-more">학교·시간표<span class="tg27-more2">·수강료</span></span> 찾기</button>');
    const story = el(`<a class="tg-sticky__btn tg-sticky__btn--story" href="${H}#student-stories"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H10l-4 3.500V16H4z"/><path d="M8 9h8M8 12.300h5"/></svg>학생 후기</a>`);
    if (call) {
      call.after(story, find);
      if (only === undefined) { call.setAttribute('aria-haspopup', 'dialog'); call.setAttribute('aria-label', '전화 상담 — 캠퍼스 고르기'); call.addEventListener('click', e => { if (sheet('tg27-call', '어느 캠퍼스로 전화할까요?', callHtml)) e.preventDefault(); }); }
      else call.href = 'tel:' + CALLS[only][1];
    } else bar.prepend(story, find);
    bar.classList.add('has-rv');
    find.addEventListener('click', () => sheet('tg27-find', '무엇을 찾으세요?', findHtml));
    /* 첫 화면의 신청 단추가 보이는 동안에는 막대의 같은 단추 대신 찾기를 넓게 */
    const hero = d.querySelector('.tg-hero__cta .tg-btn--primary');
    if (hero && 'IntersectionObserver' in window) new IntersectionObserver(e => bar.classList.toggle('is-top', e[0].isIntersecting), { rootMargin: '0px 0px -40px 0px' }).observe(hero);
    /* 상담 신청 쪽: 막대의 큰 단추도 온라인 상담으로 */
    const form = here === 'payment.html' && d.querySelector('a.payform__go'), test = bar.querySelector('.tg-sticky__btn--test');
    if (form && test) { test.href = form.href; test.target = '_blank'; test.rel = 'noopener'; test.textContent = '온라인 상담 신청 →'; }
  }

  /* 번호가 안 적힌 «전화 상담하기»도 캠퍼스를 고르게 */
  if (only === undefined) d.querySelectorAll('.tg-final a.tg-btn[href^="tel:"]').forEach(a => { a.setAttribute('aria-haspopup', 'dialog'); a.addEventListener('click', e => { if (sheet('tg27-call', '어느 캠퍼스로 전화할까요?', callHtml)) e.preventDefault(); }); });

  /* 후기 카드는 PC 에서 여러 단으로 흐른다. 사파리는 단 안의 카드로 가는 자리를 잘못 재므로 직접 잰 자리로 보낸다 */
  const go = (t, behavior) => scrollTo({ top: scrollY + t.getBoundingClientRect().top - (parseFloat(getComputedStyle(t).scrollMarginTop) || 0), behavior });
  const card = h => { const t = h && h.length > 1 && d.getElementById(decodeURIComponent(h.slice(1))); return t && t.closest('.tg-proof__cards') ? t : null; };
  d.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'), t = a && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && card(a.hash);
    if (t) { e.preventDefault(); history.pushState(null, '', a.hash); go(t, mq.matches ? 'auto' : 'smooth'); }
  });
  if (card(location.hash)) addEventListener('load', () => go(card(location.hash), 'instant'));

  /* 구획 이동줄(첫 화면 01~05 · 하위 쪽 «이 쪽에서 찾기»): 지금 읽는 구획 표시 */
  const loc = d.querySelector('.academy-nav__row, .tg27-jump ul');
  if (loc && 'IntersectionObserver' in window) {
    const links = [...loc.querySelectorAll('a[href^="#"]')], tops = links.map(a => d.querySelector(a.getAttribute('href')));
    let cur = -2, tick = false;
    const upd = () => {
      tick = false; const y = loc.getBoundingClientRect().bottom + 74; let n = -1, best = -1e9;
      tops.forEach((t, i) => { const v = t && t.getBoundingClientRect().top; if (t && v <= y && v > best) { best = v; n = i; } });
      if (n === cur) return; cur = n;
      links.forEach((a, i) => i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      snap(loc, links, n, mq.matches ? 'auto' : 'smooth');
    };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
  }

  /* 후기 목차(PC 왼쪽에 고정): 지금 읽는 후기 표시 */
  const rv = [...d.querySelectorAll('.tg27-rv a')], wide = matchMedia('(min-width:1024px)');
  if (rv.length) {
    const cs = rv.map(a => d.getElementById(a.hash.slice(1))); let c0 = -2, busy = false;
    const f = () => {
      busy = false; let n = -1; if (wide.matches) cs.forEach((c, i) => { if (c && c.getBoundingClientRect().top <= Math.min(innerHeight * .42, 240)) n = i; });
      if (n === c0) return; c0 = n; rv.forEach((a, i) => i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    };
    addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(f); } }, { passive: true }); addEventListener('resize', f); f();
  }
})();

/* 메뉴 줄의 「수능」(내신 바로 뒤): 마우스는 올리면 펼치고 누르면 그 쪽으로 간다. 손가락과 키보드는 눌러서 펼친다. 스크립트가 없으면 그 쪽으로 가는 링크다 (2026-12-27) */
(() => {
  const m = document.querySelector('.sn-m'); if (!m) return;
  const b = m.querySelector('.sn-m__b'), p = m.querySelector('.sn-m__p'); const n = m.closest('.site-nav'); let t = 0, kind = '';
  const set = o => { clearTimeout(t); m.classList.toggle('is-on', o); n?.classList.toggle('sn-on', o); b.setAttribute('aria-expanded', o); };
  b.setAttribute('aria-controls', p.id); set(false);
  if (location.pathname.split('/').pop() === 'suneung.html') b.setAttribute('aria-current', 'page');
  m.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { clearTimeout(t); t = setTimeout(set, 80, true); } });
  m.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { clearTimeout(t); t = setTimeout(() => { if (!p.contains(document.activeElement)) set(false); }, 280); } });
  b.addEventListener('pointerdown', e => { kind = e.pointerType; }); b.addEventListener('keydown', () => { kind = ''; });
  b.addEventListener('click', e => { const k = kind; kind = ''; if (k === 'mouse' || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); set(!m.classList.contains('is-on')); });
  p.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  document.addEventListener('pointerdown', e => { if (!m.contains(e.target)) set(false); });
  document.addEventListener('keydown', e => { if (e.key !== 'Escape' || !m.classList.contains('is-on')) return; const f = m.contains(document.activeElement); set(false); if (f) b.focus(); });
  m.addEventListener('focusout', e => { if (e.relatedTarget && !m.contains(e.relatedTarget)) set(false); });
})();
