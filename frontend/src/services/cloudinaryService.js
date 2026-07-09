// src/services/cloudinaryService.js

import api from './api'   // ← ADD THIS at the top

const CLOUD_NAME    = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

const cloudinaryService = {

  uploadImage: async (file, folder = 'general', onProgress = null) => {
    if (!file) throw new Error('No file provided')

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      throw new Error('Only JPG, PNG, and WEBP images are allowed')
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Image size must be under 5MB')
    }

    const formData = new FormData()
    formData.append('file',          file)
    formData.append('upload_preset', UPLOAD_PRESET)
    formData.append('folder',        `rentora/${folder}`)

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest()

      if (onProgress) {
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            onProgress(Math.round((event.loaded / event.total) * 100))
          }
        })
      }

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText)
          resolve(response.secure_url)
        } else {
          reject(new Error('Cloudinary upload failed. Please try again.'))
        }
      })

      xhr.addEventListener('error', () => {
        reject(new Error('Network error during upload. Please check your connection.'))
      })

      xhr.open('POST', `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`)
      xhr.send(formData)
    })
  },

  // ── Delete image via backend (needs JWT token) ────────────
  deleteImage: async (cloudinaryUrl) => {
    if (!cloudinaryUrl) return

    try {
      const uploadIndex = cloudinaryUrl.indexOf('/upload/')
      if (uploadIndex === -1) return

      const afterUpload = cloudinaryUrl.substring(uploadIndex + 8)
      const segments = afterUpload.split('/')
      const startsWithVersion = /^v\d+$/.test(segments[0])
      const publicIdWithExt = startsWithVersion
        ? segments.slice(1).join('/')
        : segments.join('/')
      const publicId = publicIdWithExt.replace(/\.[^/.]+$/, '')

      // ✅ Use api directly — carries JWT token from interceptor
      await api.delete('/media/delete', { data: { publicId } })

    } catch (err) {
      console.warn('Cloudinary delete failed (non-critical):', err.message)
    }
  },

  getPublicId: (url) => {
    if (!url) return null
    const uploadIndex = url.indexOf('/upload/')
    if (uploadIndex === -1) return null
    const afterUpload = url.substring(uploadIndex + 8)
    const segments = afterUpload.split('/')
    const startsWithVersion = /^v\d+$/.test(segments[0])
    const publicIdWithExt = startsWithVersion
      ? segments.slice(1).join('/')
      : segments.join('/')
    return publicIdWithExt.replace(/\.[^/.]+$/, '')
  },
}

export default cloudinaryService