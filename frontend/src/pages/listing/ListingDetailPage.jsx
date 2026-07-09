import { useState, useEffect, useMemo, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";
import {
  ChevronLeft, ChevronRight, Heart, Share2, MapPin, Star,
  Tag, Package, Wrench, Truck, Calendar, ShieldCheck,
  Clock, AlertCircle, CheckCircle2, ChevronDown,
  BadgeCheck, Cigarette, Dog, Fuel, IdCard, Images,
} from "lucide-react";
import { toast } from "react-toastify";
import listingService from "../../services/listingService";
import ReviewsList from "../../components/reviews/ReviewsList";
import { useAuth } from "../../hooks/useAuth";
import { toggleWishlistItem } from "../../store/slices/wishlistSlice";
import BookingCalendar from "../../components/listing/BookingCalendar";

// ── Leaflet's default marker icon points at files Webpack won't resolve.
// Pulling them from the CDN instead — same fix used in AddListingPage. ──
const markerIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

// ── Mock placeholders ─────────────────────────────────────────────
// Host stats are still mocked — no host-level aggregation endpoint
// exists yet (Listing.averageRating/reviewCount ARE real now, via
// ReviewService — see ReviewsList component). These three remain
// isolated here for the same reason as before: a one-line swap once a
// real host-stats endpoint exists.
const MOCK_HOST_LISTING_COUNT = 12;
const MOCK_HOST_RATING = 4.8;
const MOCK_HOST_RESPONSE_RATE = 98;

// Static fallback copy until a real policies field exists on the listing.
const DEFAULT_POLICIES = [
  { icon: Cigarette, label: "No smoking" },
  { icon: Dog, label: "No pets allowed" },
  { icon: Fuel, label: "Return with same fuel/charge level" },
  { icon: IdCard, label: "Renter must be 21+ with a valid ID" },
];

const TIME_SLOTS = Array.from({ length: 29 }, (_, i) => {
  const totalMinutes = i * 30 + 6 * 60; // 6:00 AM through 8:00 PM
  const hours24 = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${minutes.toString().padStart(2, "0")} ${period}`;
});

function formatMemberSince(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function formatDateLabel(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
}

function HostAvatar({ url, name, size = "w-14 h-14" }) {
  if (url) {
    return <img src={url} alt={name} className={`${size} rounded-full object-cover`} />;
  }
  const initial = name ? name.charAt(0).toUpperCase() : "?";
  return (
    <div className={`${size} rounded-full bg-[#08B63E] text-white flex items-center justify-center text-lg font-bold`}>
      {initial}
    </div>
  );
}

function SpecChip({ icon: Icon, label }) {
  return (
    <span className="flex items-center gap-1.5 text-[13px] font-medium text-[#344054]">
      <Icon className="w-4 h-4 text-[#667085]" />
      {label}
    </span>
  );
}

function TimeField({ label, value, onChange, options }) {
  return (
    <div className="relative border border-[#EAECF0] rounded-lg px-3 py-2">
      <p className="text-[10px] text-[#98A2B3] mb-0.5">{label}</p>
      <select
        value={value}
        onChange={onChange}
        className="w-full appearance-none bg-transparent text-[13px] font-semibold text-[#344054] outline-none pr-5 cursor-pointer"
      >
        {options.map((t) => <option key={t} value={t}>{t}</option>)}
      </select>
      <ChevronDown className="w-3.5 h-3.5 text-[#667085] absolute right-3 bottom-2.5 pointer-events-none" />
    </div>
  );
}

export default function ListingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useAuth();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [showFullDescription, setShowFullDescription] = useState(false);

  // Wishlist state now lives in Redux (shared with Navbar/ListingCard)
  // instead of local component state — see wishlistSlice.
  const isWishlisted = useSelector((state) =>
    listing ? state.wishlist.listingIds.includes(listing.id) : false
  );

  // Booking widget state — wired up for real interaction. Submission now
  // routes to /checkout instead of comingSoon(), carrying these values
  // via router state (see handleBookNow below).
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [pickupTime, setPickupTime] = useState("10:00 AM");
  const [dropoffTime, setDropoffTime] = useState("10:00 AM");

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    listingService.getListingById(id)
      .then((data) => {
        if (isMounted) {
          setListing(data);
          setActiveImage(0);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch listing:", err);
        if (isMounted) setError("This listing couldn't be found or is no longer available.");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, [id]);

  const comingSoon = (feature) => {
    toast.info(`${feature} is coming soon!`);
  };

  const days = useMemo(() => {
    if (!checkInDate || !checkOutDate) return 0;
    const diff = new Date(checkOutDate) - new Date(checkInDate);
    return diff > 0 ? Math.ceil(diff / 86400000) : 0;
  }, [checkInDate, checkOutDate]);

  const subtotal = listing ? (listing.pricePerDay || 0) * days : 0;
  const totalAmount = listing
    ? subtotal + (listing.securityDeposit || 0) + (listing.cleaningFee || 0)
    : 0;

  // "Features" grid is built from whatsIncluded + specifications, since the
  // backend doesn't expose a structured features array yet — each line or
  // comma-separated entry becomes one checklist item.
  const featureItems = useMemo(() => {
    if (!listing) return [];
    const raw = [listing.whatsIncluded, listing.specifications].filter(Boolean).join("\n");
    return raw.split(/\n|,/).map((s) => s.trim()).filter(Boolean);
  }, [listing]);

  const handleBookNow = () => {
    if (listing && !listing.isAvailable) {
      toast.error("This listing isn't available right now.");
      return;
    }
    if (days === 0) {
      toast.info("Please select your check-in and check-out dates.");
      return;
    }
    // Booking dates/times + the listing itself travel to Checkout via
    // router state — there's no draft-booking endpoint to persist this
    // to yet, so it only lives in this navigation's memory. CheckoutPage
    // redirects back here if this state is ever missing (e.g. a refresh).
    navigate(`/checkout/${listing.id}`, {
      state: { listing, checkInDate, checkOutDate, pickupTime, dropoffTime, days },
    });
  };

  const handleToggleWish = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    const wasWishlisted = isWishlisted;
    dispatch(toggleWishlistItem(listing.id));
    if (!wasWishlisted) {
      toast.success("Added to your wishlist.");
    } else {
      toast.info("Removed from your wishlist.");
    }
  };

  // ── Loading state ───────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-[1280px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-[#F2F4F7] rounded-2xl h-[460px] animate-pulse" />
              <div className="bg-[#F2F4F7] rounded-2xl h-[200px] animate-pulse" />
            </div>
            <div className="bg-[#F2F4F7] rounded-2xl h-[360px] animate-pulse" />
            <div className="bg-[#F2F4F7] rounded-2xl h-[360px] animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  // ── Error state ──────────────────────────────────────────────────
  if (error || !listing) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-[#F79009] mx-auto mb-4" />
          <h2 className="text-[18px] font-bold text-[#101828] mb-2">Listing not found</h2>
          <p className="text-[14px] text-[#667085] mb-6">{error || "Something went wrong."}</p>
          <Link to="/browse"
            className="inline-flex items-center gap-2 h-10 px-5 bg-[#08B63E] hover:bg-[#069A34] text-white text-sm font-bold rounded-xl transition-colors">
            Back to Browse
          </Link>
        </div>
      </div>
    );
  }

  const images = listing.images && listing.images.length > 0
    ? listing.images
    : [{ id: "placeholder", imageUrl: null }];

  const heroImage = images[activeImage];
  const sideImages = images.filter((_, i) => i !== activeImage).slice(0, 4);
  const extraCount = images.length > 5 ? images.length - 5 : 0;
  const memberSince = formatMemberSince(listing.hostMemberSince);
  const hasCoords = listing.latitude != null && listing.longitude != null;

  const goPrev = () => setActiveImage((p) => (p === 0 ? images.length - 1 : p - 1));
  const goNext = () => setActiveImage((p) => (p === images.length - 1 ? 0 : p + 1));

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {/* ── Breadcrumb + share/save ────────────────────────────── */}
        <div className="flex items-start justify-between gap-4 mb-5 flex-wrap">
          <div className="flex items-center gap-1.5 text-[13px] text-[#667085] flex-wrap">
            <Link to="/" className="hover:text-[#08B63E] transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to="/browse" className="hover:text-[#08B63E] transition-colors">Browse</Link>
            {listing.categoryName && (
              <>
                <ChevronRight className="w-3.5 h-3.5" />
                <Link to={`/browse?category=${listing.categorySlug}`} className="hover:text-[#08B63E] transition-colors">
                  {listing.categoryName}
                </Link>
              </>
            )}
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#101828] font-medium truncate">{listing.title}</span>
          </div>

          <div className="flex items-center gap-4 text-[13px] font-semibold text-[#344054] shrink-0">
            <button onClick={() => comingSoon("Sharing")} className="flex items-center gap-1.5 hover:text-[#08B63E] transition-colors">
              <Share2 className="w-4 h-4" /> Share
            </button>
            <button onClick={handleToggleWish} className="flex items-center gap-1.5 hover:text-[#08B63E] transition-colors">
              <Heart className={`w-4 h-4 ${isWishlisted ? "fill-[#F04438] text-[#F04438]" : ""}`} /> Save
            </button>
          </div>
        </div>

        {/* ── Page grid: gallery + content (left 3/4) beside a sticky price sidebar (right 1/4) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">

            {/* ── Gallery ──────────────────────────────────────────── */}
            <div className="grid grid-cols-1 sm:grid-cols-[1.6fr_1fr] gap-2 rounded-2xl overflow-hidden mb-6">
              {/* Hero image */}
          <div className="relative h-[300px] sm:h-[460px] bg-[#F2F4F7] flex items-center justify-center">
            {heroImage?.imageUrl ? (
              <img src={heroImage.imageUrl} alt={listing.title} className="w-full h-full object-cover" />
            ) : (
              <Package className="w-16 h-16 text-[#D0D5DD]" />
            )}

            {listing.isFeatured && (
              <span className="absolute top-3 left-3 text-[11px] font-bold px-3 py-1 rounded-full bg-[#101828] text-white">
                FEATURED
              </span>
            )}
            <span className={`absolute top-3 right-3 text-[11px] font-bold px-3 py-1 rounded-full ${
              listing.isAvailable ? "bg-[#F2FAF5] text-[#08B63E]" : "bg-[#FEF3F2] text-[#B42318]"
            }`}>
              {listing.isAvailable ? "● Available" : "● Unavailable"}
            </span>

            {images.length > 1 && (
              <span className="absolute bottom-3 left-3 bg-black/60 text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg">
                {activeImage + 1} / {images.length}
              </span>
            )}

            {images.length > 1 && (
              <>
                <button onClick={goPrev}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white rounded-full shadow-md flex items-center justify-center hover:scale-105 transition-transform">
                  <ChevronLeft className="w-4 h-4 text-[#344054]" />
                </button>
                <button onClick={goNext}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white rounded-full shadow-md flex items-center justify-center hover:scale-105 transition-transform">
                  <ChevronRight className="w-4 h-4 text-[#344054]" />
                </button>
              </>
            )}
          </div>

          {/* Side thumbnail grid: 2 stacked, then a split row */}
          <div className="hidden sm:grid grid-rows-3 gap-2 h-[460px]">
            {[0, 1].map((slot) => {
              const img = sideImages[slot];
              return (
                <button
                  key={slot}
                  onClick={() => img && setActiveImage(images.indexOf(img))}
                  className="bg-[#F2F4F7] flex items-center justify-center overflow-hidden"
                >
                  {img?.imageUrl ? (
                    <img src={img.imageUrl} alt={`${listing.title} thumbnail`} className="w-full h-full object-cover" />
                  ) : (
                    <Package className="w-8 h-8 text-[#D0D5DD]" />
                  )}
                </button>
              );
            })}
            <div className="grid grid-cols-2 gap-2">
              {[2, 3].map((slot) => {
                const img = sideImages[slot];
                const isLast = slot === 3;
                return (
                  <button
                    key={slot}
                    onClick={() => (isLast && extraCount > 0 ? comingSoon("Full gallery view") : img && setActiveImage(images.indexOf(img)))}
                    className="relative bg-[#F2F4F7] flex items-center justify-center overflow-hidden"
                  >
                    {img?.imageUrl ? (
                      <img src={img.imageUrl} alt={`${listing.title} thumbnail`} className="w-full h-full object-cover" />
                    ) : (
                      <Package className="w-8 h-8 text-[#D0D5DD]" />
                    )}
                    {isLast && extraCount > 0 && (
                      <div className="absolute inset-0 bg-black/55 flex flex-col items-center justify-center text-white">
                        <Images className="w-5 h-5 mb-1" />
                        <span className="text-[13px] font-bold">+{extraCount}</span>
                        <span className="text-[10px] font-semibold">View all</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

            {/* ── Content grid: details card + hosted-by/reviews column ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── LEFT: title, specs, about, features, location ──────── */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-[#EAECF0] divide-y divide-[#F2F4F7]">

            <div className="p-5">
              <h1 className="text-[24px] font-extrabold text-[#101828] leading-tight mb-2">{listing.title}</h1>

              <div className="flex items-center gap-3 text-[13px] text-[#667085] mb-3 flex-wrap">
                {(listing.city || listing.state) && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    {[listing.city, listing.state].filter(Boolean).join(", ")}
                    {hasCoords && (
                      <a href="#location" className="text-[#08B63E] font-semibold hover:underline ml-1">View on map</a>
                    )}
                  </span>
                )}
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-[#F79009] text-[#F79009]" />
                  {listing.reviewCount > 0 ? (
                    <>
                      <span className="font-semibold text-[#344054]">{listing.averageRating.toFixed(1)}</span>
                      <span>({listing.reviewCount} reviews)</span>
                    </>
                  ) : (
                    <span className="text-[#667085]">No reviews yet</span>
                  )}
                </span>
              </div>

              {listing.categoryName && (
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#08B63E] bg-[#F2FAF5] px-3 py-1.5 rounded-full mb-4">
                  <Tag className="w-3.5 h-3.5" />
                  {listing.categoryName}
                </span>
              )}

              {/* Quick spec row */}
              <div className="flex items-center gap-3 flex-wrap pb-1">
                {listing.condition && <SpecChip icon={Wrench} label={listing.condition} />}
                {listing.brand && <SpecChip icon={Tag} label={[listing.brand, listing.model].filter(Boolean).join(" ")} />}
                <SpecChip icon={Truck} label={listing.enableDelivery ? "Delivery available" : "Self pickup only"} />
                {listing.minRentalDuration && <SpecChip icon={Calendar} label={`Min ${listing.minRentalDuration} day(s)`} />}
                {listing.maxRentalDuration && <SpecChip icon={Clock} label={`Max ${listing.maxRentalDuration} day(s)`} />}
              </div>
            </div>

            {/* About */}
            {listing.description && (
              <div className="p-5">
                <h3 className="text-[15px] font-bold text-[#101828] mb-2">About this listing</h3>
                <p className={`text-[14px] text-[#344054] leading-relaxed whitespace-pre-line ${
                  !showFullDescription && listing.description.length > 220 ? "line-clamp-3" : ""
                }`}>
                  {listing.description}
                </p>
                {listing.description.length > 220 && (
                  <button
                    onClick={() => setShowFullDescription((p) => !p)}
                    className="flex items-center gap-1 text-[13px] font-semibold text-[#08B63E] mt-2 hover:underline"
                  >
                    {showFullDescription ? "Show less" : "Show more"}
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showFullDescription ? "rotate-180" : ""}`} />
                  </button>
                )}
              </div>
            )}

            {/* Features */}
            {featureItems.length > 0 && (
              <div className="p-5">
                <h3 className="text-[15px] font-bold text-[#101828] mb-3">Features</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5">
                  {featureItems.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-[13px] text-[#344054]">
                      <CheckCircle2 className="w-4 h-4 text-[#08B63E] shrink-0" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Location — general area only. Exact pickup coordinates
                and address are intentionally NOT resolvable to a precise
                point here for a stranger browsing the public listing;
                the exact pin becomes available to the renter only after
                a booking is confirmed (see BookingDetailPage). This map
                view is unchanged — it already only shows the listing's
                general area, matching what ListingResponse exposes. */}
            {listing.pickupLocation && (
              <div id="location" className="p-5">
                <h3 className="text-[15px] font-bold text-[#101828] mb-3">Location</h3>

                {hasCoords ? (
                  <div className="relative h-[220px] rounded-xl overflow-hidden border border-[#EAECF0]">
                    <MapContainer
                      center={[listing.latitude, listing.longitude]}
                      zoom={14}
                      zoomControl={false}
                      dragging={false}
                      scrollWheelZoom={false}
                      doubleClickZoom={false}
                      className="w-full h-full"
                    >
                      <TileLayer
                        attribution='&copy; OpenStreetMap contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <Marker position={[listing.latitude, listing.longitude]} icon={markerIcon} />
                    </MapContainer>

                    <div className="absolute bottom-3 left-3 bg-white rounded-xl shadow-md px-4 py-3 max-w-[260px]">
                      <p className="text-[13px] font-semibold text-[#101828]">{listing.pickupLocation}</p>
                      
                      <a
                        href={`https://www.google.com/maps?q=${listing.latitude},${listing.longitude}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[12px] font-semibold text-[#08B63E] hover:underline"
                      >
                        View on map
                      </a>
                    </div>
                  </div>
                ) : (
                  <p className="flex items-start gap-2 text-[14px] text-[#344054]">
                    <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#667085]" />
                    {listing.pickupLocation}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* ── MIDDLE: hosted by + reviews ─────────────────────────── */}
          <div className="space-y-5">
            {/* Host card */}
            <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
              <p className="text-[12px] font-semibold text-[#98A2B3] mb-3">Hosted by</p>
              <div className="flex items-center gap-3 mb-3">
                <HostAvatar url={listing.hostProfilePictureUrl} name={listing.hostName} />
                <div>
                  <p className="text-[15px] font-bold text-[#101828] flex items-center gap-1.5">
                    {listing.hostName}
                    <BadgeCheck className="w-4 h-4 text-[#08B63E]" />
                  </p>
                  {memberSince && <p className="text-[12px] text-[#667085]">Member since {memberSince}</p>}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center py-3 border-y border-[#F2F4F7] mb-3">
                <div>
                  <p className="text-[15px] font-bold text-[#101828]">{MOCK_HOST_LISTING_COUNT}</p>
                  <p className="text-[11px] text-[#667085]">Listings</p>
                </div>
                <div>
                  <p className="text-[15px] font-bold text-[#101828]">{MOCK_HOST_RATING}</p>
                  <p className="text-[11px] text-[#667085]">Rating</p>
                </div>
                <div>
                  <p className="text-[15px] font-bold text-[#101828]">{MOCK_HOST_RESPONSE_RATE}%</p>
                  <p className="text-[11px] text-[#667085]">Response rate</p>
                </div>
              </div>

              <div className="space-y-1.5 mb-4">
                <p className="flex items-center gap-1.5 text-[12px] text-[#667085]">
                  <Clock className="w-3.5 h-3.5 text-[#08B63E]" /> Typically responds in a few hours
                </p>
                <p className="flex items-center gap-1.5 text-[12px] text-[#667085]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#08B63E]" /> Identity verified
                </p>
              </div>

              {/* Host profile/messaging are intentionally NOT shown here.
                  Contact details and the exact pickup location only unlock
                  once a booking is confirmed — see BookingDetailPage,
                  which is where BookingResponse.hostEmail/hostPhone/
                  pickup* actually get populated (server-side gated on
                  booking status, not just hidden in this UI). */}
              <div className="flex items-start gap-2 rounded-xl border border-[#EAECF0] bg-[#F9FAFB] px-3.5 py-3">
                <ShieldCheck className="w-4 h-4 text-[#08B63E] shrink-0 mt-0.5" />
                <p className="text-[12px] text-[#667085] leading-relaxed">
                  For your privacy and the host's, contact details and the exact
                  pickup location unlock once your booking is confirmed.
                </p>
              </div>
            </div>

            {/* Reviews — real data via ReviewsList */}
            <ReviewsList
              listingId={listing.id}
              averageRating={listing.averageRating}
              reviewCount={listing.reviewCount}
            />
          </div>

            </div>{/* end content grid (left details + host/reviews) */}
          </div>{/* end lg:col-span-3 (gallery + content) */}

          {/* ── RIGHT: sticky price/booking + trust info + policies ─── */}
          <div className="lg:col-span-1 space-y-5 self-start sticky top-[20px]">

            {/* Price card */}
            <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
              <div className="flex items-start justify-between mb-1">
                <div className="flex items-baseline gap-1">
                  <span className="text-[26px] font-extrabold text-[#101828]">
                    ₹{listing.pricePerDay?.toLocaleString()}
                  </span>
                  <span className="text-[14px] text-[#667085]">/ day</span>
                </div>
                <span className="flex items-center gap-1 text-[13px] text-[#344054] mt-1.5 shrink-0">
                  <Star className="w-3.5 h-3.5 fill-[#F79009] text-[#F79009]" />
                  {listing.reviewCount > 0 ? `${listing.averageRating.toFixed(1)} (${listing.reviewCount})` : "New"}
                </span>
              </div>

              {/* Dates */}
              <div className="mt-4 mb-3">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[12px] font-semibold text-[#101828]">Select Dates</p>
                  {checkInDate && (
                    <p className="text-[11px] text-[#667085]">
                      {formatDateLabel(checkInDate)}
                      {checkOutDate ? ` – ${formatDateLabel(checkOutDate)}` : " – Select check-out"}
                    </p>
                  )}
                </div>
                <BookingCalendar
                  checkInDate={checkInDate}
                  checkOutDate={checkOutDate}
                  unavailableDates={listing.unavailableDates || []}
                  advanceNotice={listing.advanceNotice}
                  minRentalDuration={listing.minRentalDuration}
                  maxRentalDuration={listing.maxRentalDuration}
                  onChange={({ checkInDate: newIn, checkOutDate: newOut, error }) => {
                    setCheckInDate(newIn);
                    setCheckOutDate(newOut);
                    if (error) toast.error(error);
                  }}
                />
              </div>

              {/* Times */}
              <div className="mb-4">
                <p className="text-[12px] font-semibold text-[#101828] mb-2">Time</p>
                <div className="grid grid-cols-2 gap-2">
                  <TimeField
                    label="Pick-up Time"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    options={TIME_SLOTS}
                  />
                  <TimeField
                    label="Drop-off Time"
                    value={dropoffTime}
                    onChange={(e) => setDropoffTime(e.target.value)}
                    options={TIME_SLOTS}
                  />
                </div>
              </div>

              {/* Price breakdown */}
              {days > 0 ? (
                <div className="space-y-2 text-[13px] text-[#475467] border-t border-[#F2F4F7] pt-4 mb-4">
                  <div className="flex justify-between">
                    <span>₹{listing.pricePerDay?.toLocaleString()} x {days} day{days > 1 ? "s" : ""}</span>
                    <span>₹{subtotal.toLocaleString()}</span>
                  </div>
                  {listing.securityDeposit > 0 && (
                    <div className="flex justify-between">
                      <span>Security Deposit (Refundable)</span>
                      <span>₹{listing.securityDeposit.toLocaleString()}</span>
                    </div>
                  )}
                  {listing.cleaningFee > 0 && (
                    <div className="flex justify-between">
                      <span>Service Fee</span>
                      <span>₹{listing.cleaningFee.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-[#F2F4F7] font-extrabold text-[#101828] text-[14px]">
                    <span>Total Amount</span>
                    <span>₹{totalAmount.toLocaleString()}</span>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-[#98A2B3] mb-4 pt-3 border-t border-[#F2F4F7]">
                  Select your dates to see the full price breakdown.
                </p>
              )}

              <button
                onClick={handleBookNow}
                className="w-full h-[48px] bg-[#08B63E] hover:bg-[#069A34] text-white text-sm font-bold rounded-xl transition-colors shadow-[0_4px_14px_rgba(8,182,62,0.30)] mb-2 flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" /> Book Now
              </button>
              <button
                onClick={handleToggleWish}
                className="w-full h-[44px] border border-[#EAECF0] text-[#F04438] text-sm font-bold rounded-xl hover:bg-[#FEF3F2] transition-colors flex items-center justify-center gap-2"
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? "fill-[#F04438]" : ""}`} />
                {isWishlisted ? "Added to Wishlist" : "Add to Wishlist"}
              </button>
            </div>

            {/* Trust info */}
            <div className="bg-white rounded-2xl border border-[#EAECF0] p-5 space-y-4">
              {[
                { icon: ShieldCheck, title: "Free Cancellation", desc: "Cancel up to 24 hours before pick-up for a full refund." },
                { icon: Calendar, title: "Flexible Booking", desc: "Change your dates or extend your booking easily." },
                { icon: ShieldCheck, title: "Secure Payments", desc: "100% secure payments with multiple options." },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#F2FAF5] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-[#08B63E]" />
                  </div>
                  <div>
                    <p className="text-[13px] font-bold text-[#101828]">{title}</p>
                    <p className="text-[12px] text-[#667085] leading-snug">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Safety & policies — static copy until a real policies field exists */}
            <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
              <p className="text-[13px] font-bold text-[#101828] mb-3">Safety & Policies</p>
              <ul className="space-y-2.5 mb-3">
                {DEFAULT_POLICIES.map(({ icon: Icon, label }) => (
                  <li key={label} className="flex items-start gap-2 text-[12px] text-[#667085]">
                    <Icon className="w-3.5 h-3.5 text-[#98A2B3] shrink-0 mt-0.5" />
                    {label}
                  </li>
                ))}
              </ul>
              <button onClick={() => comingSoon("Policy details")} className="text-[12px] font-semibold text-[#08B63E] hover:underline">
                View all policies
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}