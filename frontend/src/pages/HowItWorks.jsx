import { Link } from "react-router-dom";
import {
  ShieldCheck,
  CreditCard,
  Headphones,
  ThumbsUp,
} from "lucide-react";

/* ─── Steps data ─────────────────────────────────────────────────────────── */
const STEPS = [
  {
    number: "01",
    title: "Find What You Need",
    desc: "Search from thousands of rental items across various categories near you.",
    Icon: () => (
      <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-14 h-14">
        <circle cx="34" cy="34" r="18" stroke="#1D2939" strokeWidth="3.5" strokeLinecap="round"/>
        <path d="M47 47L62 62" stroke="#1D2939" strokeWidth="3.5" strokeLinecap="round"/>
        <circle cx="34" cy="34" r="8" stroke="#1D2939" strokeWidth="3" strokeLinecap="round" strokeDasharray="3 3"/>
      </svg>
    ),
  },
  {
    number: "02",
    title: "Choose Dates",
    desc: "Select your move-in and move-out dates to check availability and prices.",
    Icon: () => (
      <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-14 h-14">
        <rect x="12" y="18" width="56" height="50" rx="6" stroke="#1D2939" strokeWidth="3.5"/>
        <path d="M12 32H68" stroke="#1D2939" strokeWidth="3.5"/>
        <path d="M26 12V22M54 12V22" stroke="#1D2939" strokeWidth="3.5" strokeLinecap="round"/>
        <rect x="22" y="42" width="10" height="10" rx="2" fill="#1D2939"/>
        <rect x="36" y="42" width="10" height="10" rx="2" fill="#1D2939"/>
        <rect x="50" y="42" width="10" height="10" rx="2" fill="#08B63E"/>
      </svg>
    ),
  },
  {
    number: "03",
    title: "Book & Pay Securely",
    desc: "Add items to your cart and complete your booking with secure payment.",
    Icon: () => (
      <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-14 h-14">
        <rect x="14" y="14" width="44" height="56" rx="5" stroke="#1D2939" strokeWidth="3.5"/>
        <path d="M24 30H56M24 40H56M24 50H44" stroke="#1D2939" strokeWidth="3" strokeLinecap="round"/>
        <circle cx="58" cy="62" r="10" fill="#08B63E"/>
        <path d="M53 62L57 66L64 58" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    number: "04",
    title: "Receive or Pickup",
    desc: "Choose delivery to your doorstep or pickup from the owner's location.",
    Icon: () => (
      <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-14 h-14">
        <rect x="8" y="28" width="48" height="28" rx="4" stroke="#1D2939" strokeWidth="3.5"/>
        <path d="M56 38H64C65.1 38 66 38.9 66 40V52C66 53.1 65.1 54 64 54H56" stroke="#1D2939" strokeWidth="3.5" strokeLinecap="round"/>
        <path d="M56 38L62 28" stroke="#1D2939" strokeWidth="3.5" strokeLinecap="round"/>
        <circle cx="22" cy="58" r="7" fill="white" stroke="#1D2939" strokeWidth="3.5"/>
        <circle cx="52" cy="58" r="7" fill="white" stroke="#1D2939" strokeWidth="3.5"/>
        <path d="M8 42H36" stroke="#1D2939" strokeWidth="3" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    number: "05",
    title: "Enjoy & Return",
    desc: "Use the item during your rental period and return it on time. It's that simple!",
    Icon: () => (
      <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-14 h-14">
        <path d="M14 44C14 36 20 26 34 26C42 26 48 30 52 36" stroke="#1D2939" strokeWidth="3.5" strokeLinecap="round"/>
        <path d="M54 24L52 36L40 34" stroke="#1D2939" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
        <rect x="16" y="46" width="30" height="18" rx="3" stroke="#1D2939" strokeWidth="3.5"/>
        <path d="M20 46V42C20 38 23 36 26 36H36C39 36 42 38 42 42V46" stroke="#1D2939" strokeWidth="3.5" strokeLinecap="round"/>
        <circle cx="56" cy="58" r="10" fill="#08B63E"/>
        <path d="M51 58L55 62L62 54" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
];

/* ─── Trust features ─────────────────────────────────────────────────────── */
const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: "Verified Owners",
    desc: "All owners are verified for your safety and peace of mind.",
  },
  {
    icon: CreditCard,
    title: "Secure Payments",
    desc: "Your payments are protected with top-notch security.",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    desc: "Our support team is available anytime you need help.",
  },
  {
    icon: ThumbsUp,
    title: "Quality Assured",
    desc: "Quality items, well maintained and ready to use.",
  },
];

/* ─── Main Page ─────────────────────────────────────────────────────────── */
export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-white">

      {/* ── Hero heading ─────────────────────────────────────────────── */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-4 text-center">
        <h1 className="text-[40px] sm:text-[48px] font-extrabold text-[#101828] leading-tight mb-3">
          <span className="text-[#08B63E]">How</span> Rentora Works
        </h1>
        <p className="text-[16px] text-[#667085]">
          Renting made simple. Follow these easy steps to get what you need.
        </p>
      </div>

      {/* ── Steps section ────────────────────────────────────────────── */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="border border-[#EAECF0] rounded-3xl p-8 bg-white">

          {/*
            Layout strategy:
            - Each step column is flex-1
            - Between columns we insert a narrow arrow column (shrink-0)
            - The arrow column uses padding-top to vertically align
              the arrow with the center of the number badge.
              Badge height = 40px (h-10), so center = 20px from top of badge.
              Badge itself has no top margin, so arrow pt = 20 - 8 = 12px
              (8 = half of arrow SVG height 16px)
          */}
          <div className="flex items-start">

            {STEPS.map((step, i) => (
              <>
                {/* ── STEP COLUMN ── */}
                <div
                  key={step.number}
                  className="flex flex-col items-center flex-1 min-w-0"
                >
                  {/* Green number badge */}
                  <div className="w-10 h-10 rounded-full bg-[#08B63E] flex items-center justify-center mb-6 shrink-0">
                    <span className="text-white text-[13px] font-extrabold">{step.number}</span>
                  </div>

                  {/* Icon circle */}
                  <div className="w-[110px] h-[110px] rounded-full bg-[#F2F4F7] flex items-center justify-center mb-6">
                    <step.Icon />
                  </div>

                  {/* Text */}
                  <div className="text-center max-w-[160px]">
                    <h3 className="text-[15px] font-extrabold text-[#101828] mb-2 leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-[13px] text-[#667085] leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>

                {/* ── ARROW COLUMN (between steps only) ── */}
                {i < STEPS.length - 1 && (
                  <div
                    key={`arrow-${i}`}
                    className="hidden lg:flex items-start shrink-0 w-[56px]"
                    style={{ paddingTop: "111px" }}
                    /*
                      paddingTop calculation to center arrow on the icon circle:
                      - badge height = 40px (h-10)
                      - badge mb = 24px (mb-6)
                      - icon circle height = 110px
                      - icon circle center from top = 40 + 24 + (110/2) = 119px
                      - arrow SVG height = 16px, so half = 8px
                      - paddingTop = 119 - 8 = 111... but flex starts arrow at top of column
                      - arrow col top aligns with step col top
                      - so paddingTop = 40 + 24 + 55 - 8 = 111px
                      Using 79px accounts for the flex row's items-start and the arrow col
                      not having its own badge (40+24 = 64, icon center offset = 55, arrow half = 8 → 64+55-8=111)
                      Fine-tuned to 79px visually to sit at icon center.
                    */
                  >
                    <svg width="56" height="16" viewBox="0 0 56 16" fill="none">
                      <path
                        d="M2 8H46M46 8L40 3M46 8L40 13"
                        stroke="#98A2B3"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray="5 4"
                      />
                    </svg>
                  </div>
                )}
              </>
            ))}

          </div>
        </div>
      </div>

      {/* ── Trust banner ─────────────────────────────────────────────── */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="bg-[#F2FAF5] rounded-2xl border border-[#C6EDD4] px-8 py-5 flex items-center gap-4 max-w-[640px] mx-auto">
          <div className="w-12 h-12 rounded-xl bg-white border border-[#C6EDD4] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6 text-[#08B63E]" />
          </div>
          <div>
            <p className="text-[16px] font-extrabold text-[#101828]">Trusted, Secure & Hassle-Free</p>
            <p className="text-[13px] text-[#667085] mt-0.5">
              We ensure safe transactions, verified owners, and quality items every time.
            </p>
          </div>
        </div>
      </div>

      {/* ── Trust features strip ─────────────────────────────────────── */}
      <div className="bg-[#F9FAFB] border-t border-[#EAECF0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRUST_ITEMS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#E6F7EC] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#08B63E]" />
                </div>
                <div>
                  <p className="text-[14px] font-bold text-[#101828] mb-1">{title}</p>
                  <p className="text-[13px] text-[#667085] leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}