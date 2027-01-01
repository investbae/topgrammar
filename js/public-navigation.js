/* Location follows the actual public document or the home section in view. */
(function(){
 'use strict';
 var nav=document.querySelector('.site-nav'),header=document.querySelector('.site-header');
 if(!nav||!header)return;
 var page=location.pathname.split('/').pop()||'index.html';
 var aliases={'suneung-2027.html':'suneung.html','haengsin.html':'campus.html','hwajeong.html':'campus.html','gallery.html':'campus.html','careers.html':'about.html'};
 var current=aliases[page]||page,links=Array.from(nav.querySelectorAll('.site-nav__link'));
 var story=links.find(function(a){return a.hash==='#student-stories';});
 function locate(){
  links.forEach(function(a){var target=new URL(a.href,location.href);var active=!target.hash&&target.pathname.split('/').pop()===current;a.classList.toggle('site-nav__link--active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 }
 locate();
 function size(){document.documentElement.style.setProperty('--hd',Math.ceil(header.getBoundingClientRect().height)+'px');}
 size();if(window.ResizeObserver)new ResizeObserver(size).observe(header);else addEventListener('resize',size);
 if(page==='index.html'&&story){
  var area=document.getElementById('student-stories'),busy=false;
  function track(){busy=false;if(!area)return;var r=area.getBoundingClientRect(),line=header.getBoundingClientRect().bottom+100;var active=r.top<=line&&r.bottom>line;story.classList.toggle('site-nav__link--active',active);if(active)story.setAttribute('aria-current','location');else story.removeAttribute('aria-current');}
  addEventListener('scroll',function(){if(!busy){busy=true;requestAnimationFrame(track);}},{passive:true});addEventListener('hashchange',track);addEventListener('load',track);track();
 }
 var active=nav.querySelector('[aria-current]');
 if(active&&nav.scrollWidth>nav.clientWidth&&!document.querySelector('script[src*="js/tg27.js"]')){var r=active.getBoundingClientRect(),n=nav.getBoundingClientRect();nav.scrollLeft+=r.left-n.left-16;}
})();
