import { Package, Tag, ShieldCheck, CalendarCheck } from "lucide-react";

const REASONS = [
  {
    Icon:  Package,
    title: "Wide Range of Products",
    desc:  "From homes to gadgets, we have everything you need.",
    bg:    "#F0FDF4",
    iconBg:"#DCFCE7",
    color: "#16A34A",
  },
  {
    Icon:  Tag,
    title: "Affordable Prices",
    desc:  "Best prices in the market with transparent pricing.",
    bg:    "#F0FDF4",
    iconBg:"#DCFCE7",
    color: "#16A34A",
  },
  {
    Icon:  ShieldCheck,
    title: "Trusted & Secure",
    desc:  "Verified owners, secure payments and insurance coverage.",
    bg:    "#F0FDF4",
    iconBg:"#DCFCE7",
    color: "#16A34A",
  },
  {
    Icon:  CalendarCheck,
    title: "Easy Booking",
    desc:  "Book in minutes and enjoy a seamless rental experience.",
    bg:    "#F0FDF4",
    iconBg:"#DCFCE7",
    color: "#16A34A",
  },
];

export default function WhyChooseSection() {
  return (
    <section className="py-14 bg-white border-t border-[#F2F4F7]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">

        {/* Heading */}
        <div className="text-center mb-10">
          <h2 className="text-[26px] font-extrabold text-[#101828]">
            Why Choose Rentora?
          </h2>
          <p className="text-sm text-[#667085] mt-2 max-w-md mx-auto">
            We make renting simple, safe, and affordable for everyone.
          </p>
        </div>

        {/* 4 columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {REASONS.map(({ Icon, title, desc, iconBg, color }) => (
            <div
              key={title}
              className="flex flex-col items-start gap-3 p-6 rounded-2xl bg-[#F9FAFB] border border-[#F2F4F7] hover:shadow-md transition-shadow"
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: iconBg }}
              >
                <Icon className="w-5 h-5" style={{ color }} />
              </div>
              <div>
                <h3 className="text-[14px] font-bold text-[#101828] leading-snug">
                  {title}
                </h3>
                <p className="text-[13px] text-[#667085] mt-1 leading-relaxed">
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
