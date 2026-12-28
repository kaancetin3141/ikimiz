/* İkimiz — telefon bildirimleri. Sayfa ve dosyalar önbelleğe alınmaz. */

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

const openWindows = () => self.clients.matchAll({ type: "window", includeUncontrolled: true });

self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {};
  event.waitUntil(
    (async () => {
      // Uygulama ekrandaysa mesaj zaten görünür. Safari gösterilmeyen bildirim yüzünden
      // izni geri aldığı için orada her zaman gösterilir.
      const canSkip = /Chrome\/|Firefox\//.test(self.navigator.userAgent);
      if (canSkip && data.tag !== "test" && (await openWindows()).some((c) => c.visibilityState === "visible")) return;
      await self.registration.showNotification(data.title || "İkimiz", {
        body: data.body || "",
        tag: data.tag || "ikimiz",
        renotify: true,
        icon: "/icon-192.png",
        badge: "/icon-192.png",
        data: { view: data.view || "dashboard" },
      });
    })()
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const { view } = event.notification.data;
  event.waitUntil(
    (async () => {
      const [client] = await openWindows();
      if (!client) return self.clients.openWindow(`/?view=${view}`);
      client.postMessage({ view });
      return client.focus();
    })()
  );
});
