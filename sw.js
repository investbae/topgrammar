/* Service Worker - TopGrammar PWA */
var CACHE_NAME = 'tg-v91-site-202701030030';
var HOME_BUILD = '20270103-site-1';

self.addEventListener('message', function (event) {
  if (event.data && event.data.type === 'TG_GET_BUILD' && event.ports[0]) {
    event.ports[0].postMessage({ build: HOME_BUILD });
  }
});

function documentBuild(client, timeout) {
  return new Promise(function (resolve) {
    var channel = new MessageChannel();
    var timer = setTimeout(function () { finish(null); }, timeout);
    function finish(build) {
      clearTimeout(timer);
      channel.port1.close();
      resolve(build);
    }
    channel.port1.onmessage = function (event) {
      finish(event.data && event.data.build);
    };
    try {
      client.postMessage({ type: 'TG_GET_DOCUMENT_BUILD' }, [channel.port2]);
    } catch (error) { finish(null); }
  });
}

function refreshOldHomepages() {
  return self.clients.matchAll({ type: 'window' }).then(function (clients) {
    return Promise.all(clients.map(function (client) {
      var url = new URL(client.url);
      if (url.origin !== self.location.origin ||
          (url.pathname !== '/' && url.pathname !== '/index.html')) return;
      return documentBuild(client, 1000).then(function (build) {
        if (build === HOME_BUILD) return;
        // A legacy controllerchange handler may already have reloaded this tab.
        return self.clients.get(client.id).then(function (current) {
          if (!current) return;
          return documentBuild(current, 200).then(function (latest) {
            if (latest === HOME_BUILD) return;
            return self.clients.get(current.id).then(function (target) {
              if (!target) return;
              var destination = new URL(target.url);
              if (destination.origin === self.location.origin &&
                  (destination.pathname === '/' || destination.pathname === '/index.html')) {
                // Start navigation, but do not await its response during activate:
                // that response can itself wait for this worker to finish activating.
                target.navigate(target.url).catch(function () {});
              }
            });
          });
        });
      }).catch(function () { /* A closed/navigating tab needs no intervention. */ });
    }));
  });
}

var STATIC_ASSETS = [
  "/css/bright.css?v=202701010005",
  "/css/bright-sub.css?v=202701012200",
  "/css/public-navigation.css?v=202612301200",
  "/js/public-navigation.js?v=202701012200",
  "/css/admissions-2027.css?v=202701030030",
  "/js/admissions-2027.js?v=202701022130",
  "/",
  "/index.html",
  "/404.html",
  "/about.html",
  "/campus.html",
  "/careers.html",
  "/curriculum.html",
  "/guide.html",
  "/haengsin.html",
  "/hwajeong.html",
  "/leveltest.html",
  "/payment.html",
  "/privacy.html",
  "/resources.html",
  "/schools.html",
  "/suneung.html",
  "/suneung-2027.html",
  "/terms.html",
  "/css/tg29-fonts.css?v=202701012200",
  "/css/shell29.css?v=202701012200",
  "/css/home29.css?v=202701030030",
  "/css/sub29.css?v=202701021200",
  "/css/sn31.css?v=202701020730",
  "/js/sn31.js?v=202612281310",
  "/js/go31.js?v=202612281310",
  "/css/v36.css?v=202612281310",
  "/js/v36.js?v=202612281310",
  "/full-preview.js?v=54",
  "/gallery-accessibility.js?v=55",
  "/gallery-page.js?v=0b56a012b9",
  "/js/core.js?v=14",
  "/js/local-seo.js?v=1",
  "/js/sw-register.js?v=7",
  "/js/tg27.js?v=202612281310",
  "/site-analytics.js?v=54",
  "/visible-nav.js?v=55",
  "/fonts/tgw1-a.woff2",
  "/fonts/tgw1-b.woff2",
  "/images/home/room-960.webp",
  "/images/home/room-1600.webp",
  "/images/home/sign-960.webp",
  "/images/home/sign-1600.webp",
  "/images/home/book-960.webp",
  "/images/home/wall-960.webp",
  "/images/home/wall-1600.webp",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_01.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_02.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_03.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_04.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_05.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_06.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_07.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_08.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_09.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_10.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_11.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_12.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_13.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_14.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_15.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_16.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_17.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_18.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_19.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_20.jpg",
  "/images/campus/haengsin/KakaoTalk_20260307_104458231_21.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_01.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_02.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_03.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_04.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_05.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_06.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_07.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_08.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_09.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_10.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_11.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_12.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_13.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_14.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_15.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_16.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_17.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_18.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_19.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_20.jpg",
  "/images/campus/hwajeong/KakaoTalk_20260307_104454101_21.jpg",
  "/images/icon-192.png",
  "/images/logo-icon.svg",
  "/images/\uae40\uc815\uc774 \uc6d0\uc7a5\ub2d8 \uc0ac\uc9c4.jpeg",
  "/manifest.json",
  "/results-popup.js?v=202701012200",
  "/suneung-popup.js?v=202701012200"
];
/* 폰트(Pretendard CDN)는 precache에서 제외 — addAll은 원자적이라 CDN 일시 불통 시
   SW 설치 전체가 실패함. 폰트는 아래 fetch 핸들러의 런타임 cache-first로 처리한다. */



/* Only homepage documents are required for a homepage update. A temporary
   failure of a secondary page must not leave returning visitors on old HTML. */
self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(['/', '/index.html'].map(function (asset) {
        return new Request(asset, { cache: 'reload' });
      })).then(function () {
        return Promise.all(STATIC_ASSETS.filter(function (asset) {
          return asset !== '/' && asset !== '/index.html';
        }).map(function (asset) {
          var controller = new AbortController();
          var timer = setTimeout(function () { controller.abort(); }, 5000);
          return fetch(new Request(asset, { cache: 'reload', signal: controller.signal }))
            .then(function (response) {
              if (response.ok) return cache.put(asset, response);
            }).catch(function () {
              /* Runtime fetch retries missing optional assets when requested. */
            }).then(function () { clearTimeout(timer); });
        }));
      });
    }).then(function () { return self.skipWaiting(); })
  );
});

/* Activate: purge old caches */
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k.indexOf('tg-') === 0 && k !== CACHE_NAME; })
            .map(function (k) { return caches.delete(k); })
      );
    }).then(function () { return self.clients.claim(); })
      .then(refreshOldHomepages)
  );
});

/* Fetch: cache-first for static, network-first for API/navigation */
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  // Never cache mutations or third-party responses.
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;

  /* API calls: network-only, skip cache entirely */
  if (url.pathname.startsWith('/api/')) {
    e.respondWith(
      fetch(e.request).catch(function () {
        return new Response(JSON.stringify({ error: 'offline' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' }
        });
      })
    );
    return;
  }

  /* HTML navigation: network-first with cache fallback */
  if (e.request.mode === 'navigate' ||
      (e.request.headers.get('accept') || '').indexOf('text/html') !== -1) {
    e.respondWith(
      fetch(e.request, { cache: 'no-cache' }).then(function (res) {
        if (res.ok && !/no-store|private/i.test(res.headers.get('Cache-Control') || '')) {
          var clone = res.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(e.request, clone);
          });
        }
        return res;
      }).catch(function () {
        return caches.match(e.request).then(function (r) {
          return r || caches.match('/404.html');
        });
      })
    );
    return;
  }

  /* Static assets (CSS, JS, fonts, images): cache-first with network fallback */
  /* Versioned URLs are distinct assets. Never reuse an older ?v= response. */
  e.respondWith(
    caches.open(CACHE_NAME).then(function (cache) { return cache.match(e.request); }).then(function (cached) {
      if (cached) return cached;
      var options = /\.(css|js)$/.test(url.pathname) ? { cache: 'no-cache' } : {};
      return fetch(e.request, options).then(function (res) {
        if (res.ok && !/no-store|private/i.test(res.headers.get('Cache-Control') || '')) {
          var clone = res.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(e.request, clone);
          });
        }
        return res;
      });
    })
  );
});
