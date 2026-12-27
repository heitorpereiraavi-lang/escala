// Guarda o jogo no aparelho para funcionar sem internet.
// Ao publicar uma versão nova do jogo, troque o número abaixo (v1 -> v2).
const CACHE = 'escala-v72';
const FILES = ['./', './index.html', './manifest.webmanifest', './install.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Tenta a rede primeiro (pega atualizações); sem internet, usa a cópia guardada.
// Se a rede demorar mais que WAIT e já houver cópia, abre a cópia: o app nunca fica parado na logo.
const WAIT = 2500;
let slowAt = 0; // se a rede acabou de enroscar, os outros arquivos nem esperam
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const mine = new URL(e.request.url).origin === location.origin, page = e.request.mode === 'navigate';
  const saved = () => caches.match(e.request, { ignoreSearch: true }).then(m => m || (page ? caches.match('./index.html') : undefined));
  // 'no-cache': sempre pergunta ao site se mudou, em vez de confiar na cópia do navegador
  const net = (mine ? fetch(e.request.url, { cache: 'no-cache' }) : fetch(e.request)).then(r => {
    if (r.ok && mine) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {})); }
    return r;
  });
  if (!mine) { e.respondWith(net.catch(() => saved().then(m => m || Response.error()))); return; }
  e.waitUntil(net.catch(() => {}));
  e.respondWith(new Promise(res => {
    let done = false; const end = r => { if (!done && r) { done = true; res(r); } };
    const t = setTimeout(() => { slowAt = Date.now(); saved().then(end); }, Date.now() - slowAt < 15000 ? 0 : WAIT);
    net.then(r => { clearTimeout(t); if (r.ok) end(r); else saved().then(m => end(m || r)); },
      () => { clearTimeout(t); saved().then(m => end(m || Response.error())); });
  }));
});
