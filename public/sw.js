// Minimal service worker — enables "Add to Home Screen" / installability.
// Network passthrough for now (no offline caching yet).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => { /* default network behavior */ });
