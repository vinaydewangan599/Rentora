import { Users } from "lucide-react";
import SearchBar from "../../../components/search/SearchBar";

export default function HeroSection() {
  return (
    <section className="w-full bg-white px-3 sm:px-4 lg:px-6 py-4">

      {/*
        NOTE: overflow-hidden moved OFF this outer card and onto just
        the background-image layer below. This card holds SearchBar,
        and its dropdown needs to be able to render past this card's
        bottom edge (Swiggy/Zomato-style) — clipping it here was
        Issue 2's second, compounding cause on the Home page (on top
        of SearchBar's own now-removed clip).
      */}
      <div className="relative max-w-[1400px] mx-auto rounded-3xl">

        {/* Full-bleed background image — clipped to rounded corners here, independently of the card above */}
        <div className="absolute inset-0 z-0 rounded-3xl overflow-hidden">
          <img
            src="/sofaset ui2.png"
            alt=""
            className="w-full h-full object-cover object-center"
            onError={(e) => {
              e.target.style.display = "none";
              e.target.parentElement.style.background =
                "linear-gradient(135deg,#e8f5e9 0%,#c8e6c9 100%)";
            }}
          />
          {/* Left fade */}
          <div className="absolute inset-y-0 left-0 w-[52%] bg-gradient-to-r from-white via-white/95 to-transparent" />
          {/* Bottom fade */}
          <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-white/80 to-transparent" />
        </div>

        {/* ── Content ─────────────────────────────────────────────── */}
        <div className="relative z-10 max-w-[1400px] mx-auto px-8 lg:px-12">

          {/* Text block */}
          <div className="flex flex-col justify-center max-w-[500px] pt-16 pb-6 lg:pt-20 lg:pb-8">

            {/* Trust badge */}
            <div className="flex items-center gap-3 mb-5">
              <div className="flex items-center -space-x-2">
                {[
                  "https://i.pravatar.cc/32?img=1",
                  "https://i.pravatar.cc/32?img=2",
                  "https://i.pravatar.cc/32?img=3",
                  "https://i.pravatar.cc/32?img=4",
                ].map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt=""
                    className="w-8 h-8 rounded-full border-2 border-white object-cover"
                    onError={(e) => { e.target.style.display = "none"; }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm border border-[#EAECF0] rounded-full px-3 py-1.5 shadow-sm">
                <Users className="w-3.5 h-3.5 text-[#08B63E]" />
                <span className="text-xs font-semibold text-[#344054]">
                  Trusted by Thousands of Renters
                </span>
                <span className="bg-[#08B63E] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  10K+
                </span>
              </div>
            </div>

            {/* Headline */}
            <h1 className="text-[38px] sm:text-[48px] lg:text-[52px] font-extrabold leading-[1.1] tracking-tight text-[#101828]">
              Rent Anything,{" "}
              <span className="text-[#08B63E] relative inline-block">
                Anywhere
                <svg
                  className="absolute -bottom-2 left-0 w-full"
                  viewBox="0 0 300 12"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M2 9 C75 3, 150 11, 298 4"
                    stroke="#08B63E"
                    strokeWidth="3"
                    strokeLinecap="round"
                    opacity="0.4"
                  />
                </svg>
              </span>
            </h1>

            {/* Sub-text */}
            <p className="mt-5 text-[15px] text-[#667085] leading-relaxed max-w-[400px]">
              Find the best rental items near you. Quality products,
              Affordable prices, Trusted by thousands.
            </p>
          </div>

          {/* Search bar */}
          <div className="pb-8">
            <SearchBar />
          </div>
        </div>
      </div>
    </section>
  );
}