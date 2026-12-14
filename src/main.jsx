import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

class RootErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('RECLAIM failed to render:', error, info)
  }

  clearCacheAndReload = async () => {
    try {
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations()
        await Promise.all(registrations.map((r) => r.unregister()))
      }
      if ('caches' in window) {
        const keys = await caches.keys()
        await Promise.all(keys.map((key) => caches.delete(key)))
      }
    } catch {
      // best effort — reload regardless
    }
    window.location.reload()
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: '#f4f6f1', fontFamily: 'system-ui, sans-serif', color: '#1d2b21' }}>
        <div style={{ maxWidth: 440, textAlign: 'center' }}>
          <h1 style={{ fontSize: 22, marginBottom: 10 }}>RECLAIM hit a snag</h1>
          <p style={{ fontSize: 14, lineHeight: 1.6, color: '#4b5a4f' }}>
            Something went wrong loading the app. Your recovery data is safe on the server — reloading usually fixes this.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 20, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{ padding: '10px 18px', borderRadius: 10, border: 0, background: '#375744', color: '#fff', fontSize: 14, cursor: 'pointer' }}
            >
              Reload app
            </button>
            <button
              type="button"
              onClick={this.clearCacheAndReload}
              style={{ padding: '10px 18px', borderRadius: 10, border: '1px solid #b9c6b4', background: '#fff', color: '#375744', fontSize: 14, cursor: 'pointer' }}
            >
              Clear cached data &amp; reload
            </button>
          </div>
        </div>
      </div>
    )
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  </StrictMode>,
)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.error('RECLAIM offline shell could not be registered.', error)
    })
  })
}
