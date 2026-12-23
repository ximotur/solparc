/* SolParc · service worker. Guarda l'app al dispositiu perquè s'òbriga sense connexió.
   La versió canvia a cada publicació; el navegador ho detecta i l'app avisa que n'hi ha una de nova. */
const VERSION = "solparc-360a5a6e1d62";
const FONTS = "solparc-fonts-1";
const CORE = ["./", "index.html", "carrers.json", "solparc-supabase.js", "privacitat.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];

self.addEventListener("install", function(e){
  e.waitUntil(caches.open(VERSION).then(function(c){
    return c.addAll(CORE.map(function(u){ return new Request(u, {cache: "reload"}); }));
  }));
});

self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k.indexOf("solparc-") === 0 && k !== VERSION && k !== FONTS; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener("message", function(e){ if(e.data === "skip") self.skipWaiting(); });

self.addEventListener("fetch", function(e){
  var r = e.request;
  if(r.method !== "GET") return;
  var u = new URL(r.url);
  if(u.origin === self.location.origin){
    // L'app i els carrers: sempre de la còpia guardada d'aquesta versió; la xarxa només si hi falta alguna cosa.
    var key = r.mode === "navigate" && !/\/privacitat\.html$/.test(u.pathname) ? "index.html" : r;
    e.respondWith(caches.open(VERSION).then(function(c){
      return c.match(key, {ignoreSearch: true}).then(function(hit){ return hit || fetch(r); });
    }));
    return;
  }
  if(u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com"){
    // Lletres: la còpia guardada primer, i es refresca per darrere quan hi ha xarxa.
    e.respondWith(caches.open(FONTS).then(function(c){
      return c.match(r).then(function(hit){
        var net = fetch(r).then(function(resp){ if(resp && (resp.ok || resp.type === "opaque")) c.put(r, resp.clone()); return resp; }).catch(function(){ return hit; });
        return hit || net;
      });
    }));
  }
  // La resta (temps d'Open-Meteo, enllaços externs) va directament a la xarxa.
});
