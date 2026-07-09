import { Heart, MapPin, Star } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { useAuth } from "../../hooks/useAuth";
import { toggleWishlistItem } from "../../store/slices/wishlistSlice";

/**
 * RatingDisplay isolated so the "no reviews yet" case (rating === null)
 * renders consistently in both grid and list view, instead of showing
 * a fabricated "0" or a literal "null" on the card.
 */
function RatingDisplay({ rating, reviews, size = "w-3.5 h-3.5", textClass = "text-[11px]" }) {
  if (rating == null) {
    return <span className={`${textClass} font-semibold text-[#98A2B3]`}>New</span>;
  }
  return (
    <p className={`flex items-center gap-1 ${textClass} text-[#344054]`}>
      <Star className={`${size} fill-[#F79009] text-[#F79009]`} />
      {rating.toFixed(1)} <span className="text-[#98A2B3]">({reviews})</span>
    </p>
  );
}

export default function ListingCard({
  id, title, location, price, unit, rating, reviews, image, badge, viewMode
}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const wished  = useSelector((state) => state.wishlist.listingIds.includes(id));
  const pending = useSelector((state) => state.wishlist.pendingIds.includes(id));

  const handleWishlistClick = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (pending) return; // already mid-request for this listing — ignore extra clicks
    try {
      await dispatch(toggleWishlistItem(id)).unwrap();
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Could not update wishlist. Please try again.");
    }
  };

  if (viewMode === "list") {
    return (
      <Link to={`/listing/${id}`}
        className="flex gap-4 bg-white border border-[#EAECF0] rounded-2xl overflow-hidden hover:shadow-md transition-shadow group">
        <div className="relative w-[200px] h-[140px] shrink-0">
          <img src={image} alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => { e.target.parentElement.style.background = "#F2F4F7"; e.target.style.display = "none"; }}
          />
          {badge && (
            <span className="absolute top-2 left-2 bg-[#08B63E] text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
              {badge}
            </span>
          )}
        </div>
        <div className="flex flex-col justify-center py-4 pr-4 flex-1">
          <h3 className="text-[15px] font-bold text-[#101828] mb-1">{title}</h3>
          <p className="flex items-center gap-1 text-[12px] text-[#667085] mb-2">
            <MapPin className="w-3 h-3" />{location}
          </p>
          <div className="flex items-center justify-between">
            <p className="text-[15px] font-extrabold text-[#101828]">
              ₹{price.toLocaleString()}
              <span className="text-[12px] font-normal text-[#667085]"> / {unit}</span>
            </p>
            <RatingDisplay rating={rating} reviews={reviews} textClass="text-[12px]" />
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/listing/${id}`}
      className="bg-white border border-[#EAECF0] rounded-2xl overflow-hidden hover:shadow-[0_8px_24px_rgba(0,0,0,0.10)] transition-all duration-300 group flex flex-col">

      {/* Image */}
      <div className="relative h-[180px] overflow-hidden bg-[#F9FAFB]">
        <img src={image} alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => { e.target.parentElement.style.background = "#F2F4F7"; e.target.style.display = "none"; }}
        />
        {/* Badge */}
        {badge && (
          <span className="absolute top-2.5 left-2.5 bg-[#08B63E] text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full tracking-wide">
            {badge}
          </span>
        )}
        {/* Wishlist */}
        <button
          onClick={handleWishlistClick}
          disabled={pending}
          className={`absolute top-2.5 right-2.5 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-sm transition-transform ${
            pending ? "opacity-50 cursor-wait" : "hover:scale-110"
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${wished ? "fill-[#F04438] text-[#F04438]" : "text-[#667085]"}`} />
        </button>
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col gap-1.5 flex-1">
        <h3 className="text-[13px] font-bold text-[#101828] leading-snug line-clamp-2">{title}</h3>
        <p className="flex items-center gap-1 text-[11px] text-[#667085]">
          <MapPin className="w-3 h-3 shrink-0" />
          <span className="truncate">{location}</span>
        </p>
        <div className="flex items-center justify-between mt-auto pt-1.5 border-t border-[#F2F4F7]">
          <p className="text-[14px] font-extrabold text-[#101828]">
            ₹{price.toLocaleString()}
            <span className="text-[11px] font-normal text-[#667085]"> / {unit}</span>
          </p>
          <RatingDisplay rating={rating} reviews={reviews} />
        </div>
      </div>
    </Link>
  );
}