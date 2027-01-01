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
/* 탑그래머 2027학년도 수능 영어 팝업 v1 — apply.py 가 학생 값·기간·CSS 를 채워 suneung-popup.js 로 낸다.
   기간: 2026-11-20 00:00 KST ~ 별도 지시까지(2026-11-30 박사님) · 한 방문(세션)에 한 번 · «7일간 보지 않기»=7일째 자정까지 · 결과 팝업(results-popup.js)과 키를 나눈다
   2026-11-20 박사님 «팝업창은 2개 모두 띄어주세요» → 결과 팝업과 함께 뜬다(2026-11-30부터 휴대폰에서도 함께). 잠금·키보드·초점은 공용 관리자(popup_mgr.js · window.__tgPopMgr)가 맡는다.
   구글 검색에서 휴대폰으로 들어온 첫 화면·검색 로봇은 본문을 가리지 않는 작은 띠(결과 팝업과 같은 정책) */
(function () {
  'use strict';
  var START = new Date('2026-11-20T00:00:00+09:00').getTime();
  var UNTIL = Infinity;   // 자동 종료 없음 — 2026-11-30 박사님 «따로 이야기 하기 전까지 계속해서 뜨게». 끝낼 때만 날짜를 다시 넣는다
  var KEY = 'tg_pop_2027_suneung';
  var S = [{"school": "백양고", "grade": 3, "surname": "문", "score": 100}, {"school": "서정고", "grade": 3, "surname": "권", "score": 97}, {"school": "서정고", "grade": 3, "surname": "윤", "score": 94}];                            // [{school, grade, surname, score}] — 첫 줄이 만점(가운데 형광 메달)
  var now = Date.now();
  if (now < START || now >= UNTIL) return;
  var HASH = /^#(proof|exam-results|suneung-results|final-results|student-stories|review-[a-z0-9]+|student-case-[a-z0-9]+)$/;   // 첫 화면 결과 구획으로 바로 들어온 사람에게는 띄우지 않는다
  if (HASH.test(location.hash)) return;
  function get(store, k) { try { return window[store].getItem(k); } catch (e) { return null; } }
  function set(store, k, v) { try { window[store].setItem(k, v); } catch (e) {} }
  var SET = !!(window.__tgPopSet && window.__tgPopSet.on);   // 첫 쪽에서 합격 팝업과 한 묶음으로 뜨는 때(2027-01-01) — 첫 쪽을 열 때마다 함께
  // 쉬는 표지: 지금부터 누르는 것은 _rest 에 적고 어디서나 지킨다. 묶음이 생기기 전에 누른 것(_hide)은 다른 쪽에서만 지킨다.
  function resting() { return Math.max(+(get('localStorage', KEY + '_rest') || 0), SET ? 0 : +(get('localStorage', KEY + '_hide') || 0)) > Date.now(); }
  if (resting()) return;
  if (!SET) {
    if (get('sessionStorage', KEY + '_seen')) return;
    set('sessionStorage', KEY + '_t', '1');            // 저장이 안 되는 브라우저면 쪽마다 다시 뜨므로 자동 노출을 끈다
    if (get('sessionStorage', KEY + '_t') !== '1') return;
    try { sessionStorage.removeItem(KEY + '_t'); } catch (e) {}
  }
  var M = window.__tgPopMgr;
  if (!M) return;
  var mq = function (q) { return !!(window.matchMedia && matchMedia(q).matches); };
  var reduce = mq('(prefers-reduced-motion: reduce)');
  var mobile = mq('(max-width: 640px)');
  var fromGoogle = /^https?:\/\/([a-z0-9-]+\.)*google\./i.test(document.referrer || '');
  var isBot = /Googlebot|Google-InspectionTool|AdsBot-Google|bingbot|Yeti|Daumoa|DuckDuckBot|Applebot|YandexBot|Baiduspider|crawler|spider|slurp/i.test(navigator.userAgent || '');
  var phone = mobile || mq('(max-width: 960px) and (max-height: 500px)');   // 가로로 눕힌 휴대폰도 휴대폰(2026-11-30 R1 GPT) — 크기로만 가른다(터치 개수 값은 엔진마다 다름)
  var MINI = phone && (fromGoogle || isBot);

  var css = ".tgs{--neon:#ffc7b3;--ink:#12224A;--silver:#E3ECFF;position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:24px;font-family:inherit;-webkit-font-smoothing:antialiased}.tgs__dim{position:absolute;inset:0;background:rgba(18,34,74,.62);opacity:0;transition:opacity .2s ease}.tgs__card{position:relative;width:min(600px,100%);max-height:calc(100vh - 48px);overflow:auto;overscroll-behavior:contain;background:#fff;border-radius:28px;box-shadow:0 0 0 1.5px rgba(255,181,157,.85),0 2px 8px rgba(0,0,0,.25),0 40px 100px rgba(0,0,0,.55);opacity:0;transform:translateY(24px) scale(.96);transition:opacity .22s cubic-bezier(.4,0,1,1),transform .22s cubic-bezier(.4,0,1,1);outline:none}.tgs.is-on .tgs__dim{opacity:1;transition:opacity .3s ease}.tgs.is-on .tgs__card{opacity:1;transform:none;transition:opacity .38s cubic-bezier(.2,.8,.2,1),transform .38s cubic-bezier(.2,.8,.2,1)}.tgs__hero{position:relative;overflow:hidden;padding:38px 40px 30px;text-align:center;color:#fff;background:radial-gradient(46% 34% at 50% 68%,rgba(150,185,255,.24),rgba(150,185,255,0) 70%),linear-gradient(170deg,#2459EA 0%,#1740B9 52%,#12308F 100%)}.tgs__hero:before{content:\"\";position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(rgba(255,255,255,.06) 1px,transparent 1.5px);background-size:24px 24px;-webkit-mask-image:linear-gradient(180deg,#000,transparent 75%);mask-image:linear-gradient(180deg,#000,transparent 75%)}.tgs__frame{position:absolute!important;inset:14px;border:1px solid rgba(255,255,255,.13);border-radius:18px;pointer-events:none}.tgs__frame:before,.tgs__frame:after{content:\"\";position:absolute;width:22px;height:22px;border:2px solid var(--neon)}.tgs__frame:before{top:-2px;left:-2px;border-right:0;border-bottom:0;border-radius:18px 0 0 0}.tgs__frame:after{bottom:-2px;right:-2px;border-left:0;border-top:0;border-radius:0 0 18px 0}.tgs__hero:after{content:\"\";position:absolute;left:0;right:0;bottom:0;height:4px;background:var(--neon)}.tgs__hero>*{position:relative}.tgs__x{position:absolute!important;z-index:3;top:18px;right:18px;width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:#F1F6FF;font-family:inherit;font-size:30px;line-height:44px;font-weight:300;cursor:pointer;transition:background .2s,color .2s}.tgs__x:hover,.tgs__x:focus-visible{background:rgba(255,255,255,.12);color:var(--neon);outline:none}.tgs__x:focus-visible{outline:2px solid var(--neon);outline-offset:2px}.tgs__kicker{font:italic 400 18px/1.3 Georgia,\"Times New Roman\",serif;color:var(--neon);letter-spacing:.01em;margin:0 0 14px}.tgs__eyebrow{display:inline-flex;align-items:center;gap:12px;font-size:15px;font-weight:600;color:#DCE7FF;letter-spacing:.03em;margin:0 0 12px}.tgs__eyebrow:before,.tgs__eyebrow:after{content:\"\";width:24px;height:2px;border-radius:2px;background:var(--neon)}.tgs__eyebrow i{font-style:normal;font-size:13.5px;font-weight:700;color:var(--ink);background:#DCE7FF;border-radius:6px;padding:2px 7px;letter-spacing:0}.tgs__title{margin:0;font-size:46px;line-height:1.16;font-weight:800;letter-spacing:-.03em;color:#fff;word-break:keep-all}.tgs__title em{font-style:normal;color:var(--neon)}.tgs__podium{list-style:none;margin:26px auto 0;padding:0;max-width:470px;display:grid;grid-template-columns:1fr 1.3fr 1fr;grid-template-rows:auto auto;column-gap:10px;row-gap:0}.tgs__p{display:grid;grid-row:span 2;grid-template-rows:subgrid;justify-items:center;min-width:0;opacity:0;transform:translateY(14px) scale(.94);transition:opacity .45s ease,transform .6s cubic-bezier(.2,.8,.2,1)}.tgs.is-on .tgs__p{opacity:1;transform:none}.tgs__p--1{order:2}.tgs__p--2{order:1}.tgs__p--3{order:3}.tgs.is-on .tgs__p--1{transition-delay:.14s}.tgs.is-on .tgs__p--2,.tgs.is-on .tgs__p--3{transition-delay:.3s}.tgs__medal{position:relative;align-self:end;width:100%;max-width:112px;filter:drop-shadow(0 10px 16px rgba(0,0,0,.38))}.tgs__medal svg{display:block;width:100%;height:auto;overflow:visible}.tgs__p--1 .tgs__medal{max-width:156px;filter:drop-shadow(0 12px 20px rgba(0,0,0,.4))}.tgs__p--1 .tgs__medal:after{content:\"\";position:absolute;left:50%;top:50%;width:52%;height:52%;transform:translate(-50%,-50%);border-radius:50%;pointer-events:none;background:linear-gradient(115deg,transparent 38%,rgba(255,255,255,.85) 50%,transparent 62%) no-repeat;background-size:260% 100%;background-position:130% 0;animation:tgsShine 1.5s .9s cubic-bezier(.3,.6,.3,1) 1}@keyframes tgsShine{to{background-position:-40% 0}}.tgs__who{align-self:start;margin-top:8px;text-align:center;line-height:1.3;white-space:nowrap}.tgs__who small{display:block;font-size:14px;font-weight:500;color:#DCE7FF;letter-spacing:.01em}.tgs__who b{display:block;font-size:19px;font-weight:800;color:#fff;letter-spacing:.02em;margin-top:2px}.tgs__p--1 .tgs__who small{font-size:15px;color:#F1F6FF}.tgs__p--1 .tgs__who b{font-size:23px;color:var(--neon)}.tgs__who--sr{margin:0;height:0;overflow:hidden}.tgs--agg .tgs__podium{grid-template-rows:auto;align-items:end;margin-top:28px;max-width:500px}.tgs--agg .tgs__p{display:flex;flex-direction:column;align-items:center;grid-row:auto}.tgs--agg .tgs__medal{max-width:128px}.tgs--agg .tgs__p--1 .tgs__medal{max-width:176px}.tgs__mk{font-size:max(13.5px,.8em);font-weight:600;letter-spacing:.08em;margin-left:1px;vertical-align:.06em}.tgs__sr{position:absolute!important;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}.tgs__band{display:flex;align-items:center;justify-content:center;gap:18px;padding:22px 30px;background:#fff;border-bottom:1px solid #E8F1FF}.tgs__band b{flex:0 0 auto;font-size:32px;line-height:1.05;font-weight:900;color:var(--ink);letter-spacing:-.03em;padding:0 6px;background:linear-gradient(180deg,transparent 64%,var(--neon) 64%,var(--neon) 90%,transparent 90%)}.tgs__band b small{font-size:16px;font-weight:800;margin-left:3px;letter-spacing:-.01em}.tgs__band p{margin:0;font-size:17px;line-height:1.45;font-weight:600;color:#1B2C55;word-break:keep-all;text-align:left}.tgs__band p strong{font-weight:800;color:var(--ink)}.tgs__body{padding:20px 34px 18px;text-align:center;background:linear-gradient(180deg,#fff,#F4F8FF)}.tgs__cta{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:64px;border:0;border-radius:16px;cursor:pointer;background:linear-gradient(180deg,#ffc7b3 0%,#ffc7b3 100%);color:var(--ink);font:inherit;font-size:19px;font-weight:800;text-decoration:none;letter-spacing:-.01em;box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 0 0 1px rgba(18,34,74,.12),0 1px 2px rgba(18,34,74,.18),0 10px 18px -8px rgba(255,140,110,.55);transition:transform .15s,box-shadow .15s;animation:tgsPulse 2.4s 3.6s ease-in-out 2}.tgs__cta:before{content:\"\";position:absolute;top:0;bottom:0;left:-60%;width:40%;transform:skewX(-20deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent);animation:tgsSweep 3s 2.4s ease-in-out 1}@keyframes tgsSweep{0%{left:-60%}35%,100%{left:130%}}@keyframes tgsPulse{0%,100%{box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 0 0 1px rgba(18,34,74,.12),0 1px 2px rgba(18,34,74,.18),0 10px 18px -8px rgba(255,140,110,.55)}50%{box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 0 0 1px rgba(18,34,74,.12),0 1px 2px rgba(18,34,74,.18),0 10px 18px -8px rgba(255,140,110,.55),0 0 0 6px rgba(255,181,157,.38)}}.tgs__cta:hover{transform:translateY(-1px)}.tgs__cta:active{transform:none}.tgs__cta:focus-visible{outline:3px solid var(--ink);outline-offset:3px}.tgs__cta i{font-style:normal;position:relative}.tgs__cta span{position:relative}.tgs__sub{display:inline-flex;align-items:center;gap:6px;min-height:44px;margin-top:6px;padding:0 8px;font-size:15px;font-weight:700;color:var(--ink);text-decoration:none;border-radius:8px}.tgs__subt{text-decoration:underline;text-decoration-color:#F5BF00;text-decoration-thickness:3px;text-underline-offset:6px}.tgs__sub:hover{background:#FFF6D2}.tgs__sub:focus-visible{outline:3px solid var(--ink);outline-offset:2px}.tgs__fine{margin:6px 0 0;font-size:14px;line-height:1.5;color:#44547B;word-break:keep-all}.tgs__foot{position:sticky;bottom:0;display:flex;border-top:1px solid #D3E0F6;background:#FBFCFF}.tgs__foot button{flex:1;min-height:56px;border:0;background:transparent;font:inherit;font-size:15px;font-weight:500;color:#44547B;cursor:pointer}.tgs__foot button+button{border-left:1px solid #D3E0F6;color:var(--ink);font-weight:700}.tgs__foot button:hover{background:#F4F8FF}.tgs__foot button:focus-visible{outline:3px solid var(--ink);outline-offset:-3px}@media (min-width:641px){.tgs__grab{display:none}.tgs__dim{-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}}@media (max-width:640px){.tgs--agg .tgs__medal{max-width:104px}.tgs--agg .tgs__p--1 .tgs__medal{max-width:140px}.tgs--agg .tgs__podium{margin-top:20px}.tgs{align-items:flex-end;padding:0}.tgs__card{width:100%;max-height:90vh;max-height:min(90dvh,760px);border-radius:26px 26px 0 0;opacity:1;transform:translateY(100%);padding-bottom:env(safe-area-inset-bottom);box-shadow:0 0 0 1.5px rgba(255,181,157,.85),0 -12px 36px rgba(0,0,0,.35);transition:transform .26s cubic-bezier(.4,0,1,1)}.tgs.is-on .tgs__card{transition:transform .4s cubic-bezier(.22,1,.36,1)}.tgs__grab{position:absolute;z-index:3;top:0;left:50%;width:120px;height:26px;margin-left:-60px;display:flex;justify-content:center;padding-top:9px;touch-action:none}.tgs__grab:before{content:\"\";width:44px;height:4px;border-radius:4px;background:var(--neon)}.tgs__hero{padding:38px 16px 22px}.tgs__frame{inset:20px 10px 10px}.tgs__x{top:24px;right:14px}.tgs__kicker{display:none}.tgs__eyebrow{font-size:14px;margin-bottom:10px;gap:9px}.tgs__eyebrow i{font-size:13px}.tgs__title{font-size:31px}.tgs__podium{margin-top:18px;gap:4px;grid-template-columns:1fr 1.25fr 1fr}.tgs__medal{max-width:96px}.tgs__p--1 .tgs__medal{max-width:124px}.tgs__who small{font-size:13px}.tgs__who b{font-size:17px}.tgs__p--1 .tgs__who small{font-size:13.5px}.tgs__p--1 .tgs__who b{font-size:20px}.tgs__band{gap:12px;padding:14px 18px}.tgs__band b{font-size:26px}.tgs__band b small{font-size:14px}.tgs__band p{font-size:15.5px}.tgs__body{padding:16px 18px 12px}.tgs__cta{min-height:56px;font-size:18px}.tgs__sub{font-size:14.5px;margin-top:4px}.tgs__fine{font-size:13.5px;margin-top:2px}.tgs__foot button{min-height:52px;font-size:15px}}@media (max-width:380px){.tgs__eyebrow:before,.tgs__eyebrow:after{display:none}.tgs__who small{font-size:13px;letter-spacing:-.02em}}@media (min-width:641px) and (max-height:860px){.tgs--agg .tgs__p--1 .tgs__medal{max-width:150px}.tgs--agg .tgs__medal{max-width:112px}.tgs__hero{padding:30px 40px 24px}.tgs__kicker{display:none}.tgs__title{font-size:40px}.tgs__podium{margin-top:20px}.tgs__p--1 .tgs__medal{max-width:136px}.tgs__medal{max-width:100px}.tgs__band{padding:14px 30px}.tgs__band b{font-size:30px}.tgs__body{padding:14px 34px 10px}.tgs__cta{min-height:58px}.tgs__foot button{min-height:50px}}@media (min-width:641px) and (max-height:720px){.tgs--agg .tgs__p--1 .tgs__medal{max-width:136px}.tgs--agg .tgs__medal{max-width:104px}.tgs__hero{padding:22px 40px 18px}.tgs__title{font-size:32px}.tgs__title br{display:none}.tgs__eyebrow{margin-bottom:8px}.tgs__podium{margin-top:12px}.tgs__body{padding:12px 34px 10px}.tgs__p--1 .tgs__medal{max-width:124px}.tgs__medal{max-width:94px}.tgs__who b{font-size:17px}.tgs__p--1 .tgs__who b{font-size:19px}.tgs__band{padding:12px 30px}.tgs__band b{font-size:28px}.tgs__band p{font-size:16px}.tgs__cta{min-height:52px;font-size:18px}.tgs__sub{min-height:40px}}@media (min-width:641px) and (max-height:600px){.tgs--agg .tgs__p--1 .tgs__medal{max-width:116px}.tgs--agg .tgs__medal{max-width:88px}.tgs__hero{padding:20px 40px 16px}.tgs__title{font-size:28px}.tgs__p--1 .tgs__medal{max-width:104px}.tgs__medal{max-width:80px}.tgs__podium{margin-top:10px}.tgs__band{padding:10px 30px}.tgs__body{padding:10px 34px 8px}.tgs__cta{min-height:50px}.tgs__fine{margin-top:2px}.tgs__foot button{min-height:46px}}@media (max-width:640px) and (max-height:760px){.tgs--agg .tgs__medal{max-width:92px}.tgs--agg .tgs__p--1 .tgs__medal{max-width:120px}.tgs__hero{padding:34px 14px 16px}.tgs__title{font-size:27px}.tgs__eyebrow{margin-bottom:8px}.tgs__podium{margin-top:14px}.tgs__medal{max-width:82px}.tgs__p--1 .tgs__medal{max-width:106px}.tgs__who b{font-size:16px}.tgs__p--1 .tgs__who b{font-size:18px}.tgs__band{padding:8px 16px}.tgs__band b{font-size:24px}.tgs__band p{font-size:14.5px}.tgs__body{padding:10px 18px 6px}.tgs__cta{min-height:50px;font-size:17px}.tgs__sub{min-height:36px;margin-top:2px}.tgs__fine{font-size:13px;line-height:1.4}.tgs__foot button{min-height:48px}}@media (max-width:640px) and (max-height:620px){.tgs--agg .tgs__medal{max-width:76px}.tgs--agg .tgs__p--1 .tgs__medal{max-width:98px}.tgs__card{max-height:96vh;max-height:96dvh}.tgs__medal{max-width:68px}.tgs__p--1 .tgs__medal{max-width:88px}.tgs__title{font-size:24px}.tgs__who{margin-top:4px}}.tgsm{position:fixed;left:12px;right:12px;z-index:9000;display:flex;align-items:center;gap:12px;padding:12px 2px 12px 14px;border-radius:18px;border:1.5px solid #ffc7b3;background:linear-gradient(170deg,#2459EA,#1740B9 55%,#12308F);color:#fff;box-shadow:0 0 22px rgba(255,181,157,.28),0 16px 36px rgba(0,0,0,.4);font-family:inherit;opacity:0;transform:translateY(16px);transition:opacity .3s,transform .3s cubic-bezier(.2,.8,.2,1)}.tgsm.is-on{opacity:1;transform:none}.tgsm__seal{flex:0 0 auto;width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;color:#ffc7b3;background:#12224A;box-shadow:inset 0 0 0 1.5px #D6E2FF}.tgsm__txt{flex:1;min-width:0;line-height:1.3}.tgsm__txt small{display:block;font-size:13px;font-weight:500;color:#DCE7FF}.tgsm__txt b{display:flex;flex-wrap:wrap;align-items:center;column-gap:6px;row-gap:2px;font-size:17px;font-weight:800;letter-spacing:-.01em}.tgsm__txt b i{font-style:normal;font-size:13px;font-weight:700;color:#12224A;background:#DCE7FF;border-radius:5px;padding:1px 5px}.tgsm__go:focus-visible,.tgsm__x:focus-visible{outline:2px solid #ffc7b3;outline-offset:2px}@media (max-width:400px){.tgsm__seal{display:none}.tgsm{padding-left:16px}}.tgsm__go{flex:0 0 auto;min-height:44px;display:flex;align-items:center;padding:0 15px;border:0;border-radius:12px;font:inherit;font-size:15px;font-weight:800;color:#12224A;cursor:pointer;background:linear-gradient(180deg,#ffc7b3,#ffc7b3);box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 6px 14px -6px rgba(255,140,110,.6)}.tgsm__x{flex:0 0 auto;width:40px;height:44px;border:0;background:transparent;color:#F1F6FF;font-family:inherit;font-size:26px;line-height:44px;font-weight:300;cursor:pointer}@media (prefers-reduced-motion:reduce){.tgs__dim,.tgs__card,.tgs__p,.tgsm{transition:none!important}.tgs__p{opacity:1!important;transform:none!important}.tgs__medal:after,.tgs__cta,.tgs__cta:before{animation:none!important}}@media (min-width:641px){.tgsm{left:auto;right:24px;bottom:24px;width:min(460px,calc(100% - 48px))}}.tgsm{box-shadow:0 16px 36px rgba(0,0,0,.4)}@media (hover:none){.tgs__foot button:hover{background:transparent}}.tgs__card{box-shadow:0 0 0 1.5px #D6E2FF,0 2px 8px rgba(0,0,0,.25),0 40px 100px rgba(0,0,0,.55)}@media (max-width:640px){.tgs__card{box-shadow:0 0 0 1.5px #D6E2FF,0 -12px 36px rgba(0,0,0,.35)}}.tgs__fine{text-wrap:balance}.tgs__cta+.tgs__fine{margin-top:12px}@media (max-width:640px),(max-height:720px){.tgs__cta+.tgs__fine{margin-top:10px}}.tgs__card{background:radial-gradient(60% 34% at 0 58%,rgba(58,112,255,.26),transparent 70%),#0b1742;border-radius:32px;box-shadow:0 0 0 1px rgba(255,255,255,.16),0 40px 110px rgba(0,0,0,.6)}\n.tgs__hero{padding:44px 40px 30px;background:radial-gradient(70% 60% at 100% 0,rgba(58,112,255,.75),transparent 72%)}\n.tgs__hero:before,.tgs__hero:after,.tgs__frame{display:none}\n.tgs__kicker{font:800 16px/1.3 \"TG Display\",\"TG Text\",sans-serif;letter-spacing:0;color:#ffc7b3;margin-bottom:8px}\n.tgs__eyebrow{margin-bottom:14px;font-weight:600;letter-spacing:-.02em;color:#cfdcff}.tgs__eyebrow:before,.tgs__eyebrow:after{display:none}\n.tgs__eyebrow i{font-size:14px;border-radius:99px;padding:3px 10px;background:#ffc7b3;color:#12224a}\n.tgs__title{font:800 52px/1.14 \"TG Display\",\"TG Text\",sans-serif;letter-spacing:-.035em}\n.tgs__podium,.tgs--agg .tgs__podium{max-width:500px;margin-top:30px;column-gap:0;grid-template-columns:1fr 1.5fr 1fr}\n.tgs__medal,.tgs__p--1 .tgs__medal{filter:none;max-width:104px}.tgs__p--1 .tgs__medal{max-width:206px}.tgs__p--1 .tgs__medal:after{display:none}\n.tgs__medal text{font-family:\"TG Display\",\"TG Text\",sans-serif;font-weight:800}\n.tgs__ring{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .9s .55s cubic-bezier(.4,.1,.2,1)}.tgs.is-on .tgs__ring{stroke-dashoffset:0}\n.tgs__who{margin-top:10px}.tgs__who small,.tgs__p--1 .tgs__who small{font-size:14.5px;color:#cfdcff}.tgs__who b,.tgs__p--1 .tgs__who b{font-family:\"TG Display\",\"TG Text\",sans-serif;color:#fff}.tgs__p--1 .tgs__who b{font-size:25px;color:#ffc7b3}\n.tgs__mk{font-family:\"TG Text\",sans-serif}\n.tgs__band{margin:0 32px;padding:22px 0;border:0;border-top:1px solid rgba(255,255,255,.18);background:none;gap:22px}\n.tgs__band b{padding:0;background:none;color:#ffc7b3;font:800 38px/1.05 \"TG Display\",\"TG Text\",sans-serif;letter-spacing:-.045em}.tgs__band b small{font-size:17px;color:#fff}\n.tgs__band p{font-size:16px;font-weight:500;color:#d5def7}.tgs__band p strong{color:#fff}\n.tgs__body{padding:6px 32px 22px;background:none}\n.tgs__cta{border-radius:99px;background:#ffc7b3;color:#12224a;box-shadow:none;animation:none}.tgs__cta:before{display:none}.tgs__cta:hover{background:#ffe778}.tgs__cta:focus-visible{outline-color:#fff}\n.tgs__fine{font-size:14px;color:#b9c7ee}\n.tgs__foot{background:#0b1742;border-top:1px solid rgba(255,255,255,.14)}.tgs__foot button{color:#cfdcff}.tgs__foot button+button{border-left-color:rgba(255,255,255,.14);color:#fff}.tgs__foot button:hover{background:rgba(255,255,255,.07)}.tgs__foot button:focus-visible{outline-color:#ffc7b3}\n@media (min-width:641px) and (max-height:860px){.tgs__hero{padding:32px 40px 24px}.tgs__title{font-size:44px}.tgs__podium,.tgs--agg .tgs__podium{margin-top:22px}.tgs__medal{max-width:88px}.tgs__p--1 .tgs__medal{max-width:172px}.tgs__band{padding:16px 0}.tgs__band b{font-size:33px}.tgs__body{padding:4px 32px 14px}}\n@media (min-width:641px) and (max-height:720px){.tgs__hero{padding:24px 40px 16px}.tgs__title{font-size:34px}.tgs__podium,.tgs--agg .tgs__podium{margin-top:14px}.tgs__medal{max-width:74px}.tgs__p--1 .tgs__medal{max-width:142px}.tgs__who{margin-top:5px}.tgs__p--1 .tgs__who b{font-size:20px}.tgs__band{padding:12px 0}.tgs__band b{font-size:28px}.tgs__band p{font-size:15px}}\n@media (min-width:641px) and (max-height:600px){.tgs__hero{padding:18px 40px 12px}.tgs__title{font-size:29px}.tgs__podium,.tgs--agg .tgs__podium{margin-top:8px}.tgs__p--1 .tgs__medal{max-width:116px}.tgs__medal{max-width:62px}}\n@media (max-width:640px){.tgs__card{border-radius:28px 28px 0 0}.tgs__hero{padding:40px 16px 20px}.tgs__title{font-size:36px}.tgs__podium,.tgs--agg .tgs__podium{margin-top:20px}.tgs__medal{max-width:82px}.tgs__p--1 .tgs__medal{max-width:164px}.tgs__band{margin:0 20px;padding:16px 0;gap:14px}.tgs__band b{font-size:30px}.tgs__band b small{font-size:15px}.tgs__band p{font-size:15px}.tgs__body{padding:2px 20px 14px}.tgs__grab:before{background:rgba(255,255,255,.4)}}\n@media (max-width:640px) and (max-height:760px){.tgs__hero{padding:34px 14px 14px}.tgs__title{font-size:30px}.tgs__p--1 .tgs__medal{max-width:134px}.tgs__medal{max-width:68px}.tgs__podium,.tgs--agg .tgs__podium{margin-top:12px}.tgs__band{padding:10px 0}}\n.tgpair__dim{background:rgba(8,13,36,.72)}\n@media (max-width:1239px){.tgpair .tgs__card{border-radius:26px;box-shadow:0 0 0 1px rgba(255,255,255,.2),0 20px 50px rgba(0,0,0,.5)}\n.tgpair .tgs__hero{padding:15px 12px 10px}.tgpair .tgs__eyebrow{font-size:14px;margin-bottom:4px}.tgpair .tgs__title{font-size:26.5px;letter-spacing:-.035em}\n.tgpair .tgs__podium{margin-top:6px;gap:0;max-width:330px;grid-template-columns:1fr 1.45fr 1fr}.tgpair .tgs__p .tgs__medal{max-width:60px}.tgpair .tgs__p--1 .tgs__medal{max-width:124px}\n.tgpair .tgs__who{margin-top:1px}.tgpair .tgs__who small,.tgpair .tgs__p--1 .tgs__who small{font-size:14px}.tgpair .tgs__who b{font-size:16px}.tgpair .tgs__p--1 .tgs__who b{font-size:18px}\n.tgpair .tgs__band{margin:0 16px;padding:8px 0;gap:12px}.tgpair .tgs__band b{padding:0;font-size:25px}.tgpair .tgs__band b small{font-size:14px}.tgpair .tgs__band p{font-size:14px;line-height:1.38;letter-spacing:-.025em}\n.tgpair .tgs__body{padding:0 16px 6px}.tgpair .tgs__cta{min-height:46px;font-size:16.5px;border-radius:99px}.tgpair .tgs__fine,.tgpair .tgs__cta+.tgs__fine{font-size:14px;letter-spacing:-.035em;margin-top:6px}.tgpair .tgs__foot button{font-size:14.5px}}\n@media (max-width:350px){.tgpair .tgs__title{font-size:23px}.tgpair .tgs__band{margin:0 12px;gap:8px}.tgpair .tgs__band b{font-size:20px}.tgpair .tgs__band p{letter-spacing:-.045em}.tgpair .tgs__who small{white-space:normal}}\n.tgsm{border:1px solid rgba(255,255,255,.2);border-radius:22px;background:radial-gradient(80% 140% at 100% 0,rgba(58,112,255,.7),transparent 70%),#0b1742}.tgsm__seal{background:none;box-shadow:inset 0 0 0 2.5px #f0452f;color:#fff;font-family:\"TG Display\",\"TG Text\",sans-serif}\n.tgsm__txt small{font-size:14px}.tgsm__txt b i{background:#ffc7b3;border-radius:99px;padding:1px 8px}.tgsm__go{border-radius:99px;background:#ffc7b3;box-shadow:none}\n@media (prefers-reduced-motion:reduce){.tgs__ring{transition:none;stroke-dashoffset:0}}\n@media (max-width:374px){.tgpair .tgs__podium{grid-template-columns:1fr 1.12fr 1fr}.tgpair .tgs__who small,.tgpair .tgs__p--1 .tgs__who small{letter-spacing:-.06em}}.tgs:not(#_),.tgsm:not(#_){--k:#0e1b3d;--k2:#3b4868;--k3:#566283;--b:#1b3fdc;--ln:rgba(14,27,61,.17);--p:40px;--x:56px;--t:0px;--m:22px;--ring:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 110' preserveAspectRatio='none'%3E%3Cpath d='M160 7C90 0 8 2 7 48C6 90 62 106 125 103C196 101 240 86 234 46C229 10 165 3 96 12' fill='none' stroke='%23e8452f' stroke-width='4.2' stroke-linecap='round' vector-effect='non-scaling-stroke'/%3E%3C/svg%3E\");--ring-s:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 110' preserveAspectRatio='none'%3E%3Cpath d='M160 7C90 0 8 2 7 48C6 90 62 106 125 103C196 101 240 86 234 46C229 10 165 3 96 12' fill='none' stroke='%23e8452f' stroke-width='3' stroke-linecap='round' vector-effect='non-scaling-stroke'/%3E%3C/svg%3E\");--ring-xs:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 110' preserveAspectRatio='none'%3E%3Cpath d='M160 7C90 0 8 2 7 48C6 90 62 106 125 103C196 101 240 86 234 46C229 10 165 3 96 12' fill='none' stroke='%23e8452f' stroke-width='2' stroke-linecap='round' vector-effect='non-scaling-stroke'/%3E%3C/svg%3E\");--hl:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 40' preserveAspectRatio='none'%3E%3Cpath d='M2 9C60 5 182 7 238 3L239 32C172 37 68 33 1 37Z' fill='%23ffc7b3'/%3E%3C/svg%3E\")}.tgs:not(#_) .tgs__dim,.tgpair__dim:not(#_){background:rgba(14,27,61,.96);-webkit-backdrop-filter:none;backdrop-filter:none}.tgs:not(#_) .tgs__card{background:#fff;border-radius:0;box-shadow:none;color:var(--k)}.tgs:not(#_) .tgs__grab:before{border-radius:0;background:rgba(14,27,61,.3)}.tgs:not(#_) .tgs__hero{padding-top:calc(var(--t) + var(--x) + var(--m));padding-left:var(--p);padding-right:var(--p);background:#fff;color:var(--k);text-align:left}.tgs:not(#_) .tgs__hero:before,.tgs:not(#_) .tgs__hero:after,.tgs:not(#_) .tgs__frame{display:none}.tgs:not(#_) .tgs__eyebrow{position:absolute;left:0;right:0;top:var(--t);align-items:center;gap:10px;box-sizing:border-box;height:var(--x);margin:0;padding:0 calc(var(--x) + 10px) 0 var(--p);border-bottom:2px solid var(--k);font-size:15px;font-weight:700;line-height:1.3;letter-spacing:-.01em;color:var(--k)}.tgs:not(#_) .tgs__eyebrow:before,.tgs:not(#_) .tgs__eyebrow:after{display:none}.tgs:not(#_) .tgs__eyebrow i{padding:2px 7px 1px;border:1.5px solid var(--k);border-radius:0;background:none;font-size:14px;font-weight:700;line-height:1.3;letter-spacing:-.01em;color:var(--k)}.tgs:not(#_) .tgs__x{top:var(--t);right:0;width:var(--x);height:var(--x);border-radius:0;background:var(--k);color:#fff;font-size:32px;font-weight:400;line-height:var(--x);transition:background .15s}.tgs:not(#_) .tgs__x:hover,.tgs:not(#_) .tgs__x:focus-visible{background:var(--b);color:#fff}.tgs:not(#_) .tgs__x:focus-visible{outline:2px solid #fff;outline-offset:-6px}.tgs:not(#_) .tgs__kicker{margin:0 0 6px;font:800 15px/1.3 \"TG Display\",\"TG Text\",sans-serif;letter-spacing:.01em;color:var(--b)}.tgs:not(#_) .tgs__title{margin:0;color:var(--k)}.tgs:not(#_) .tgs__title em{margin:0 -.05em;padding:0 .05em;background:var(--hl) 0 86%/100% 52% no-repeat;color:var(--k)}.tgs:not(#_) .tgs__medal text{fill:var(--k)}.tgs:not(#_) .tgs__p--2 .tgs__medal text,.tgs:not(#_) .tgs__p--3 .tgs__medal text{fill:var(--b)}.tgs:not(#_) .tgs__p--1 .tgs__medal text{font-size:72px;transform:translateY(-4px)}.tgs:not(#_) .tgs__ring{display:none}.tgs:not(#_) .tgs__p--1 .tgs__medal:after{content:\"\";display:block;position:absolute;left:-3%;top:-5%;width:106%;height:110%;transform:none;border-radius:0;background:var(--ring) 0 0/100% 100% no-repeat;animation:none;pointer-events:none}.tgs:not(#_) .tgs__who small,.tgs:not(#_) .tgs__p--1 .tgs__who small{color:var(--k2)}.tgs:not(#_) .tgs__who b,.tgs:not(#_) .tgs__p--1 .tgs__who b{color:var(--k)}.tgs:not(#_) .tgs__mk{color:var(--k3)}.tgs:not(#_) .tgs__band{justify-content:flex-start;margin-left:var(--p);margin-right:var(--p);border:0;border-top:1px solid var(--k);background:#fff}.tgs:not(#_) .tgs__band b{padding:0;background:none;color:var(--b)}.tgs:not(#_) .tgs__band b small{color:var(--k)}.tgs:not(#_) .tgs__band p{color:var(--k2)}.tgs:not(#_) .tgs__band p strong{color:var(--k)}.tgs:not(#_) .tgs__body{padding-left:var(--p);padding-right:var(--p);background:#fff;text-align:left}.tgs:not(#_) .tgs__cta{box-sizing:border-box;justify-content:space-between;padding:0 20px;border-radius:0;background:var(--b);color:#fff;box-shadow:none;animation:none;letter-spacing:-.02em;transition:background .15s}.tgs:not(#_) .tgs__cta:before{display:none}.tgs:not(#_) .tgs__cta:hover{background:#1632b4;transform:none}.tgs:not(#_) .tgs__cta:focus-visible{outline:3px solid var(--k);outline-offset:3px}.tgs:not(#_) .tgs__fine{color:var(--k2)}.tgs:not(#_) .tgs__foot{border-top:1px solid var(--k);background:#fff}.tgs:not(#_) .tgs__foot button{color:var(--k2);font-weight:600}.tgs:not(#_) .tgs__foot button+button{border-left:1px solid var(--ln);color:var(--k);font-weight:800}.tgs:not(#_) .tgs__foot button:hover{background:transparent}.tgs:not(#_) .tgs__foot button:focus-visible{outline:3px solid var(--b);outline-offset:-3px}@media (hover:hover){.tgs:not(#_) .tgs__foot button:hover{background:#eef2fb}}@media (min-width:641px) and (max-height:860px){.tgs:not(#_){--x:52px;--m:16px}}@media (min-width:641px) and (max-height:720px){.tgs:not(#_){--x:48px;--m:10px}}@media (min-width:641px) and (max-height:600px){.tgs:not(#_){--x:44px;--m:8px}}@media (max-width:640px){.tgs:not(#_){--p:20px;--x:44px;--t:16px;--m:14px}.tgs:not(#_) .tgs__eyebrow{font-size:14px}.tgs:not(#_) .tgs__p--1 .tgs__medal:after{background-image:var(--ring-s)}}@media (max-width:374px){.tgs:not(.is-paired):not(#_) .tgs__band{flex-direction:column;align-items:flex-start;gap:4px}}@media (max-width:1239px){.tgs.is-paired:not(#_){--p:16px;--x:44px;--t:0px;--m:8px}.tgs.is-paired:not(#_) .tgs__eyebrow{font-size:14px}.tgs.is-paired:not(#_) .tgs__title{text-wrap:balance}.tgs.is-paired:not(#_) .tgs__who{margin-top:3px}.tgs.is-paired:not(#_) .tgs__band{padding-top:6px;padding-bottom:6px}.tgs.is-paired:not(#_) .tgs__p--1 .tgs__medal:after{background-image:var(--ring-s)}}@media (max-width:350px){.tgs.is-paired:not(#_){--p:12px}}.tgpair.is-split .tgs:not(#_) .tgs__foot{position:sticky;bottom:0}.tgsm:not(#_){border:2px solid var(--k);border-radius:0;background:#fff;color:var(--k);box-shadow:none}.tgsm:not(#_) .tgsm__seal{width:60px;height:40px;border-radius:0;background:var(--ring-xs) 0 0/100% 100% no-repeat;box-shadow:none;color:var(--k);font:800 17px/1 \"TG Display\",\"TG Text\",sans-serif;letter-spacing:-.03em}.tgsm:not(#_) .tgsm__txt small{color:var(--k2)}.tgsm:not(#_) .tgsm__txt b{color:var(--k)}.tgsm:not(#_) .tgsm__txt b i{padding:1px 6px 0;border:1.5px solid var(--k);border-radius:0;background:none;color:var(--k)}.tgsm:not(#_) .tgsm__go{border-radius:0;background:var(--b);color:#fff;box-shadow:none}.tgsm:not(#_) .tgsm__x{color:var(--k)}.tgsm:not(#_) .tgsm__go:focus-visible,.tgsm:not(#_) .tgsm__x:focus-visible{outline:3px solid var(--b);outline-offset:2px}.tgs:not(#_),.tgsm:not(#_){--k:#0b1638;--k2:#33406a;--k3:#d6e3ff;--b:#1b3fdc;--y:#ffb59d}.tgs:not(#_) .tgs__dim,.tgpair__dim:not(#_){background:rgba(4,9,28,.92)}.tgs:not(#_) .tgs__card{border-radius:40px;background:#fff}.tgs:not(#_) .tgs__hero{background:var(--k);color:#fff}.tgs:not(#_){--eo:0px;--eh:calc(var(--x) - 4px);--xr:58px}.tgs:not(#_) .tgs__hero{display:flex;flex-direction:column}.tgs:not(#_) .tgs__podium{width:100%}.tgs:not(#_) .tgs__eyebrow{position:relative;order:-1;align-self:flex-start;left:auto;right:auto;top:auto;gap:8px;height:auto;min-height:var(--eh);max-width:calc(100% + var(--p) - var(--xr) - 8px);margin:calc(var(--eo) - var(--x) - var(--m)) 0 calc(var(--x) + var(--m) - var(--eo) - var(--eh));padding:4px 18px;border:0;border-radius:0 0 20px 20px;background:var(--y);color:var(--k);white-space:normal;word-break:keep-all}.tgs:not(#_) .tgs__eyebrow i{padding:2px 9px 1px;border:0;border-radius:99px;background:var(--k);color:#fff}.tgs:not(#_) .tgs__x{top:calc(var(--t) + 8px);right:14px;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.16);line-height:42px;font-size:28px}.tgs:not(#_) .tgs__x:hover,.tgs:not(#_) .tgs__x:focus-visible{background:#fff;color:var(--k)}.tgs:not(#_) .tgs__x:focus-visible{outline:3px solid var(--y);outline-offset:2px}.tgs:not(#_) .tgs__kicker{color:var(--y)}.tgs:not(#_) .tgs__title{color:#fff;letter-spacing:-.045em}.tgs:not(#_) .tgs__title em{margin:0;padding:0;background:none;color:var(--y)}.tgs:not(#_) .tgs__medal text,.tgs:not(#_) .tgs__p--1 .tgs__medal text{fill:var(--y)}.tgs:not(#_) .tgs__p--2 .tgs__medal text,.tgs:not(#_) .tgs__p--3 .tgs__medal text{fill:#fff}.tgs:not(#_) .tgs__who small,.tgs:not(#_) .tgs__p--1 .tgs__who small{color:#d6e3ff}.tgs:not(#_) .tgs__who b,.tgs:not(#_) .tgs__p--1 .tgs__who b{color:#fff}.tgs:not(#_) .tgs__mk{color:#d6e3ff}.tgs:not(#_) .tgs__band{margin:0;padding-left:var(--p);padding-right:var(--p);border:0;background:var(--b);color:#fff}.tgs:not(#_) .tgs__band b{color:var(--y)}.tgs:not(#_) .tgs__band b small,.tgs:not(#_) .tgs__band p,.tgs:not(#_) .tgs__band p strong{color:#fff}.tgs:not(#_) .tgs__cta{padding:0 26px;border-radius:99px;background:var(--y);color:var(--k)}.tgs:not(#_) .tgs__cta:hover{background:var(--k);color:#fff}.tgs:not(#_) .tgs__foot{border-top-color:rgba(11,22,56,.16)}.tgsm:not(#_){border:0;border-radius:26px;background:var(--k);color:#fff}.tgsm:not(#_) .tgsm__seal{color:var(--y)}.tgsm:not(#_) .tgsm__txt small{color:#d6e3ff}.tgsm:not(#_) .tgsm__txt b{color:#fff}.tgsm:not(#_) .tgsm__txt b i{border:0;border-radius:99px;background:#fff;color:var(--k)}.tgsm:not(#_) .tgsm__go{border-radius:99px;background:var(--y);color:var(--k)}.tgsm:not(#_) .tgsm__x{color:#fff}.tgsm:not(#_) .tgsm__go:focus-visible,.tgsm:not(#_) .tgsm__x:focus-visible{outline-color:#fff}@media (max-width:640px){.tgs:not(#_) .tgs__card{border-radius:32px 32px 0 0}.tgs:not(#_) .tgs__grab:before{background:rgba(255,255,255,.5)}.tgs:not(.is-paired):not(#_){--eo:12px;--eh:34px}.tgs:not(.is-paired):not(#_) .tgs__eyebrow{border-radius:99px}}@media (max-width:1239px){.tgs.is-paired:not(#_) .tgs__card{border-radius:28px}.tgs.is-paired:not(#_){--eh:36px;--xr:48px}.tgs.is-paired:not(#_) .tgs__eyebrow{padding:3px 14px;border-radius:0 0 16px 16px}.tgs.is-paired:not(#_) .tgs__x{top:0;right:4px;background:none}.tgs.is-paired:not(#_) .tgs__cta{padding:0 20px}}.tgs:not(#_) .tgs__card{background:linear-gradient(var(--k) 60px,#fff 0)}.tgs:not(#_) .tgs__body{padding-top:20px}@media (max-width:1239px){.tgs.is-paired:not(#_) .tgs__body{padding-top:10px}.tgs.is-paired:not(#_) .tgs__podium{margin-bottom:-4px}}@media (min-width:1240px) and (max-height:700px){.tgs:not(#_) .tgs__body{padding-top:14px}}@media (max-width:1239px){.tgs.is-paired:not(#_){--m:4px}.tgs.is-paired:not(#_) .tgs__body{padding-top:7px}}.tgs:not(#_) .tgs__x,.tgsm:not(#_) .tgsm__x{-webkit-text-fill-color:transparent}.tgsm:not(#_) .tgsm__x{position:relative;width:44px}.tgs:not(#_) .tgs__x:before,.tgs:not(#_) .tgs__x:after,.tgsm:not(#_) .tgsm__x:before,.tgsm:not(#_) .tgsm__x:after{content:\"\";position:absolute;left:50%;top:50%;width:18px;height:2px;margin:-1px 0 0 -9px;border-radius:2px;background:currentColor;transform:rotate(45deg)}.tgs:not(#_) .tgs__x:after,.tgsm:not(#_) .tgsm__x:after{transform:rotate(-45deg)}@media (forced-colors:active){.tgs:not(#_) .tgs__x,.tgsm:not(#_) .tgsm__x{-webkit-text-fill-color:currentColor}.tgs:not(#_) .tgs__x:before,.tgs:not(#_) .tgs__x:after,.tgsm:not(#_) .tgsm__x:before,.tgsm:not(#_) .tgsm__x:after{display:none}}.tgsm:not(#_){box-shadow:0 0 0 2px #fff}@media (max-width:559px),(max-width:640px) and (orientation:portrait){.tgsm.tgduo.is-on:not(#_){transform:translateY(2px)}}@media (max-width:640px) and (max-height:760px){.tgs:not(.is-paired):not(#_){--m:10px}.tgs:not(.is-paired):not(#_) .tgs__who{margin-bottom:0}.tgs:not(.is-paired):not(#_) .tgs__body{padding-top:12px;padding-bottom:10px}}.tgs.is-paired:not(#_) .tgs__hero{flex-grow:1}.tgs.is-paired:not(#_) .tgs__podium{flex:1 0 auto;align-content:center}.tgs.is-paired:not(#_) .tgs__body{flex-grow:0}@media (min-width:1240px){.tgs.is-paired:not(#_) .tgs__who{margin-bottom:0}.tgs.is-paired:not(#_) .tgs__body{padding-bottom:20px}.tgs.is-paired:not(#_) .tgs__cta+.tgs__fine{margin-top:12px}}@media (min-width:1240px) and (max-height:860px){.tgs.is-paired:not(#_) .tgs__body{padding-bottom:14px}.tgs.is-paired:not(#_) .tgs__cta+.tgs__fine{margin-top:10px}}@media (min-width:1240px) and (min-height:601px) and (max-height:720px){.tgs.is-paired:not(#_) .tgs__medal{max-width:88px}.tgs.is-paired:not(#_) .tgs__p--1 .tgs__medal{max-width:172px}}@media (min-width:1240px) and (min-height:661px) and (max-height:720px){.tgs.is-paired:not(#_) .tgs__title{font-size:44px}.tgs.is-paired:not(#_) .tgs__title br{display:inline}}.tgs:not(#_) .tgs__who small{white-space:normal;word-break:keep-all}.tgs:not(#_) .tgs__title,.tgs.is-paired:not(#_) .tgs__title{letter-spacing:-.032em}@media (max-width:389px){.tgs.is-paired:not(#_) .tgs__title{font-size:max(22px,calc((100vw - 56px) / 12.4))}}@media (max-width:350px){.tgs.is-paired:not(#_) .tgs__title{font-size:max(22px,calc((100vw - 44px) / 12.4))}}.tgs:not(#_) .tgs__mk{font-size:1em;letter-spacing:0}@media (min-width:320px) and (max-width:640px) and (max-height:620px){.tgs:not(.is-paired):not(#_) .tgs__title{font-size:min(32px,calc((100vw - 40px) / 10.9))}.tgs:not(.is-paired):not(#_) .tgs__title br{display:none}.tgs:not(.is-paired):not(#_) .tgs__body{padding-top:10px;padding-bottom:8px}}@media (max-width:1239px){.tgs.is-paired:not(#_) .tgs__x:hover,.tgs.is-paired:not(#_) .tgs__x:focus-visible{color:var(--y);outline-offset:-5px}}.tgs:not(#_) .tgs__hero{background:radial-gradient(300px 190px at 50% 60%,rgba(255,108,74,.15) 0%,rgba(255,108,74,0) 74%),radial-gradient(460px 300px at 100% 100%,#1f3489 0%,rgba(31,52,137,0) 74%),var(--k)}.tgs:not(#_) .tgs__eyebrow{background:linear-gradient(100deg,#ffc7b4 0%,#ffa58c 100%) #ffb59d}.tgs:not(#_) .tgs__band{background:radial-gradient(70% 220% at 100% 0,#2f52ee 0%,rgba(47,82,238,0) 72%),var(--b)}.tgs:not(#_) .tgs__band b{color:#ffdccf}.tgs:not(#_) .tgs__cta{background:linear-gradient(100deg,#ffbda9 0%,#ff9678 100%) #ffa78e}.tgs:not(#_) .tgs__cta:hover{background:var(--k)}.tgsm:not(#_){background:radial-gradient(70% 180% at 100% 0,#1f3489 0%,rgba(31,52,137,0) 74%),var(--k)}.tgsm:not(#_) .tgsm__go{background:linear-gradient(100deg,#ffbda9 0%,#ff9678 100%) #ffa78e}";                                // suneung_popup.css 를 apply.py 가 넣는다

  function medalSvg(score, top, i) {                // 큰 점수 — 만점에는 빨간 색연필 동그라미(2026-12-23)
    return top
      ? '<svg viewBox="0 0 186 96" aria-hidden="true" focusable="false"><text x="93" y="51" text-anchor="middle" dominant-baseline="central" font-size="78" letter-spacing="-4" fill="#ffffff">' + score + '</text><path class="tgs__ring" pathLength="1" d="M136 12C92-2 24 12 11 45c-11 31 40 46 88 43 54-3 82-26 78-51C173 14 128 3 78 10" fill="none" stroke="#F0452F" stroke-width="4.5" stroke-linecap="round"/></svg>'
      : '<svg viewBox="0 0 96 64" aria-hidden="true" focusable="false"><text x="47" y="34" text-anchor="middle" dominant-baseline="central" font-size="66" letter-spacing="-3" fill="#ffffff">' + score + '</text></svg>';
  }
  var NAMED = S.some(function (s) { return !!s.surname; });   // 집계형(판정 J1 C2)이면 학교·학년·성 자료가 아예 없다
  function podium() {
    return S.map(function (s, i) {
      var who = s.surname
        ? '<p class="tgs__who"><small>' + s.school + ' ' + s.grade + '학년</small><b>' + s.surname + '<span class="tgs__mk" aria-hidden="true">**</span><span class="tgs__sr">(이름 일부 비공개)</span></b>' +
          '<span class="tgs__sr"> 영어 ' + s.score + '점</span></p>'
        : '<p class="tgs__who tgs__who--sr"><span class="tgs__sr">영어 ' + s.score + '점</span></p>';
      return '<li class="tgs__p tgs__p--' + (i + 1) + '">' + '<div class="tgs__medal">' + medalSvg(s.score, i === 0, i) + '</div>' + who + '</li>';
    }).join('');
  }
  var scoreLine = S.map(function (s) { return s.score; }).join(' · ') + '점';

  function addCss() { if (document.getElementById('tgs-css')) return; var st = document.createElement('style'); st.id = 'tgs-css'; st.textContent = css + '.tgpair__dim:not(#_):not(#_),.tgs:not(#_):not(#_) .tgs__dim,.tgp:not(#_):not(#_) .tgp__dim{background:rgba(9,17,31,.8)}.tgs:not(#_):not(#_) .tgs__card,.tgp:not(#_):not(#_) .tgp__card{border-radius:0;box-shadow:0 30px 80px rgba(9,17,31,.55)}.tgs:not(#_):not(#_) .tgs__card{background:linear-gradient(#15305e 60px,#fff 0)}.tgp:not(#_):not(#_) .tgp__card{background:linear-gradient(#f6f6f4 60px,#fff 0)}.tgs:not(#_):not(#_) .tgs__cta,.tgp:not(#_):not(#_) .tgp__cta{border-radius:0;font-weight:700;transition:background-color .16s,color .16s}.tgs:not(#_):not(#_) .tgs__cta{background:#204483;color:#fff}.tgp:not(#_):not(#_) .tgp__cta{background:#15305e;color:#fff}:is(.tgs:not(#_):not(#_) .tgs__cta,.tgp:not(#_):not(#_) .tgp__cta):hover{background:#0e2143;color:#fff}.tgs:not(#_):not(#_) .tgs__eyebrow,.tgp:not(#_):not(#_) .tgp__eyebrow{border-radius:0;color:#fff}.tgs:not(#_):not(#_) .tgs__eyebrow{background:#204483}.tgp:not(#_):not(#_) .tgp__eyebrow{background:#15305e}.tgs:not(#_):not(#_) .tgs__title,.tgp:not(#_):not(#_) .tgp__title{font-family:"TG Serif","TG Display","TG Text",sans-serif;font-weight:700;letter-spacing:-.055em}.tgs:not(#_):not(#_) .tgs__kicker,.tgp:not(#_):not(#_) .tgp__kicker{font-family:"TG Text",sans-serif;font-weight:600;letter-spacing:0}.tgs:not(#_):not(#_) .tgs__medal text,.tgp:not(#_):not(#_) .tgp__medal text{font-family:"TG Serif","TG Display",sans-serif;font-weight:700;letter-spacing:-.05em}.tgs:not(#_):not(#_) .tgs__ring,.tgp:not(#_):not(#_) .tgp__medal :is(path,rect){display:none}.tgs:not(#_):not(#_) .tgs__medal,.tgp:not(#_):not(#_) .tgp__medal{filter:none}.tgs:not(#_):not(#_) .tgs__medal::after,.tgp:not(#_):not(#_) .tgp__medal::after{display:none}.tgs:not(#_):not(#_) .tgs__x,.tgp:not(#_):not(#_) .tgp__x{border-radius:0;background:none}.tgs:not(#_):not(#_) .tgs__x{color:#fff}.tgp:not(#_):not(#_) .tgp__x{color:#15305e}.tgs:not(#_):not(#_) .tgs__x:hover{background:rgba(255,255,255,.18)}.tgp:not(#_):not(#_) .tgp__x:hover{background:rgba(21,48,94,.12)}.tgs:not(#_):not(#_) .tgs__hero{isolation:isolate;overflow:hidden;background:radial-gradient(115% 120% at 100% 0,#15305e 0,rgba(15,82,184,0) 62%),#15305e}.tgs:not(#_):not(#_) .tgs__p{z-index:auto}.tgs:not(#_):not(#_) .tgs__medal text{fill:#d0d6e0;transform:translateY(-3px)}.tgs:not(#_):not(#_) .tgs__p--1 .tgs__medal text{fill:#fff}.tgs:not(#_):not(#_) .tgs__p--1 .tgs__who{position:relative}.tgs:not(#_):not(#_) .tgs__p--1 .tgs__who::before{content:"";position:absolute;left:-600px;right:-600px;top:-7px;height:407px;background:linear-gradient(180deg,rgba(208,214,224,.5) 0 1px,#15305e 1px);z-index:-1}.tgs:not(#_):not(#_) .tgs__title em,.tgs:not(#_):not(#_) .tgs__kicker{color:#d0d6e0}.tgs:not(#_):not(#_) .tgs__who small,.tgs:not(#_):not(#_) .tgs__who .tgs__mk{color:#d3d9e2}.tgs:not(#_):not(#_) .tgs__who b,.tgs:not(#_):not(#_) .tgs__p--1 .tgs__who b{color:#fff;font-weight:700}.tgs:not(#_):not(#_) .tgs__band{background:#15305e;border-top:0}.tgs:not(#_):not(#_) .tgs__band b{color:#fff;font-family:"TG Serif","TG Display",sans-serif;font-weight:700}.tgs:not(#_):not(#_) .tgs__band b small{color:#fff;font-family:"TG Text",sans-serif;font-weight:700}.tgp:not(#_):not(#_) .tgp__hero{color:#111c30;isolation:isolate;overflow:hidden;background:radial-gradient(115% 120% at 100% 0,#fff 0,rgba(255,255,255,0) 62%),#f6f6f4}.tgp:not(#_):not(#_) .tgp__title{color:#111c30}.tgp:not(#_):not(#_) .tgp__kicker,.tgp:not(#_):not(#_) .tgp__title em,.tgp:not(#_):not(#_) .tgp__medal{color:#204483}.tgp:not(#_):not(#_) .tgp__medal text{fill:#204483;font-size:84px}.tgp:not(#_):not(#_) .tgp__stat,.tgp:not(#_):not(#_) .tgp__stat+.tgp__stat{border-radius:0;background:#f6f6f4}.tgp:not(#_):not(#_) .tgp__stat b{font-family:"TG Serif","TG Display",sans-serif;font-weight:700;color:#204483}.tgp:not(#_):not(#_) .tgp__stat+.tgp__stat b{color:#15305e}.tgp:not(#_):not(#_) .tgp__stat b small{font-family:"TG Text",sans-serif;font-weight:700}@media (max-width:640px){.tgs:not(#_):not(#_) .tgs__p--1 .tgs__who::before{top:-2px}}@media (max-width:1239px){.tgs.is-paired:not(#_):not(#_) .tgs__p--1 .tgs__who::before{top:-2px}}.tgsm:not(#_):not(#_),.tgm:not(#_):not(#_){border-radius:0;background:#15305e}.tgm:not(#_):not(#_){background:#204483}.tgsm:not(#_):not(#_) .tgsm__seal,.tgm:not(#_):not(#_) .tgm__seal{background:none;box-shadow:none;border-right:1px solid rgba(255,255,255,.34);color:#fff;font-family:"TG Serif","TG Display",sans-serif;font-weight:700}.tgsm:not(#_):not(#_) .tgsm__txt b i,.tgm:not(#_):not(#_) .tgm__txt b i{border-radius:0;background:#d0d6e0;color:#15305e}.tgsm:not(#_):not(#_) .tgsm__go,.tgm:not(#_):not(#_) .tgm__go{border-radius:0;background:#fff;color:#1a3a70}'; document.head.appendChild(st); }
  function expire(fn) {                              // 종료 시각을 정해 두면 열린 채로 넘길 때 스스로 닫는다(지금은 종료 시각 없음)
    var left = UNTIL - Date.now();
    if (left <= 0) { fn(); return; }                 // 이미 지났으면 곧바로 닫는다(R3 GPT)
    if (left < 2147483647) setTimeout(fn, left);
  }
  function seen() { set('sessionStorage', KEY + '_seen', '1'); }

  /* ---------- 작은 띠 ---------- */
  function openMini(done) {
    addCss();
    var bar = document.createElement('div');
    bar.className = 'tgsm';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', '2027학년도 수능 영어 결과 안내');
    bar.innerHTML = '<span class="tgsm__seal" aria-hidden="true">' + S[0].score + '</span>' +
      '<span class="tgsm__txt"><small>2027학년도 수능 영어</small><b>' + scoreLine + '</b></span>' +
      '<button type="button" class="tgsm__go">자세히</button>' +
      '<button type="button" class="tgsm__x" aria-label="안내 닫기">×</button>';
    var sticky = document.querySelector('.tg-sticky');
    var off = (sticky && getComputedStyle(sticky).display !== 'none') ? sticky.offsetHeight : 0;
    bar.style.bottom = 'calc(' + (off + 18) + 'px + ' + (off ? '0px' : 'env(safe-area-inset-bottom)') + ')';
    document.body.appendChild(bar);
    seen();
    requestAnimationFrame(function () { requestAnimationFrame(function () { bar.classList.add('is-on'); }); });
    var gone = false;
    function rm() {                                  // 띠를 걷고 다음 차례(결과 팝업 띠)로
      if (gone) return; gone = true;
      bar.classList.remove('is-on'); setTimeout(function () { var had = bar.contains(document.activeElement); if (bar.parentNode) bar.parentNode.removeChild(bar); done(); if (had) M.refocus(); }, reduce ? 0 : 300);   // 걷는 순간의 초점만 본다 — 그 사이 옮긴 초점을 빼앗지 않게(R1 GPT)
    }
    bar.querySelector('.tgsm__x').addEventListener('click', function () { rm(); });
    bar.querySelector('.tgsm__go').addEventListener('click', function () {   // 사용자가 눌렀을 때만 큰 창 — 띠는 바로 걷어 초점 복귀 대상이 되지 않게(R2 GPT)
      if (gone) return; gone = true;
      if (bar.parentNode) bar.parentNode.removeChild(bar);
      if (P.live()) M.openOne(P); else done();          // 직접 눌렀으면 주소가 #exam-results 여도 연다(2026-11-30 R1 GPT)
    });
    expire(function () { rm(); });
  }

  /* ---------- 팝업 ---------- */
  function build() {
    var r = document.createElement('div');
    r.className = NAMED ? 'tgs' : 'tgs tgs--agg';
    r.innerHTML =
      '<div class="tgs__dim" data-close></div>' +
      '<div class="tgs__card" role="dialog" aria-modal="true" aria-labelledby="tgs-title" aria-describedby="tgs-desc tgs-fine" tabindex="-1">' +
        '<div class="tgs__grab" aria-hidden="true"></div>' +
        '<div class="tgs__hero">' +
          '<button type="button" class="tgs__x" data-close aria-label="닫기">×</button>' +
          '<span class="tgs__frame" aria-hidden="true"></span>' +
          '<p class="tgs__kicker" aria-hidden="true">Congratulations</p>' +
          '<p class="tgs__eyebrow">2027학년도 수능 영어</p>' +
          '<h2 class="tgs__title" id="tgs-title">수능 영어 <em>만점</em>이 <br>나왔습니다</h2>' +
          '<ol class="tgs__podium" aria-label="학생별 영어 점수">' + podium() + '</ol>' +
        '</div>' +
        '<div class="tgs__band" id="tgs-desc">' +
          '<b>4~5<small>년 이상</small></b>' +
          '<p>세 학생 모두 <strong>탑그래머</strong> 4~5년 이상,<br>그중 2명은 중1부터 함께했고,<br>고등학교에서 <strong>전교 1등</strong>을 했습니다.</p>' +
        '</div>' +
        '<div class="tgs__body">' +
          '<a class="tgs__cta" href="leveltest.html"><span>레벨테스트 신청하기</span> <i aria-hidden="true">→</i></a>' +
          '<p class="tgs__fine" id="tgs-fine">' + (NAMED ? '게재 내용의 수정·삭제를 원하시면 학원으로 연락 주십시오.' : '') + '</p>' +
        '</div>' +
        '<div class="tgs__foot">' +
          '<button type="button" data-week>7일간 보지 않기</button>' +
          '<button type="button" data-close>닫기</button>' +
        '</div>' +
      '</div>';
    r.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('[data-close],[data-week]') : null;
      if (!el) return;
      if (el.classList.contains('tgs__dim')) M.closeAll('esc');   // 바깥 어두운 곳 = Esc 와 같은 뜻
      else M.close('suneung', el.hasAttribute('data-week') ? 'week' : 'x');
    });
    return r;
  }
  function canKeep() { set('localStorage', KEY + '_t', '1'); var ok = get('localStorage', KEY + '_t') === '1'; try { localStorage.removeItem(KEY + '_t'); } catch (e) {} return ok; }
  function swipe(card) {                             // 휴대폰: 손잡이·머리를 아래로 끌어 닫기
    var y0 = null, dy = 0, h = 0;
    card.addEventListener('touchstart', function (e) {
      if (card.scrollTop > 0 || !e.target.closest('.tgs__grab,.tgs__hero')) { y0 = null; return; }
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
    id: 'suneung', order: 1, mini: MINI, card: '.tgs__card',
    fresh: function () { return !resting() && (SET || !get('sessionStorage', KEY + '_seen')); },
    ok: function () { return Date.now() < UNTIL && !HASH.test(location.hash); },   // 종료 직후 남은 띠의 «자세히»로 다시 열리지 않게(R3 GPT)
    make: function () { addCss(); var r = build(); if (!canKeep()) { var wk = r.querySelector('[data-week]'); if (wk) wk.parentNode.removeChild(wk); } return r; },
    opened: function (root, card, paired) { seen(); expire(function () { M.close('suneung', 'x'); }); if (mobile && !paired) swipe(card); },
    closed: function (mode) {                         // «7일간 보지 않기»는 이 팝업만 쉰다(2026-11-20 두 팝업 모두 띄우기로 교차 숨김 철회)
      if (mode !== 'week' && mode !== 'day') return;
      var t = new Date(); t.setHours(24, 0, 0, 0); t = t.getTime() + (mode === 'week' ? 6 * 864e5 : 0);
      if (t > +(get('localStorage', KEY + '_rest') || 0)) set('localStorage', KEY + '_rest', String(t));
    },
    live: function () { return Date.now() < UNTIL; },
    openMini: openMini, seen: seen
  };
  M.add(P);
})();
