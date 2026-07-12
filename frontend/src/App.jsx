// src/App.jsx
import { Routes, Route } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'

// ── Existing pages ────────────────────────────────────────────
import LoginPage        from './pages/Login/LoginPage'
import RegisterPage     from './pages/Register/RegisterPage'
import ForgotPassword   from './pages/ForgotPassword/ForgotPasswordPage'
import ResetPassword    from './pages/ResetPassword/ResetPasswordPage'
import HomePage         from './pages/Home/HomePage'
import BrowsePage       from './pages/browse/BrowsePage'
import CategoriesPage   from './pages/categories/CategoriesPage'
import HowItWorksPage   from './pages/HowItWorks'
import BecomeAHostPage  from './pages/becomeAHost/BecomeAHostPage'
import HostRegisterPage from './pages/becomeAHost/HostRegisterPage'

// ── Host Dashboard pages (Phase 2) ───────────────────────────
import AddNewListingPage    from './pages/host/AddNewListingPage'
import HostingDashboardPage from './pages/host/HostingDashboardPage'
import MyListingsPage       from './pages/host/MyListingsPage'
import EditListingPage      from './pages/host/edit/EditListingPage'
import ViewListingPage      from './pages/host/ViewListingPage'
import ManageBookingsPage   from './pages/host/ManageBookingsPage'
import EarningsPage         from './pages/host/EarningsPage'
import ReviewsRatingsPage   from './pages/host/ReviewsRatingsPage'
import HostDashboardSidebar from './components/layout/HostDashboardSidebar'

// ── Account pages (Profile Settings / Saved Addresses) ────────
import ProfileSettingsPage from './pages/account/ProfileSettingsPage'
import SavedAddressesPage  from './pages/account/SavedAddressesPage'

// ── Wishlist ───────────────────────────────────────────────────
import WishlistPage from './pages/wishlist/WishlistPage'

// ── Auth & routing ────────────────────────────────────────────
import PublicRoute    from './components/common/PublicRoute'
import ProtectedRoute from './components/common/ProtectedRoute'
import Navbar         from './components/layout/Navbar'
import { initializeAuth } from './store/slices/authSlice'

import ListingDetailPage from './pages/listing/ListingDetailPage'

// ── Checkout & Payment pages (Phase 3, Part 1) ────────────────
import CheckoutPage from './pages/checkout/CheckoutPage'
import PaymentPage  from './pages/checkout/PaymentPage'
import BookingSuccessPage from './pages/checkout/BookingSuccessPage'

// ── My Bookings (renter-facing, Phase 3, Part 2) ──────────────
import MyBookingsPage from './pages/bookings/MyBookingsPage'
import BookingDetailPage from './pages/bookings/BookingDetailPage'

// ── Location (search feature) ─────────────────────────────────
import LocationPermissionModal from './components/location/LocationPermissionModal'
import { initializeLocation } from './store/slices/locationSlice'

/* ── Layouts ─────────────────────────────────────────────────
   MainLayout  → shows Navbar on top
   AuthLayout  → no Navbar (login/register pages)
   HostLayout  → shows Navbar on top; sidebar is INSIDE each host page itself
*/
function MainLayout({ children }) {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
    </div>
  )
}

// Host pages need Navbar but their own sidebar is self-contained
function HostLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col">
      <Navbar />
      <div className="flex-1 flex">
        <HostDashboardSidebar />
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}

function AuthLayout({ children }) {
  return <>{children}</>
}

export default function App() {
  const dispatch = useDispatch()

  useEffect(() => {
    dispatch(initializeAuth())
    // Hydrates saved location from localStorage (or flags that the
    // first-visit permission modal still needs to be shown) — this is
    // synchronous/local only, it does NOT trigger the browser's native
    // geolocation prompt by itself. See locationSlice.initializeLocation.
    dispatch(initializeLocation())
  }, [dispatch])

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Renders nothing once a location is saved or the user has
          already been prompted once (see locationSlice.hasPrompted) */}
      <LocationPermissionModal />

      <Routes>

        {/* ── Public / Auth pages (no navbar) ─────────────── */}
        <Route element={<AuthLayout><PublicRoute /></AuthLayout>}>
          <Route path="/login"           element={<LoginPage />}     />
          <Route path="/register"        element={<RegisterPage />}  />
          <Route path="/forgot-password" element={<ForgotPassword />}/>
          <Route path="/reset-password"  element={<ResetPassword />} />
        </Route>

        {/* ── Protected pages ──────────────────────────────── */}
        <Route element={<ProtectedRoute />}>

          {/* General pages (with Navbar) */}
          <Route path="/" element={
            <MainLayout><HomePage /></MainLayout>
          } />
          <Route path="/browse" element={
            <MainLayout><BrowsePage /></MainLayout>
          } />
          <Route path="/categories" element={
            <MainLayout><CategoriesPage /></MainLayout>
          } />
          <Route path="/how-it-works" element={
            <MainLayout><HowItWorksPage /></MainLayout>
          } />
          <Route path="/become-a-host" element={
            <MainLayout><BecomeAHostPage /></MainLayout>
          } />
          <Route path="/become-a-host/register" element={
            <MainLayout><HostRegisterPage /></MainLayout>
          } />

          {/* ── Account pages (Profile Settings / Saved Addresses) ──
              Shared by USER and HOST roles alike — role-aware sections
              render conditionally inside ProfileSettingsPage itself. */}
          <Route path="/profile" element={
            <MainLayout><ProfileSettingsPage /></MainLayout>
          } />
          <Route path="/saved-addresses" element={
            <MainLayout><SavedAddressesPage /></MainLayout>
          } />

          {/* ── Wishlist ──────────────────────────────────────
              Backed by wishlistSlice — the same Redux state that
              drives the Navbar badge and every ListingCard heart. */}
          <Route path="/wishlist" element={
            <MainLayout><WishlistPage /></MainLayout>
          } />

          {/* ── Host Dashboard pages (Navbar + own sidebar) ── */}
          <Route path="/hosting/dashboard" element={
            <HostLayout><HostingDashboardPage /></HostLayout>
          } />
          <Route path="/hosting/listings" element={
            <HostLayout><MyListingsPage /></HostLayout>
          } />
          <Route path="/hosting/listings/:id/edit" element={
            <HostLayout><EditListingPage /></HostLayout>
          } />
          <Route path="/hosting/listings/:id/view" element={
            <HostLayout><ViewListingPage /></HostLayout>
          } />
          <Route path="/hosting/add" element={
            <HostLayout><AddNewListingPage /></HostLayout>
          } />
          <Route path="/hosting/bookings" element={
            <HostLayout><ManageBookingsPage /></HostLayout>
          } />
          <Route path="/hosting/earnings" element={
            <HostLayout><EarningsPage /></HostLayout>
          } />
          <Route path="/hosting/reviews" element={
            <HostLayout><ReviewsRatingsPage /></HostLayout>
          } />

          <Route path="/listing/:id" element={
            <MainLayout><ListingDetailPage /></MainLayout>
          } />

          {/* ── Checkout & Payment (Phase 3, Part 1) ─────────
              listingId is read inside CheckoutPage only to redirect
              back if navigation state is missing — the real booking
              context (listing, dates, etc.) travels via router state,
              not the URL. PaymentPage takes no param at all since it
              only ever follows CheckoutPage's "Continue to Payment". */}
          <Route path="/checkout/:listingId" element={
            <MainLayout><CheckoutPage /></MainLayout>
          } />
          <Route path="/payment" element={
            <MainLayout><PaymentPage /></MainLayout>
          } />
          <Route path="/booking-success" element={
            <MainLayout><BookingSuccessPage /></MainLayout>
          } />

          {/* ── My Bookings (renter-facing, Phase 3, Part 2) ── */}
          <Route path="/my-bookings" element={
            <MainLayout><MyBookingsPage /></MainLayout>
          } />
          <Route path="/my-bookings/:id" element={
            <MainLayout><BookingDetailPage /></MainLayout>
          } />

        </Route>

      </Routes>
    </>
  )
}