import { Link } from "react-router-dom";

/**
 * label: category display name (from real CategoryResponse.name)
 * slug:  category slug (from real CategoryResponse.slug)
 * icon:  lucide icon component (from getCategoryVisual(slug).icon)
 *
 * NOTE: count and bgColor no longer exist — there is no backend field
 * for item count, and bgColor was purely decorative dummy data.
 *
 * Icon-only design: every category renders the same way — a Lucide icon
 * centered in a colored circular badge that fills solid green on hover.
 * No image branch, so the grid always looks consistent regardless of
 * which categories exist.
 */
export default function CategoryCard({ slug, label, icon: Icon }) {
  return (
    <Link
      to={`/browse?category=${slug}`}
      className="group flex flex-col items-center gap-2.5 cursor-pointer"
    >
      {/* Icon badge */}
      <div className="w-[76px] h-[76px] rounded-full flex items-center justify-center bg-[#F2FAF5] border border-[#E6F9EE] shadow-sm group-hover:bg-[#08B63E] group-hover:border-[#08B63E] group-hover:shadow-md group-hover:scale-105 transition-all duration-300">
        {Icon && (
          <Icon className="w-7 h-7 text-[#08B63E] group-hover:text-white transition-colors duration-300" />
        )}
      </div>

      {/* Label */}
      <div className="text-center">
        <p className="text-[13px] font-semibold text-[#1D2939] group-hover:text-[#08B63E] transition-colors leading-tight">
          {label}
        </p>
      </div>
    </Link>
  );
}