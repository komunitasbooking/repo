importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

// langsung gantikan service worker lama
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

firebase.initializeApp({
  apiKey: "AIzaSyCtxdF_hpk9LgSHzbcjSeCBfGMBesdEXhg",
  authDomain: "bookingalarm-10146.firebaseapp.com",
  projectId: "bookingalarm-10146",
  storageBucket: "bookingalarm-10146.firebasestorage.app",
  messagingSenderId: "507173877394",
  appId: "1:507173877394:web:1620ec6696f1538803584b"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const d = payload.data || {};
  return self.registration.showNotification(d.title || "Notifikasi", { body: d.body || "", tag: d.tag });
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(clients.openWindow("https://komunitasbooking.github.io/repo/"));
});
