// Empty base means same-origin (e.g. the Vercel Python function at /api).
const configuredBase = import.meta.env.VITE_API_BASE_URL || ''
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
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    if (response.status === 401 && path !== '/auth/me') {
      window.dispatchEvent(new CustomEvent('reclaim:session-expired'))
    }
    console.error('RECLAIM API error:', response.status, `${API_BASE}/api/v1${path}`, data)
    const message = typeof data.detail === 'string'
      ? data.detail
      : Array.isArray(data.detail)
        ? data.detail.map((e) => e.msg || e.type || 'Invalid input').join(', ')
        : 'Something went wrong. Please try again.'
    throw new Error(message)
  }
  return data
}
