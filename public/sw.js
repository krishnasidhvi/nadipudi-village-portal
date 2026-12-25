// Service worker: lets the site open without a connection.
//
// scripts/postbuild.js fills in BUILD with this build's files. Files under
// assets/ have a hash in their name, so a cached copy never goes stale.
const BUILD = { entry: "", precache: [], assets: [] };

const CACHE_NAME = "nadipudi-portal-v4";
const HOME = new URL("./", self.location).href;
const toUrl = (file) => new URL(file, HOME).href;
const ASSETS = new Set(BUILD.assets.map(toUrl));
const MATCH = { ignoreVary: true };

async function install() {
  const cache = await caches.open(CACHE_NAME);
  // Only files that changed since the last build are downloaded.
  await Promise.all(
    BUILD.precache.map(async (file) => {
      if (!(await cache.match(toUrl(file), MATCH))) await cache.add(toUrl(file));
    })
  );
  // The page is stored last, and only if it belongs to this build, so the
  // cached page never points at files that are not cached.
  const page = await fetch(HOME, { cache: "reload" });
  if (!page.ok || !(await page.clone().text()).includes(BUILD.entry)) {
    throw new Error("page and service worker are from different builds");
  }
  await cache.put(HOME, page);
  await self.skipWaiting();
}

async function activate() {
  for (const key of await caches.keys()) {
    if (key !== CACHE_NAME) await caches.delete(key);
  }
  // Drop files left over from earlier builds.
  const cache = await caches.open(CACHE_NAME);
  for (const request of await cache.keys()) {
    if (request.url.startsWith(toUrl("assets/")) && !ASSETS.has(request.url)) await cache.delete(request);
  }
  await self.clients.claim();
}

self.addEventListener("install", (event) => event.waitUntil(install()));
self.addEventListener("activate", (event) => event.waitUntil(activate()));

// Always the network first for pages, so visitors get the latest version.
// Offline, every address opens the cached app, which shows the right page.
async function openPage(request) {
  try {
    return await fetch(request);
  } catch (err) {
    const page = await caches.match(HOME, MATCH);
    if (page) return page;
    throw err;
  }
}

async function fetchAndStore(request) {
  const response = await fetch(request);
  if (response.status === 200 && response.type === "basic") {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, response.clone()).catch(() => {}); // e.g. storage full
  }
  return response;
}

async function openAsset(request) {
  return (await caches.match(request, MATCH)) || fetchAndStore(request);
}

// Icons and the manifest keep the same name when they change.
async function openOther(request) {
  try {
    return await fetchAndStore(request);
  } catch (err) {
    const cached = await caches.match(request, MATCH);
    if (cached) return cached;
    throw err;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  if (request.mode === "navigate") {
    event.respondWith(openPage(request));
    return;
  }
  // Other sites (weather, map images) always go to the network.
  if (new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(request.url.startsWith(toUrl("assets/")) ? openAsset(request) : openOther(request));
});
