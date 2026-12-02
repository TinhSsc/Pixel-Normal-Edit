const STORAGE_KEY = 'pne_build_sha'
const CHECK_INTERVAL_MS = 60_000

let currentSha = null
let inFlight = false

try {
  currentSha = sessionStorage.getItem(STORAGE_KEY)
} catch {
  currentSha = null
}

async function checkForUpdate() {
  if (inFlight || document.visibilityState !== 'visible') return
  inFlight = true
  try {
    const response = await fetch(`/version.json?ts=${Date.now()}`, { cache: 'no-store' })
    if (!response.ok) return
    const payload = await response.json()
    const sha = payload && payload.sha
    if (!sha) return

    if (!currentSha) {
      currentSha = sha
      sessionStorage.setItem(STORAGE_KEY, sha)
      return
    }

    if (sha !== currentSha) {
      currentSha = sha
      sessionStorage.setItem(STORAGE_KEY, sha)
      const registration = await navigator.serviceWorker?.getRegistration()
      if (registration) await registration.update()
    }
  } catch {
    // Không làm gián đoạn app khi không đọc được version.json.
  } finally {
    inFlight = false
  }
}

checkForUpdate()
setInterval(checkForUpdate, CHECK_INTERVAL_MS)
document.addEventListener('visibilitychange', checkForUpdate)