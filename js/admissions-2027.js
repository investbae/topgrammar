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
  var close = document.createElement('button');
  close.type = 'button'; close.className = 'admissions-dialog__close';
  close.setAttribute('aria-label', '합격 소식 팝업 닫기'); close.textContent = '×';
  var footer = document.createElement('div');
  footer.className = 'admissions-dialog__footer';
  footer.innerHTML = '<a href="#admissions-2027" class="admissions-dialog__go">본문에서 합격 소식 보기 <span aria-hidden="true">→</span></a><div><button type="button" data-hide>오늘 하루 보지 않기</button><button type="button" data-close>닫기</button></div>';
  dialog.appendChild(close); dialog.appendChild(copy); dialog.appendChild(footer);
  document.body.appendChild(dialog);
  var key = 'tg-admissions-2027-hidden-day';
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
  close.addEventListener('click', hide);
  footer.querySelector('[data-close]').addEventListener('click', hide);
  footer.querySelector('[data-hide]').addEventListener('click', function () { try { localStorage.setItem(key, today()); } catch (e) {} hide(); });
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
  if (!suppressed && !window.location.hash) show();
})();
