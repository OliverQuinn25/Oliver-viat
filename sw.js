// Versão: mude este valor a cada entrega (o navegador só instala um novo SW se este ficheiro mudar).
const VERSAO = 'lavagem-v45';
const PREFIXO = 'lavagem-';
const CASA = [
  './', 'index.html', 'manifest.webmanifest',
  'vendor/dexie.min.js', 'vendor/jszip.min.js', 'vendor/tesseract.min.js', 'vendor/fonts.css',
  'vendor/fonts/barlow-latin-400-normal.woff2', 'vendor/fonts/barlow-latin-500-normal.woff2',
  'vendor/fonts/barlow-condensed-latin-600-normal.woff2', 'vendor/fonts/barlow-condensed-latin-800-normal.woff2',
  'assets/icon-192.png', 'assets/icon-512.png', 'assets/icon-maskable-512.png', 'assets/icon-maskable-192.png', 'assets/apple-touch-icon.png', 'assets/logo-ticket.png', 'assets/bg-car-wash-spa.png'
];
const OCR = [
  'vendor/tesseract/worker.min.js', 'vendor/tesseract/tesseract-core-lstm.wasm.js',
  'vendor/tesseract/tesseract-core-simd-lstm.wasm.js', 'vendor/tesseract/lang/eng.traineddata.gz'
];
const OPCIONAL = []; // ficheiros extra que não devem bloquear a instalação se faltarem
const LIMITE_REDE = 4000; // ms: com rede lenta usa a cache em vez de esperar

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSAO);
    await Promise.all(CASA.map(async u => { const r = await fetch(new Request(u, {cache:'reload'})); if (!r.ok) throw new Error(u); await c.put(u, r); }));
    for (const u of OPCIONAL) { try { await c.add(new Request(u, {cache:'reload'})); } catch (err) {} }
    for (const u of OCR) { try { await c.add(new Request(u, {cache:'reload'})); } catch (err) {} }
    // Sem skipWaiting aqui: a nova versão espera até a pessoa tocar em "Atualizar" na app.
  })());
});

// A app envia este sinal quando a pessoa toca em "Atualizar".
self.addEventListener('message', e => { if (e.data && e.data.tipo === 'SKIP_WAITING') self.skipWaiting(); });

// Só apaga caches desta app com versão antiga. Nunca mexe em IndexedDB (os dados do Dexie ficam intactos).
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.indexOf(PREFIXO) === 0 && k !== VERSAO) await caches.delete(k);
    await self.clients.claim();
  })());
});

const ehApp = (r, u) => r.mode === 'navigate' || /\.(html|js|css|webmanifest|json)$/i.test(u.pathname) || u.pathname.endsWith('/');
const pesado = u => /\/vendor\/(tesseract\/|fonts\/)/.test(u.pathname) || /\.(png|jpe?g|webp|woff2|gz|wasm)$/i.test(u.pathname);

async function redePrimeiro(r, c){
  try {
    const res = await Promise.race([
      fetch(new Request(r, {cache:'no-cache'})),
      new Promise((_, ko) => setTimeout(() => ko(new Error('lento')), LIMITE_REDE))
    ]);
    if (res && res.ok){ c.put(r.mode === 'navigate' ? 'index.html' : r, res.clone()); return res; }
    throw new Error('http');
  } catch (err) {
    const hit = await c.match(r, {ignoreSearch:true}) || (r.mode === 'navigate' ? await c.match('index.html') : null);
    if (hit) return hit;
    return fetch(r).catch(() => Response.error());
  }
}

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSAO);
    if (ehApp(r, u) && !pesado(u)) return redePrimeiro(r, c);
    const hit = await c.match(r, {ignoreSearch:true});
    if (hit) return hit;
    try { const res = await fetch(r); if (res && res.ok) c.put(r, res.clone()); return res; } catch (err) { return Response.error(); }
  })());
});
