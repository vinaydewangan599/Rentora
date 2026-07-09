import HeroSection      from "./sections/HeroSection";
import CategorySection  from "./sections/CategorySection";
import PopularListings  from "./sections/PopularListings";
import WhyChooseSection from "./sections/WhyChooseSection";

export default function HomePage() {
  return (
    <div className="w-full">
      <HeroSection />
      <CategorySection />
      <PopularListings />
      <WhyChooseSection />
    </div>
  );
}
