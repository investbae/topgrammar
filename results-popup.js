/* 탑그래머 자동 팝업 공용 관리자(2026-11-20 · 박사님 «팝업창은 2개 모두 띄어주세요»).
   apply.py 가 같은 코드를 suneung-popup.js·results-popup.js 맨 앞에 넣고, 먼저 실행된 쪽이 정의한다.
   넓은 PC(폭 1240px·높이 600px 이상): 두 카드를 한 겹 위에 나란히 · 폭 1239px 이하(휴대폰·접는 폰·태블릿): 두 카드를 작게 줄여 한 겹에 함께(휴대폰 세로=위아래 · 가로·넓은 화면=옆으로 · 2026-11-30 박사님 «스마트폰용홈페이지도 팝업창 2개가 보이게»).
   작은 띠(구글 검색에서 온 휴대폰·검색 로봇)도 둘을 함께 띄운다. 차례로 뜨는 것은 낮은 PC 창(폭 1240px 이상·높이 600px 미만)뿐이고, 한쪽이 쉬는 중이면 남은 한 장만 종전 모양으로 뜬다.
   첫 쪽에서는 합격 팝업까지 셋을 한 겹에 함께 띄운다(2027-01-01 · js/admissions-2027.js 의 window.__tgPopSet 가 카드를 짠다 · 창 높이·들어온 길과 무관).
   Esc·바깥 어두운 곳·아래로 끌기 = «팝업 그만»: 나란히면 둘 다 닫고, 차례면 남은 소식을 작은 띠로 돌린다(R1 GPT 4 · 어디서나 같은 뜻).
   어둡게 덮기·뒤 화면 잠금(inert·스크롤)·키보드(Tab 순환·Esc)·초점 복귀는 여기 한 곳에서만 한다. */
(function () {
  'use strict';
  if (window.__tgPopMgr) return;
  var mq = function (q) { return !!(window.matchMedia && matchMedia(q).matches); };
  var reduce = mq('(prefers-reduced-motion: reduce)');
  var Q = [], open = [], layer = null, set = null, held = false, inerted = [], prevOv = '', prevPr = '', back = null, started = false;
  var CSS = '.tgpair{position:fixed;inset:0;z-index:10000;display:grid;grid-auto-flow:column;grid-auto-columns:auto;justify-content:center;align-content:center;align-items:stretch;gap:24px;padding:24px;overflow:auto;font-family:inherit}' +
    '.tgpair__dim{position:fixed;inset:0;background:rgba(18,34,74,.62);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);opacity:0;transition:opacity .3s ease}' +
    '.tgpair.is-on .tgpair__dim{opacity:1}' +
    '.tgpair>.is-paired{position:relative;inset:auto;z-index:1;display:flex;align-items:stretch;justify-content:stretch;padding:0;min-width:0}' +
    '.tgpair .tgs__dim,.tgpair .tgp__dim{display:none}' +
    '.tgpair>.tgs.is-paired:not(#_):not(#_){z-index:2}.tgpair>.tgs.is-paired:not(#_):not(#_) .tgs__card{box-shadow:none}' +
    '.tgp:not(#_):not(#_):not(#_) :is(.tgp__medal,.tgp__kicker){display:none}.tgs:not(#_):not(#_):not(#_) .tgs__eyebrow,.tgp:not(#_):not(#_):not(#_) .tgp__eyebrow{font-size:20px;letter-spacing:-.03em}' +
    '@media (min-width:641px){.tgp:not(#_):not(#_):not(#_) .tgp__title em{font-size:1.86em;line-height:1.08;letter-spacing:-.065em;margin-right:.02em}}' +
    '@media (max-width:640px){.tgs:not(#_):not(#_):not(#_) .tgs__eyebrow,.tgp:not(#_):not(#_):not(#_) .tgp__eyebrow{font-size:min(4.4vw,18px)}}' +
    '.tgpair>.tgs.is-paired{width:600px}.tgpair>.tgp.is-paired{width:520px}.tgpair .tgs__card,.tgpair .tgp__card{width:100%;display:flex;flex-direction:column}' +
    '.tgpair .tgs__card>*,.tgpair .tgp__card>*{flex-shrink:0}.tgpair .tgs__body,.tgpair .tgp__body{flex-grow:1}' +
    /* 폭 1239px 이하 — 휴대폰에서도 두 카드를 함께(2026-11-30). PC 에서 나란히 연 뒤 창을 줄여도 같은 모양 */
    '.tgduo{padding-top:8px!important;padding-bottom:8px!important}@media (max-height:640px){.tgduo{padding-top:4px!important;padding-bottom:4px!important}.tgduo .tgsm__txt b,.tgduo .tgm__txt b{font-size:16px}}@media (max-width:400px){.tgduo{padding-left:12px!important}.tgduo .tgsm__go,.tgduo .tgm__go{padding:0 11px!important}.tgsm.tgduo,.tgm.tgduo{gap:8px}}@media (min-width:641px),(min-width:560px) and (orientation:landscape){.tgduo .tgsm__seal,.tgduo .tgm__seal{display:none}.tgsm.tgduo,.tgm.tgduo{width:calc(50% - 22px)!important;right:16px;gap:8px;padding-left:12px!important}.tgduo .tgsm__go,.tgduo .tgm__go{padding:0 11px!important}.tgsm.tgduo{left:16px!important;right:auto!important}.tgm.tgduo{left:auto!important;right:16px!important}}@media (max-width:1239px){.tgpair{grid-auto-flow:row;grid-auto-columns:minmax(0,1fr);justify-content:center;align-content:start;align-content:safe center;align-items:stretch;gap:10px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}.tgpair>.tgs.is-paired,.tgpair>.tgp.is-paired{width:100%;max-width:440px;justify-self:center}.tgpair .tgs__card,.tgpair .tgp__card{max-height:none;overflow:hidden;overscroll-behavior:auto;border-radius:20px;padding-bottom:0;opacity:0;transform:translateY(18px) scale(.97);box-shadow:0 0 0 1.5px #D6E2FF,0 14px 40px rgba(0,0,0,.45)}.tgpair .tgs__foot,.tgpair .tgp__foot{position:static}.tgpair .tgs__grab,.tgpair .tgp__grab,.tgpair .tgs__kicker,.tgpair .tgp__kicker,.tgpair .tgp__medal,.tgpair .tgs__frame,.tgpair .tgp__frame{display:none}.tgpair .tgs__title br,.tgpair .tgp__title br{display:none}.tgpair .tgs__x,.tgpair .tgp__x{top:2px;right:2px}.tgpair .tgs__hero{padding:13px 12px 12px}.tgpair .tgp__hero{padding:13px 12px 14px}.tgpair .tgs__eyebrow,.tgpair .tgp__eyebrow{font-size:13.5px;gap:8px;margin-bottom:5px;padding:0 34px}.tgpair .tgs__eyebrow:before,.tgpair .tgs__eyebrow:after,.tgpair .tgp__eyebrow:before,.tgpair .tgp__eyebrow:after{display:none}.tgpair .tgs__title,.tgpair .tgp__title{font-size:23px;line-height:1.2}.tgpair .tgs__podium{margin-top:8px;gap:2px;max-width:360px;grid-template-columns:1fr 1.15fr 1fr}.tgpair .tgs__p .tgs__medal{max-width:66px}.tgpair .tgs__p--1 .tgs__medal{max-width:82px}.tgpair .tgs__who{margin-top:2px;line-height:1.25}.tgpair .tgs__who small,.tgpair .tgs__p--1 .tgs__who small{font-size:13px;letter-spacing:-.02em}.tgpair .tgs__who b{font-size:15px;margin-top:0}.tgpair .tgs__p--1 .tgs__who b{font-size:17px}.tgpair .tgs__band{gap:10px;padding:7px 12px}.tgpair .tgs__band b{font-size:22px;padding:0 4px}.tgpair .tgs__band b small{font-size:13px}.tgpair .tgs__band p{font-size:13.5px;line-height:1.35}.tgpair .tgp__stat{padding:8px 6px 7px}.tgpair .tgp__stat span{font-size:13px;margin-bottom:2px;letter-spacing:-.02em}.tgpair .tgp__stat b{font-size:27px}.tgpair .tgp__stat b small{font-size:14px}.tgpair .tgp__stat em{font-size:13px;margin-top:2px}.tgpair .tgs__body,.tgpair .tgp__body{padding:8px 14px 7px}.tgpair .tgp__lead{font-size:14px;line-height:1.35;margin-bottom:7px}.tgpair .tgs__cta,.tgpair .tgp__cta{min-height:46px;font-size:16px;border-radius:12px}.tgpair .tgs__fine,.tgpair .tgp__fine,.tgpair .tgs__cta+.tgs__fine{font-size:13px;line-height:1.35;margin-top:6px}.tgpair .tgs__foot button,.tgpair .tgp__foot button{min-height:44px;font-size:14px}}@media (min-width:641px) and (max-width:1239px),(min-width:560px) and (max-width:1239px) and (orientation:landscape){.tgpair{grid-auto-flow:column;grid-auto-columns:minmax(0,440px);gap:12px}.tgpair .tgp__body{display:flex;flex-direction:column;justify-content:center}}@media (max-width:350px){.tgpair{padding-left:10px;padding-right:10px}.tgpair .tgs__title,.tgpair .tgp__title{font-size:21px}.tgpair .tgs__band{gap:7px;padding:7px 8px}.tgpair .tgs__band b{font-size:18px;padding:0 2px}.tgpair .tgs__band p{font-size:13px;letter-spacing:-.03em}.tgpair .tgs__fine,.tgpair .tgp__fine,.tgpair .tgs__cta+.tgs__fine{letter-spacing:-.03em}}.tgpair.is-split{grid-auto-rows:minmax(0,1fr);align-content:stretch;overflow:hidden}.tgpair.is-split>.is-paired{min-height:0}.tgpair.is-split .tgs__card,.tgpair.is-split .tgp__card{min-height:0;height:100%;max-height:100%;overflow-x:hidden;overflow-y:auto;overscroll-behavior-y:contain}.tgpair.is-split .tgs__hero,.tgpair.is-split .tgp__hero{padding-top:8px}.tgpair.is-split .tgs__podium{margin-top:2px}' +
    /* 나란히 연 뒤 PC 창 높이를 600px 미만으로 줄이면 층 전체를 세로 스크롤(R3 GPT 3) */
    '@media (min-width:1240px) and (max-height:599px){.tgpair{overscroll-behavior:contain;grid-auto-flow:row;justify-content:center;align-content:start;align-items:start;gap:16px;padding:16px;overflow-x:hidden;overflow-y:auto}' +
    '.tgpair>.tgs.is-paired,.tgpair>.tgp.is-paired{width:min(600px,calc(100vw - 32px))}.tgpair .tgs__card,.tgpair .tgp__card{max-height:none;overflow:hidden;overscroll-behavior:auto;border-radius:24px}.tgpair .tgs__foot,.tgpair .tgp__foot{position:static}}' +
    '@media (min-width:1240px) and (max-height:860px){.tgpair .tgp__title{font-size:40px}.tgpair .tgp__cta{min-height:58px}.tgpair .tgp__foot button{min-height:50px}}' +
    '@media (min-width:1240px) and (max-height:720px){.tgpair .tgp__title{font-size:32px}.tgpair .tgp__cta{min-height:52px;font-size:18px}}' +
    '@media (min-width:1240px) and (max-height:660px){.tgpair .tgp__hero{padding-top:22px}}' +
    '@media (min-width:1240px) and (max-height:600px){.tgpair .tgp__hero{padding-top:20px}.tgpair .tgp__title{font-size:28px}.tgpair .tgp__cta{min-height:50px}.tgpair .tgp__foot button{min-height:46px}}' +
    '.tgpair .tgp__cta{animation:none}.tgpair .tgp__cta:before{animation:tgpSweep 3s 4.2s ease-in-out 1}.tgpair .tgp__medal:after{animation-delay:1.8s;animation-iteration-count:1}' +
    '@media (prefers-reduced-motion:reduce){.tgpair__dim{transition:none}.tgpair .tgp__cta:before,.tgpair .tgp__medal:after{animation:none!important}}';
  function addCss() { if (document.getElementById('tgpair-css')) return; var st = document.createElement('style'); st.id = 'tgpair-css'; st.textContent = CSS; document.head.appendChild(st); }
  function raf2(fn) { requestAnimationFrame(function () { requestAnimationFrame(fn); }); }
  function together() { return mq('(min-width: 1240px) and (min-height: 600px)') || mq('(max-width: 1239px)'); }
  function focusEl(el) { try { el.focus({ preventScroll: true }); } catch (e) {} }
  var INERT = 'inert' in HTMLElement.prototype;      // 미지원(옛 iOS·안드로이드): aria-hidden 과 초점 되돌리기로 대신한다
  function onFocus(e) { if (held && open.length && !(set && set.bar.contains(e.target)) && !open.some(function (o) { return o.card.contains(e.target); })) focusEl(open[0].card); }
  function hold() {                                  // 첫 카드가 열릴 때 한 번 — 차례로 다음 카드가 이어지는 동안은 풀지 않는다
    if (held) return;
    held = true; back = document.activeElement;
    var de = document.documentElement; prevOv = de.style.overflow; prevPr = de.style.paddingRight;
    var sbw = window.innerWidth - de.clientWidth; de.style.overflow = 'hidden'; if (sbw > 0) de.style.paddingRight = sbw + 'px';
    inerted = [];
    Array.prototype.forEach.call(document.body.children, function (el) {
      if (!el.hasAttribute('data-tgpop') && !el.hasAttribute('inert') && el.tagName !== 'SCRIPT') {
        el.setAttribute('inert', ''); inerted.push(el);
        if (!INERT) { el.setAttribute('data-tgah', el.hasAttribute('aria-hidden') ? el.getAttribute('aria-hidden') : '-'); el.setAttribute('aria-hidden', 'true'); }   // 원래 값을 적어 두고 되돌린다(R2 GPT)
      }
    });
    document.addEventListener('keydown', onKey, true);
    if (!INERT) document.addEventListener('focusin', onFocus, true);
  }
  function unhold(mode) {                            // 마지막 카드가 닫힐 때 한 번 — 원래 값으로 되돌린다
    if (!held) return;
    held = false;
    inerted.forEach(function (el) { el.removeAttribute('inert'); var ah = el.getAttribute('data-tgah'); if (ah !== null) { if (ah === '-') el.removeAttribute('aria-hidden'); else el.setAttribute('aria-hidden', ah); el.removeAttribute('data-tgah'); } }); inerted = [];
    var de = document.documentElement; de.style.overflow = prevOv; de.style.paddingRight = prevPr;
    document.removeEventListener('keydown', onKey, true);
    if (!INERT) document.removeEventListener('focusin', onFocus, true);
    if (mode === 'go') return;
    var main = document.querySelector('main');
    var to = (back && back.focus && document.contains(back) && back !== document.body) ? back : (main || document.body);
    if (to === main && !main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
    focusEl(to);
  }
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); closeAll('esc'); return; }
    if (e.key !== 'Tab' || !open.length) return;
    var f = [];
    open.forEach(function (o) { Array.prototype.push.apply(f, o.card.querySelectorAll('a[href],button')); });
    if (set) Array.prototype.push.apply(f, set.bar.querySelectorAll('button'));
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1], a = document.activeElement;
    var inside = f.indexOf(a) >= 0 || open.some(function (o) { return o.card === a; });
    if (e.shiftKey && (a === first || a === open[0].card || !inside)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (a === last || !inside)) { e.preventDefault(); first.focus(); }
  }
  function show(p, paired) {
    var root = p.make(), three = paired && set;
    if (three) set.skin(p, root);
    var card = root.querySelector(three ? '.t3__card' : p.card);
    root.setAttribute('data-tgpop', p.id);
    if (paired) { root.classList.add('is-paired'); card.setAttribute('role', 'group'); card.removeAttribute('aria-modal'); (three ? set.box : layer).appendChild(root); }
    else document.body.appendChild(root);
    var o = { p: p, root: root, card: card };
    open.push(o);
    if (p.opened) p.opened(root, card, paired);
    raf2(function () { if (open.indexOf(o) >= 0) root.classList.add('is-on'); });
    return o;
  }
  function openOne(p) {
    hold();
    var o = show(p, false);
    raf2(function () { if (open.indexOf(o) >= 0) focusEl(o.card); });
  }
  function ids() { return open.map(function (o) { return o.p.id; }); }
  function openPair(list) {
    addCss();
    var L = layer = document.createElement('div');
    L.className = 'tgpair'; L.setAttribute('data-tgpop', 'pair'); L.tabIndex = -1;
    L.setAttribute('role', 'dialog'); L.setAttribute('aria-modal', 'true'); L.setAttribute('aria-label', '탑그래머 성적 소식');   // 하나를 닫아도 맞도록 개수를 넣지 않는다(R1 GPT 3)
    L.innerHTML = '<div class="tgpair__dim"></div>';
    L.firstChild.addEventListener('click', function () { closeAll('esc'); });
    set = (window.__tgPopSet && list.some(function (p) { return p.id === 'admissions'; })) ? window.__tgPopSet : null;
    if (set) set.dress(L, list);
    hold();
    document.body.appendChild(L);
    list.forEach(function (p) { show(p, true); });
    if (set) set.mark(ids()); else fitPair();
    raf2(function () { if (layer === L) { L.classList.add('is-on'); if (open[0]) focusEl(open[0].card); } });
  }
  var tgW = null, ro = null, fitOn = false;
  function miniEls() { return Array.prototype.slice.call(document.querySelectorAll('.tgsm,.tgm')); }
  function layoutMinis() {                           // 작은 띠의 자리를 한 곳에서: 아래 고정 단추 위 · 폭이 겹치면 수능 띠를 결과 띠 위로(가로 화면은 옆으로)
    var els = miniEls(), up = document.querySelector('.tgsm'), low = document.querySelector('.tgm'), st = document.querySelector('.tg-sticky');
    if (!els.length) return;
    var off = (st && getComputedStyle(st).display !== 'none') ? st.offsetHeight : 0;
    els.forEach(function (el) { el.style.bottom = 'calc(' + (off + (el.classList.contains('tgduo') ? 10 : 18)) + 'px + ' + (off ? '0px' : 'env(safe-area-inset-bottom)') + ')'; });
    if (!up) return;
    var beside = low && up.getBoundingClientRect().right <= low.getBoundingClientRect().left;
    up.style.marginBottom = (low && !beside) ? (low.offsetHeight + 6) + 'px' : '';
  }
  function openMinis(list) {                         // 띠는 하나든 둘이든 여기로만 연다 — 자리 계산·크기 관찰을 빠뜨리지 않게(R2 GPT)
    addCss();
    var had = miniEls();
    list.forEach(function (p) { if (p.ok()) p.openMini(function () { layoutMinis(); next(); }); });
    var els = miniEls();
    if (els.length > 1) els.forEach(function (el) { el.classList.add('tgduo'); });
    layoutMinis();
    if (!tgW) {
      tgW = layoutMinis;
      window.addEventListener('resize', tgW);
      if (window.visualViewport) visualViewport.addEventListener('resize', tgW);
      if (window.ResizeObserver) { ro = new ResizeObserver(function () { layoutMinis(); }); var st = document.querySelector('.tg-sticky'); if (st) ro.observe(st); }
    }
    if (ro) els.forEach(function (el) { if (had.indexOf(el) < 0) ro.observe(el); });
  }
  function topIn(el, L) { var y = 0; while (el && el !== L) { y += el.offsetTop; el = el.offsetParent; } return y; }   // 움직임(transform)과 스크롤을 빼고 잰 자리
  function fitPair() {                               // 세로 휴대폰: 화면이 짧거나(540px 이하) 글자를 키워 둘째 제목이 첫 화면 밖이면 두 카드가 화면을 반씩 나눠 갖고 카드 안에서 스크롤(R2 GPT)
    var L = layer;
    if (!L || set) return;
    if (!fitOn) {
      fitOn = true;
      window.addEventListener('resize', fitPair);
      if (window.visualViewport) visualViewport.addEventListener('resize', fitPair);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPair);
    }
    var was = L.classList.contains('is-split'), keep = L.scrollTop, cs = open.map(function (o) { return [o.card, o.card.scrollTop]; });   // 다시 재도 카드 안 스크롤 자리를 지킨다(R3 GPT)
    L.classList.remove('is-split');                 // 늘 기본 배치에서 잰다(반나눔 배치로 재면 켰다 껐다를 되풀이)
    if (open.length < 2 || !mq('(max-width: 640px) and (orientation: portrait)')) return;
    var vh = Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight);
    var t = open[1].card.querySelector('h2');
    if (innerHeight <= 540 || (t && topIn(t, L) + t.offsetHeight > vh)) { L.classList.add('is-split'); if (was) cs.forEach(function (c) { c[0].scrollTop = c[1]; }); }
    else if (!was) L.scrollTop = keep;
  }
  function take() { while (Q.length) { var p = Q.shift(); if (p.ok()) return p; } return null; }
  function next() { var n = take(); if (!n) return; if (n.mini) openMinis([n]); else openOne(n); }
  function close(id, mode) {
    var o = null;
    open.forEach(function (x) { if (x.p.id === id) o = x; });
    if (!o) return;
    open.splice(open.indexOf(o), 1);
    o.root.setAttribute('inert', ''); o.root.style.pointerEvents = 'none';
    if (!INERT) { o.root.setAttribute('aria-hidden', 'true'); Array.prototype.forEach.call(o.root.querySelectorAll('a[href],button'), function (el) { el.tabIndex = -1; }); }               // 사라지는 320ms 동안 Tab·클릭이 닿지 않게(R1 GPT 2)
    if (o.p.closed) o.p.closed(mode);
    o.card.style.transition = ''; o.card.style.transform = '';
    o.root.classList.remove('is-on');
    var r = o.root;
    setTimeout(function () { if (r.parentNode) r.parentNode.removeChild(r); if (set) set.mark(ids()); }, reduce ? 0 : 320);
    if (open.length) {                               // 나란히: 남은 카드에 초점(잠금은 유지)
      fitPair();
      var a = document.activeElement;
      if (!open.some(function (x) { return x.card.contains(a); })) focusEl(open[0].card);
      return;
    }
    if (layer) { var L = layer; layer = null; set = null; L.classList.remove('is-on'); setTimeout(function () { if (L.parentNode) L.parentNode.removeChild(L); }, reduce ? 0 : 320); }
    if (mode === 'go') { Q.forEach(function (p) { if (p.seen) p.seen(); }); Q = []; unhold('go'); return; }
    var n = take();
    if (n && !n.mini && mode !== 'esc') { openOne(n); return; }   // 차례: 잠금을 쥔 채 다음 카드를 띄운다
    unhold(mode);
    if (n) setTimeout(function () { if (n.ok()) openMinis([n]); else next(); }, reduce ? 0 : 360);   // 기다리는 동안 기간이 끝났으면 건너뛴다(R2 GPT 5)   // 작은 띠 차례이거나 Esc 로 끝냈으면 남은 소식은 작은 띠로
  }
  function closeAll(mode) {
    if (layer) open.slice().forEach(function (o) { close(o.p.id, mode); });
    else if (open[0]) close(open[0].p.id, mode);
  }
  function run() {
    var ad = Q.filter(function (p) { return p.id === 'admissions'; })[0];
    if (ad) {                                        // 첫 쪽: 셋을 함께. 수능·기말이 없을 때만 합격 팝업 혼자
      var all = Q.filter(function (p) { return p.ok(); }).sort(function (a, b) { return a.order - b.order; });
      Q = [];
      if (all.length > 1) openPair(all); else ad.solo();
      return;
    }
      if (document.querySelector('dialog[open]')) { run.w = 1; setTimeout(run, 500); return; }
      if (run.w) { run.w = 0; setTimeout(run, window.__tgAdmissionsShown ? 400 : 2000); return; }
    // 합격 팝업을 닫으면 두 팝업을 이어서 띄운다(2026-11-30 지시 그대로). 본문의 합격 소식을 보러 간 사람에게만 작은 띠로 둔다.
    if (window.__tgAdmissionsShown && location.hash === '#admissions-2027') { var news = Q.splice(0).filter(function (p) { return p.ok() && (!p.fresh || p.fresh()); }); if (news.length) openMinis(news); return; }
    Q.sort(function (a, b) { return a.order - b.order; });
    Q = Q.filter(function (p) { return p.ok() && (!p.fresh || p.fresh()); });
    if (!Q.length) return;
    if (Q.length > 1 && !Q[0].mini && !Q[1].mini && together()) { var l = Q; Q = []; openPair(l); return; }
    if (Q.length > 1 && Q[0].mini && Q[1].mini) { var m = Q; Q = []; openMinis(m); return; }
    next();
  }
  window.__tgPopMgr = {
    add: function (p) {
      Q.push(p);
      if (started) return;
      started = true;
      var go = function () { setTimeout(run, 700); };
      if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
    },
    refocus: function () {                         // 작은 띠를 키보드로 닫았을 때 — 다음 띠의 버튼, 없으면 본문(R1 GPT 6)
      var to = document.querySelector('.tgsm.is-on .tgsm__go,.tgm.is-on .tgm__go'), main = document.querySelector('main');
      if (!to) { to = main || document.body; if (to === main && !main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1'); }
      focusEl(to);
    },
    openOne: function (p) { if ((p.live || p.ok)() && !open.some(function (o) { return o.p === p; })) openOne(p); },
    close: close, closeAll: closeAll, next: next, now: run
  };
})();
/* 2026-12-30: 2학기 기말고사 결과로 바꿈(원장 글 «기말고사 결과 추가» · 중간고사는 본문에 간단히) — 아래는 중간고사 때의 설명이고 틀과 기간 규칙은 그대로 쓴다.
   탑그래머 2학기 중간고사 결과 팝업 v3(형광 노랑 × 남색 · 월계관 메달 · PC 560px) — apply.py 가 수치·기간을 채워 results-popup.js 로 낸다(v2.4: 토론 3회 + Opus 판정 반영).
   기간: 2026-11-06 00:00 KST ~ 별도 지시까지(2026-11-30 박사님) · 한 방문(세션)에 한 번 · «7일간 보지 않기»=7일째 자정까지
   구글 검색에서 휴대폰으로 들어온 첫 화면은 본문을 가리지 않는 작은 띠(방해형 전면 광고 신호 회피)
   2026-11-20 박사님 «팝업창은 2개 모두 띄어주세요» → 수능 팝업과 함께 뜬다(2026-11-30부터 휴대폰에서도 함께 · 수능이 먼저). 잠금·키보드·초점은 공용 관리자(popup_mgr.js)가 맡는다. */
(function () {
  'use strict';
  var START = new Date('2026-11-06T00:00:00+09:00').getTime();
  var UNTIL = Infinity;   // 자동 종료 없음 — 2026-11-30 박사님 «따로 이야기 하기 전까지 계속해서 뜨게». 끝낼 때만 날짜를 다시 넣는다
  var KEY = 'tg_pop_2026_2final';   // 중간고사 팝업을 닫아 둔 사람에게도 한 번 뜨게 새 열쇠
  var P100 = '18', OVER90 = '48', GRADE1 = '13~15';
  var now = Date.now();
  if (now < START || now >= UNTIL) return;
  var HASH = /^#(proof|exam-results|suneung-results|final-results|student-stories|review-[a-z0-9]+|student-case-[a-z0-9]+)$/;
  if (HASH.test(location.hash)) return;
  function get(store, k) { try { return window[store].getItem(k); } catch (e) { return null; } }
  function set(store, k, v) { try { window[store].setItem(k, v); } catch (e) {} }
  var SET = !!(window.__tgPopSet && window.__tgPopSet.on);   // 첫 쪽에서 합격 팝업과 한 묶음으로 뜨는 때(2027-01-01) — 첫 쪽을 열 때마다 함께
  // 쉬는 표지: 지금부터 누르는 것은 _rest 에 적고 어디서나 지킨다. 묶음이 생기기 전에 누른 것(_hide)은 다른 쪽에서만 지킨다.
  function resting() { return Math.max(+(get('localStorage', KEY + '_rest') || 0), SET ? 0 : +(get('localStorage', KEY + '_hide') || 0)) > Date.now(); }
  if (resting()) return;
  if (!SET) {
    if (get('sessionStorage', KEY + '_seen')) return;
    set('sessionStorage', KEY + '_t', '1');                      // 저장이 안 되는 브라우저면 쪽마다 다시 뜨므로 자동 노출을 끈다
    if (get('sessionStorage', KEY + '_t') !== '1') return;
    try { sessionStorage.removeItem(KEY + '_t'); } catch (e) {}
  }
  var M = window.__tgPopMgr;
  if (!M) return;

  var onHome = !!document.getElementById('final-results');
  var href = onHome ? '#final-results' : 'index.html#final-results';
  var mq = function (q) { return !!(window.matchMedia && matchMedia(q).matches); };
  var reduce = mq('(prefers-reduced-motion: reduce)');
  var mobile = mq('(max-width: 640px)');
  var fromGoogle = /^https?:\/\/([a-z0-9-]+\.)*google\./i.test(document.referrer || '');
  var isBot = /Googlebot|Google-InspectionTool|AdsBot-Google|bingbot|Yeti|Daumoa|DuckDuckBot|Applebot|YandexBot|Baiduspider|crawler|spider|slurp/i.test(navigator.userAgent || '');
  // 구글 검색에서 휴대폰으로 온 사람과 검색 로봇(구글봇 포함)은 같은 «작은 띠»를 본다(R3 Gemini).
  // 리퍼러가 빈 사람(카카오톡·직접 입력 등)과 다른 곳에서 온 사람은 운영자 지시대로 시트 — 빈 리퍼러로 들어온 구글 검색 사용자는 가려내지 못한다(R3 GPT: 정책 선택이지 해결이 아님).
  var phone = mobile || mq('(max-width: 960px) and (max-height: 500px)');   // 가로로 눕힌 휴대폰도 휴대폰(2026-11-30 R1 GPT) — 크기로만 가른다(터치 개수 값은 엔진마다 다름)
  var MINI = phone && (fromGoogle || isBot);

  var css = ".tgp{--neon:#ffc7b3;--neon2:#F5BF00;--ink:#12224A;position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:24px;font-family:inherit;-webkit-font-smoothing:antialiased}.tgp__dim{position:absolute;inset:0;background:rgba(18,34,74,.62);opacity:0;transition:opacity .2s ease}.tgp__card{position:relative;width:min(560px,100%);max-height:calc(100vh - 48px);overflow:auto;overscroll-behavior:contain;background:#fff;border-radius:28px;box-shadow:0 0 0 1.5px rgba(255,181,157,.85),0 2px 8px rgba(0,0,0,.25),0 40px 100px rgba(0,0,0,.55);opacity:0;transform:translateY(24px) scale(.96);transition:opacity .22s cubic-bezier(.4,0,1,1),transform .22s cubic-bezier(.4,0,1,1);outline:none}.tgp.is-on .tgp__dim{opacity:1;transition:opacity .3s ease}.tgp.is-on .tgp__card{opacity:1;transform:none;transition:opacity .38s cubic-bezier(.2,.8,.2,1),transform .38s cubic-bezier(.2,.8,.2,1)}.tgp__hero{position:relative;overflow:hidden;padding:40px 44px 36px;text-align:center;color:#fff;background:radial-gradient(90% 70% at 50% 0%,rgba(150,185,255,.22),rgba(150,185,255,0) 60%),linear-gradient(170deg,#2459EA 0%,#1740B9 52%,#12308F 100%)}.tgp__hero:before{content:\"\";position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(rgba(255,255,255,.06) 1px,transparent 1.5px);background-size:24px 24px;-webkit-mask-image:linear-gradient(180deg,#000,transparent 80%);mask-image:linear-gradient(180deg,#000,transparent 80%)}.tgp__frame{position:absolute!important;inset:14px;border:1px solid rgba(255,255,255,.13);border-radius:18px;pointer-events:none}.tgp__frame:before,.tgp__frame:after{content:\"\";position:absolute;width:22px;height:22px;border:2px solid var(--neon);border-radius:4px}.tgp__frame:before{top:-2px;left:-2px;border-right:0;border-bottom:0;border-radius:18px 0 0 0}.tgp__frame:after{bottom:-2px;right:-2px;border-left:0;border-top:0;border-radius:0 0 18px 0}.tgp__hero:after{content:\"\";position:absolute;left:0;right:0;bottom:0;height:4px;background:linear-gradient(90deg,transparent,var(--neon) 20%,var(--neon) 80%,transparent)}.tgp__hero>*{position:relative}.tgp__x{position:absolute!important;z-index:3;top:18px;right:18px;width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:#F1F6FF;font-family:inherit;font-size:30px;line-height:44px;font-weight:300;cursor:pointer;transition:background .2s,color .2s}.tgp__x:hover,.tgp__x:focus-visible{background:rgba(255,255,255,.12);color:var(--neon);outline:none}.tgp__medal{position:relative;width:124px;height:124px;margin:0 auto 6px;filter:drop-shadow(0 0 5px rgba(255,181,157,.5)) drop-shadow(0 10px 18px rgba(0,0,0,.35))}.tgp__medal svg{display:block;width:100%;height:100%;overflow:visible}.tgp__medal:after{content:\"\";position:absolute;left:50%;top:50%;width:52%;height:52%;transform:translate(-50%,-50%);border-radius:50%;pointer-events:none;background:linear-gradient(115deg,transparent 38%,rgba(255,255,255,.85) 50%,transparent 62%) no-repeat;background-size:260% 100%;background-position:130% 0;animation:tgpShine 1.5s .55s cubic-bezier(.3,.6,.3,1) 2}@keyframes tgpShine{to{background-position:-40% 0}}.tgp__kicker{font:italic 400 18px/1.3 Georgia,\"Times New Roman\",serif;color:var(--neon);letter-spacing:.01em;margin:0 0 16px}.tgp__eyebrow{display:inline-flex;align-items:center;gap:12px;font-size:15px;font-weight:600;color:#DCE7FF;letter-spacing:.03em;margin:0 0 12px}.tgp__eyebrow:before,.tgp__eyebrow:after{content:\"\";width:24px;height:2px;border-radius:2px;background:var(--neon)}.tgp__title{margin:0;font-size:46px;line-height:1.16;font-weight:800;letter-spacing:-.03em;color:#fff;word-break:keep-all}.tgp__title em{font-style:normal;color:var(--neon);text-shadow:0 0 10px rgba(255,181,157,.4)}.tgp__stats{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto auto auto;background:#fff;border-bottom:1px solid #E8F1FF}.tgp__stat{display:grid;grid-row:span 3;grid-template-rows:subgrid;align-content:start;padding:22px 14px 18px;text-align:center}.tgp__stat+.tgp__stat{border-left:1px solid #D3E0F6}.tgp__stat span{display:block;align-self:end;font-size:15px;font-weight:600;color:#3B4B72;margin-bottom:6px;word-break:keep-all}.tgp__stat b{display:inline-block;justify-self:center;align-self:start;font-size:42px;line-height:1.05;font-weight:900;color:var(--ink);letter-spacing:-.03em;padding:0 6px;background:linear-gradient(180deg,transparent 64%,var(--neon) 64%,var(--neon) 90%,transparent 90%)}.tgp__stat b small{font-size:18px;margin-left:2px;font-weight:800}.tgp__stat em{display:block;font-style:normal;font-size:14px;font-weight:500;color:#44547B;margin-top:6px}.tgp__body{padding:22px 34px 20px;text-align:center;background:linear-gradient(180deg,#fff,#F4F8FF)}.tgp__lead{margin:0 0 18px;font-size:17px;line-height:1.55;color:#1B2C55;font-weight:500;word-break:keep-all}.tgp__cta{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:64px;border:0;border-radius:16px;cursor:pointer;background:linear-gradient(180deg,#ffc7b3 0%,#ffc7b3 100%);color:var(--ink);font:inherit;font-size:19px;font-weight:800;text-decoration:none;letter-spacing:-.01em;box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 0 0 1px rgba(18,34,74,.12),0 1px 2px rgba(18,34,74,.18),0 10px 18px -8px rgba(255,140,110,.55);transition:transform .15s,box-shadow .15s;animation:tgpPulse 2.4s 1.1s ease-in-out 3}.tgp__cta:before{content:\"\";position:absolute;top:0;bottom:0;left:-60%;width:40%;transform:skewX(-20deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent);animation:tgpSweep 3s 1.3s ease-in-out 2}@keyframes tgpSweep{0%{left:-60%}35%,100%{left:130%}}@keyframes tgpPulse{0%,100%{box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 0 0 1px rgba(18,34,74,.12),0 1px 2px rgba(18,34,74,.18),0 10px 18px -8px rgba(255,140,110,.55)}50%{box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 0 0 1px rgba(18,34,74,.12),0 1px 2px rgba(18,34,74,.18),0 10px 18px -8px rgba(255,140,110,.55),0 0 0 6px rgba(255,181,157,.38)}}.tgp__cta:hover{transform:translateY(-1px)}.tgp__cta:active{transform:none}.tgp__cta:focus-visible{outline:3px solid var(--ink);outline-offset:3px}.tgp__cta i{font-style:normal;position:relative}.tgp__cta span{position:relative}.tgp__fine{margin:13px 0 0;font-size:14px;line-height:1.5;color:#44547B;word-break:keep-all}.tgp__foot{position:sticky;bottom:0;display:flex;border-top:1px solid #D3E0F6;background:#FBFCFF}.tgp__foot button{flex:1;min-height:56px;border:0;background:transparent;font:inherit;font-size:15px;font-weight:500;color:#44547B;cursor:pointer}.tgp__foot button+button{border-left:1px solid #D3E0F6;color:var(--ink);font-weight:700}.tgp__foot button:hover{background:#F4F8FF}.tgp__foot button:focus-visible{outline:3px solid var(--ink);outline-offset:-3px}#exam-results:focus{outline:none}@media (min-width:641px){.tgp__grab{display:none}.tgp__dim{-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}}@media (max-width:640px){.tgp{align-items:flex-end;padding:0}.tgp__card{width:100%;max-height:88vh;max-height:min(88dvh,720px);border-radius:26px 26px 0 0;opacity:1;transform:translateY(100%);padding-bottom:env(safe-area-inset-bottom);box-shadow:0 0 0 1.5px rgba(255,181,157,.85),0 -12px 36px rgba(0,0,0,.35);transition:transform .26s cubic-bezier(.4,0,1,1)}.tgp.is-on .tgp__card{transition:transform .4s cubic-bezier(.22,1,.36,1)}.tgp__grab{position:absolute;z-index:3;top:0;left:50%;width:120px;height:26px;margin-left:-60px;display:flex;justify-content:center;padding-top:9px;touch-action:none}.tgp__grab:before{content:\"\";width:44px;height:4px;border-radius:4px;background:rgba(255,181,157,.9)}.tgp__hero{padding:32px 24px 26px}.tgp__frame{inset:10px}.tgp__x{top:12px;right:12px}.tgp__medal{width:92px;height:92px;margin-bottom:4px}.tgp__kicker{font-size:16px;margin-bottom:12px}.tgp__eyebrow{font-size:14px;margin-bottom:10px;gap:10px}.tgp__title{font-size:33px}.tgp__stat{padding:16px 10px 14px}.tgp__stat span{font-size:14px}.tgp__stat b{font-size:34px}.tgp__stat b small{font-size:16px}.tgp__body{padding:20px 20px 16px}.tgp__lead{font-size:16px;margin-bottom:14px}.tgp__cta{min-height:58px;font-size:18px}.tgp__foot button{min-height:52px;font-size:15px}}@media (max-width:380px){.tgp__eyebrow:before,.tgp__eyebrow:after{display:none}}@media (max-height:820px){.tgp__hero{padding:30px 40px 26px}.tgp__medal{width:96px;height:96px;margin-bottom:6px}.tgp__kicker{display:none}.tgp__title{font-size:40px}.tgp__stat{padding:16px 12px 14px}.tgp__stat b{font-size:36px}.tgp__body{padding:16px 30px 14px}.tgp__lead{margin-bottom:12px;font-size:16px}.tgp__cta{min-height:58px}.tgp__fine{margin-top:10px}.tgp__foot button{min-height:50px}}@media (max-height:660px){.tgp__medal{display:none}.tgp__hero{padding:30px 36px 22px}.tgp__title{font-size:34px}.tgp__stat b{font-size:30px}.tgp__stat em{margin-top:3px}}@media (max-width:640px) and (max-height:820px){.tgp__hero{padding:30px 20px 20px}.tgp__medal{width:76px;height:76px}.tgp__title{font-size:29px}.tgp__stat b{font-size:30px}.tgp__cta{min-height:54px;font-size:17px}}@media (max-width:640px) and (max-height:640px){.tgp__card{max-height:96vh;max-height:96dvh}.tgp__medal{display:none}.tgp__hero{padding-top:52px}.tgp__title{font-size:26px}.tgp__eyebrow{margin-bottom:8px}.tgp__stat{padding:12px 8px 10px}.tgp__stat b{font-size:27px}.tgp__stat em{font-size:13px}.tgp__lead{font-size:15px;margin-bottom:10px}.tgp__fine{font-size:13px}}.tgm{position:fixed;left:12px;right:12px;z-index:9000;display:flex;align-items:center;gap:12px;padding:12px 2px 12px 16px;border-radius:18px;border:1.5px solid rgba(255,181,157,.75);background:linear-gradient(170deg,#2459EA,#1740B9 55%,#12308F);color:#fff;box-shadow:0 0 22px rgba(255,181,157,.28),0 16px 36px rgba(0,0,0,.4);font-family:inherit;opacity:0;transform:translateY(16px);transition:opacity .3s,transform .3s cubic-bezier(.2,.8,.2,1)}.tgm.is-on{opacity:1;transform:none}.tgm__seal{flex:0 0 auto;width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;color:#ffc7b3;background:#12224A;box-shadow:inset 0 0 0 1.5px #D6E2FF}.tgm__txt{flex:1;min-width:0;line-height:1.3}.tgm__txt small{display:block;font-size:13px;font-weight:500;color:#DCE7FF}.tgm__txt b{font-size:17px;font-weight:800}.tgm__txt b em{font-style:normal;color:#fff;font-weight:900}.tgm__go{flex:0 0 auto;min-height:44px;display:flex;align-items:center;padding:0 15px;border-radius:12px;font-size:15px;font-weight:800;color:#12224A;text-decoration:none;background:linear-gradient(180deg,#ffc7b3,#ffc7b3);box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 6px 14px -6px rgba(255,140,110,.6)}.tgm__x{flex:0 0 auto;width:40px;height:44px;border:0;background:transparent;color:#F1F6FF;font-family:inherit;font-size:26px;line-height:44px;font-weight:300;cursor:pointer}@media (min-width:641px){.tgm{left:auto;right:24px;bottom:24px;width:min(460px,calc(100% - 48px))}}@media (max-width:640px) and (max-height:700px) and (min-height:641px){.tgp__medal{width:60px;height:60px}}@media (prefers-reduced-motion:reduce){.tgp__dim,.tgp__card,.tgm{transition:none!important}.tgp__medal:after,.tgp__cta,.tgp__cta:before{animation:none!important}}.tgm{border-color:#ffc7b3}.tgm,.tgsm{box-shadow:0 16px 36px rgba(0,0,0,.4)}@media (hover:none){.tgp__foot button:hover{background:transparent}}@media (max-width:400px){.tgm__seal{display:none}.tgm{padding-left:16px}}.tgp__hero:after{background:var(--neon)}.tgp__title em{text-shadow:none}.tgp__medal{filter:drop-shadow(0 10px 18px rgba(0,0,0,.35))}.tgp__grab:before{background:var(--neon)}.tgp__card{box-shadow:0 0 0 1.5px #D6E2FF,0 2px 8px rgba(0,0,0,.25),0 40px 100px rgba(0,0,0,.55)}@media (max-width:640px){.tgp__card{box-shadow:0 0 0 1.5px #D6E2FF,0 -12px 36px rgba(0,0,0,.35)}}@media (max-width:640px){.tgp__frame{inset:20px 10px 10px}.tgp__x{top:24px;right:14px}}@media (max-width:640px) and (min-height:641px){.tgp__hero{padding-top:36px}}.tgp__fine{text-wrap:balance}@media (max-width:640px) and (min-height:641px) and (max-height:700px){.tgp__hero{padding-top:30px}}.tgp__card{border-radius:32px;box-shadow:0 0 0 1px rgba(255,255,255,.4),0 40px 110px rgba(0,0,0,.55)}\n.tgp__hero{padding:40px 40px 34px;color:#12224a;background:radial-gradient(70% 70% at 0 0,#fff1a6,transparent 70%),#ffc7b3}\n.tgp__hero:before,.tgp__hero:after,.tgp__frame{display:none}\n.tgp__x{color:#12224a}.tgp__x:hover,.tgp__x:focus-visible{background:rgba(18,34,74,.1);color:#12224a}.tgp__x:focus-visible{outline:2px solid #12224a;outline-offset:2px}\n.tgp__medal,.tgp__medal svg{width:132px;height:auto}.tgp__medal{margin:0 auto 18px;filter:drop-shadow(0 14px 18px rgba(120,84,0,.28));transform:rotate(-4deg)}.tgp__medal:after{display:none}.tgp__medal text{font-family:\"TG Display\",\"TG Text\",sans-serif;font-weight:800}\n.tgp__kicker{font:800 16px/1.3 \"TG Display\",\"TG Text\",sans-serif;letter-spacing:0;color:#9c1f0c;margin-bottom:8px}\n.tgp__eyebrow{margin-bottom:12px;letter-spacing:-.02em;color:#3a3410}.tgp__eyebrow:before,.tgp__eyebrow:after{display:none}\n.tgp__title{font:800 48px/1.16 \"TG Display\",\"TG Text\",sans-serif;letter-spacing:-.035em;color:#12224a}.tgp__title em{color:#1740b9}\n.tgp__stat span{letter-spacing:-.025em}.tgp__stat b{padding:0;background:none;font:800 50px/1.05 \"TG Display\",\"TG Text\",sans-serif;letter-spacing:-.045em;color:#1b3fdc}.tgp__stat b small{color:#12224a}\n.tgp__stats{border-bottom:1px solid #e2e7f2}.tgp__stat+.tgp__stat{border-left-color:#e2e7f2}\n.tgp__body{background:#fff}\n.tgp__cta{border-radius:99px;background:#0b1742;color:#fff;box-shadow:none;animation:none}.tgp__cta:before{display:none}.tgp__cta:hover{background:#1740b9}.tgp__cta:focus-visible{outline-color:#1b3fdc}\n.tgp__foot{background:#fff;border-top-color:#e2e7f2}.tgp__foot button+button{border-left-color:#e2e7f2}\n@media (max-height:820px){.tgp__hero{padding:28px 36px 24px}.tgp__medal,.tgp__medal svg{width:104px;height:auto}.tgp__medal{margin-bottom:12px}.tgp__title{font-size:42px}.tgp__stat b{font-size:42px}}\n@media (max-height:660px){.tgp__medal{display:none}.tgp__title{font-size:34px}.tgp__stat b{font-size:34px}}\n@media (max-width:640px){.tgp__card{border-radius:28px 28px 0 0}.tgp__hero{padding:38px 20px 24px}.tgp__title{font-size:35px}.tgp__stat b{font-size:40px}.tgp__medal,.tgp__medal svg{width:104px}.tgp__grab:before{background:rgba(18,34,74,.35)}}\n@media (max-width:640px) and (max-height:760px){.tgp__hero{padding:32px 18px 18px}.tgp__title{font-size:30px}.tgp__stat b{font-size:32px}.tgp__medal,.tgp__medal svg{width:80px}}\n@media (max-width:1239px){.tgpair .tgp__card{border-radius:26px;box-shadow:0 0 0 1px rgba(255,255,255,.3),0 20px 50px rgba(0,0,0,.5)}\n.tgpair .tgp__hero{padding:15px 12px 14px}.tgpair .tgp__eyebrow{font-size:14px;margin-bottom:4px}.tgpair .tgp__title{font-size:26.5px;letter-spacing:-.04em}\n.tgpair .tgp__stat{padding:9px 6px 8px}.tgpair .tgp__stat span,.tgpair .tgp__stat em{font-size:14px;letter-spacing:-.04em}.tgpair .tgp__stat b{font-size:31px}.tgpair .tgp__stat b small{font-size:15px}\n.tgpair .tgp__body{padding:8px 16px 7px}.tgpair .tgp__lead{letter-spacing:-.025em}.tgpair .tgp__cta{min-height:46px;font-size:16.5px;border-radius:99px}.tgpair .tgp__fine{font-size:14px;letter-spacing:-.045em;margin-top:6px}.tgpair .tgp__foot button{font-size:14.5px}}\n@media (max-width:350px){.tgpair .tgp__title{font-size:23px}.tgpair .tgp__stat span,.tgpair .tgp__stat em{letter-spacing:-.06em}}\n.tgm{border:0;border-radius:22px;background:#ffc7b3;color:#12224a}.tgm__seal{background:#fff;box-shadow:none;color:#d3341f;font-family:\"TG Display\",\"TG Text\",sans-serif}.tgm__txt small{font-size:14px;color:#3a3410}.tgm__txt b em{color:#1740b9}\n.tgm__go{border-radius:99px;background:#0b1742;color:#fff;box-shadow:none}.tgm__x{color:#12224a}.tgm__go:focus-visible,.tgm__x:focus-visible{outline:2px solid #12224a;outline-offset:2px}\n@media (min-width:1240px) and (max-height:860px){.tgpair .tgp__title{font-size:42px}}@media (min-width:1240px) and (max-height:720px){.tgpair .tgp__title{font-size:34px}}@media (min-width:1240px) and (max-height:600px){.tgpair .tgp__title{font-size:29px}}\n@media (max-width:640px) and (max-height:640px){.tgp__stat span,.tgp__stat em,.tgp__fine{font-size:14px;letter-spacing:-.045em}.tgp__hero{padding:40px 18px 16px}}.tgp:not(#_),.tgm:not(#_){--k:#0e1b3d;--k2:#3b4868;--k3:#566283;--b:#1b3fdc;--ln:rgba(14,27,61,.17);--p:40px;--x:56px;--t:0px;--m:22px;--ring:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 110' preserveAspectRatio='none'%3E%3Cpath d='M160 7C90 0 8 2 7 48C6 90 62 106 125 103C196 101 240 86 234 46C229 10 165 3 96 12' fill='none' stroke='%23e8452f' stroke-width='3.4' stroke-linecap='round' vector-effect='non-scaling-stroke'/%3E%3C/svg%3E\");--ring-xs:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 110' preserveAspectRatio='none'%3E%3Cpath d='M160 7C90 0 8 2 7 48C6 90 62 106 125 103C196 101 240 86 234 46C229 10 165 3 96 12' fill='none' stroke='%23e8452f' stroke-width='2' stroke-linecap='round' vector-effect='non-scaling-stroke'/%3E%3C/svg%3E\")}.tgp:not(#_) .tgp__dim,.tgpair__dim:not(#_){background:rgba(14,27,61,.96);-webkit-backdrop-filter:none;backdrop-filter:none}.tgp:not(#_) .tgp__card{background:#fff;border-radius:0;box-shadow:none;color:var(--k)}.tgp:not(#_) .tgp__grab:before{border-radius:0;background:rgba(14,27,61,.3)}.tgp:not(#_) .tgp__hero{padding-top:calc(var(--t) + var(--x) + var(--m));padding-left:var(--p);padding-right:var(--p);background:#fff;color:var(--k);text-align:left}.tgp:not(#_) .tgp__hero:before,.tgp:not(#_) .tgp__hero:after,.tgp:not(#_) .tgp__frame{display:none}.tgp:not(#_) .tgp__eyebrow{position:absolute;left:0;right:0;top:var(--t);align-items:center;gap:10px;box-sizing:border-box;height:var(--x);margin:0;padding:0 calc(var(--x) + 10px) 0 var(--p);border-bottom:2px solid var(--k);font-size:15px;font-weight:700;line-height:1.3;letter-spacing:-.01em;color:var(--k)}.tgp:not(#_) .tgp__eyebrow:before,.tgp:not(#_) .tgp__eyebrow:after{display:none}.tgp:not(#_) .tgp__x{top:var(--t);right:0;width:var(--x);height:var(--x);border-radius:0;background:var(--k);color:#fff;font-size:32px;font-weight:400;line-height:var(--x);transition:background .15s}.tgp:not(#_) .tgp__x:hover,.tgp:not(#_) .tgp__x:focus-visible{background:var(--b);color:#fff}.tgp:not(#_) .tgp__x:focus-visible{outline:2px solid #fff;outline-offset:-6px}.tgp:not(#_) .tgp__medal{margin-left:-3px;margin-right:auto;margin-bottom:6px;filter:none;transform:none}.tgp:not(#_) .tgp__medal rect,.tgp:not(#_) .tgp__medal path{display:none}.tgp:not(#_) .tgp__medal text{fill:var(--k);font-size:50px}.tgp:not(#_) .tgp__medal:after{content:\"\";display:block;position:absolute;left:-2%;top:-7%;width:104%;height:102%;transform:none;border-radius:0;background:var(--ring) 0 0/100% 100% no-repeat;animation:none;pointer-events:none}.tgp:not(#_) .tgp__kicker{margin:0 0 6px;font:800 15px/1.3 \"TG Display\",\"TG Text\",sans-serif;letter-spacing:.01em;color:var(--b)}.tgp:not(#_) .tgp__title{margin:0;color:var(--k)}.tgp:not(#_) .tgp__title em{color:var(--b);text-shadow:none}.tgp:not(#_) .tgp__stats{margin-left:var(--p);margin-right:var(--p);border-top:1px solid var(--k);border-bottom:1px solid var(--k);background:#fff}.tgp:not(#_) .tgp__stat{padding-left:0;padding-right:10px;text-align:left}.tgp:not(#_) .tgp__stat+.tgp__stat{padding-left:20px;padding-right:0;border-left:1px solid var(--ln)}.tgp:not(#_) .tgp__stat span{font-weight:700;color:var(--k)}.tgp:not(#_) .tgp__stat b{justify-self:start;padding:0;background:none;color:var(--b)}.tgp:not(#_) .tgp__stat b small{color:var(--k)}.tgp:not(#_) .tgp__stat em{color:var(--k2)}.tgp:not(#_) .tgp__body{padding-left:var(--p);padding-right:var(--p);background:#fff;text-align:left}.tgp:not(#_) .tgp__lead{color:var(--k2)}.tgp:not(#_) .tgp__cta{box-sizing:border-box;justify-content:space-between;padding:0 20px;border-radius:0;background:var(--k);color:#fff;box-shadow:none;animation:none;letter-spacing:-.02em;transition:background .15s}.tgp:not(#_) .tgp__cta:before{display:none}.tgp:not(#_) .tgp__cta:hover{background:var(--b);transform:none}.tgp:not(#_) .tgp__cta:focus-visible{outline:3px solid var(--b);outline-offset:3px}.tgp:not(#_) .tgp__fine{color:var(--k2)}.tgp:not(#_) .tgp__foot{border-top:1px solid var(--k);background:#fff}.tgp:not(#_) .tgp__foot button{color:var(--k2);font-weight:600}.tgp:not(#_) .tgp__foot button+button{border-left:1px solid var(--ln);color:var(--k);font-weight:800}.tgp:not(#_) .tgp__foot button:hover{background:transparent}.tgp:not(#_) .tgp__foot button:focus-visible{outline:3px solid var(--b);outline-offset:-3px}@media (hover:hover){.tgp:not(#_) .tgp__foot button:hover{background:#eef2fb}}@media (min-width:641px) and (max-height:860px){.tgp:not(#_){--x:52px;--m:16px}}@media (min-width:641px) and (max-height:720px){.tgp:not(#_){--x:48px;--m:10px}}@media (min-width:641px) and (max-height:600px){.tgp:not(#_){--x:44px;--m:8px}}@media (max-width:640px){.tgp:not(#_){--p:20px;--x:44px;--t:16px;--m:14px}.tgp:not(#_) .tgp__eyebrow{font-size:14px}.tgp:not(#_) .tgp__stats{grid-template-columns:minmax(0,.8fr) minmax(0,1fr)}.tgp:not(#_) .tgp__stat{padding-right:6px}.tgp:not(#_) .tgp__stat+.tgp__stat{padding-left:12px}}@media (max-width:1239px){.tgp.is-paired:not(#_){--p:16px;--x:44px;--t:0px;--m:8px}.tgp.is-paired:not(#_) .tgp__hero{padding-bottom:10px}.tgp.is-paired:not(#_) .tgp__eyebrow{font-size:14px}.tgp.is-paired:not(#_) .tgp__title{text-wrap:balance}.tgp.is-paired:not(#_) .tgp__stats{grid-template-columns:minmax(0,.8fr) minmax(0,1fr)}.tgp.is-paired:not(#_) .tgp__stat{padding-right:6px}.tgp.is-paired:not(#_) .tgp__stat+.tgp__stat{padding-left:10px}}@media (max-width:350px){.tgp.is-paired:not(#_){--p:12px}}.tgpair.is-split .tgp:not(#_) .tgp__foot{position:sticky;bottom:0}.tgm:not(#_){border:2px solid var(--k);border-radius:0;background:#fff;color:var(--k);box-shadow:none}.tgm:not(#_) .tgm__seal{width:60px;height:40px;border-radius:0;background:var(--ring-xs) 0 0/100% 100% no-repeat;box-shadow:none;color:var(--k);font:800 17px/1 \"TG Display\",\"TG Text\",sans-serif;letter-spacing:-.03em}.tgm:not(#_) .tgm__txt small{color:var(--k2)}.tgm:not(#_) .tgm__txt b{color:var(--k)}.tgm:not(#_) .tgm__txt b em{color:var(--b)}.tgm:not(#_) .tgm__go{border-radius:0;background:var(--k);color:#fff;box-shadow:none}.tgm:not(#_) .tgm__x{color:var(--k)}.tgm:not(#_) .tgm__go:focus-visible,.tgm:not(#_) .tgm__x:focus-visible{outline:3px solid var(--b);outline-offset:2px}.tgp:not(#_),.tgm:not(#_){--k:#0b1638;--k2:#33406a;--b:#1b3fdc;--y:#ffb59d}.tgp:not(#_) .tgp__dim,.tgpair__dim:not(#_){background:rgba(4,9,28,.92)}.tgp:not(#_) .tgp__card{border-radius:40px;background:#fff}.tgp:not(#_) .tgp__hero{padding-bottom:26px;background:var(--b);color:#fff}.tgp:not(#_){--eo:0px;--eh:calc(var(--x) - 4px);--xr:58px}.tgp:not(#_) .tgp__hero{display:flex;flex-direction:column}.tgp:not(#_) .tgp__eyebrow{position:relative;order:-1;align-self:flex-start;left:auto;right:auto;top:auto;height:auto;min-height:var(--eh);max-width:calc(100% + var(--p) - var(--xr) - 8px);margin:calc(var(--eo) - var(--x) - var(--m)) 0 calc(var(--x) + var(--m) - var(--eo) - var(--eh));padding:4px 18px;border:0;border-radius:0 0 20px 20px;background:#fff;color:var(--k);white-space:normal;word-break:keep-all}.tgp:not(#_) .tgp__x{top:calc(var(--t) + 8px);right:14px;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.18);line-height:42px;font-size:28px}.tgp:not(#_) .tgp__x:hover,.tgp:not(#_) .tgp__x:focus-visible{background:#fff;color:var(--k)}.tgp:not(#_) .tgp__x:focus-visible{outline:3px solid var(--y);outline-offset:2px}.tgp:not(#_) .tgp__medal text{fill:#fff}.tgp:not(#_) .tgp__medal:after{background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 110' preserveAspectRatio='none'%3E%3Cpath d='M160 7C90 0 8 2 7 48C6 90 62 106 125 103C196 101 240 86 234 46C229 10 165 3 96 12' fill='none' stroke='%23ffb59d' stroke-width='3.4' stroke-linecap='round' vector-effect='non-scaling-stroke'/%3E%3C/svg%3E\")}.tgp:not(#_) .tgp__kicker{color:#fff}.tgp:not(#_) .tgp__title{color:#fff;letter-spacing:-.045em}.tgp:not(#_) .tgp__title em{color:var(--y)}.tgp:not(#_) .tgp__stats{gap:10px;border:0;padding-top:20px;padding-bottom:4px}.tgp:not(#_) .tgp__stat,.tgp:not(#_) .tgp__stat+.tgp__stat{padding:16px 18px;border:0;border-radius:22px;background:#d6e3ff}.tgp:not(#_) .tgp__stat+.tgp__stat{background:#ffdccd}.tgp:not(#_) .tgp__stat+.tgp__stat b{color:var(--k)}.tgp:not(#_) .tgp__cta{padding:0 26px;border-radius:99px;background:var(--k)}.tgp:not(#_) .tgp__foot{border-top-color:rgba(11,22,56,.16)}.tgm:not(#_){border:0;border-radius:26px;background:var(--b);color:#fff}.tgm:not(#_) .tgm__seal{color:#fff;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 110' preserveAspectRatio='none'%3E%3Cpath d='M160 7C90 0 8 2 7 48C6 90 62 106 125 103C196 101 240 86 234 46C229 10 165 3 96 12' fill='none' stroke='%23ffb59d' stroke-width='3.4' stroke-linecap='round' vector-effect='non-scaling-stroke'/%3E%3C/svg%3E\")}.tgm:not(#_) .tgm__txt small,.tgm:not(#_) .tgm__txt b,.tgm:not(#_) .tgm__x{color:#fff}.tgm:not(#_) .tgm__txt b em{color:var(--y)}.tgm:not(#_) .tgm__go{border-radius:99px;background:var(--y);color:var(--k)}.tgm:not(#_) .tgm__go:focus-visible,.tgm:not(#_) .tgm__x:focus-visible{outline-color:#fff}@media (max-width:640px){.tgp:not(#_) .tgp__card{border-radius:32px 32px 0 0}.tgp:not(#_) .tgp__grab:before{background:rgba(255,255,255,.55)}.tgp:not(.is-paired):not(#_){--eo:12px;--eh:34px}.tgp:not(.is-paired):not(#_) .tgp__eyebrow{border-radius:99px}}@media (max-width:1239px){.tgp.is-paired:not(#_) .tgp__card{border-radius:28px}.tgp.is-paired:not(#_) .tgp__hero{padding-bottom:12px}.tgp.is-paired:not(#_){--eh:36px;--xr:48px}.tgp.is-paired:not(#_) .tgp__eyebrow{padding:3px 14px;border-radius:0 0 16px 16px}.tgp.is-paired:not(#_) .tgp__x{top:0;right:4px;background:none}.tgp.is-paired:not(#_) .tgp__stats{padding-top:10px;padding-bottom:0}.tgp.is-paired:not(#_) .tgp__stat,.tgp.is-paired:not(#_) .tgp__stat+.tgp__stat{padding:8px 12px;border-radius:16px}.tgp.is-paired:not(#_) .tgp__cta{padding:0 20px}}.tgp:not(#_) .tgp__card{background:linear-gradient(var(--b) 60px,#fff 0)}@media (max-width:1239px){.tgp.is-paired:not(#_) .tgp__stat,.tgp.is-paired:not(#_) .tgp__stat+.tgp__stat{padding:5px 12px}.tgp.is-paired:not(#_) .tgp__hero{padding-bottom:9px}.tgp.is-paired:not(#_) .tgp__stats{padding-top:8px}}@media (max-width:1239px){.tgp.is-paired:not(#_){--m:3px}.tgp.is-paired:not(#_) .tgp__hero{padding-bottom:6px}.tgp.is-paired:not(#_) .tgp__stats{padding-top:6px}.tgp.is-paired:not(#_) .tgp__stat,.tgp.is-paired:not(#_) .tgp__stat+.tgp__stat{padding:3px 12px}}.tgp:not(#_) .tgp__stats{margin-left:0;margin-right:0;padding-left:var(--p);padding-right:var(--p)}.tgp:not(#_) .tgp__x,.tgm:not(#_) .tgm__x{-webkit-text-fill-color:transparent}.tgm:not(#_) .tgm__x{position:relative;width:44px}.tgp:not(#_) .tgp__x:before,.tgp:not(#_) .tgp__x:after,.tgm:not(#_) .tgm__x:before,.tgm:not(#_) .tgm__x:after{content:\"\";position:absolute;left:50%;top:50%;width:18px;height:2px;margin:-1px 0 0 -9px;border-radius:2px;background:currentColor;transform:rotate(45deg)}.tgp:not(#_) .tgp__x:after,.tgm:not(#_) .tgm__x:after{transform:rotate(-45deg)}@media (forced-colors:active){.tgp:not(#_) .tgp__x,.tgm:not(#_) .tgm__x{-webkit-text-fill-color:currentColor}.tgp:not(#_) .tgp__x:before,.tgp:not(#_) .tgp__x:after,.tgm:not(#_) .tgm__x:before,.tgm:not(#_) .tgm__x:after{display:none}}.tgm:not(#_){box-shadow:0 0 0 2px #fff}.tgp:not(#_) .tgp__stat span{text-wrap:balance}@media (max-width:640px){.tgp:not(.is-paired):not(#_) .tgp__stat,.tgp:not(.is-paired):not(#_) .tgp__stat+.tgp__stat{padding-left:12px;padding-right:12px}}.tgp.is-paired:not(#_) .tgp__stats{flex-grow:1}.tgp.is-paired:not(#_) .tgp__body{flex-grow:0}@media (max-width:1239px){.tgp.is-paired:not(#_) .tgp__body{padding-bottom:6px}}@media (min-width:1240px){.tgp.is-paired:not(#_) .tgp__body{padding-bottom:20px}.tgp.is-paired:not(#_) .tgp__fine{margin-top:12px}}@media (min-width:1240px) and (max-height:860px){.tgp.is-paired:not(#_) .tgp__body{padding-bottom:14px}.tgp.is-paired:not(#_) .tgp__fine{margin-top:10px}}.tgp:not(#_) .tgp__title,.tgp.is-paired:not(#_) .tgp__title{letter-spacing:-.032em}@media (max-width:389px){.tgp.is-paired:not(#_) .tgp__title{font-size:max(22px,calc((100vw - 56px) / 12.4))}}@media (max-width:350px){.tgp.is-paired:not(#_) .tgp__title{font-size:max(22px,calc((100vw - 44px) / 12.4))}}@media (max-width:640px) and (max-height:620px){.tgp:not(.is-paired):not(#_) .tgp__stats{row-gap:0}.tgp:not(.is-paired):not(#_) .tgp__stat span{margin-bottom:2px;line-height:1.4}.tgp:not(.is-paired):not(#_) .tgp__body{padding-top:12px;padding-bottom:10px}}@media (min-width:1240px) and (min-height:721px) and (max-height:735px){.tgp.is-paired:not(#_) .tgp__stats{row-gap:4px}}@media (max-height:760px),(max-width:640px){.tgp:not(.is-paired):not(#_) .tgp__hero{padding-bottom:12px}.tgp:not(.is-paired):not(#_) .tgp__stats{padding-top:10px;padding-bottom:0}.tgp:not(.is-paired):not(#_) .tgp__stat,.tgp:not(.is-paired):not(#_) .tgp__stat+.tgp__stat{padding-top:10px;padding-bottom:10px}}@media (max-width:640px) and (max-height:760px){.tgp:not(.is-paired):not(#_) .tgp__fine{letter-spacing:-.045em}}@media (min-width:641px) and (min-height:661px) and (max-height:720px){.tgp:not(#_) .tgp__medal,.tgp:not(#_) .tgp__medal svg{width:80px}.tgp.is-paired:not(#_) .tgp__hero{padding-bottom:20px}}@media (min-height:641px) and (max-height:720px){.tgp:not(.is-paired):not(#_) .tgp__stats{row-gap:4px}}@media (min-width:641px) and (max-height:605px){.tgp:not(.is-paired):not(#_) .tgp__stats{row-gap:2px}}@media (min-width:1240px) and (min-height:661px) and (max-height:699px){.tgp.is-paired:not(#_) .tgp__stats{row-gap:4px;padding-top:16px}}@media (max-width:1239px){.tgp.is-paired:not(#_) .tgp__x:hover,.tgp.is-paired:not(#_) .tgp__x:focus-visible{color:var(--y);outline-offset:-5px}}.tgp:not(#_) .tgp__hero{background:radial-gradient(460px 300px at 100% 100%,#2f52ee 0%,rgba(47,82,238,0) 74%),var(--b)}.tgp:not(#_) .tgp__title em{color:#ffdccf}.tgp:not(#_) .tgp__medal{filter:drop-shadow(0 12px 18px rgba(8,18,80,.3))}.tgp:not(#_) .tgp__stat{background:#dfe8ff}.tgp:not(#_) .tgp__stat+.tgp__stat{background:#ffe2d7}.tgm:not(#_){background:radial-gradient(70% 180% at 100% 0,#2f52ee 0%,rgba(47,82,238,0) 74%),var(--b)}.tgm:not(#_) .tgm__txt b em{color:#ffdccf}.tgm:not(#_) .tgm__go{background:linear-gradient(100deg,#ffbda9 0%,#ff9678 100%) #ffa78e}";                              // popup_v3.css 를 apply.py 가 넣는다

  function medalSvg() {                           // 채점한 시험지 — 빨간 100과 두 줄(2026-12-23)
    return '<svg viewBox="0 0 132 92" aria-hidden="true" focusable="false"><rect x="1" y="1" width="130" height="90" rx="14" fill="#ffffff"/>' +
      '<text x="65" y="41" text-anchor="middle" dominant-baseline="central" font-size="54" letter-spacing="-2.5" fill="#D3341F">100</text>' +
      '<path d="M22 71C52 67 84 67 111 69M30 80c26-3 48-3 70-2" fill="none" stroke="#D3341F" stroke-width="4" stroke-linecap="round"/></svg>';
  }
  function addCss() { if (document.getElementById('tgp-css')) return; var st = document.createElement('style'); st.id = 'tgp-css'; st.textContent = css + '.tgpair__dim:not(#_):not(#_),.tgs:not(#_):not(#_) .tgs__dim,.tgp:not(#_):not(#_) .tgp__dim{background:rgba(9,17,31,.8)}.tgs:not(#_):not(#_) .tgs__card,.tgp:not(#_):not(#_) .tgp__card{border-radius:0;box-shadow:0 30px 80px rgba(9,17,31,.55)}.tgs:not(#_):not(#_) .tgs__card{background:linear-gradient(#15305e 60px,#fff 0)}.tgp:not(#_):not(#_) .tgp__card{background:linear-gradient(#f6f6f4 60px,#fff 0)}.tgs:not(#_):not(#_) .tgs__cta,.tgp:not(#_):not(#_) .tgp__cta{border-radius:0;font-weight:700;transition:background-color .16s,color .16s}.tgs:not(#_):not(#_) .tgs__cta{background:#204483;color:#fff}.tgp:not(#_):not(#_) .tgp__cta{background:#15305e;color:#fff}:is(.tgs:not(#_):not(#_) .tgs__cta,.tgp:not(#_):not(#_) .tgp__cta):hover{background:#0e2143;color:#fff}.tgs:not(#_):not(#_) .tgs__eyebrow,.tgp:not(#_):not(#_) .tgp__eyebrow{border-radius:0;color:#fff}.tgs:not(#_):not(#_) .tgs__eyebrow{background:#204483}.tgp:not(#_):not(#_) .tgp__eyebrow{background:#15305e}.tgs:not(#_):not(#_) .tgs__title,.tgp:not(#_):not(#_) .tgp__title{font-family:"TG Serif","TG Display","TG Text",sans-serif;font-weight:700;letter-spacing:-.055em}.tgs:not(#_):not(#_) .tgs__kicker,.tgp:not(#_):not(#_) .tgp__kicker{font-family:"TG Text",sans-serif;font-weight:600;letter-spacing:0}.tgs:not(#_):not(#_) .tgs__medal text,.tgp:not(#_):not(#_) .tgp__medal text{font-family:"TG Serif","TG Display",sans-serif;font-weight:700;letter-spacing:-.05em}.tgs:not(#_):not(#_) .tgs__ring,.tgp:not(#_):not(#_) .tgp__medal :is(path,rect){display:none}.tgs:not(#_):not(#_) .tgs__medal,.tgp:not(#_):not(#_) .tgp__medal{filter:none}.tgs:not(#_):not(#_) .tgs__medal::after,.tgp:not(#_):not(#_) .tgp__medal::after{display:none}.tgs:not(#_):not(#_) .tgs__x,.tgp:not(#_):not(#_) .tgp__x{border-radius:0;background:none}.tgs:not(#_):not(#_) .tgs__x{color:#fff}.tgp:not(#_):not(#_) .tgp__x{color:#15305e}.tgs:not(#_):not(#_) .tgs__x:hover{background:rgba(255,255,255,.18)}.tgp:not(#_):not(#_) .tgp__x:hover{background:rgba(21,48,94,.12)}.tgs:not(#_):not(#_) .tgs__hero{isolation:isolate;overflow:hidden;background:radial-gradient(115% 120% at 100% 0,#15305e 0,rgba(15,82,184,0) 62%),#15305e}.tgs:not(#_):not(#_) .tgs__p{z-index:auto}.tgs:not(#_):not(#_) .tgs__medal text{fill:#d0d6e0;transform:translateY(-3px)}.tgs:not(#_):not(#_) .tgs__p--1 .tgs__medal text{fill:#fff}.tgs:not(#_):not(#_) .tgs__p--1 .tgs__who{position:relative}.tgs:not(#_):not(#_) .tgs__p--1 .tgs__who::before{content:"";position:absolute;left:-600px;right:-600px;top:-7px;height:407px;background:linear-gradient(180deg,rgba(208,214,224,.5) 0 1px,#15305e 1px);z-index:-1}.tgs:not(#_):not(#_) .tgs__title em,.tgs:not(#_):not(#_) .tgs__kicker{color:#d0d6e0}.tgs:not(#_):not(#_) .tgs__who small,.tgs:not(#_):not(#_) .tgs__who .tgs__mk{color:#d3d9e2}.tgs:not(#_):not(#_) .tgs__who b,.tgs:not(#_):not(#_) .tgs__p--1 .tgs__who b{color:#fff;font-weight:700}.tgs:not(#_):not(#_) .tgs__band{background:#15305e;border-top:0}.tgs:not(#_):not(#_) .tgs__band b{color:#fff;font-family:"TG Serif","TG Display",sans-serif;font-weight:700}.tgs:not(#_):not(#_) .tgs__band b small{color:#fff;font-family:"TG Text",sans-serif;font-weight:700}.tgp:not(#_):not(#_) .tgp__hero{color:#111c30;isolation:isolate;overflow:hidden;background:radial-gradient(115% 120% at 100% 0,#fff 0,rgba(255,255,255,0) 62%),#f6f6f4}.tgp:not(#_):not(#_) .tgp__title{color:#111c30}.tgp:not(#_):not(#_) .tgp__kicker,.tgp:not(#_):not(#_) .tgp__title em,.tgp:not(#_):not(#_) .tgp__medal{color:#204483}.tgp:not(#_):not(#_) .tgp__medal text{fill:#204483;font-size:84px}.tgp:not(#_):not(#_) .tgp__stat,.tgp:not(#_):not(#_) .tgp__stat+.tgp__stat{border-radius:0;background:#f6f6f4}.tgp:not(#_):not(#_) .tgp__stat b{font-family:"TG Serif","TG Display",sans-serif;font-weight:700;color:#204483}.tgp:not(#_):not(#_) .tgp__stat+.tgp__stat b{color:#15305e}.tgp:not(#_):not(#_) .tgp__stat b small{font-family:"TG Text",sans-serif;font-weight:700}@media (max-width:640px){.tgs:not(#_):not(#_) .tgs__p--1 .tgs__who::before{top:-2px}}@media (max-width:1239px){.tgs.is-paired:not(#_):not(#_) .tgs__p--1 .tgs__who::before{top:-2px}}.tgsm:not(#_):not(#_),.tgm:not(#_):not(#_){border-radius:0;background:#15305e}.tgm:not(#_):not(#_){background:#204483}.tgsm:not(#_):not(#_) .tgsm__seal,.tgm:not(#_):not(#_) .tgm__seal{background:none;box-shadow:none;border-right:1px solid rgba(255,255,255,.34);color:#fff;font-family:"TG Serif","TG Display",sans-serif;font-weight:700}.tgsm:not(#_):not(#_) .tgsm__txt b i,.tgm:not(#_):not(#_) .tgm__txt b i{border-radius:0;background:#d0d6e0;color:#15305e}.tgsm:not(#_):not(#_) .tgsm__go,.tgm:not(#_):not(#_) .tgm__go{border-radius:0;background:#fff;color:#1a3a70}'; document.head.appendChild(st); }
  function seen() { set('sessionStorage', KEY + '_seen', '1'); }
  function expire(fn) {                              // 종료 시각을 정해 두면 열린 채로 넘길 때 스스로 닫는다(지금은 종료 시각 없음)
    var left = UNTIL - Date.now();
    if (left <= 0) { fn(); return; }
    if (left < 2147483647) setTimeout(fn, left);
  }

  function goResults(e) {
    if (!onHome) return;                         // 다른 쪽: 링크 그대로 index.html#final-results 로 이동
    e.preventDefault();
    var sec = document.getElementById('final-results');
    setTimeout(function () {
      sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      if (!sec.hasAttribute('tabindex')) sec.setAttribute('tabindex', '-1');
      try { sec.focus({ preventScroll: true }); } catch (err) {}
      if (history.replaceState) history.replaceState(null, '', '#final-results');
    }, reduce ? 0 : 140);
  }

  /* ---------- 작은 띠 ---------- */
  function openMini(done) {
    addCss();
    var bar = document.createElement('div');
    bar.className = 'tgm';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', '2026학년도 2학기 기말고사 결과 안내');
    bar.innerHTML = '<span class="tgm__seal" aria-hidden="true">100</span>' +
      '<span class="tgm__txt"><small>2026학년도 2학기 기말고사</small><b>영어 100점 <em>' + P100 + '명</em></b></span>' +
      '<a class="tgm__go" href="' + href + '">결과 보기</a>' +
      '<button type="button" class="tgm__x" aria-label="안내 닫기">×</button>';
    var sticky = document.querySelector('.tg-sticky');
    var off = (sticky && getComputedStyle(sticky).display !== 'none') ? sticky.offsetHeight : 0;
    bar.style.bottom = 'calc(' + (off + 18) + 'px + ' + (off ? '0px' : 'env(safe-area-inset-bottom)') + ')';
    document.body.appendChild(bar);
    seen();
    requestAnimationFrame(function () { requestAnimationFrame(function () { bar.classList.add('is-on'); }); });
    var gone = false;
    function rm(keep) { if (gone) return; gone = true; bar.classList.remove('is-on');   // keep = 결과 구획으로 옮긴 초점을 지킨다(R2 GPT 2)
      setTimeout(function () { var had = !keep && bar.contains(document.activeElement); if (bar.parentNode) bar.parentNode.removeChild(bar); done(); if (had) M.refocus(); }, reduce ? 0 : 300); }
    bar.querySelector('.tgm__x').addEventListener('click', function () { rm(); });
    bar.querySelector('.tgm__go').addEventListener('click', function (e) { goResults(e); if (onHome) rm(true); });
    expire(function () { rm(); });
  }

  /* ---------- 팝업 ---------- */
  function build() {
    var r = document.createElement('div');
    r.className = 'tgp';
    r.innerHTML =
      '<div class="tgp__dim" data-close></div>' +
      '<div class="tgp__card" role="dialog" aria-modal="true" aria-labelledby="tgp-title" aria-describedby="tgp-lead" tabindex="-1">' +
        '<div class="tgp__grab" aria-hidden="true"></div>' +
        '<div class="tgp__hero">' +
          '<button type="button" class="tgp__x" data-close aria-label="닫기">×</button>' +
          '<span class="tgp__frame" aria-hidden="true"></span>' +
          '<div class="tgp__medal" aria-hidden="true">' + medalSvg() + '</div>' +
          '<p class="tgp__kicker">Congratulations</p>' +
          '<p class="tgp__eyebrow">2026학년도 2학기 기말고사 결과</p>' +
          '<h2 class="tgp__title" id="tgp-title">영어 100점 <br><em>' + P100 + '명</em>이 나왔습니다</h2>' +
        '</div>' +
        '<div class="tgp__stats">' +
          '<div class="tgp__stat"><span>영어 90점 이상</span><b>' + OVER90 + '<small>명</small></b><em>100점 ' + P100 + '명 포함</em></div>' +
          '<div class="tgp__stat"><span>고등부 1등급</span><b>' + GRADE1 + '<small>명</small></b><em>이번 시험 기준</em></div>' +
        '</div>' +
        '<div class="tgp__body">' +
          '<p class="tgp__lead" id="tgp-lead">중1부터 고2까지 13개 학교, <br>학생 53명의 성적을 실었습니다.</p>' +
          '<a class="tgp__cta" href="' + href + '" data-go><span>학교별 결과 보기</span> <i aria-hidden="true">→</i></a>' +
          '<p class="tgp__fine">본원 수강생의 성적을 자체 집계한 결과입니다.</p>' +
        '</div>' +
        '<div class="tgp__foot">' +
          '<button type="button" data-week>7일간 보지 않기</button>' +
          '<button type="button" data-close>닫기</button>' +
        '</div>' +
      '</div>';
    r.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('[data-close],[data-week],[data-go]') : null;
      if (!el) return;
      if (el.hasAttribute('data-go')) { if (onHome) { goResults(e); M.closeAll('go'); } }
      else if (el.classList.contains('tgp__dim')) M.closeAll('esc');   // 바깥 어두운 곳 = Esc 와 같은 뜻
      else M.close('results', el.hasAttribute('data-week') ? 'week' : 'x');
    });
    return r;
  }
  function canKeep() { set('localStorage', KEY + '_t', '1'); var ok = get('localStorage', KEY + '_t') === '1'; try { localStorage.removeItem(KEY + '_t'); } catch (e) {} return ok; }
  function swipe(card) {                              // 휴대폰: 손잡이·머리를 아래로 끌어 닫기
    var y0 = null, dy = 0, h = 0;
    card.addEventListener('touchstart', function (e) {
      if (card.scrollTop > 0 || !e.target.closest('.tgp__grab,.tgp__hero')) { y0 = null; return; }
      y0 = e.touches[0].clientY; dy = 0; h = card.offsetHeight; card.style.transition = 'none';
    }, { passive: true });
    card.addEventListener('touchmove', function (e) {
      if (y0 === null) return;
      dy = Math.max(0, e.touches[0].clientY - y0);
      card.style.transform = 'translateY(' + dy + 'px)';
    }, { passive: true });
    card.addEventListener('touchend', function () {
      if (y0 === null) return;
      y0 = null; card.style.transition = '';
      if (dy > Math.min(120, h * 0.22)) M.closeAll('esc'); else card.style.transform = '';
    });
  }
  var P = {
    id: 'results', order: 2, mini: MINI, card: '.tgp__card',
    fresh: function () { return !resting() && (SET || !get('sessionStorage', KEY + '_seen')); },
    ok: function () { return Date.now() < UNTIL && !HASH.test(location.hash); },
    make: function () { addCss(); var r = build(); if (!canKeep()) { var wk = r.querySelector('[data-week]'); if (wk) wk.parentNode.removeChild(wk); } return r; },
    opened: function (root, card, paired) { seen(); expire(function () { M.close('results', 'x'); }); if (mobile && !paired) swipe(card); },
    closed: function (mode) {
      if (mode !== 'week' && mode !== 'day') return;
      var t = new Date(); t.setHours(24, 0, 0, 0); t = t.getTime() + (mode === 'week' ? 6 * 864e5 : 0);
      if (t > +(get('localStorage', KEY + '_rest') || 0)) set('localStorage', KEY + '_rest', String(t));
    },
    live: function () { return Date.now() < UNTIL; },
    openMini: openMini, seen: seen
  };
  M.add(P);
})();
