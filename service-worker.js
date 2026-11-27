/* Zela — Service Worker
   Estratégia: pré-cache dos arquivos essenciais (App Shell) + "stale-while-revalidate"
   para os demais GET do mesmo domínio. Para publicar uma nova versão dos arquivos,
   basta incrementar VERSAO: o evento "activate" apaga os caches antigos. */
const VERSAO = 'v1';
const PREFIXO = 'zela-cache-';
const CACHE = PREFIXO + VERSAO;

const ARQUIVOS = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './js/navegacao.js',
  './js/estado.js',
  './js/armazenamento.js',
  './js/interface.js',
  './js/validacao.js',
  './js/dispositivo.js',
  './data/dados.json',
  './manifest.json',
  './assets/imagens/icone.svg'
];

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ARQUIVOS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((chaves) => Promise.all(
        chaves.filter((c) => c.startsWith(PREFIXO) && c !== CACHE).map((c) => caches.delete(c))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (evento) => {
  const req = evento.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  evento.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const emCache = await cache.match(req, { ignoreSearch: true });
      const rede = fetch(req)
        .then((resp) => {
          if (resp && resp.ok) cache.put(req, resp.clone());
          return resp;
        })
        .catch(() => null);
      if (emCache) { rede.catch(() => {}); return emCache; }
      const resp = await rede;
      if (resp) return resp;
      if (req.mode === 'navigate') return cache.match('./index.html');
      return new Response('Sem conexão e recurso fora do cache.', {
        status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    })
  );
});
