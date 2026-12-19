/**
 * Service Worker Registration
 * تسجيل Service Worker
 */

export function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    try {
      window.addEventListener('load', () => {
        try {
          navigator.serviceWorker
            .register('/sw.js')
            .then((registration) => {
              try {
                console.log('[Service Worker] Registered successfully:', registration.scope);
                
                // Check for updates periodically
                setInterval(() => {
                  try {
                    registration.update();
                  } catch (error) {
                    console.error('[Service Worker] Error checking for updates:', error);
                  }
                }, 60 * 60 * 1000); // Check every hour
              } catch (error) {
                console.error('[Service Worker] Error in registration callback:', error);
              }
            })
            .catch((error) => {
              console.error('[Service Worker] Registration failed:', error);
              // Don't crash the app if service worker fails
            });

          // Handle service worker updates
          try {
            navigator.serviceWorker.addEventListener('controllerchange', () => {
              try {
                console.log('[Service Worker] Controller changed - reloading...');
                // Optionally reload the page
                // window.location.reload();
              } catch (error) {
                console.error('[Service Worker] Error handling controller change:', error);
              }
            });
          } catch (error) {
            console.error('[Service Worker] Error adding controllerchange listener:', error);
          }
        } catch (error) {
          console.error('[Service Worker] Error in load event handler:', error);
        }
      });
    } catch (error) {
      console.error('[Service Worker] Error setting up service worker:', error);
      // Don't crash the app if service worker setup fails
    }
  } else {
    console.warn('[Service Worker] Not supported in this browser');
  }
}

/**
 * Unregister service worker (for development)
 */
export function unregisterServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready.then((registration) => {
      registration.unregister().then((success) => {
        if (success) {
          console.log('[Service Worker] Unregistered successfully');
        }
      });
    });
  }
}

/**
 * Check if app is online/offline
 */
export function setupOnlineStatusListener(callback: (isOnline: boolean) => void) {
  const handleOnline = () => {
    console.log('[Service Worker] App is online');
    callback(true);
  };

  const handleOffline = () => {
    console.log('[Service Worker] App is offline');
    callback(false);
  };

  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);

  // Initial check
  callback(navigator.onLine);

  // Return cleanup function
  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
}

/**
 * Request background sync
 */
export function requestBackgroundSync(tag: string) {
  if ('serviceWorker' in navigator && 'sync' in (ServiceWorkerRegistration.prototype as any)) {
    navigator.serviceWorker.ready.then((registration) => {
      return (registration as any).sync.register(tag);
    });
  }
}

/**
 * Send message to service worker
 */
export function sendMessageToServiceWorker(message: any) {
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage(message);
  }
}




















