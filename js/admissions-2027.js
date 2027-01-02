/* Content is authored once in index.html; the announcement clones that source. */
(function () {
  'use strict';
  var source = document.getElementById('admissions-content');
  var section = document.getElementById('admissions-2027');
  var reopen = document.getElementById('admissions-reopen');
  // Preserve earlier news bars, but keep them off the admissions reading area.
  if (section) {
    var readingFrame = false, say = document.querySelector('.v-say');
    function updateReading() {
      readingFrame = false;
      var rect = section.getBoundingClientRect();
      var header = document.querySelector('.site-header');
      var sticky = document.querySelector('.tg-sticky');
      var top = header ? header.getBoundingClientRect().bottom : 0;
      var bottom = window.innerHeight - (sticky ? sticky.offsetHeight : 0);
      function shown(r) { return r.bottom > Math.max(0, top) && r.top < bottom; }
      // 첫 화면의 새 문안도 작은 띠에 가리지 않게 한다(2026-12-30). 띠의 두 소식은 바로 위 성적 띠에 있다.
      document.body.classList.toggle('admissions-reading', shown(rect) || !!(say && shown(say.getBoundingClientRect())));
    }
    function queueReading() { if (!readingFrame) { readingFrame = true; requestAnimationFrame(updateReading); } }
    function trackHash() { if (window.location.hash === '#admissions-2027') window.__tgAdmissionsShown = true; queueReading(); }
    window.addEventListener('scroll', queueReading, {passive:true});
    window.addEventListener('resize', queueReading);
    window.addEventListener('hashchange', trackHash);
    window.addEventListener('load', queueReading);
    if (window.IntersectionObserver) new IntersectionObserver(queueReading).observe(section);
    trackHash(); updateReading();
  }

  if (!source || !section || !reopen || typeof HTMLDialogElement === 'undefined') return;
  var dialog = document.createElement('dialog');
  if (typeof dialog.showModal !== 'function') return;
  dialog.className = 'admissions-dialog';
  dialog.setAttribute('aria-labelledby', 'admissions-dialog-title');
  var copy = source.cloneNode(true);
  copy.removeAttribute('id');
  var heading = copy.querySelector('h2');
  heading.id = 'admissions-dialog-title'; heading.tabIndex = -1;
  relabel(copy, 'admissions-dialog-hs');
  var close = document.createElement('button');
  close.type = 'button'; close.className = 'admissions-dialog__close';
  close.setAttribute('aria-label', '합격 소식 팝업 닫기'); close.textContent = '×';
  var footer = document.createElement('div');
  footer.className = 'admissions-dialog__footer';
  footer.innerHTML = '<a href="#admissions-2027" class="admissions-dialog__go">본문에서 합격 소식 보기 <span aria-hidden="true">→</span></a><div><button type="button" data-hide>오늘 하루 보지 않기</button><button type="button" data-close>닫기</button></div>';
  dialog.appendChild(close); dialog.appendChild(copy); dialog.appendChild(footer);
  document.body.appendChild(dialog);
  var key = 'tg-home-popups-hidden-day';
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  var saved = null, origin = null, goToBody = false;
  function show(event) {
    if (dialog.open || document.querySelector('.tgpair,.tgs.is-on,.tgp.is-on,dialog[open]')) return;
    origin = event && event.currentTarget ? event.currentTarget : document.activeElement;
    saved = { x: window.scrollX, y: window.scrollY, overflow: document.documentElement.style.overflow, padding: document.documentElement.style.paddingRight, position: document.body.style.position, top: document.body.style.top, width: document.body.style.width };
    var gap = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.overflow = 'hidden';
    if (gap > 0) document.documentElement.style.paddingRight = gap + 'px';
    document.body.style.position = 'fixed'; document.body.style.top = -saved.y + 'px'; document.body.style.width = '100%';
    window.__tgAdmissionsShown = true;
    dialog.showModal(); heading.focus({preventScroll:true});
  }
  function hide() { if (dialog.open) dialog.close(); }
  function relabel(root, id) {                       // 옮겨 담은 «고등학교 합격» 이름표와 목록이 저마다 제 짝을 가리키게 한다
    var k = root.querySelector('.admissions__kind'); if (!k) return;
    k.id = id; k.nextElementSibling.setAttribute('aria-labelledby', id);
  }
  close.addEventListener('click', hide);
  footer.querySelector('[data-close]').addEventListener('click', hide);
  footer.querySelector('[data-hide]').addEventListener('click', function () { try { localStorage.setItem(key, today()); } catch (e) {} var s = window.__tgPopSet; if (s) s.list.forEach(function (p) { if (p.closed) p.closed('day'); }); else restToday(); hide(); });
  function restToday() {                             // # 주소로 들어와 묶음이 없을 때도 수능·기말 팝업을 오늘 자정까지 함께 쉰다(이름은 두 팝업 파일의 KEY)
    var t = new Date(); t.setHours(24, 0, 0, 0); t = t.getTime();
    ['tg_pop_2027_suneung', 'tg_pop_2026_2final'].forEach(function (k) { try { if (t > +(localStorage.getItem(k + '_rest') || 0)) localStorage.setItem(k + '_rest', String(t)); } catch (e) {} });
  }
  footer.querySelector('a').addEventListener('click', function (e) { e.preventDefault(); goToBody = true; hide(); });
  dialog.addEventListener('cancel', function (e) { e.preventDefault(); hide(); });
  dialog.addEventListener('click', function (e) { if (e.target !== dialog) return; var r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) hide(); });
  dialog.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var links = dialog.querySelectorAll('button,a[href]'); var first = links[0], last = links[links.length-1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === heading)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  dialog.addEventListener('close', function () {
    if (!saved) return;
    document.documentElement.style.overflow = saved.overflow; document.documentElement.style.paddingRight = saved.padding;
    document.body.style.position = saved.position; document.body.style.top = saved.top; document.body.style.width = saved.width;
    window.scrollTo({left:saved.x,top:saved.y,behavior:'instant'}); saved = null;
    if (goToBody) { goToBody = false; section.scrollIntoView({behavior:'instant',block:'start'}); section.focus({preventScroll:true}); history.replaceState(null,'','#admissions-2027'); }
    else { var target = origin && origin !== document.body && origin.isConnected ? origin : document.querySelector('main'); if (target) { if (target.tagName === 'MAIN') target.setAttribute('tabindex', '-1'); target.focus({preventScroll:true}); } }
  });
  reopen.hidden = false; reopen.addEventListener('click', show);
  var suppressed = false; try { suppressed = localStorage.getItem(key) === today(); } catch (e) {}
  if (suppressed || window.location.hash) return;

  /* 첫 쪽을 열면 합격·수능·2학기 기말 팝업을 한 겹에 함께 띄운다(2027-01-01 운영자 요청).
     셋은 한 묶음이라 «오늘 하루 보지 않기»와 «모두 닫기»는 아래에 하나씩만 둔다.
     잠금·키보드·초점은 공용 관리자(window.__tgPopMgr)가 맡고, 여기서는 카드만 짠다.
     수능·기말의 글과 숫자는 각 팝업 파일이 만든 것을 옮겨 담는다 — 두 곳에 적지 않는다. */
  var NAME = { admissions: '합격 소식', suneung: '수능 소식', results: '기말고사 소식' };
  function el(tag, cls, kids) { var e = document.createElement(tag); e.className = cls; (kids || []).forEach(function (k) { if (k) e.appendChild(k); }); return e; }
  function as(node, cls) { if (node) node.className = cls; return node; }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function lay(root, id, title, top, mid, end) {
    var x = el('button', 't3__x'); x.type = 'button'; x.textContent = '×';
    x.setAttribute('data-close', ''); x.setAttribute('aria-label', NAME[id] + ' 닫기');
    var c = el('div', 't3__card', [x, el('div', 't3__top', top), el('div', 't3__mid', mid), el('div', 't3__end', end)]);
    c.tabIndex = -1; c.setAttribute('aria-labelledby', title.id);
    root.textContent = ''; root.className = 't3__cell t3--' + id; root.appendChild(c);
  }
  function makeAdmissions() {
    var root = document.createElement('div'), c = source.cloneNode(true);
    var q = function (s) { return c.querySelector('.admissions__' + s); };
    var h = as(c.querySelector('h2'), 't3__title'), year = el('span', 't3__eyebrow');
    year.textContent = h.firstChild.textContent.trim() + ' ';
    h.id = 't3-admissions'; h.replaceChild(year, h.firstChild);
    each(h.querySelectorAll('br'), function (b) { h.removeChild(b); });
    relabel(c, 't3-hs');
    var list = as(q('board'), 't3__board'); as(q('hs'), 't3__hs'); as(q('kind'), 't3__kind');
    each(list.querySelectorAll('ul'), function (u) { u.className = 't3__list'; });
    each(list.querySelectorAll('li'), function (li) {
      li.className = 't3__row'; as(li.querySelector('h3'), 't3__uni'); as(li.querySelector('.admissions__student'), 't3__who');
      var m = as(li.querySelector('.admissions__major'), 't3__major'); if (m && m.getAttribute('aria-hidden')) li.removeChild(m);
    });
    var go = el('a', 't3__cta'); go.href = '#admissions-2027'; go.setAttribute('data-go', '');
    go.innerHTML = '<span>본문에서 합격 소식 보기</span> <i aria-hidden="true">→</i>';
    lay(root, 'admissions', h, [h, as(q('intro'), 't3__intro')], [list, as(q('note'), 't3__note')], [go, as(q('update'), 't3__fine')]);
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-close],[data-go]'), M = window.__tgPopMgr;
      if (!b) return;
      if (b.hasAttribute('data-close')) { M.close('admissions', 'x'); return; }
      e.preventDefault(); M.closeAll('go');
      section.scrollIntoView({behavior:'instant',block:'start'}); section.focus({preventScroll:true}); history.replaceState(null,'','#admissions-2027');
    });
    return root;
  }
  function skin(p, root) {                           // 수능·기말: 만들어진 글을 새 카드로 옮겨 담는다
    if (p.id === 'admissions') return;
    var n = p.id === 'suneung' ? '.tgs__' : '.tgp__', q = function (s) { return root.querySelector(n + s); };
    each(root.querySelectorAll('br'), function (b) { b.parentNode.insertBefore(document.createTextNode(' '), b); });   // 좁은 칸에서는 줄바꿈을 빼고 이어 쓴다
    var title = as(q('title'), 't3__title'), mid;
    if (p.id === 'suneung') {
      var ol = as(q('podium'), 't3__podium');
      each(ol.children, function (li, i) {
        var num = li.querySelector('.tgs__medal'), t = num.textContent.trim();
        li.className = 't3__p t3__p--' + (i + 1); num.className = 't3__num'; num.textContent = t; num.setAttribute('aria-hidden', 'true');
        each(li.querySelectorAll('.tgs__sr'), function (s) { s.className = 't3__sr'; }); as(li.querySelector('.tgs__mk'), 't3__mk'); as(li.querySelector('.tgs__who'), 't3__who');
      });
      mid = [ol, as(q('band'), 't3__band')];
    } else {
      var st = as(q('stats'), 't3__stats'); each(st.children, function (s) { s.className = 't3__stat'; });
      mid = [st, as(q('lead'), 't3__lead')];
    }
    lay(root, p.id, title, [as(q('eyebrow'), 't3__eyebrow'), title], mid, [as(q('cta'), 't3__cta'), as(q('fine'), 't3__fine')]);
  }
  window.__tgPopSet = {
    on: true, box: null, bar: null, list: [], skin: skin,
    dress: function (L, list) {                      // 한 겹: 어두운 곳 · 카드 셋 · 아래 단추 줄
      L.className = 't3'; L.firstChild.className = 't3__dim'; L.setAttribute('aria-label', '탑그래머 합격·성적 소식');
      this.list = list; this.box = el('div', 't3__in'); this.bar = el('div', 't3__bar');
      var from = null;                               // 글을 끌어 고르다 카드 밖에서 떼어도 닫히지 않게 — 누르기 시작한 곳도 본다
      var keep = false; try { localStorage.setItem(key + '-t', '1'); keep = localStorage.getItem(key + '-t') === '1'; localStorage.removeItem(key + '-t'); } catch (e) {}
      this.bar.innerHTML = (keep ? '<button type="button" data-day>오늘 하루 보지 않기</button>' : '') + '<button type="button">모두 닫기</button>';
      this.box.addEventListener('pointerdown', function (e) { from = e.target; });
      this.box.addEventListener('click', function (e) { if (e.target === e.currentTarget && from === e.currentTarget) window.__tgPopMgr.closeAll('esc'); });
      this.bar.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.hasAttribute('data-day')) list.forEach(function (p) { if (p.closed) p.closed('day'); });
        window.__tgPopMgr.closeAll('x');
      });
      L.appendChild(this.box); L.appendChild(this.bar);
    },
    mark: function (ids) { this.box.setAttribute('data-has', ids.join(' ')); }   // 남은 카드에 맞춰 칸을 나눈다
  };
  document.addEventListener('DOMContentLoaded', function () {
    var M = window.__tgPopMgr;
    if (!M || !M.now) { show(); return; }
    M.add({
      id: 'admissions', order: 0, mini: false, card: '.t3__card', make: makeAdmissions, solo: show,
      ok: function () { return true; }, fresh: function () { return true; }, live: function () { return true; },
      opened: function () { window.__tgAdmissionsShown = true; },
      closed: function (mode) { if (mode === 'day') { try { localStorage.setItem(key, today()); } catch (e) {} } }
    });
    M.now();
  });
})();
