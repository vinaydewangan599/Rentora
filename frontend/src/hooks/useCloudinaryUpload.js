// src/hooks/useCloudinaryUpload.js

import { useState, useCallback, useEffect } from 'react'
import cloudinaryService from '../services/cloudinaryService'

// @param folder     — Cloudinary subfolder: 'profile_pics' | 'shop_photos'
// @param initialUrl — Pass existing Cloudinary URL to restore UI on remount
//                     (used when user navigates Back to Step 1)
export function useCloudinaryUpload(folder = 'general', initialUrl = null) {

  const [uploading,     setUploading]     = useState(false)
  const [progress,      setProgress]      = useState(0)
  const [previewUrl,    setPreviewUrl]    = useState(initialUrl || null)
  const [cloudinaryUrl, setCloudinaryUrl] = useState(initialUrl || null)
  const [error,         setError]         = useState(null)

  // ── Restore state when user comes back to Step 1 ──────────
  // When Step1 remounts (user clicks Back from Step 2),
  // initialUrl will be the previously uploaded Cloudinary URL.
  // We restore both previewUrl and cloudinaryUrl so the UI
  // shows the uploaded image again instead of the empty box.
  useEffect(() => {
    if (initialUrl && !cloudinaryUrl) {
      setPreviewUrl(initialUrl)   // Cloudinary URL works as img src directly
      setCloudinaryUrl(initialUrl)
    }
  }, [initialUrl])

  // ── Upload file to Cloudinary ─────────────────────────────
  const upload = useCallback(async (file) => {
    if (!file) return null

    // Show local blob preview immediately — no waiting for upload
    const localPreview = URL.createObjectURL(file)
    setPreviewUrl(localPreview)
    setError(null)
    setUploading(true)
    setProgress(0)

    try {
      const url = await cloudinaryService.uploadImage(file, folder, setProgress)
      setCloudinaryUrl(url)
      setProgress(100)
      // Replace blob preview with actual Cloudinary URL
      // so it survives component remount (blob URLs are session-only)
      setPreviewUrl(url)
      return url
    } catch (err) {
      setError(err.message)
      setPreviewUrl(null)
      return null
    } finally {
      setUploading(false)
    }
  }, [folder])

  // ── Remove image — deletes from Cloudinary + clears state ─
  // Called when user clicks the 🗑 delete button.
  // Also clears parent state via onChange in Step1.
  const remove = useCallback(async () => {
    if (cloudinaryUrl) {
      // Fire-and-forget — don't block UI while deleting
      cloudinaryService.deleteImage(cloudinaryUrl)
    }
    setPreviewUrl(null)
    setCloudinaryUrl(null)
    setProgress(0)
    setError(null)
    setUploading(false)
  }, [cloudinaryUrl])

  return {
    upload,
    remove,         // ← use this instead of reset everywhere
    uploading,
    progress,
    previewUrl,
    cloudinaryUrl,
    error,
  }
}