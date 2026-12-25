self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : { title: "Eslatma", body: "Vazifangiz vaqti keldi!" };
  event.waitUntil(
    self.registration.showNotification(data.title || "Eslatma", {
      body: data.body || "",
      icon: "icon.png",
      badge: "icon.png",
      vibrate: [200, 100, 200]
    })
  );
});