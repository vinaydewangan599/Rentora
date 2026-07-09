import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import CategoryCard from "../../../components/ui/CategoryCard";
import listingService from "../../../services/listingService";
import { getCategoryVisual } from "../../../data/categories";

export default function CategorySection() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let isMounted = true;
    listingService.getCategories()
      .then((data) => {
        if (isMounted) setCategories(data || []);
      })
      .catch((err) => {
        console.error("Failed to load categories for homepage:", err);
      });
    return () => { isMounted = false; };
  }, []);

  return (
    <section className="py-6 bg-white">
      <div className="max-w-[1400px] mx-auto px-3 sm:px-4 lg:px-6">
        <div className="px-8 lg:px-12">

          {/* Header row */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-[26px] font-extrabold text-[#101828] leading-tight">
                Browse by Category
              </h2>
              <p className="text-sm text-[#667085] mt-1">
                Find exactly what you need from our wide range of categories
              </p>
            </div>
            <Link
              to="/categories"
              className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-[#08B63E] hover:text-[#069A34] transition-colors group"
            >
              View all categories
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Category grid — real categories, static local icons */}
          <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
            {categories.map((cat) => {
              const { icon } = getCategoryVisual(cat.slug);
              return (
                <CategoryCard
                  key={cat.slug}
                  slug={cat.slug}
                  label={cat.name}
                  icon={icon}
                />
              );
            })}
          </div>

          {/* Mobile "view all" */}
          <div className="mt-5 sm:hidden text-center">
            <Link
              to="/categories"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#08B63E]"
            >
              View all categories <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
}