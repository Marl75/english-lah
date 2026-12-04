/* Service worker : l'app s'ouvre et fonctionne hors connexion.
   Fichiers de l'app : réseau d'abord (pour avoir la dernière version), cache en secours.
   Polices et bibliothèques Firebase : cache d'abord. Changer VERSION à chaque mise en ligne.
   Le site marl75.github.io est partagé entre plusieurs applis : on ne supprime que nos propres caches (préfixe « lah- »). */
const VERSION = "lah-v5";
const SHELL = ["./", "index.html", "css/styles.css", "js/content.js", "js/extra.js", "js/check.js", "js/data.js", "js/app.js",
  "manifest.json", "icon-32.png", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("lah-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const isStatic = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com" || (url.hostname === "www.gstatic.com" && url.pathname.startsWith("/firebasejs/"));
  if (isStatic) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res; })));
    return;
  }
  if (url.origin !== location.origin) return;
  e.respondWith(fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return res; })
    .catch(() => caches.match(req, {ignoreSearch: true}).then(hit => hit || caches.match("index.html"))));
});
