/* Juan to Thai — service worker
   Network-first for HTML/JS/JSON (fresh updates when online, cache fallback offline).
   Cache-first for icons and images. Translation APIs are never cached. */
const CACHE_NAME = "juan-to-thai-v48";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-512-maskable.png",
  "./data/culture.js",
  "./data/npc.js",
  "./data/extras.js",
  "./assets/sfx/hello.mp3",
  "./assets/sfx/exit.mp3",
  "./assets/ui/js/ui_icons.js?v=8.41",
  "./assets/ui/css/modern_theme.css?v=8.41",
  "./assets/app/global-search.js",
  "./assets/app/audio-cache.js",
  "./assets/app/url-handlers.js",
  "./assets/ui/brand/app_logo.png",
  "./assets/ui/brand/app_logo_circle.png",
  "./assets/ui/icons/badge_tl.svg",
  "./assets/ui/icons/badge_th.svg",
  "./assets/ui/icons/badge_en.svg",
  "./assets/ui/icons/ic_swap.svg",
  "./assets/ui/icons/ic_mic.svg",
  "./assets/ui/icons/ic_speaker.svg",
  "./assets/ui/icons/ic_copy.svg",
  "./assets/ui/icons/ic_bookmark.svg",
  "./assets/ui/icons/ic_sparkle.svg",
  "./assets/ui/icons/ic_casual.svg",
  "./assets/ui/icons/ic_male.svg",
  "./assets/ui/icons/ic_female.svg",
  "./assets/ui/icons/ic_user.svg",
  "./assets/ui/icons/ic_signout.svg",
  "./assets/ui/nav/nav_translate.svg",
  "./assets/ui/nav/nav_phrasebook.svg",
  "./assets/ui/nav/nav_cards.svg",
  "./assets/ui/nav/nav_quiz.svg",
  "./assets/ui/nav/nav_profile.svg",
  "./assets/ui/buttons/btn_primary_modern.svg",
  "./assets/ui/buttons/btn_secondary_modern.svg",
  "./assets/ui/buttons/pill_idle.png",
  "./assets/ui/buttons/pill_active.png",
  "./assets/ui/buttons/btn_primary_modern.png",
  "./assets/ui/buttons/btn_secondary_modern.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

const NEVER_CACHE_HOSTS = [
  "generativelanguage.googleapis.com",
  "api.mymemory.translated.net",
  "api-b2b.backenster.com",
  "juan-to-thai-api.datudaisy11.workers.dev",
  "www.gstatic.com",
  "firebaseio.com",
  "identitytoolkit.googleapis.com",
  "firestore.googleapis.com"
];

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (NEVER_CACHE_HOSTS.some((h) => url.hostname === h)) return;

  const isIcon = url.pathname.includes("/icons/") || /\.(png|svg|ico|webp)$/i.test(url.pathname);

  if (isIcon) {
    event.respondWith(
      caches.match(req).then((hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok && url.origin === self.location.origin) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        }).catch(() => hit)
      )
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && url.origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((hit) => hit || caches.match("./index.html"))
      )
  );
});
