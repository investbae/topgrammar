'use strict';
/* 수능 영어 3개년 분석: 틀린 번호로 약한 유형 찾기 · 뜻 가리기 · 차례 표시. 셈과 그리기(calc·result·week·paper)는 조립할 때도 같은 함수로 처음 화면을 그린다 */
(() => {
  const sum = a => a.reduce((x, y) => x + y, 0), P = (D, y, n) => D.p3[y].includes(n) ? 3 : 2, ns = L => { const o = []; for (let i = 0, j; i < L.length; i = j) { for (j = i + 1; j < L.length && L[j] === L[j - 1] + 1; j++); j - i > 2 ? o.push(L[i] + '~' + L[j - 1]) : o.push(...L.slice(i, j)); } return o.join('·<wbr>') + '번'; };
  const calc = (D, y, W) => {
    const g = D.g.map(([k, name, list]) => { const w = list.filter(n => W.has(n)); return { k, name, all: sum(list.map(n => P(D, y, n))), w, lost: sum(w.map(n => P(D, y, n))) }; });
    const score = 100 - sum(g.map(x => x.lost));
    return { g, score, grade: Math.min(9, Math.max(1, 10 - Math.floor(score / 10))), wrong: [...W].sort((a, b) => a - b), top: g.filter(x => x.lost).sort((a, b) => b.lost - a.lost).slice(0, 3) };
  };
  const tag = (D, demo) => demo ? `<span class="fd-ex">${D.t.ex}</span>` : '';
  const live = (D, r, demo) => `${tag(D, demo)}<b>${r.score}${D.t.score}</b> <b>${r.grade}${D.t.grade}</b> <span>${D.t.wrong} ${r.wrong.length}</span>`;
  const result = (D, r, demo) => `<p class="fd-s">${tag(D, demo)}<span class="fd-s__n"><b>${r.score}</b><small>${D.t.score}</small></span><span class="fd-s__g"><b>${r.grade}</b><small>${D.t.grade}</small></span></p>`
    + (r.top.length ? `<h4>${D.t.first}</h4><ol class="fd-top">${r.top.map(x => `<li><a href="#g-${x.k}"><b>${x.name}</b><span>${ns(x.w)}</span></a></li>`).join('')}</ol>` : `<p class="fd-none">${D.t.none}</p>`)
    + `<h4>${D.t.lost}</h4><ul class="fd-b">${r.g.map(x => `<li${x.lost ? ' class="is-l"' : ''} style="--a:${x.all};--l:${x.lost}"><span>${x.name}</span><i aria-hidden="true"></i><b>${x.lost}<small>/${x.all}${D.t.score}</small></b></li>`).join('')}</ul>`;
  /* 한 주: 첫날과 엿새째는 틀린 문항, 그 사이 나흘은 다른 두 해의 같은 번호 */
  const days = (D, y, r) => {
    const [A, B] = D.y.filter(v => v !== y), T = r.top, me = [[y, r.wrong]], how = x => /^(listen|reply)$/.test(x.k) ? D.t.de : D.t.dn, q = (x, ...Y) => [x.name, Y.map(v => [v, x.w]), how(x)];
    const mid = T.length === 1 ? [q(T[0], A), q(T[0], B), [T[0].name, D.y.map(v => [v, T[0].w]), D.t.dx, 2]] : T.length === 2 ? [q(T[0], A), q(T[0], B), q(T[1], A), q(T[1], B)] : [q(T[0], A), q(T[0], B), q(T[1], A, B), q(T[2], A, B)];
    return [[D.t.d1, me, D.t.d1p], ...mid, [D.t.d6, me, D.t.d6p], [D.t.d7, [], D.t.d7p]];
  };
  const week = (D, y, r) => { let n = 0; return r.top.length ? `<ol class="fd-d">${days(D, y, r).map(([h, L, p, s]) => { const a = ++n; if (s) n += s - 1; return `<li${s ? ` class="is-${s}"` : ''}><p class="fd-d__n">${s ? `${a}·${n}` : a}<small>${D.t.day}</small><i aria-hidden="true"></i></p><h4>${h}</h4>${L.length ? `<ul>${L.map(([v, w]) => `<li><span>${v}학년도</span> <b>${ns(w)}</b></li>`).join('')}</ul>` : ''}<p>${p}</p></li>`; }).join('')}</ol>` : `<p class="fd-none">${D.t.none}</p>`; };
  /* 인쇄한 종이에만: 틀린 문항마다 까닭을 칠하는 칸 */
  const paper = (D, y, r) => r.wrong.length ? `<h4>${D.t.why}</h4><p>${D.t.why_p}</p><ul class="fd-w">${r.wrong.map(n => `<li><b>${n}번</b>${D.t.why_c.map(c => `<span><i></i>${c}</span>`).join('')}</li>`).join('')}</ul>` : '';
  if (typeof document === 'undefined') { module.exports = { calc, live, result, week, paper }; return; }

  const d = document, fd = d.querySelector('.fd');
  if (fd) {
    const D = JSON.parse(d.getElementById('fd-data').textContent), $ = s => fd.querySelector(s), keys = [...fd.querySelectorAll('.k')], mine = {};
    const seen = new Set();   /* 한 번이라도 누른 해: 모두 지우면 «틀린 문항이 없습니다»를 보인다 */
    let demo = true, y = +(fd.querySelector('[name=fd-y]:checked') || {}).value || D.demo[0];
    const set = () => demo ? new Set(D.demo[1]) : (mine[y] = mine[y] || new Set());
    const draw = () => {
      const W = set(), r = calc(D, y, W), none = !demo && !W.size && !seen.has(y);   /* 아직 누르지 않은 해: 점수를 비우고 누르라고 알린다 */
      fd.classList.toggle('is-demo', demo); $('.fd-week').hidden = none;
      for (const k of keys) { const n = +k.dataset.n; k.setAttribute('aria-pressed', W.has(n)); k.classList.toggle('is3', P(D, y, n) === 3); k.lastElementChild.textContent = P(D, y, n) === 3 ? '3' + D.t.score : ''; }
      $('.fd-live').innerHTML = none ? `<span>${D.t.wrong} 0</span>` : live(D, r, demo); $('.fd-res').innerHTML = none ? `<p class="fd-none">${D.t.lead}</p>` : result(D, r, demo); $('.fd-day').innerHTML = week(D, y, r); $('.fd-pap').innerHTML = paper(D, y, r);
      $('.fd-msg').textContent = demo ? D.t.demo : none ? D.t.go : D.t.mine; $('.fd-msgx').hidden = !demo; $('.fd-yr').textContent = `${y}학년도`; fd.querySelectorAll('.fd-tag').forEach(e => { e.hidden = !demo; });
      $('[data-do=ex]').hidden = demo; $('[data-do=clear]').disabled = !demo && !W.size;
    };
    fd.addEventListener('click', e => {
      const k = e.target.closest('.k'), b = e.target.closest('[data-do]');
      if (k) { if (demo) { demo = false; mine[y] = mine[y] || new Set(); } const W = set(), n = +k.dataset.n; W.has(n) ? W.delete(n) : W.add(n); seen.add(y); draw(); }
      else if (b) { const t = b.dataset.do; if (t === 'print') { d.documentElement.classList.add('fd-print'); print(); } else { demo = t === 'ex'; if (t === 'clear') { mine[y] = new Set(); seen.delete(y); } draw(); if (b.hidden || b.disabled) keys[0].focus({ preventScroll: true }); } }
    });
    fd.addEventListener('change', e => { if (e.target.name === 'fd-y') { y = +e.target.value; draw(); } });
    addEventListener('afterprint', () => d.documentElement.classList.remove('fd-print'));
    fd.querySelectorAll('[data-js]').forEach(e => { e.hidden = false; e.removeAttribute('data-js'); }); draw();
  }
  /* 낱말 표: 뜻을 가리고, 누른 칸만 연다 */
  const wo = d.querySelector('.wo'), wb = d.querySelector('.wo-b');
  if (wo && wb) {
    const c = [...wo.querySelectorAll('.wo-m')], cover = on => { wo.classList.toggle('is-cov', on); c.forEach(m => { m.classList.remove('is-open'); if (on) { m.tabIndex = 0; m.setAttribute('role', 'button'); m.setAttribute('aria-label', m.dataset.l); } else ['tabindex', 'role', 'aria-label'].forEach(a => m.removeAttribute(a)); }); wb.setAttribute('aria-pressed', on); wb.textContent = wb.dataset[on ? 'show' : 'hide']; };
    const open = m => { if (!wo.classList.contains('is-cov')) return; m.classList.add('is-open'); m.removeAttribute('aria-label'); m.removeAttribute('role'); };
    wb.addEventListener('click', () => cover(!wo.classList.contains('is-cov')));
    wo.addEventListener('click', e => { const m = e.target.closest('.wo-m'); if (m) open(m); });
    wo.addEventListener('keydown', e => { const m = e.target.closest('.wo-m'); if (m && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(m); } });
    wb.closest('[hidden]') && (wb.closest('[hidden]').hidden = false);
  }
  /* 휴대폰: 유형 묶음을 접어 여덟 줄로 보이고, 첫 묶음과 찾아온 묶음만 펼친다 */
  {
    const gs = [...d.querySelectorAll('.ty-g')], mq = matchMedia('(max-width:700px)'), set = (g, on) => { g.classList.toggle('is-shut', !on); const b = g.querySelector('.ty-x'); if (b) b.setAttribute('aria-expanded', on); };
    const at = h => h && d.getElementById(h.slice(1)), hit = h => { const x = at(h); return x && x.closest('.ty-g'); };
    const lay = () => gs.forEach((g, i) => { const h = g.querySelector('h3'), t = h.textContent; if (!mq.matches) { h.textContent = t; g.classList.remove('is-shut'); return; } const b = d.createElement('button'); b.type = 'button'; b.className = 'ty-x'; b.textContent = t; b.onclick = () => set(g, g.classList.contains('is-shut')); h.replaceChildren(b); set(g, !i || g === hit(location.hash)); });
    lay(); mq.addEventListener('change', lay); if (mq.matches && at(location.hash)) setTimeout(() => at(location.hash).scrollIntoView(), 60);
    d.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'), g = a && hit(a.hash); if (g && mq.matches) set(g, true); });
  }
  /* 차례 줄: 지금 보는 절을 표시하고 좁은 화면에서는 그 칸이 보이게 */
  const row = d.querySelector('.ls-chips__row'), chips = row ? [...row.querySelectorAll('.ls-chip')] : [], secs = chips.map(a => d.getElementById(a.hash.slice(1))); let t = 0, now = -1;
  const spy = () => { t = 0; const at = innerHeight * .38; let i = -1; secs.forEach((s, j) => { if (s && s.getBoundingClientRect().top < at) i = j; }); if (i === now) return; now = i; chips.forEach((a, j) => { a.classList.toggle('is-active', j === i); j === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); if (i >= 0 && row.scrollWidth > row.clientWidth) row.scrollLeft = chips[i].offsetLeft - row.clientWidth / 2 + chips[i].offsetWidth / 2; };
  if (chips.length) { addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(spy); }, { passive: true }); spy(); }
})();
