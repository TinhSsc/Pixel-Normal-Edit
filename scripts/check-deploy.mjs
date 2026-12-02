const urlArg = process.env.URL
const expectedSha = process.env.EXPECTED_SHA
const checkHeaders = process.env.SKIP_HEADERS !== '1'
const skipVersion = process.env.SKIP_VERSION === '1'
const problems = []

if (!urlArg) problems.push('thiếu biến URL')
if (!skipVersion && !expectedSha) problems.push('thiếu biến EXPECTED_SHA')

async function get(path) {
  const target = new URL(path, urlArg)
  return fetch(target, { cache: 'no-store', redirect: 'manual' })
}

if (urlArg && (skipVersion || expectedSha)) {
  try {
    const html = await get('/')
    if (html.status !== 200) problems.push(`/ trả HTTP ${html.status}`)
    const redirect = html.headers.get('location')
    if (redirect) problems.push(`/ bị redirect sang ${redirect}`)
    if (checkHeaders) {
      const cacheControl = html.headers.get('cache-control') || ''
      if (!/no-cache|must-revalidate/.test(cacheControl)) {
        problems.push(`/ thiếu no-cache/must-revalidate: "${cacheControl}"`)
      }
      const cdnCacheControl = html.headers.get('cdn-cache-control') || ''
      if (!/no-cache/.test(cdnCacheControl)) {
        problems.push(`/ thiếu CDN-Cache-Control: no-cache: "${cdnCacheControl}"`)
      }
    }

    const sw = await get('/sw.js')
    if (sw.status !== 200) problems.push(`/sw.js trả HTTP ${sw.status}`)
    const swRedirect = sw.headers.get('location')
    if (swRedirect) problems.push(`/sw.js bị redirect sang ${swRedirect}`)
    if (checkHeaders) {
      const swCache = sw.headers.get('cache-control') || ''
      if (!/no-cache/.test(swCache)) {
        problems.push(`/sw.js thiếu no-cache: "${swCache}"`)
      }
      const swScope = (sw.headers.get('service-worker-allowed') || '').trim()
      if (swScope !== '/') {
        problems.push(`/sw.js thiếu Service-Worker-Allowed: /: "${swScope}"`)
      }
    }

    if (!skipVersion) {
    const version = await get(`/version.json?ts=${Date.now()}`)
    const versionType = version.headers.get('content-type') || ''
    if (version.status !== 200) {
      problems.push(`/version.json trả HTTP ${version.status}`)
    } else if (/text\/html/.test(versionType)) {
      problems.push('/version.json trả HTML — file không có trong deploy, rewrite SPA đang nuốt request')
    } else {
      let payload = null
      try {
        payload = await version.json()
      } catch {
        problems.push('/version.json không phải JSON hợp lệ')
      }
      if (payload) {
        if (!payload.sha) problems.push('/version.json thiếu trường sha')
        else if (payload.sha !== expectedSha) {
          problems.push(`sha sai: deploy=${payload.sha} kỳ vọng=${expectedSha}`)
        }
      }
    }
    }
  } catch (error) {
    problems.push(`lỗi khi gọi ${urlArg}: ${error.message}`)
  }
}

if (problems.length) {
  console.error('SMOKE FAILED')
  for (const problem of problems) console.error(`- ${problem}`)
  process.exitCode = 1
} else {
  console.log(`SMOKE OK — ${urlArg} — sha ${expectedSha || '(bỏ qua kiểm tra version)'}`)
}