const cacheName = 'nomadverse-v5';
const files = [
    './', './index.html', './assets/css/style.css', './assets/css/explorer.css', './assets/css/world.css', './app.webmanifest',
    './icon-192.png', './icon-512.png', './assets/steppe.svg',
    './assets/audio/steppe.mp3', './assets/audio/yatga.mp3',
    './assets/fonts/NotoSansMongolian-Regular.ttf',
    ...['main', 'games', 'journey', 'arcade', 'atlas', 'profile', 'tabletop', 'classics', 'heritage', 'reader', 'rewards', 'backup', 'interface', 'expedition', 'soundscape', 'festival', 'landscape', 'camp', 'passport', 'world', 'migration', 'valley3d'].map(name => './assets/js/' + name + '.js')
];
self.addEventListener('install', event => {
    event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)));
});
self.addEventListener('activate', event => {
    event.waitUntil(caches.keys().then(keys => Promise.all(keys
        .filter(key => key.startsWith('nomadverse-') && key !== cacheName)
        .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
    event.respondWith(fetch(request).catch(async () => {
        const cache = await caches.open(cacheName);
        return await cache.match(request, {ignoreSearch: true}) ||
            (request.mode === 'navigate' ? cache.match('./index.html') : Response.error());
    }));
});
