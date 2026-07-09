// src/pages/host/components/PhotoUploader.jsx
import { useRef, useState } from 'react'
import { Upload, X, AlertCircle, Loader2 } from 'lucide-react'
import cloudinaryService from '../../../services/cloudinaryService'

// ── Folder for listing photos in Cloudinary ───────────────────
const CLOUDINARY_FOLDER = 'listing_photos'

export default function PhotoUploader({ images = [], onAdd, onUpdate, onRemove }) {
  const fileInputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  // ── Upload a single file to Cloudinary ───────────────────
  // Adds the image immediately with a local preview + uploading=true,
  // then updates that same image entry once the Cloudinary URL is ready.
  //
  // `index` is passed in explicitly by handleFiles rather than being
  // computed here from `images.length` — when multiple files are
  // selected at once, handleFiles calls uploadFile() several times
  // synchronously in the same tick, and `images` (a prop) doesn't
  // reflect earlier onAdd() calls from that same batch until this
  // component re-renders. Reading images.length inside uploadFile
  // meant every file in a multi-select batch computed the SAME index,
  // so all of them raced to onUpdate() the same array slot — only one
  // thumbnail ever left the "uploading" state, and the rest looked
  // stuck forever even though they'd actually finished uploading.
  const uploadFile = async (file, index) => {
    if (!file.type.startsWith('image/')) return

    const previewUrl = URL.createObjectURL(file)

    // Add a placeholder entry immediately so UI shows the thumbnail + spinner
    const tempEntry = {
      file,
      previewUrl,
      cloudinaryUrl: null,
      uploading: true,
      progress: 0,
      error: null,
    }
    onAdd(tempEntry)

    try {
      const url = await cloudinaryService.uploadImage(
        file,
        CLOUDINARY_FOLDER,
        (pct) => onUpdate(index, { progress: pct })
      )
      onUpdate(index, {
        cloudinaryUrl: url,
        previewUrl: url, // replace blob URL with permanent Cloudinary URL
        uploading: false,
        progress: 100,
        error: null,
      })
    } catch (err) {
      onUpdate(index, {
        uploading: false,
        error: err.message || 'Upload failed. Please try again.',
      })
    }
  }

  // ── Process selected files ───────────────────────────────
  // Indices are computed HERE, synchronously, before any file starts
  // uploading — images.length + i is guaranteed to match where each
  // onAdd() push actually lands in the Redux array, since addImage's
  // reducer pushes in the same order these onAdd() calls fire, even
  // though the `images` prop itself won't reflect that until the next
  // render. This is what makes truly parallel/simultaneous uploads
  // safe: each file gets its own stable, correct target index up
  // front instead of guessing at upload-completion time.
  const handleFiles = (files) => {
    const remaining = 10 - images.length
    const toProcess = Array.from(files).slice(0, remaining)

    toProcess.forEach((file, i) => {
      const index = images.length + i
      uploadFile(file, index)
    })
  }

  // ── Drag events ──────────────────────────────────────────
  const handleDragOver  = (e) => { e.preventDefault(); setDragging(true)  }
  const handleDragLeave = ()  => setDragging(false)
  const handleDrop      = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  const handleInputChange = (e) => {
    handleFiles(e.target.files)
    // reset input so selecting the same file again re-triggers onChange
    e.target.value = ''
  }

  const openPicker = () => {
    if (images.length >= 10) return
    fileInputRef.current?.click()
  }

  // ── Remove image — also deletes from Cloudinary if uploaded ─
  const handleRemove = (index) => {
    const img = images[index]
    if (img?.cloudinaryUrl) {
      cloudinaryService.deleteImage(img.cloudinaryUrl) // fire-and-forget
    }
    onRemove(index)
  }

  // ── Retry a failed upload ─────────────────────────────────
  const handleRetry = (index) => {
    const img = images[index]
    if (!img?.file) return
    onUpdate(index, { uploading: true, error: null, progress: 0 })

    cloudinaryService.uploadImage(
      img.file,
      CLOUDINARY_FOLDER,
      (pct) => onUpdate(index, { progress: pct })
    ).then((url) => {
      onUpdate(index, {
        cloudinaryUrl: url,
        previewUrl: url,
        uploading: false,
        progress: 100,
        error: null,
      })
    }).catch((err) => {
      onUpdate(index, {
        uploading: false,
        error: err.message || 'Upload failed. Please try again.',
      })
    })
  }

  return (
    <div>
      {/* ── Main drop zone (shown when < 10 images) ─────── */}
      {images.length < 10 && (
        <div
          onClick={openPicker}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all duration-200 ${
            dragging
              ? 'border-[#08B63E] bg-[#F2FAF5]'
              : 'border-[#D0D5DD] hover:border-[#08B63E] hover:bg-[#FAFFFE]'
          }`}
          style={{ minHeight: '140px' }}
        >
          <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
            dragging ? 'bg-[#D1FAE5]' : 'bg-[#F2F4F7]'
          }`}>
            <Upload className={`w-5 h-5 transition-colors ${dragging ? 'text-[#08B63E]' : 'text-[#667085]'}`} />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-[#344054]">Upload Photos</p>
            <p className="text-xs text-[#667085] mt-0.5">Drag & drop or click to browse</p>
            <p className="text-xs text-[#98A2B3] mt-0.5">PNG, JPG, WEBP up to 5MB each</p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={handleInputChange}
          />
        </div>
      )}

      {/* ── Thumbnail grid ───────────────────────────────── */}
      {images.length > 0 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {images.map((img, i) => (
            <div key={i} className="relative group aspect-square">
              <img
                src={img.previewUrl}
                alt={`Photo ${i + 1}`}
                className={`w-full h-full object-cover rounded-lg border border-[#EAECF0] ${
                  img.uploading ? 'opacity-50' : ''
                }`}
              />

              {/* Uploading overlay */}
              {img.uploading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/10 rounded-lg">
                  <Loader2 className="w-4 h-4 text-white animate-spin" />
                  <span className="text-[9px] font-bold text-white">{img.progress || 0}%</span>
                </div>
              )}

              {/* Error overlay */}
              {img.error && !img.uploading && (
                <button
                  onClick={(e) => { e.stopPropagation(); handleRetry(i) }}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-[#FFF3F2]/95 rounded-lg border border-[#F04438]"
                  title={img.error}
                >
                  <AlertCircle className="w-4 h-4 text-[#F04438]" />
                  <span className="text-[8px] font-bold text-[#F04438] text-center px-1">Retry</span>
                </button>
              )}

              {/* Primary badge */}
              {i === 0 && !img.uploading && !img.error && (
                <span className="absolute bottom-1 left-1 text-[9px] font-bold bg-[#08B63E] text-white px-1.5 py-0.5 rounded-full leading-none">
                  Primary
                </span>
              )}

              {/* Remove button */}
              {!img.uploading && (
                <button
                  onClick={(e) => { e.stopPropagation(); handleRemove(i) }}
                  className="absolute top-1 right-1 w-5 h-5 bg-white rounded-full shadow flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity border border-[#EAECF0] hover:bg-[#FFF3F2]"
                >
                  <X className="w-3 h-3 text-[#F04438]" />
                </button>
              )}
            </div>
          ))}

          {/* Empty add slots */}
          {Array.from({ length: Math.max(0, Math.min(5, 10 - images.length)) }).map((_, i) => (
            <button
              key={`empty-${i}`}
              onClick={openPicker}
              className="aspect-square rounded-lg border-2 border-dashed border-[#D0D5DD] flex items-center justify-center hover:border-[#08B63E] hover:bg-[#F2FAF5] transition-colors"
            >
              <span className="text-[#98A2B3] text-xl leading-none hover:text-[#08B63E]">+</span>
            </button>
          ))}
        </div>
      )}

      {/* ── Empty slots when no images yet ──────────────── */}
      {images.length === 0 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <button
              key={i}
              onClick={openPicker}
              className="aspect-square rounded-lg border-2 border-dashed border-[#D0D5DD] flex items-center justify-center hover:border-[#08B63E] hover:bg-[#F2FAF5] transition-colors"
            >
              <span className="text-[#98A2B3] text-xl leading-none">+</span>
            </button>
          ))}
        </div>
      )}

      <p className="text-xs text-[#98A2B3] mt-2 text-center">
        You can add up to 10 photos
        {images.length > 0 && ` · ${images.length}/10 added`}
      </p>
    </div>
  )
}