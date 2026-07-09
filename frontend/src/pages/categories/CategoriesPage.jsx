import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ChevronRight, LayoutGrid, List, ArrowRight,
  Users, ShieldCheck, Star, Package, Calendar,
} from "lucide-react";
import listingService from "../../services/listingService";
import { getCategoryVisual } from "../../data/categories";

function CategoryCard({ slug, label, icon: Icon, image, viewMode }) {
  if (viewMode === "list") {
    return (
      <Link
        to={`/browse?category=${slug}`}
        className="flex items-center gap-4 bg-white border border-[#EAECF0] rounded-2xl p-4 hover:shadow-md hover:border-[#08B63E]/30 transition-all group"
      >
        <div className="relative w-[100px] h-[70px] rounded-xl overflow-hidden shrink-0 bg-[#F2F4F7] flex items-center justify-center">
          {image ? (
            <img src={image} alt={label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          ) : (
            <Icon className="w-7 h-7 text-[#08B63E]" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-[15px] font-bold text-[#101828] group-hover:text-[#08B63E] transition-colors">{label}</h3>
        </div>
        <div className="flex items-center gap-1 text-[#08B63E] text-sm font-semibold shrink-0">
          Explore <ArrowRight className="w-4 h-4" />
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/browse?category=${slug}`}
      className="bg-white border border-[#EAECF0] rounded-2xl overflow-hidden hover:shadow-[0_8px_24px_rgba(0,0,0,0.10)] hover:border-[#08B63E]/30 transition-all duration-300 group flex flex-col"
    >
      <div className="relative h-[160px] overflow-hidden bg-[#F2F4F7] flex items-center justify-center">
        {image ? (
          <img src={image} alt={label}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#F2FAF5] to-[#E0F5E9]">
            <Icon className="w-12 h-12 text-[#08B63E] opacity-60" />
          </div>
        )}
        <div className="absolute bottom-3 left-3 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center border border-[#EAECF0]">
          <Icon className="w-5 h-5 text-[#08B63E]" />
        </div>
      </div>

      <div className="p-4 flex flex-col gap-2 flex-1">
        <h3 className="text-[15px] font-bold text-[#101828] group-hover:text-[#08B63E] transition-colors leading-tight">
          {label}
        </h3>
        <div className="flex items-center gap-1 text-[#08B63E] text-[13px] font-semibold mt-auto pt-1">
          Explore <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </Link>
  );
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading,     setLoading]   = useState(true);
  const [error,       setError]     = useState(null);

  const [activeSlug, setActiveSlug] = useState("all");
  const [viewMode,   setViewMode]   = useState("grid");

  useEffect(() => {
    listingService.getCategories()
      .then((data) => setCategories(data || []))
      .catch((err) => {
        console.error("Failed to load categories:", err);
        setError("Couldn't load categories. Please try again.");
      })
      .finally(() => setLoading(false));
  }, []);

  const displayed = activeSlug === "all"
    ? categories
    : categories.filter((c) => c.slug === activeSlug);

  return (
    <div className="min-h-screen bg-[#F9FAFB]">

      {/* ── Header section ──────────────────────────────────────────── */}
      <div className="bg-white border-b border-[#EAECF0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-6">

          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-[13px] text-[#667085] mb-4">
            <Link to="/" className="hover:text-[#08B63E] transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#101828] font-medium">Categories</span>
          </div>

          {/* Title */}
          <h1 className="text-[28px] font-extrabold text-[#101828] mb-1">Browse by Categories</h1>
          <p className="text-[14px] text-[#667085]">
            Choose from {categories.length || "all"} categories and find the perfect rental for your needs.
          </p>
        </div>
      </div>

      {/* ── Body ─────────────────────────────────────────────────────── */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">

          {/* ── LEFT SIDEBAR ────────────────────────────────────────── */}
          <aside className="hidden lg:flex flex-col gap-4 w-[240px] shrink-0">

            <div className="bg-white rounded-2xl border border-[#EAECF0] p-4">
              <p className="text-[13px] font-extrabold text-[#101828] mb-3">All Categories</p>

              <button
                onClick={() => setActiveSlug("all")}
                className={`flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-[13px] font-semibold transition-colors mb-1 ${
                  activeSlug === "all"
                    ? "bg-[#08B63E] text-white"
                    : "text-[#344054] hover:bg-[#F2FAF5] hover:text-[#08B63E]"
                }`}
              >
                <LayoutGrid className="w-4 h-4 shrink-0" />
                All Categories
              </button>

              {categories.map((cat) => {
                const { icon: Icon } = getCategoryVisual(cat.slug);
                return (
                  <button
                    key={cat.slug}
                    onClick={() => setActiveSlug(cat.slug)}
                    className={`flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-[13px] font-semibold transition-colors mb-0.5 ${
                      activeSlug === cat.slug
                        ? "bg-[#08B63E] text-white"
                        : "text-[#344054] hover:bg-[#F2FAF5] hover:text-[#08B63E]"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {cat.name}
                  </button>
                );
              })}
            </div>

            <div className="bg-[#F2FAF5] rounded-2xl border border-[#C6EDD4] p-4">
              <p className="text-[13px] font-bold text-[#101828] mb-1.5">Can't find what you need?</p>
              <p className="text-[12px] text-[#667085] mb-4 leading-relaxed">
                Post your requirement and get quotes from trusted owners.
              </p>
              <button className="flex items-center gap-2 h-9 px-4 bg-[#08B63E] hover:bg-[#069A34] text-white text-[12px] font-bold rounded-lg transition-colors">
                Post a Request <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-[#EAECF0] p-4 flex flex-col gap-4">
              {[
                { icon: Users,       value: "10,000+", label: "Happy Customers" },
                { icon: ShieldCheck, value: "25,000+", label: "Verified Listings" },
                { icon: Star,        value: "4.8/5",   label: "Average Rating"  },
              ].map(({ icon: Icon, value, label }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F2FAF5] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-[#08B63E]" />
                  </div>
                  <div>
                    <p className="text-[14px] font-extrabold text-[#101828] leading-none">{value}</p>
                    <p className="text-[11px] text-[#667085] mt-0.5">{label}</p>
                  </div>
                </div>
              ))}
            </div>
          </aside>

          {/* ── MAIN GRID ───────────────────────────────────────────── */}
          <div className="flex-1 min-w-0">

            <div className="flex items-center justify-between mb-5">
              <p className="text-[13px] text-[#667085]">
                Showing{" "}
                <span className="font-semibold text-[#101828]">
                  {activeSlug === "all" ? "all categories" : `"${categories.find(c => c.slug === activeSlug)?.name}"`}
                </span>
              </p>
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-[#EAECF0] rounded-lg overflow-hidden">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-2 transition-colors ${viewMode === "grid" ? "bg-[#08B63E] text-white" : "bg-white text-[#667085] hover:bg-[#F9FAFB]"}`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-2 transition-colors ${viewMode === "list" ? "bg-[#08B63E] text-white" : "bg-white text-[#667085] hover:bg-[#F9FAFB]"}`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {loading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="bg-[#F2F4F7] rounded-2xl animate-pulse h-[220px]" />
                ))}
              </div>
            )}

            {!loading && error && (
              <div className="bg-[#FEF3F2] border border-[#FDA29B] rounded-xl p-4 text-[13px] text-[#B42318]">
                {error}
              </div>
            )}

            {!loading && !error && (
              <div className={
                viewMode === "grid"
                  ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
                  : "flex flex-col gap-3"
              }>
                {displayed.map((cat) => {
                  const { icon, image } = getCategoryVisual(cat.slug);
                  return (
                    <CategoryCard
                      key={cat.slug}
                      slug={cat.slug}
                      label={cat.name}
                      icon={icon}
                      image={image}
                      viewMode={viewMode}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Footer feature strip ─────────────────────────────────────── */}
      <div className="bg-white border-t border-[#EAECF0] mt-6">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Package,     title: "Wide Range",       desc: "17 categories with thousands of items."       },
              { icon: ShieldCheck, title: "Affordable Prices", desc: "Best prices and great discounts."             },
              { icon: ShieldCheck, title: "Trusted & Secure",  desc: "Verified owners and secure payments."         },
              { icon: Calendar,    title: "Easy Booking",      desc: "Book in minutes and enjoy hassle-free rentals."},
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F2FAF5] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#08B63E]" />
                </div>
                <div>
                  <p className="text-[13px] font-bold text-[#101828]">{title}</p>
                  <p className="text-[12px] text-[#667085] mt-0.5 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}