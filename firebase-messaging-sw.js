/* Juan to Thai — Firebase Cloud Messaging service worker (Web Push)
   Receives background push for the Daily Streak Reminder.
   Registered automatically by firebase.messaging() at the
   firebase-cloud-messaging-push-scope, so it never conflicts with sw.js. */
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

const JTT_FIREBASE_CFG = {
  apiKey: "AIzaSyCAobKt4bxggP8u-YKgXqfjdFet2zqOY7Q",
  authDomain: "juan-to-thai-bf1b2.firebaseapp.com",
  projectId: "juan-to-thai-bf1b2",
  storageBucket: "juan-to-thai-bf1b2.firebasestorage.app",
  messagingSenderId: "542337421091",
  appId: "1:542337421091:web:6a4447f59d1d2ac2bb8696"
};

try{
  firebase.initializeApp(JTT_FIREBASE_CFG);
  const messaging = firebase.messaging();
  messaging.onBackgroundMessage((payload) => {
    const n = payload.notification || {};
    const data = payload.data || {};
    self.registration.showNotification(n.title || "Juan to Thai \u2014 Daily Streak Reminder", {
      body: n.body || "Kumusta! Huwag mong palampasin ang streak mo ngayon \u2014 mag-quiz o mag-aral na!",
      icon: "./icons/icon-192.png",
      badge: "./icons/icon-192.png",
      tag: data.tag || "jtt-streak-reminder",
      renotify: true,
      data: { url: "./" }
    });
  });
}catch(e){ }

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
