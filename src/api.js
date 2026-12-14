// Empty base means same-origin (e.g. the Vercel Python function at /api).
const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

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
  } catch {
    throw new Error('Can’t reach RECLAIM right now. Check your connection and try again.')
  }
  if (response.status === 204) return null
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    if (response.status === 401 && path !== '/auth/me') {
      window.dispatchEvent(new CustomEvent('reclaim:session-expired'))
    }
    const message = typeof data.detail === 'string'
      ? data.detail
      : Array.isArray(data.detail)
        ? data.detail.map((e) => e.msg || e.type || 'Invalid input').join(', ')
        : 'Something went wrong. Please try again.'
    throw new Error(message)
  }
  return data
}
