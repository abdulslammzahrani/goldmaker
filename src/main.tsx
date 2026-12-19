import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from '../app/App.tsx'
import '../styles/index.css'
import { registerServiceWorker } from '../app/utils/serviceWorker'

// Wait for DOM to be ready
function initApp() {
  try {
    // Get root element safely
    const rootElement = document.getElementById('root')

    if (!rootElement) {
      console.error('Root element not found. Creating it...')
      const newRoot = document.createElement('div')
      newRoot.id = 'root'
      document.body.appendChild(newRoot)
      return newRoot
    }

    return rootElement
  } catch (error) {
    console.error('Error getting root element:', error)
    throw error
  }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    const rootElement = initApp()
    try {
      createRoot(rootElement).render(
        <StrictMode>
          <App />
        </StrictMode>
      )
    } catch (error) {
      console.error('Error rendering app:', error)
      rootElement.innerHTML = `
        <div style="padding: 20px; text-align: center; font-family: Arial, sans-serif;">
          <h1>خطأ في تحميل التطبيق</h1>
          <p>حدث خطأ أثناء تحميل التطبيق. يرجى تحديث الصفحة.</p>
          <button onclick="window.location.reload()" style="padding: 10px 20px; margin-top: 10px; cursor: pointer;">
            تحديث الصفحة
          </button>
        </div>
      `
    }
  })
} else {
  // DOM is already ready
  const rootElement = initApp()
  try {
    createRoot(rootElement).render(
      <StrictMode>
        <App />
      </StrictMode>
    )
  } catch (error) {
    console.error('Error rendering app:', error)
    rootElement.innerHTML = `
      <div style="padding: 20px; text-align: center; font-family: Arial, sans-serif;">
        <h1>خطأ في تحميل التطبيق</h1>
        <p>حدث خطأ أثناء تحميل التطبيق. يرجى تحديث الصفحة.</p>
        <button onclick="window.location.reload()" style="padding: 10px 20px; margin-top: 10px; cursor: pointer;">
          تحديث الصفحة
        </button>
      </div>
    `
  }
}

// Register service worker for PWA (non-blocking)
try {
  // Delay service worker registration to avoid blocking app initialization
  setTimeout(() => {
    registerServiceWorker()
  }, 1000)
} catch (error) {
  console.error('Error registering service worker:', error)
  // Don't block app if service worker fails
}

// Global error handler
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error)
  // Don't show alert in production, just log
  if (process.env.NODE_ENV === 'development') {
    console.error('Error details:', {
      message: event.message,
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
      error: event.error
    })
  }
})

// Unhandled promise rejection handler
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason)
  // Prevent default browser error handling
  event.preventDefault()
})

