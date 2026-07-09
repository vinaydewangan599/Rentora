// src/components/layout/Navbar.jsx
import { useState, useRef, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Home, ChevronDown, Heart,
  Menu, X, User, LogOut,
  LayoutDashboard, ListChecks, PlusCircle, CalendarCheck,
  Wallet, MapPin, BadgeCheck,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { fetchWishlistIds, clearWishlist } from "../../store/slices/wishlistSlice";
import LocationBadge from "../location/LocationBadge";

/* ─── Nav links ─────────────────────────────────────────────── */
const NAV_LINKS = [
  { label: "Home",          to: "/"               },
  { label: "Browse",        to: "/browse"         },
  { label: "Categories",    to: "/categories"     },
  { label: "How It Works",  to: "/how-it-works"   },
  { label: "Become a Host", to: "/become-a-host"  },
];

/* ─── Profile menu sections ──────────────────────────────────── */
const MENU_USER = [
  {
    section: "Orders & Bookings",
    items: [
      { label: "My Bookings", to: "/my-bookings", icon: CalendarCheck },
    ],
  },
  {
    section: "Account",
    items: [
      { label: "Profile Settings",  to: "/profile",          icon: User    },
      { label: "Saved Addresses",   to: "/saved-addresses",  icon: MapPin  },
    ],
  },
];

const HOSTING_SECTION = {
  section: "Hosting",
  items: [
    { label: "Hosting Dashboard",  to: "/hosting/dashboard", icon: LayoutDashboard },
    { label: "My Listings",        to: "/hosting/listings",  icon: ListChecks      },
    { label: "Add New Listing",    to: "/hosting/add",       icon: PlusCircle      },
    { label: "Manage Bookings",    to: "/hosting/bookings",  icon: CalendarCheck   },
    { label: "Earnings & Payouts", to: "/hosting/earnings",  icon: Wallet          },
  ],
};

function buildMenuSections(user) {
  const isHost = user?.role === "SELLER" || user?.role === "HOST";
  if (!isHost) return MENU_USER;
  return [MENU_USER[0], HOSTING_SECTION, MENU_USER[1]];
}

// ─── Avatar component ─────────────────────────────────────────
function UserAvatar({ user, size = "sm" }) {
  const sizeClasses = {
    sm: "w-7 h-7 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-lg",
  }

  const initial = user?.fullName?.charAt(0)?.toUpperCase() || "U"

  if (user?.profilePictureUrl) {
    return (
      <img
        src={user.profilePictureUrl}
        alt={user.fullName || "Profile"}
        className={`${sizeClasses[size]} rounded-full object-cover shrink-0 ring-2 ring-[#E6F9EE]`}
        onError={(e) => {
          e.currentTarget.style.display = "none"
          e.currentTarget.nextSibling.style.display = "flex"
        }}
      />
    )
  }

  return (
    <div className={`${sizeClasses[size]} rounded-full bg-[#08B63E] flex items-center justify-center text-white font-bold shrink-0`}>
      {initial}
    </div>
  )
}

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen,  setMobileOpen]  = useState(false);

  const profileRef = useRef(null);

  const wishlistCount     = useSelector((state) => state.wishlist.listingIds.length);
  const wishlistIdsLoaded = useSelector((state) => state.wishlist.idsLoaded);

  useEffect(() => {
    if (isAuthenticated && !wishlistIdsLoaded) {
      dispatch(fetchWishlistIds());
    }
  }, [isAuthenticated, wishlistIdsLoaded, dispatch]);

  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [navigate]);

  const handleLogout = async () => {
    setProfileOpen(false);
    dispatch(clearWishlist());
    await logout();
  };

  const isHost       = user?.role === "HOST" || user?.role === "SELLER";
  const menuSections = buildMenuSections(user);

  const navLinkClass = ({ isActive }) =>
    `relative text-sm font-semibold transition-colors pb-0.5 ${
      isActive
        ? "text-[#08B63E] after:absolute after:bottom-[-4px] after:left-0 after:w-full after:h-[2.5px] after:bg-[#08B63E] after:rounded-full"
        : "text-[#1D2939] hover:text-[#08B63E]"
    }`;

  return (
    <>
      <nav className="w-full bg-white border-b border-[#EAECF0] sticky top-0 z-50">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[64px] gap-4">

            <Link to="/" className="flex items-center gap-2 shrink-0">
              <div className="w-9 h-9 rounded-xl border-2 border-[#08B63E] flex items-center justify-center bg-white">
                <Home className="w-[18px] h-[18px] text-[#08B63E]" />
              </div>
              <div className="leading-none">
                <p className="text-[17px] font-extrabold tracking-tight text-[#101828]">Rentora</p>
                <p className="text-[10px] text-[#667085] font-medium mt-[-1px]">Rent Everything, Anytime</p>
              </div>
            </Link>

            <LocationBadge />

            <div className="hidden lg:flex items-center gap-6 flex-1 justify-center">
              {NAV_LINKS.map((link) => (
                <NavLink key={link.label} to={link.to} className={navLinkClass}>
                  {link.label}
                </NavLink>
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0">

              <Link to="/wishlist"
                className="relative w-9 h-9 rounded-full hover:bg-[#F9FAFB] flex items-center justify-center transition-colors">
                <Heart className="w-[18px] h-[18px] text-[#344054]" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 bg-[#F04438] rounded-full flex items-center justify-center px-[3px]">
                    <span className="text-[9px] font-bold text-white leading-none">
                      {wishlistCount > 9 ? "9+" : wishlistCount}
                    </span>
                  </span>
                )}
              </Link>

              {!isAuthenticated && (
                <Link to="/login"
                  className="hidden sm:flex items-center gap-2 h-[38px] px-4 bg-[#08B63E] text-white text-sm font-bold rounded-[10px] hover:bg-[#069A34] transition-colors whitespace-nowrap">
                  Login / Signup
                </Link>
              )}

              {isAuthenticated && (
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => setProfileOpen((p) => !p)}
                    className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-[10px] hover:bg-[#F9FAFB] border border-[#EAECF0] transition-colors"
                  >
                    <UserAvatar user={user} size="sm" />
                    <span className="hidden sm:block text-sm font-semibold text-[#344054] max-w-[90px] truncate">
                      {user?.fullName?.split(" ")[0] || "User"}
                    </span>
                    <ChevronDown className={`w-3.5 h-3.5 text-[#667085] transition-transform duration-200 ${profileOpen ? "rotate-180" : ""}`} />
                  </button>

                  {profileOpen && (
                    <div className="absolute top-[calc(100%+8px)] right-0 w-[280px] bg-white rounded-2xl shadow-[0_16px_48px_rgba(0,0,0,0.13)] border border-[#EAECF0] z-50 overflow-hidden">

                      <div className="px-5 pt-5 pb-4 flex items-center gap-3">
                        <UserAvatar user={user} size="lg" />
                        <div className="min-w-0">
                          <p className="text-[15px] font-bold text-[#101828] truncate leading-tight">
                            {user?.fullName || "User"}
                          </p>
                          <p className="text-xs text-[#667085] truncate mt-0.5">{user?.email}</p>
                          {isHost ? (
                            <span className="inline-flex items-center gap-1 mt-1.5 text-[11px] font-semibold bg-[#F2FAF5] text-[#08B63E] px-2 py-0.5 rounded-full border border-[#C3EDD4]">
                              <BadgeCheck className="w-3 h-3" />
                              Verified Host
                            </span>
                          ) : (
                            <span className="inline-block mt-1.5 text-[11px] font-semibold bg-[#F2F4F7] text-[#667085] px-2 py-0.5 rounded-full">
                              User
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="border-t border-[#F2F4F7]" />

                      <div className="py-2 max-h-[380px] overflow-y-auto">
                        {menuSections.map((group, gi) => (
                          <div key={gi}>
                            {gi > 0 && <div className="border-t border-[#F2F4F7] my-1" />}
                            <p className="px-5 pt-3 pb-1 text-[11px] font-bold text-[#98A2B3] uppercase tracking-widest">
                              {group.section}
                            </p>
                            {group.items.map((item) => {
                              const Icon = item.icon;
                              return (
                                <Link key={item.to} to={item.to} onClick={() => setProfileOpen(false)}
                                  className="flex items-center gap-3 px-5 py-2.5 text-sm text-[#344054] hover:bg-[#F9FAFB] hover:text-[#08B63E] transition-colors group">
                                  <Icon className="w-4 h-4 text-[#98A2B3] group-hover:text-[#08B63E] transition-colors shrink-0" />
                                  <span className="font-medium">{item.label}</span>
                                </Link>
                              );
                            })}
                          </div>
                        ))}
                      </div>

                      <div className="border-t border-[#F2F4F7] px-5 py-3">
                        <button onClick={handleLogout}
                          className="flex items-center gap-3 w-full text-sm text-[#F04438] hover:text-[#D92D20] transition-colors">
                          <LogOut className="w-4 h-4 shrink-0" />
                          <span className="font-semibold">Logout</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <button onClick={() => setMobileOpen((p) => !p)}
                className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg hover:bg-[#F9FAFB] transition-colors"
                aria-label="Toggle menu">
                {mobileOpen ? <X className="w-5 h-5 text-[#344054]" /> : <Menu className="w-5 h-5 text-[#344054]" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 top-[64px] z-40 flex">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative ml-auto w-[300px] h-full bg-white shadow-2xl overflow-y-auto flex flex-col">

            <div className="p-4 border-b border-[#F2F4F7] flex md:hidden">
              <LocationBadge mobile />
            </div>

            <div className="p-4 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <NavLink key={link.label} to={link.to} onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                      isActive ? "bg-[#F2FAF5] text-[#08B63E]" : "text-[#344054] hover:bg-[#F9FAFB]"
                    }`
                  }>
                  {link.label}
                </NavLink>
              ))}
            </div>

            <div className="mt-auto border-t border-[#EAECF0]">
              {!isAuthenticated ? (
                <div className="p-4">
                  <Link to="/login" onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center w-full h-11 bg-[#08B63E] text-white text-sm font-bold rounded-[10px] hover:bg-[#069A34] transition-colors">
                    Login / Signup
                  </Link>
                </div>
              ) : (
                <>
                  <div className="px-5 pt-4 pb-3 flex items-center gap-3">
                    <UserAvatar user={user} size="md" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#101828] truncate">{user?.fullName}</p>
                      <p className="text-xs text-[#667085] truncate">{user?.email}</p>
                      {isHost && (
                        <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-semibold bg-[#F2FAF5] text-[#08B63E] px-2 py-0.5 rounded-full border border-[#C3EDD4]">
                          <BadgeCheck className="w-3 h-3" />
                          Verified Host
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="border-t border-[#F2F4F7]" />

                  <div className="px-2 py-2">
                    {menuSections.map((group, gi) => (
                      <div key={gi}>
                        {gi > 0 && <div className="border-t border-[#F2F4F7] my-1" />}
                        <p className="px-3 pt-2 pb-1 text-[10px] font-bold text-[#98A2B3] uppercase tracking-widest">
                          {group.section}
                        </p>
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          return (
                            <Link key={item.to} to={item.to} onClick={() => setMobileOpen(false)}
                              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[#344054] hover:bg-[#F9FAFB] hover:text-[#08B63E] transition-colors group">
                              <Icon className="w-4 h-4 text-[#98A2B3] group-hover:text-[#08B63E] transition-colors shrink-0" />
                              <span className="font-medium">{item.label}</span>
                            </Link>
                          );
                        })}
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-[#F2F4F7] px-5 py-4">
                    <button onClick={handleLogout} className="flex items-center gap-3 text-sm text-[#F04438] font-semibold">
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}