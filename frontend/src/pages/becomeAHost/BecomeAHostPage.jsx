// // src/pages/becomeAHost/BecomeAHostPage.jsx

// import { useNavigate } from "react-router-dom";

// const stats = [
//   {
//     icon: (
//       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5 text-green-600">
//         <circle cx="12" cy="12" r="10" />
//         <path d="M12 6v2m0 8v2M9 9h4a2 2 0 0 1 0 4H9v4h6" strokeLinecap="round" />
//       </svg>
//     ),
//     value: "0%",
//     label: "Listing Fee",
//   },
//   {
//     icon: (
//       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5 text-green-600">
//         <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" strokeLinecap="round" />
//         <circle cx="9" cy="7" r="4" />
//         <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" />
//       </svg>
//     ),
//     value: "10K+",
//     label: "Active Hosts",
//   },
//   {
//     icon: (
//       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5 text-green-600">
//         <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
//         <path d="M9 10h1.5M9 14h6M13.5 10H15" strokeLinecap="round" />
//         <path d="M12 6v1m0 10v1" strokeLinecap="round" />
//       </svg>
//     ),
//     value: "₹ Earn",
//     label: "Maximize Earnings",
//   },
//   {
//     icon: (
//       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5 text-green-600">
//         <circle cx="12" cy="12" r="10" />
//         <path d="M12 6v6l4 2" strokeLinecap="round" strokeLinejoin="round" />
//       </svg>
//     ),
//     value: "24/7",
//     label: "Host Support",
//   },
// ];

// const steps = [
//   {
//     num: 1,
//     icon: (
//       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-7 h-7 text-green-600">
//         <rect x="5" y="2" width="14" height="20" rx="2" />
//         <path d="M9 7h6M9 11h6M9 15h4" strokeLinecap="round" />
//       </svg>
//     ),
//     title: "Create Your Account",
//     desc: "Sign up as a host and complete your profile in a few easy steps.",
//   },
//   {
//     num: 2,
//     icon: (
//       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-7 h-7 text-green-600">
//         <path d="M21 16V8a2 2 0 0 0-1-1.73L13 2.27a2 2 0 0 0-2 0L4 6.27A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
//         <path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12" strokeLinecap="round" />
//       </svg>
//     ),
//     title: "List Your Items",
//     desc: "Add photos, details, pricing and availability. You are in control.",
//   },
//   {
//     num: 3,
//     icon: (
//       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-7 h-7 text-green-600">
//         <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" strokeLinecap="round" strokeLinejoin="round" />
//       </svg>
//     ),
//     title: "Get Bookings",
//     desc: "Renters discover your items and send booking requests.",
//   },
//   {
//     num: 4,
//     icon: (
//       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-7 h-7 text-green-600">
//         <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
//       </svg>
//     ),
//     title: "Approve & Hand Over",
//     desc: "Approve bookings and hand over items securely.",
//   },
//   {
//     num: 5,
//     icon: (
//       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-7 h-7 text-green-600">
//         <rect x="2" y="5" width="20" height="14" rx="2" />
//         <path d="M2 10h20" strokeLinecap="round" />
//         <path d="M6 15h4" strokeLinecap="round" />
//       </svg>
//     ),
//     title: "Earn & Repeat",
//     desc: "Get paid securely and grow your hosting business.",
//   },
// ];

// const whyCards = [
//   {
//     icon: (
//       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="w-6 h-6 text-green-600">
//         <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" strokeLinecap="round" />
//         <circle cx="9" cy="7" r="4" />
//         <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" />
//       </svg>
//     ),
//     title: "Reach Thousands of Renters",
//     desc: "Get your items in front of a large and growing community.",
//   },
//   {
//     icon: (
//       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="w-6 h-6 text-green-600">
//         <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
//         <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
//       </svg>
//     ),
//     title: "Secure & Trusted Platform",
//     desc: "Verified renters, secure payments and insurance coverage.",
//   },
//   {
//     icon: (
//       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="w-6 h-6 text-green-600">
//         <circle cx="12" cy="12" r="3" />
//         <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14" strokeLinecap="round" />
//         <path d="M15.54 8.46a5 5 0 0 1 0 7.07M8.46 8.46a5 5 0 0 0 0 7.07" strokeLinecap="round" />
//       </svg>
//     ),
//     title: "You're in Control",
//     desc: "Set your prices, availability, and rules. You decide.",
//   },
//   {
//     icon: (
//       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="w-6 h-6 text-green-600">
//         <rect x="2" y="7" width="20" height="14" rx="2" />
//         <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" strokeLinecap="round" />
//         <path d="M12 12v4M10 14h4" strokeLinecap="round" />
//       </svg>
//     ),
//     title: "Maximize Your Earnings",
//     desc: "Earn more by renting out items you already own.",
//   },
//   {
//     icon: (
//       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="w-6 h-6 text-green-600">
//         <path d="M3 18v-6a9 9 0 0 1 18 0v6" strokeLinecap="round" />
//         <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
//       </svg>
//     ),
//     title: "Dedicated Host Support",
//     desc: "We are here to help you every step of the way.",
//   },
// ];

// const footerChecks = [
//   "Earn Extra Income",
//   "Reach Thousands of Renters",
//   "Safe & Secure Platform",
//   "24/7 Support",
// ];

// export default function BecomeAHostPage() {
//   const navigate = useNavigate();

//   return (
//     <div className="min-h-screen bg-white">
//       {/* HERO SECTION */}
//       <section className="px-4 md:px-8 pt-6 pb-2">
//         <div className="relative rounded-3xl overflow-hidden bg-[#edf7ee] min-h-[420px] flex">

//           {/* LEFT CONTENT */}
//           <div className="relative z-10 flex flex-col justify-center gap-5 px-8 md:px-14 py-12 w-full md:w-[48%]">
//             <h1 className="text-4xl md:text-5xl font-bold leading-tight text-gray-900">
//               Become a Host on <br />
//               <span className="text-green-600">Rentora</span>
//             </h1>

//             <p className="text-gray-500 text-base leading-relaxed max-w-sm">
//               Turn your extra items into extra income.<br />
//               List your items, reach thousands of renters, and earn with ease.
//             </p>

//             <button
//               onClick={() => navigate("/become-a-host/register")}
//               className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-7 py-3 rounded-xl w-fit transition"
//             >
//               Start Hosting →
//             </button>

//             {/* STATS */}
//             <div className="flex flex-wrap gap-5 mt-2">
//               {stats.map((s) => (
//                 <div key={s.label} className="flex items-center gap-3">
//                   <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm">
//                     {s.icon}
//                   </div>
//                   <div>
//                     <div className="font-bold text-sm text-gray-900">{s.value}</div>
//                     <div className="text-xs text-gray-500">{s.label}</div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* RIGHT — image fills the right half, flush to card edges */}
//           <div className="hidden md:block absolute inset-y-0 right-0 w-[58%]">
//             <img
//               src="/boy image.png"  
//               alt="Happy host holding a camera"
//               className="w-full h-full object-cover object-top"
//             />
//             {/* Gradient fade from left (matches bg) to transparent so left content blends into image */}
//             <div
//               className="absolute inset-0"
//               style={{
//                 background:
//                   "linear-gradient(to right, #edf7ee 0%, #edf7ee 8%, rgba(237,247,238,0.7) 25%, rgba(237,247,238,0) 55%)",
//               }}
//             />
//           </div>

//           {/* Earnings badge — top right, same as image 2 */}
//           <div className="absolute top-30 right-30 z-20 bg-white rounded-2xl px-5 py-4 shadow-lg min-w-[160px]">
//             <p className="text-xs text-gray-400 font-medium">Host Earnings</p>
//             <p className="text-2xl font-bold text-gray-900 mt-0.5">₹48,750</p>
//             <p className="text-xs text-green-600 font-semibold flex items-center gap-1 mt-1">
//               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3 h-3">
//                 <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
//                 <polyline points="17 6 23 6 23 12" />
//               </svg>
//               This Month
//             </p>
//           </div>

//         </div>
//       </section>

//       {/* HOW IT WORKS */}
//       <section className="px-6 md:px-12 py-16">
//         <h2 className="text-3xl font-bold text-center text-gray-900 mb-10">
//           How It Works
//         </h2>

//         {/* Wrapper: cards + arrows laid out in a single flex row */}
//         <div className="flex flex-col md:flex-row items-stretch gap-0">
//           {steps.map((s, i) => (
//             <div key={s.num} className="flex items-center flex-1 min-w-0">

//               {/* STEP CARD */}
//               <div className="flex-1 border border-gray-200 rounded-2xl p-5 bg-white min-w-0">
//                 {/* Top row: number bubble + icon side by side */}
//                 <div className="flex items-center gap-3 mb-4">
//                   <div className="w-8 h-8 rounded-full bg-green-50 border border-green-200 flex items-center justify-center text-xs font-medium text-gray-500 flex-shrink-0">
//                     {s.num}
//                   </div>
//                   <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center flex-shrink-0">
//                     {s.icon}
//                   </div>
//                 </div>

//                 <h4 className="font-semibold text-gray-900 mb-1.5 text-sm leading-snug">
//                   {s.title}
//                 </h4>
//                 <p className="text-xs text-gray-500 leading-relaxed">{s.desc}</p>
//               </div>

//               {/* ARROW between cards — NOT inside the card */}
//               {i < steps.length - 1 && (
//                 <div className="hidden md:flex items-center flex-shrink-0 px-1">
//                   <div className="flex items-center gap-0.5">
//                     <div className="w-6 border-t-2 border-dashed border-gray-300" />
//                     <div className="w-4 border-t-2 border-dashed border-gray-300" />
//                     <svg
//                       viewBox="0 0 8 12"
//                       className="w-2 h-3 text-gray-400"
//                       fill="currentColor"
//                     >
//                       <polygon points="0,0 8,6 0,12" />
//                     </svg>
//                   </div>
//                 </div>
//               )}
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* WHY HOST */}
//       <section className="bg-gray-50 px-6 md:px-12 py-16">
//         <h2 className="text-3xl font-bold text-center text-gray-900 mb-14">
//           Why Host on Rentora?
//         </h2>

//         {/* Horizontal list layout matching the screenshot */}
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
//           {whyCards.map((card) => (
//             <div key={card.title} className="bg-white rounded-2xl p-5 shadow-sm flex flex-col gap-3">
//               <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
//                 {card.icon}
//               </div>
//               <h4 className="font-semibold text-gray-900">{card.title}</h4>
//               <p className="text-sm text-gray-500 leading-relaxed">{card.desc}</p>
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* CTA */}
//       <section className="mx-6 md:mx-12 my-12 bg-green-50 rounded-3xl px-8 md:px-12 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
//         <div className="flex items-center gap-5">
//           {/* Use your CTA illustration from /public if available */}
//           <img
//             src="/host-cta-illustration.png"   /* ← change to your actual filename, e.g. house illustration */
//             alt="Start hosting"
//             className="w-24 h-24 object-contain"
//             onError={(e) => { e.currentTarget.style.display = "none"; }}
//           />
//           <div>
//             <h3 className="text-2xl font-bold text-gray-900">
//               Ready to Start Your Hosting Journey?
//             </h3>
//             <p className="text-gray-600 mt-1">
//               Join thousands of hosts earning with Rentora.
//             </p>
//           </div>
//         </div>

//         <div className="flex flex-col items-center gap-2">
//           <button
//             onClick={() => navigate("/become-a-host/register")}
//             className="bg-green-600 hover:bg-green-700 text-white font-semibold px-7 py-3 rounded-xl transition"
//           >
//             Start Hosting Now →
//           </button>
//           <button
//             onClick={() => navigate("/how-it-works")}
//             className="text-green-600 text-sm font-medium hover:underline"
//           >
//             Learn more about hosting →
//           </button>
//         </div>
//       </section>

//       {/* FOOTER STRIP */}
//       <div className="bg-gray-50 px-6 md:px-12 py-5 border-t border-gray-100">
//         <div className="flex flex-wrap items-center gap-6">
//           <div className="flex items-center gap-3">
//             <div className="w-11 h-11 bg-green-100 rounded-xl flex items-center justify-center">
//               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="w-5 h-5 text-green-600">
//                 <path d="M20 12V22H4V12" strokeLinecap="round" />
//                 <path d="M22 7H2v5h20V7z" strokeLinecap="round" />
//                 <path d="M12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" strokeLinecap="round" />
//               </svg>
//             </div>
//             <span className="font-semibold text-gray-900">Why Host on Rentora?</span>
//           </div>

//           {footerChecks.map((item) => (
//             <div key={item} className="flex items-center gap-2 text-sm text-gray-700">
//               <span className="text-green-600 font-bold">✓</span>
//               {item}
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }


// src/pages/becomeAHost/BecomeAHostPage.jsx
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

const stats = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5 text-green-600">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v2m0 8v2M9 9h4a2 2 0 0 1 0 4H9v4h6" strokeLinecap="round" />
      </svg>
    ),
    value: '0%',
    label: 'Listing Fee',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5 text-green-600">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" strokeLinecap="round" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" />
      </svg>
    ),
    value: '10K+',
    label: 'Active Hosts',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5 text-green-600">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
        <path d="M9 10h1.5M9 14h6M13.5 10H15" strokeLinecap="round" />
        <path d="M12 6v1m0 10v1" strokeLinecap="round" />
      </svg>
    ),
    value: '₹ Earn',
    label: 'Maximize Earnings',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5 text-green-600">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    value: '24/7',
    label: 'Host Support',
  },
]

const steps = [
  {
    num: 1,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-7 h-7 text-green-600">
        <rect x="5" y="2" width="14" height="20" rx="2" />
        <path d="M9 7h6M9 11h6M9 15h4" strokeLinecap="round" />
      </svg>
    ),
    title: 'Create Your Account',
    desc: 'Sign up as a host and complete your profile in a few easy steps.',
  },
  {
    num: 2,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-7 h-7 text-green-600">
        <path d="M21 16V8a2 2 0 0 0-1-1.73L13 2.27a2 2 0 0 0-2 0L4 6.27A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12" strokeLinecap="round" />
      </svg>
    ),
    title: 'List Your Items',
    desc: 'Add photos, details, pricing and availability. You are in control.',
  },
  {
    num: 3,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-7 h-7 text-green-600">
        <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: 'Get Bookings',
    desc: 'Renters discover your items and send booking requests.',
  },
  {
    num: 4,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-7 h-7 text-green-600">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    ),
    title: 'Approve & Hand Over',
    desc: 'Approve bookings and hand over items securely.',
  },
  {
    num: 5,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-7 h-7 text-green-600">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <path d="M2 10h20" strokeLinecap="round" />
        <path d="M6 15h4" strokeLinecap="round" />
      </svg>
    ),
    title: 'Earn & Repeat',
    desc: 'Get paid securely and grow your hosting business.',
  },
]

const whyCards = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="w-6 h-6 text-green-600">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" strokeLinecap="round" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" />
      </svg>
    ),
    title: 'Reach Thousands of Renters',
    desc: 'Get your items in front of a large and growing community.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="w-6 h-6 text-green-600">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: 'Secure & Trusted Platform',
    desc: 'Verified renters, secure payments and insurance coverage.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="w-6 h-6 text-green-600">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14" strokeLinecap="round" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07M8.46 8.46a5 5 0 0 0 0 7.07" strokeLinecap="round" />
      </svg>
    ),
    title: "You're in Control",
    desc: 'Set your prices, availability, and rules. You decide.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="w-6 h-6 text-green-600">
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" strokeLinecap="round" />
        <path d="M12 12v4M10 14h4" strokeLinecap="round" />
      </svg>
    ),
    title: 'Maximize Your Earnings',
    desc: 'Earn more by renting out items you already own.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="w-6 h-6 text-green-600">
        <path d="M3 18v-6a9 9 0 0 1 18 0v6" strokeLinecap="round" />
        <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
      </svg>
    ),
    title: 'Dedicated Host Support',
    desc: 'We are here to help you every step of the way.',
  },
]

const footerChecks = [
  'Earn Extra Income',
  'Reach Thousands of Renters',
  'Safe & Secure Platform',
  '24/7 Support',
]

// ── Already-a-host banner ─────────────────────────────────────
function AlreadyHostBanner({ onGoToDashboard }) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">
          🏠
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          You're already a Rentora Host!
        </h2>
        <p className="text-gray-500 mb-6">
          Your host profile is active. Head to your hosting dashboard to manage
          your listings and bookings.
        </p>
        <button
          onClick={onGoToDashboard}
          className="bg-green-600 hover:bg-green-700 text-white font-semibold px-8 py-3 rounded-xl transition-colors"
        >
          Go to Hosting Dashboard →
        </button>
      </div>
    </div>
  )
}

export default function BecomeAHostPage() {
  const navigate       = useNavigate()
  const { user, isHost } = useAuth()

  // ── HOST users see a different view ──────────────────────
  if (isHost) {
    return (
      <div className="min-h-screen bg-white">
        <AlreadyHostBanner onGoToDashboard={() => navigate('/hosting/dashboard')} />
      </div>
    )
  }

  // ── Normal marketing page for non-host users ──────────────
  return (
    <div className="min-h-screen bg-white">

      {/* HERO SECTION */}
      <section className="px-4 md:px-8 pt-6 pb-2">
        <div className="relative rounded-3xl overflow-hidden bg-[#edf7ee] min-h-[420px] flex">
          <div className="relative z-10 flex flex-col justify-center gap-5 px-8 md:px-14 py-12 w-full md:w-[48%]">
            <h1 className="text-4xl md:text-5xl font-bold leading-tight text-gray-900">
              Become a Host on <br />
              <span className="text-green-600">Rentora</span>
            </h1>
            <p className="text-gray-500 text-base leading-relaxed max-w-sm">
              Turn your extra items into extra income.<br />
              List your items, reach thousands of renters, and earn with ease.
            </p>
            <button
              onClick={() => navigate('/become-a-host/register')}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-7 py-3 rounded-xl w-fit transition"
            >
              Start Hosting →
            </button>
            <div className="flex flex-wrap gap-5 mt-2">
              {stats.map((s) => (
                <div key={s.label} className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm">
                    {s.icon}
                  </div>
                  <div>
                    <div className="font-bold text-sm text-gray-900">{s.value}</div>
                    <div className="text-xs text-gray-500">{s.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden md:block absolute inset-y-0 right-0 w-[58%]">
            <img
              src="/boy image.png"
              alt="Happy host holding a camera"
              className="w-full h-full object-cover object-top"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(to right, #edf7ee 0%, #edf7ee 8%, rgba(237,247,238,0.7) 25%, rgba(237,247,238,0) 55%)',
              }}
            />
          </div>

          <div className="absolute top-30 right-30 z-20 bg-white rounded-2xl px-5 py-4 shadow-lg min-w-[160px]">
            <p className="text-xs text-gray-400 font-medium">Host Earnings</p>
            <p className="text-2xl font-bold text-gray-900 mt-0.5">₹48,750</p>
            <p className="text-xs text-green-600 font-semibold flex items-center gap-1 mt-1">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3 h-3">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                <polyline points="17 6 23 6 23 12" />
              </svg>
              This Month
            </p>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="px-6 md:px-12 py-16">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-10">How It Works</h2>
        <div className="flex flex-col md:flex-row items-stretch gap-0">
          {steps.map((s, i) => (
            <div key={s.num} className="flex items-center flex-1 min-w-0">
              <div className="flex-1 border border-gray-200 rounded-2xl p-5 bg-white min-w-0">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-full bg-green-50 border border-green-200 flex items-center justify-center text-xs font-medium text-gray-500 flex-shrink-0">
                    {s.num}
                  </div>
                  <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center flex-shrink-0">
                    {s.icon}
                  </div>
                </div>
                <h4 className="font-semibold text-gray-900 mb-1.5 text-sm leading-snug">{s.title}</h4>
                <p className="text-xs text-gray-500 leading-relaxed">{s.desc}</p>
              </div>
              {i < steps.length - 1 && (
                <div className="hidden md:flex items-center flex-shrink-0 px-1">
                  <div className="flex items-center gap-0.5">
                    <div className="w-6 border-t-2 border-dashed border-gray-300" />
                    <div className="w-4 border-t-2 border-dashed border-gray-300" />
                    <svg viewBox="0 0 8 12" className="w-2 h-3 text-gray-400" fill="currentColor">
                      <polygon points="0,0 8,6 0,12" />
                    </svg>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* WHY HOST */}
      <section className="bg-gray-50 px-6 md:px-12 py-16">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-14">Why Host on Rentora?</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {whyCards.map((card) => (
            <div key={card.title} className="bg-white rounded-2xl p-5 shadow-sm flex flex-col gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                {card.icon}
              </div>
              <h4 className="font-semibold text-gray-900">{card.title}</h4>
              <p className="text-sm text-gray-500 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-6 md:mx-12 my-12 bg-green-50 rounded-3xl px-8 md:px-12 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <img
            src="/host-cta-illustration.png"
            alt="Start hosting"
            className="w-24 h-24 object-contain"
            onError={(e) => { e.currentTarget.style.display = 'none' }}
          />
          <div>
            <h3 className="text-2xl font-bold text-gray-900">Ready to Start Your Hosting Journey?</h3>
            <p className="text-gray-600 mt-1">Join thousands of hosts earning with Rentora.</p>
          </div>
        </div>
        <div className="flex flex-col items-center gap-2">
          <button
            onClick={() => navigate('/become-a-host/register')}
            className="bg-green-600 hover:bg-green-700 text-white font-semibold px-7 py-3 rounded-xl transition"
          >
            Start Hosting Now →
          </button>
          <button
            onClick={() => navigate('/how-it-works')}
            className="text-green-600 text-sm font-medium hover:underline"
          >
            Learn more about hosting →
          </button>
        </div>
      </section>

      {/* FOOTER STRIP */}
      <div className="bg-gray-50 px-6 md:px-12 py-5 border-t border-gray-100">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-green-100 rounded-xl flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="w-5 h-5 text-green-600">
                <path d="M20 12V22H4V12" strokeLinecap="round" />
                <path d="M22 7H2v5h20V7z" strokeLinecap="round" />
                <path d="M12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" strokeLinecap="round" />
              </svg>
            </div>
            <span className="font-semibold text-gray-900">Why Host on Rentora?</span>
          </div>
          {footerChecks.map((item) => (
            <div key={item} className="flex items-center gap-2 text-sm text-gray-700">
              <span className="text-green-600 font-bold">✓</span>
              {item}
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}