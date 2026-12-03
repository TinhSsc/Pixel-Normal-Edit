// Tu cap nhat khi co ban build moi — nguoi dung khong can xoa cache hay reload tay.
// __BUILD_SHA__ duoc Vite thay bang GITHUB_SHA luc build (xem vite.config.js).
import { t } from '../i18n/i18n.js'

const CHECK_INTERVAL_MS = 60_000
const RESET_KEY = 'pne_reset_for'

let registration = null
let inFlight = false
let banner = null
let stale = false

async function hardReset() {
  if (!__BUILD_SHA__) return

  // Chi dan mot lan cho moi SHA dich — tranh vong lap reload.
  try {
    if (sessionStorage.getItem(RESET_KEY) === __BUILD_SHA__) return
    sessionStorage.setItem(RESET_KEY, __BUILD_SHA__)
  } catch {
    return
  }

  try {
    const regs = (await navigator.serviceWorker?.getRegistrations()) || []
    await Promise.all(regs.map((r) => r.unregister()))
    const keys = await caches.keys()
    await Promise.all(keys.map((k) => caches.delete(k)))
  } catch {
    // Du don khong sach van reload de lay HTML/bundle moi tu network.
  }

  location.reload()
}

function showBanner() {
  if (banner || !document.body) return
  banner = document.createElement('div')
  banner.setAttribute('role', 'status')
  banner.style.cssText = [
    'position:fixed', 'left:50%', 'bottom:16px', 'transform:translateX(-50%)',
    'z-index:2147483647', 'display:flex', 'align-items:center', 'gap:10px',
    'padding:10px 14px', 'border-radius:10px', 'background:#1e1e24',
    'color:#fff', 'box-shadow:0 6px 24px rgba(0,0,0,.35)',
    'font:14px/1.3 system-ui,sans-serif',
  ].join(';')

  const label = document.createElement('span')
  label.textContent = t('app.newVersion')

  const button = document.createElement('button')
  button.textContent = t('app.update')
  button.style.cssText = [
    'border:0', 'border-radius:6px', 'padding:5px 10px', 'cursor:pointer',
    'background:#6c8cff', 'color:#fff', 'font:inherit',
  ].join(';')
  button.addEventListener('click', hardReset)

  banner.append(label, button)
  document.body.appendChild(banner)
}

async function checkForUpdate() {
  if (inFlight || !__BUILD_SHA__ || document.visibilityState !== 'visible') return
  inFlight = true
  try {
    const url = '/version.json?ts=' + Date.now()
    const response = await fetch(url, { cache: 'no-store' })
    if (!response.ok) return
    const payload = await response.json()
    const sha = payload && payload.sha
    if (!sha || sha === __BUILD_SHA__) return

    stale = true
    if (document.visibilityState !== 'visible') return hardReset()
    showBanner()
    if (registration) await registration.update()
  } catch {
    // Khong lam gian doan app khi khong doc duoc version.json.
  } finally {
    inFlight = false
  }
}

// Dang ky SW bang tay: updateViaCache 'none' bat browser luong fetch sw.js moi.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('/sw.js', { scope: '/', updateViaCache: 'none' })
    .then((r) => {
      registration = r
      return r.update()
    })
    .catch(() => {})
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    if (stale) hardReset()
    else checkForUpdate()
  } else {
    checkForUpdate()
  }
})

setTimeout(checkForUpdate, 0)
setInterval(checkForUpdate, CHECK_INTERVAL_MS)
