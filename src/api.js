// Empty base means same-origin (e.g. the Vercel Python function at /api).
const rawBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '')
// Tolerate a scheme-less host (e.g. "my-service.up.railway.app" pasted into the
// Vercel dashboard): without a scheme the browser treats it as a same-origin
// path, so API calls hit the SPA fallback (POSTs then fail with 405).
const configuredBase = rawBase && !rawBase.startsWith('/') && !/^https?:\/\//i.test(rawBase)
  ? `https://${rawBase}`
  : rawBase
const pointsAtLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/i.test(configuredBase)
const pageIsLocal = /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname)
// Never send a deployed site to localhost: ignore a stale localhost base on a real domain.
const API_BASE = pointsAtLocalhost && !pageIsLocal ? '' : configuredBase

export async function api(path, options = {}) {
  const headers = new Headers(options.headers || {})
  if (options.body !== undefined) headers.set('Content-Type', 'application/json')
  let response
  try {
    response = await fetch(`${API_BASE}/api/v1${path}`, {
      ...options,
      headers,
      credentials: 'include',
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    })
  } catch (err) {
    console.error('RECLAIM API request failed:', `${API_BASE}/api/v1${path}`, err)
    throw new Error('Can’t reach RECLAIM right now. Check your connection and try again.')
  }
  if (response.status === 204) return null
  const contentType = response.headers.get('content-type') || ''
  const isJson = contentType.includes('application/json')
  const data = isJson ? await response.json().catch(() => ({})) : await response.text()
  if (!response.ok) {
    if (response.status === 401 && path !== '/auth/me') {
      window.dispatchEvent(new CustomEvent('reclaim:session-expired'))
    }
    console.error('RECLAIM API error:', response.status, `${API_BASE}/api/v1${path}`, data)
    const detail = isJson && data ? data.detail : undefined
    const message = typeof detail === 'string'
      ? detail
      : Array.isArray(detail)
        ? detail.map((e) => e.msg || e.type || 'Invalid input').join(', ')
        : `Something went wrong (${response.status}). Please try again.`
    throw new Error(message)
  }
  if (!isJson) {
    // The API answered with HTML (e.g. the SPA fallback) instead of data.
    console.error('RECLAIM API returned a non-JSON response:', `${API_BASE}/api/v1${path}`, contentType)
    throw new Error('Unexpected response from RECLAIM. Please try again.')
  }
  return data
}
