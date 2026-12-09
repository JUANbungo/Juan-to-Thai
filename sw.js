/* Juan to Thai — service worker
   Network-first for HTML/JS/JSON (fresh updates when online, cache fallback offline).
   Cache-first for icons and images. Translation APIs are never cached. */
const CACHE_NAME = "juan-to-thai-v54";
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
  "./data/dictionary.js",
  "./assets/jb-ads.js?v=8.43",
  "./juanbuddy.html",
  "./assets/sfx/hello.mp3",
  "./assets/sfx/exit.mp3",
  "./assets/ui/js/ui_icons.js?v=8.41",
  "./assets/ui/css/modern_theme.css?v=8.41",
  "./assets/app/global-search.js",
  "./assets/app/audio-cache.js",
  "./assets/app/url-handlers.js",
  "./firebase-messaging-sw.js",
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
,
  "./assets/ui/icons/badge_auto.svg",
  "./assets/ui/icons/badge_en.svg",
  "./assets/ui/icons/badge_th.svg",
  "./assets/ui/icons/badge_tl.svg",
  "./assets/ui/icons/ic_bolt.svg",
  "./assets/ui/icons/ic_bookmark.svg",
  "./assets/ui/icons/ic_brain.svg",
  "./assets/ui/icons/ic_bridge.svg",
  "./assets/ui/icons/ic_camera.svg",
  "./assets/ui/icons/ic_casual.svg",
  "./assets/ui/icons/ic_cat_basics.svg",
  "./assets/ui/icons/ic_cat_dating.svg",
  "./assets/ui/icons/ic_cat_emergency.svg",
  "./assets/ui/icons/ic_cat_food.svg",
  "./assets/ui/icons/ic_cat_greet.svg",
  "./assets/ui/icons/ic_cat_gym.svg",
  "./assets/ui/icons/ic_cat_isaan.svg",
  "./assets/ui/icons/ic_cat_market.svg",
  "./assets/ui/icons/ic_cat_muay.svg",
  "./assets/ui/icons/ic_cat_numbers.svg",
  "./assets/ui/icons/ic_cat_play.svg",
  "./assets/ui/icons/ic_cat_saved.svg",
  "./assets/ui/icons/ic_cat_shop.svg",
  "./assets/ui/icons/ic_cat_temple.svg",
  "./assets/ui/icons/ic_cat_time.svg",
  "./assets/ui/icons/ic_cat_transport.svg",
  "./assets/ui/icons/ic_check.svg",
  "./assets/ui/icons/ic_close.svg",
  "./assets/ui/icons/ic_coin.svg",
  "./assets/ui/icons/ic_copy.svg",
  "./assets/ui/icons/ic_deck.svg",
  "./assets/ui/icons/ic_exit.svg",
  "./assets/ui/icons/ic_export.svg",
  "./assets/ui/icons/ic_eye.svg",
  "./assets/ui/icons/ic_eye_off.svg",
  "./assets/ui/icons/ic_female.svg",
  "./assets/ui/icons/ic_flame.svg",
  "./assets/ui/icons/ic_globe.svg",
  "./assets/ui/icons/ic_headphones.svg",
  "./assets/ui/icons/ic_heart.svg",
  "./assets/ui/icons/ic_info.svg",
  "./assets/ui/icons/ic_install.svg",
  "./assets/ui/icons/ic_learn.svg",
  "./assets/ui/icons/ic_male.svg",
  "./assets/ui/icons/ic_mic.svg",
  "./assets/ui/icons/ic_music.svg",
  "./assets/ui/icons/ic_palette.svg",
  "./assets/ui/icons/ic_pen.svg",
  "./assets/ui/icons/ic_phone.svg",
  "./assets/ui/icons/ic_play.svg",
  "./assets/ui/icons/ic_puzzle.svg",
  "./assets/ui/icons/ic_refresh.svg",
  "./assets/ui/icons/ic_roleplay.svg",
  "./assets/ui/icons/ic_search.svg",
  "./assets/ui/icons/ic_settings.svg",
  "./assets/ui/icons/ic_signout.svg",
  "./assets/ui/icons/ic_slow.svg",
  "./assets/ui/icons/ic_sparkle.svg",
  "./assets/ui/icons/ic_speaker.svg",
  "./assets/ui/icons/ic_star.svg",
  "./assets/ui/icons/ic_swap.svg",
  "./assets/ui/icons/ic_talk.svg",
  "./assets/ui/icons/ic_target.svg",
  "./assets/ui/icons/ic_tools.svg",
  "./assets/ui/icons/ic_trash.svg",
  "./assets/ui/icons/ic_trophy.svg",
  "./assets/ui/icons/ic_tutor.svg",
  "./assets/ui/icons/ic_undo.svg",
  "./assets/ui/icons/ic_upload.svg",
  "./assets/ui/icons/ic_user.svg",
  "./assets/ui/icons/ic_x.svg"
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
  if (event.data && event.data.type === "JTT_PRECACHE_SHELL"){
    const reply = (msg) => { try{ event.source.postMessage(msg); }catch(_){ } };
    event.waitUntil(
      caches.open(CACHE_NAME).then(async (cache) => {
        let ok = 0, fail = 0;
        for(let i = 0; i < APP_SHELL.length; i++){
          const u = APP_SHELL[i];
          try{
            const r = await fetch(u, { credentials: "same-origin", cache: "reload" });
            if(r && (r.ok || r.type === "opaque")){ await cache.put(u, r); ok++; }
            else fail++;
          }catch(_){ fail++; }
          if(i % 8 === 0 || i === APP_SHELL.length - 1){
            reply({ type: "JTT_PRECACHE_PROGRESS", done: i + 1, total: APP_SHELL.length, ok: ok, fail: fail });
          }
        }
        reply({ type: "JTT_PRECACHE_DONE", ok: ok, fail: fail, total: APP_SHELL.length });
      })
    );
  }
  if (event.data && event.data.type === "JTT_REMINDER_PREFS"){
    event.waitUntil(jttReminderIdbSet("prefs", event.data.prefs || null));
  }
});

/* --- Daily Streak Reminder local fallback ---
   Prefs arrive from the page via postMessage and are stored in
   IndexedDB, so Periodic Background Sync (installed PWAs on
   Chromium/Android) can fire the reminder with no tab open. */
const REMINDER_DB = "jtt-reminder";
const REMINDER_STORE = "prefs";

function jttReminderIdbOpen(){
  return new Promise((res) => {
    const req = indexedDB.open(REMINDER_DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(REMINDER_STORE);
    req.onsuccess = () => res(req.result);
    req.onerror = () => res(null);
  });
}
function jttReminderIdbGet(key){
  return jttReminderIdbOpen().then((db) => new Promise((res) => {
    if(!db) return res(null);
    try{
      const rq = db.transaction(REMINDER_STORE, "readonly").objectStore(REMINDER_STORE).get(key);
      rq.onsuccess = () => res(rq.result || null);
      rq.onerror = () => res(null);
    }catch(e){ res(null); }
  }));
}
function jttReminderIdbSet(key, val){
  return jttReminderIdbOpen().then((db) => new Promise((res) => {
    if(!db) return res(false);
    try{
      const tx = db.transaction(REMINDER_STORE, "readwrite");
      tx.objectStore(REMINDER_STORE).put(val, key);
      tx.oncomplete = () => res(true);
      tx.onerror = () => res(false);
    }catch(e){ res(false); }
  }));
}

async function jttReminderDue(){
  const prefs = await jttReminderIdbGet("prefs");
  if(!prefs || !prefs.on) return false;
  const now = new Date();
  if(prefs.hour !== undefined && now.getHours() < prefs.hour) return false;
  const key = "done-" + now.toDateString();
  if(await jttReminderIdbGet(key)) return false;
  await jttReminderIdbSet(key, true);
  return true;
}

function jttReminderShow(){
  return self.registration.showNotification("Juan to Thai \u2014 Daily Streak Reminder", {
    body: "Kumusta! Huwag mong palampasin ang streak mo ngayon \u2014 mag-quiz o mag-aral na!",
    icon: "./icons/icon-192.png",
    badge: "./icons/icon-192.png",
    tag: "jtt-streak-reminder",
    renotify: true,
    data: { url: "./" }
  });
}

self.addEventListener("periodicsync", (event) => {
  if(event.tag !== "jtt-streak-reminder") return;
  event.waitUntil((async () => {
    if(await jttReminderDue()) await jttReminderShow();
  })());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "./";
  event.waitUntil((async () => {
    const clientList = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for(const client of clientList){
      try{ await client.focus(); return; }catch(e){ }
    }
    try{ await self.clients.openWindow(url); }catch(e){ }
  })());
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
