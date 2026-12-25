import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Registered from here (not index.html) so the path is right on every page.
// The Android app already has its files on the device, so it does not need it.
if ("serviceWorker" in navigator && import.meta.env.PROD && import.meta.env.MODE !== "android") {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .then((reg) => reg.update())
      .catch((err) => console.log("SW registration failed: ", err));
  });
}
