// src/hooks/useGeolocation.js

// Plain promise-based wrapper, not a stateful hook — the browser
// Geolocation API is a one-shot callback API, and the actual loading/
// error state that matters here lives in locationSlice (Redux), not
// component state. Kept in hooks/ alongside useCloudinaryUpload.js for
// consistency with where this project already puts browser-API wrappers.
export function getCurrentPosition(options = {}) {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Geolocation is not supported by your browser.'))
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        })
      },
      (error) => {
        // error.code: 1 = PERMISSION_DENIED, 2 = POSITION_UNAVAILABLE, 3 = TIMEOUT
        reject(error)
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 10 * 60 * 1000, // accept a cached fix up to 10 min old
        ...options,
      }
    )
  })
}