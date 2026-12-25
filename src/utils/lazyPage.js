// React.lazy, but safe across deploys. Every deploy replaces the hashed page
// files, so a tab opened before it asks for files that no longer exist. One
// reload picks up the new version; if that does not help, the error reaches
// ErrorBoundary instead of blanking the site.

import { lazy } from "react";

const KEY = "nadipudi_chunk_reload";
const RETRY_AFTER_MS = 30000;

function shouldReload() {
  if (!navigator.onLine) return false;
  try {
    const last = Number(sessionStorage.getItem(KEY)) || 0;
    if (Date.now() - last < RETRY_AFTER_MS) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
    return true;
  } catch {
    // Without storage we could not tell a first failure from a reload loop.
    return false;
  }
}

export function lazyPage(load) {
  return lazy(() =>
    load().catch((err) => {
      if (!shouldReload()) throw err;
      window.location.reload();
      return new Promise(() => {}); // keep the loading message until the reload
    })
  );
}
