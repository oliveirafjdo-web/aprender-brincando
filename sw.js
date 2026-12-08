// Guarda o jogo no celular para funcionar sem internet.
// Com internet, sempre busca a versão mais nova; sem internet, usa a cópia guardada.
// Ao mudar algum arquivo do jogo, aumente o número da versão abaixo.
const CACHE = "aprender-v5";
const ARQUIVOS = ["./", "index.html", "estilo.css", "jogo.js", "manifest.json", "icone.svg", "icone-192.png", "icone-512.png"];

self.addEventListener("install", e => {
  // cache: "reload" ignora o cache do navegador e baixa direto do site
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: "reload" })))));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
    // recarrega as páginas abertas para já mostrar a versão nova
    const abertas = await self.clients.matchAll({ type: "window" });
    abertas.forEach(c => c.navigate(c.url).catch(() => {}));
  })());
});

// Primeiro a internet (versão mais nova); se falhar, a cópia guardada
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const r = await fetch(e.request.url, { cache: "no-cache" });
      if (r.ok) c.put(e.request, r.clone());
      return r;
    } catch (_) {
      return (await c.match(e.request, { ignoreSearch: true })) || (await c.match("./")) || Response.error();
    }
  })());
});
