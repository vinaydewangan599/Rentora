// src/pages/wishlist/WishlistPage.jsx
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Heart, MapPin, Star, Package, AlertCircle, HeartOff } from 'lucide-react'
import { toast } from 'react-toastify'
import { fetchWishlistItems, toggleWishlistItem } from '../../store/slices/wishlistSlice'

function RatingDisplay({ rating, reviews }) {
  if (rating == null) {
    return <span className="text-[11px] font-semibold text-[#98A2B3]">New</span>
  }
  return (
    <p className="flex items-center gap-1 text-[11px] text-[#344054]">
      <Star className="w-3.5 h-3.5 fill-[#F79009] text-[#F79009]" />
      {rating.toFixed(1)} <span className="text-[#98A2B3]">({reviews})</span>
    </p>
  )
}

function WishlistCard({ item }) {
  const dispatch = useDispatch()
  const pending = useSelector((state) => state.wishlist.pendingIds.includes(item.listingId))

  const isRemoved = !item.isListingActive
  const isPaused  = item.isListingActive && !item.isListingAvailable
  const isFaded   = isRemoved || isPaused

  const statusLabel = isRemoved
    ? 'No longer available'
    : isPaused
      ? 'Currently Unavailable'
      : null

  const handleRemove = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (pending) return
    try {
      await dispatch(toggleWishlistItem(item.listingId)).unwrap()
      toast.info('Removed from your wishlist.')
    } catch (err) {
      toast.error(typeof err === 'string' ? err : 'Could not remove item. Please try again.')
    }
  }

  const CardInner = (
    <div className={`bg-white border border-[#EAECF0] rounded-2xl overflow-hidden transition-all duration-300 flex flex-col ${
      isFaded ? '' : 'hover:shadow-[0_8px_24px_rgba(0,0,0,0.10)] group'
    }`}>
      {/* Image */}
      <div className="relative h-[180px] overflow-hidden bg-[#F9FAFB]">
        {item.primaryImageUrl ? (
          <img
            src={item.primaryImageUrl}
            alt={item.title}
            className={`w-full h-full object-cover transition-transform duration-300 ${
              isFaded ? 'grayscale opacity-50' : 'group-hover:scale-105'
            }`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-10 h-10 text-[#D0D5DD]" />
          </div>
        )}

        {statusLabel && (
          <span className="absolute top-2.5 left-2.5 bg-[#101828]/80 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
            {statusLabel}
          </span>
        )}

        {/* Remove */}
        <button
          onClick={handleRemove}
          disabled={pending}
          title="Remove from wishlist"
          className={`absolute top-2.5 right-2.5 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-sm transition-transform ${
            pending ? 'opacity-50 cursor-wait' : 'hover:scale-110'
          }`}
        >
          <Heart className="w-3.5 h-3.5 fill-[#F04438] text-[#F04438]" />
        </button>
      </div>

      {/* Info */}
      <div className={`p-3 flex flex-col gap-1.5 flex-1 ${isFaded ? 'opacity-60' : ''}`}>
        <h3 className="text-[13px] font-bold text-[#101828] leading-snug line-clamp-2">{item.title}</h3>
        {(item.city || item.state || item.pickupLocation) && (
          <p className="flex items-center gap-1 text-[11px] text-[#667085]">
            <MapPin className="w-3 h-3 shrink-0" />
            <span className="truncate">
              {[item.city, item.state].filter(Boolean).join(', ') || item.pickupLocation}
            </span>
          </p>
        )}
        <div className="flex items-center justify-between mt-auto pt-1.5 border-t border-[#F2F4F7]">
          <p className="text-[14px] font-extrabold text-[#101828]">
            ₹{item.pricePerDay?.toLocaleString()}
            <span className="text-[11px] font-normal text-[#667085]"> / day</span>
          </p>
          <RatingDisplay rating={item.averageRating} reviews={item.reviewCount} />
        </div>

        {isFaded && (
          <p className="text-[11px] text-[#98A2B3] pt-1">
            {isRemoved
              ? 'This listing has been removed by the host.'
              : 'This listing is temporarily inactive by the host.'}
          </p>
        )}
      </div>
    </div>
  )

  if (isRemoved) {
    return <div className="cursor-not-allowed">{CardInner}</div>
  }

  return <Link to={`/listing/${item.listingId}`}>{CardInner}</Link>
}

export default function WishlistPage() {
  const dispatch = useDispatch()
  const { items, itemsLoading, error } = useSelector((state) => state.wishlist)

  useEffect(() => {
    dispatch(fetchWishlistItems())
  }, [dispatch])

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-2 mb-1">
        <Heart className="w-5 h-5 text-[#F04438] fill-[#F04438]" />
        <h1 className="text-2xl font-bold text-[#101828]">My Wishlist</h1>
      </div>
      <p className="text-sm text-[#667085] mb-6">Items you've saved for later.</p>

      {itemsLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-[#F2F4F7] rounded-2xl h-[260px] animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="bg-white rounded-2xl border border-[#EAECF0] p-10 text-center">
          <AlertCircle className="w-8 h-8 text-[#F79009] mx-auto mb-3" />
          <p className="text-[14px] font-semibold text-[#344054]">{error}</p>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-[#D0D5DD] p-12 text-center">
          <HeartOff className="w-8 h-8 text-[#D0D5DD] mx-auto mb-3" />
          <p className="text-sm font-semibold text-[#344054] mb-1">Your wishlist is empty</p>
          <p className="text-xs text-[#667085] mb-4">Tap the heart icon on any listing to save it here.</p>
          <Link
            to="/browse"
            className="inline-flex items-center gap-2 h-10 px-5 bg-[#08B63E] text-white text-sm font-semibold rounded-xl hover:bg-[#069A34] transition-colors"
          >
            Browse Listings
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((item) => (
            <WishlistCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  )
}