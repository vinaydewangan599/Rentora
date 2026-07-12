// // src/pages/BecomeAHost/HostRegisterPage.jsx
// import { useState, useRef, useEffect, useCallback } from 'react'
// import { useNavigate } from 'react-router-dom'
// import { useAuth } from '../../hooks/useAuth'

// // ─── Step config ─────────────────────────────────────────────
// const STEPS = [
//   { num: 1, title: 'Basic Information', sub: 'Tell us about yourself' },
//   { num: 2, title: 'Address Details',   sub: 'Add your address' },
//   { num: 3, title: 'Terms & Condition', sub: 'Review and accept' },
// ]

// const INDIAN_STATES = [
//   'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh',
//   'Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka',
//   'Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram',
//   'Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana',
//   'Tripura','Uttar Pradesh','Uttarakhand','West Bengal',
//   'Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli',
//   'Daman and Diu','Delhi','Lakshadweep','Puducherry',
// ]

// const TNC_SECTIONS = [
//   { title: '1. Eligibility',            body: 'You must be at least 18 years old and legally capable of entering into binding contracts to become a host on Rentora.' },
//   { title: '2. Listing Responsibility', body: 'You agree to provide accurate information about the items you list, including details, condition, pricing, and availability.' },
//   { title: '3. User Conduct',           body: 'You agree to treat all users with respect and not engage in any fraudulent, harmful, or illegal activity on the platform.' },
//   { title: '4. Payments & Earnings',    body: 'Earnings from rentals will be credited to your Rentora wallet. You can withdraw your earnings in accordance with our payout policies.' },
//   { title: '5. Cancellations',          body: 'Hosts are expected to honor confirmed bookings. Repeated cancellations may affect your account.' },
//   { title: '6. Privacy Policy',         body: "Your personal data will be handled in accordance with Rentora's Privacy Policy. We are committed to protecting your data and ensuring transparency in how it is used." },
//   { title: '7. Dispute Resolution',     body: 'In case of disputes between hosts and renters, Rentora will act as an intermediary to help resolve issues fairly and promptly.' },
// ]

// const footerChecks = ['Earn Extra Income', 'Reach Thousands of Renters', 'Safe & Secure Platform', '24/7 Support']

// // ─── Sidebar step indicator ───────────────────────────────────
// function StepsNav({ current }) {
//   return (
//     <div className="bg-white border border-gray-200 rounded-2xl p-6">
//       {STEPS.map((s, i) => {
//         const isDone   = s.num < current
//         const isActive = s.num === current
//         return (
//           <div key={s.num} className="relative">
//             {i < STEPS.length - 1 && (
//               <div className={`absolute left-[15px] top-[44px] w-0.5 h-[calc(100%-12px)] ${isDone ? 'bg-green-600' : 'bg-gray-200'}`} />
//             )}
//             <div className={`flex items-start gap-3.5 py-3 ${i < STEPS.length - 1 ? 'border-b border-gray-100' : ''}`}>
//               <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0
//                 ${isDone   ? 'bg-green-600 border-2 border-green-600 text-white' : ''}
//                 ${isActive ? 'border-2 border-green-600 text-green-600 bg-white'  : ''}
//                 ${!isDone && !isActive ? 'border-2 border-gray-300 text-gray-400 bg-white' : ''}
//               `}>
//                 {isDone ? '✓' : s.num}
//               </div>
//               <div className="flex-1">
//                 <p className={`text-sm font-semibold ${isActive ? 'text-green-600' : 'text-gray-900'}`}>{s.title}</p>
//                 <p className="text-xs text-gray-400 mt-0.5">{s.sub}</p>
//               </div>
//               {isActive && <span className="text-green-600 text-lg mt-0.5">—</span>}
//             </div>
//           </div>
//         )
//       })}
//     </div>
//   )
// }

// // ─── Tips sidebar ─────────────────────────────────────────────
// const tips = [
//   { icon: '👤', title: 'Complete Your Profile', desc: 'A complete profile builds trust with potential renters.' },
//   { icon: '📷', title: 'Add Clear Photos',       desc: 'High-quality photos get more bookings.' },
//   { icon: '🔔', title: 'Be Responsive',          desc: 'Quick responses lead to happy renters and good reviews.' },
//   { icon: '📋', title: 'Follow Guidelines',      desc: 'Follow our policy to ensure a safe and smooth experience.' },
//   { icon: '🛡️', title: 'Safe & Secure',          desc: 'We verify all hosts and secure your payments.' },
// ]

// function TipsSidebar() {
//   return (
//     <div className="bg-white border border-gray-200 rounded-2xl p-6">
//       <h5 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">💡 Tips for Success</h5>
//       {tips.map((t, i) => (
//         <div key={t.title} className={`flex gap-3 py-3 ${i < tips.length - 1 ? 'border-b border-gray-100' : ''}`}>
//           <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">{t.icon}</div>
//           <div>
//             <p className="text-sm font-semibold text-gray-900">{t.title}</p>
//             <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{t.desc}</p>
//           </div>
//         </div>
//       ))}
//     </div>
//   )
// }

// // ─── Shared components ────────────────────────────────────────
// function SelectField({ label, children, ...props }) {
//   return (
//     <div className="mb-4 w-full">
//       <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
//       <select
//         className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-[inherit] text-gray-900 bg-white outline-none focus:border-green-500 transition-colors appearance-none cursor-pointer h-11"
//         style={{
//           backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23999' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
//           backgroundRepeat: 'no-repeat',
//           backgroundPosition: 'right 12px center',
//           paddingRight: '38px',
//         }}
//         {...props}
//       >
//         {children}
//       </select>
//     </div>
//   )
// }

// // ─── OTP Input Component ──────────────────────────────────────
// function OtpInput({ otp, setOtp }) {
//   const inputRefs = useRef([])

//   function handleChange(index, value) {
//     // Only allow numeric input
//     const cleaned = value.replace(/\D/g, '').slice(-1)
//     const newOtp = [...otp]
//     newOtp[index] = cleaned
//     setOtp(newOtp)
//     // Auto-advance focus
//     if (cleaned && index < 5) {
//       inputRefs.current[index + 1]?.focus()
//     }
//   }

//   function handleKeyDown(index, e) {
//     if (e.key === 'Backspace') {
//       if (!otp[index] && index > 0) {
//         inputRefs.current[index - 1]?.focus()
//       }
//     }
//   }

//   function handlePaste(e) {
//     e.preventDefault()
//     const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
//     const newOtp = [...otp]
//     for (let i = 0; i < 6; i++) {
//       newOtp[i] = pasted[i] || ''
//     }
//     setOtp(newOtp)
//     // Focus the last filled box or the next empty one
//     const focusIndex = Math.min(pasted.length, 5)
//     inputRefs.current[focusIndex]?.focus()
//   }

//   return (
//     <div className="flex gap-2">
//       {otp.map((digit, i) => (
//         <input
//           key={i}
//           ref={el => (inputRefs.current[i] = el)}
//           type="text"
//           inputMode="numeric"
//           maxLength={1}
//           value={digit}
//           onChange={e => handleChange(i, e.target.value)}
//           onKeyDown={e => handleKeyDown(i, e)}
//           onPaste={handlePaste}
//           className="w-11 h-11 text-center border border-gray-200 rounded-xl text-sm font-semibold text-gray-900 bg-white outline-none focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all"
//         />
//       ))}
//     </div>
//   )
// }

// // ─── Resend OTP Timer ─────────────────────────────────────────
// function ResendTimer({ onResend }) {
//   const [seconds, setSeconds] = useState(45)

//   useEffect(() => {
//     if (seconds <= 0) return
//     const timer = setTimeout(() => setSeconds(s => s - 1), 1000)
//     return () => clearTimeout(timer)
//   }, [seconds])

//   function handleResend() {
//     setSeconds(45)
//     onResend()
//   }

//   const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
//   const ss = String(seconds % 60).padStart(2, '0')

//   return (
//     <p className="text-xs text-gray-500 mt-2.5">
//       Didn't receive the code?{' '}
//       {seconds > 0 ? (
//         <>
//           <span className="text-gray-400">Resend OTP</span>{' '}
//           <span className="text-gray-400">({mm}:{ss})</span>
//         </>
//       ) : (
//         <button
//           type="button"
//           onClick={handleResend}
//           className="text-green-600 font-semibold underline bg-transparent border-none cursor-pointer p-0"
//         >
//           Resend OTP
//         </button>
//       )}
//     </p>
//   )
// }

// // ─── STEP 1 — Basic Information ───────────────────────────────
// function Step1({
//   data, onChange,
//   otp, setOtp,
//   showOtpSection, setShowOtpSection,
//   isOtpSending, isOtpVerifying,
//   isEmailVerified,
//   hostType, setHostType,
//   businessName, setBusinessName,
//   businessDescription, setBusinessDescription,
//   shopFrontPhoto, shopFrontPreview,
//   handleSendOtp, handleVerifyOtp, handleResendOtp,
//   handleShopPhotoUpload, handleRemoveShopPhoto,
//   shopPhotoRef,
//   onNext,
// }) {
//   const profileRef = useRef()
//   const [profilePreview, setProfilePreview] = useState(null)
//   const BIO_MAX = 500
//   const BIZ_DESC_MAX = 200

//   function handleProfileFile(e) {
//     const file = e.target.files[0]
//     if (!file) return
//     onChange('profilePic', file)
//     setProfilePreview(URL.createObjectURL(file))
//   }

//   function removeProfilePic() {
//     onChange('profilePic', null)
//     setProfilePreview(null)
//     profileRef.current.value = ''
//   }

//   function validate() {
//     if (!data.fullName.trim()) { alert('Please enter your full name.'); return }
//     if (!isEmailVerified)      { alert('Please verify your email to continue.'); return }
//     if (!data.hostBio.trim())  { alert('Please enter your host bio.'); return }
//     if (hostType === 'business') {
//       if (!businessName.trim())        { alert('Please enter your business name.'); return }
//       if (!businessDescription.trim()) { alert('Please enter your business description.'); return }
//       if (!shopFrontPhoto)             { alert('Please upload a shop front photo.'); return }
//     }
//     onNext()
//   }

//   return (
//     <div className="bg-white border border-gray-200 rounded-2xl p-8">
//       <h3 className="text-xl font-bold text-gray-900 mb-1">Basic Information</h3>
//       <p className="text-sm text-gray-500 mb-6">Let's start with some basic details.</p>

//       {/* ── Full Name ── */}
//       <div className="mb-4">
//         <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
//         <div className="relative">
//           <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-base">👤</span>
//           <input
//             type="text"
//             placeholder="Enter your full name"
//             value={data.fullName}
//             onChange={e => onChange('fullName', e.target.value)}
//             className="w-full h-11 border border-gray-200 rounded-xl pl-10 pr-3.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors"
//           />
//         </div>
//       </div>

//       {/* ── Registered Email ── */}
//       <div className="mb-1">
//         <label className="block text-sm font-medium text-gray-700 mb-1.5">Registered Email</label>
//         <div className="flex gap-2 items-stretch">
//           {/* read-only email box */}
//           <div className="relative flex-1">
//             <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-base">✉️</span>
//             <input
//               type="email"
//               value={data.email}
//               readOnly
//               tabIndex={-1}
//               className="w-full h-11 border border-gray-200 rounded-xl pl-10 pr-3.5 text-sm text-gray-500 bg-gray-50 outline-none cursor-not-allowed select-none"
//             />
//           </div>
//           {/* Verify Email button — hidden once verified */}
//           {!isEmailVerified && (
//             <button
//               type="button"
//               onClick={handleSendOtp}
//               disabled={isOtpSending}
//               className="flex-shrink-0 h-11 px-5 border-2 border-green-600 text-green-600 font-semibold text-sm rounded-xl bg-white hover:bg-green-50 transition-colors disabled:opacity-60 whitespace-nowrap"
//             >
//               {isOtpSending ? 'Sending…' : 'Verify Email'}
//             </button>
//           )}
//         </div>

//         {/* Verified badge */}
//         {isEmailVerified ? (
//           <p className="flex items-center gap-1.5 text-sm text-green-600 font-semibold mt-2">
//             <span className="w-4 h-4 bg-green-100 rounded-full flex items-center justify-center text-xs">✓</span>
//             Verified Email
//           </p>
//         ) : !showOtpSection ? (
//           <p className="flex items-center gap-1.5 text-xs text-gray-500 mt-2">
//             <span className="text-gray-400">ℹ</span>
//             Please verify your email address to continue.
//           </p>
//         ) : null}
//       </div>

//       {/* ── OTP Section — visible only after Send OTP ── */}
//       {showOtpSection && !isEmailVerified && (
//         <div className="border border-gray-200 rounded-xl p-4 mt-3 mb-4 bg-gray-50">
//           <p className="text-sm text-gray-600 mb-3">Enter the 6-digit OTP sent to your email.</p>
//           <div className="flex items-center gap-3 flex-wrap">
//             <OtpInput otp={otp} setOtp={setOtp} />
//             <button
//               type="button"
//               onClick={handleVerifyOtp}
//               disabled={isOtpVerifying || otp.join('').length < 6}
//               className="h-11 px-6 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-semibold text-sm rounded-xl transition-colors whitespace-nowrap"
//             >
//               {isOtpVerifying ? 'Verifying…' : 'Verify OTP'}
//             </button>
//           </div>
//           <ResendTimer onResend={handleResendOtp} />
//         </div>
//       )}

//       {/* ── Host Type ── */}
//       <div className="mt-5 mb-4">
//         <label className="block text-sm font-medium text-gray-700 mb-3">Host Type</label>
//         <div className="grid grid-cols-2 gap-3">
//           {/* Individual */}
//           <button
//             type="button"
//             onClick={() => setHostType('individual')}
//             className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all
//               ${hostType === 'individual'
//                 ? 'border-green-500 bg-green-50'
//                 : 'border-gray-200 bg-white hover:border-gray-300'}
//             `}
//           >
//             <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0
//               ${hostType === 'individual' ? 'border-green-500' : 'border-gray-300'}
//             `}>
//               {hostType === 'individual' && (
//                 <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
//               )}
//             </div>
//             <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0 text-lg">🧑</div>
//             <div>
//               <p className="text-sm font-semibold text-gray-900">Individual</p>
//               <p className="text-xs text-gray-500 mt-0.5">I am renting as an individual.</p>
//             </div>
//           </button>

//           {/* Business / Shop */}
//           <button
//             type="button"
//             onClick={() => setHostType('business')}
//             className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all
//               ${hostType === 'business'
//                 ? 'border-green-500 bg-green-50'
//                 : 'border-gray-200 bg-white hover:border-gray-300'}
//             `}
//           >
//             <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0
//               ${hostType === 'business' ? 'border-green-500' : 'border-gray-300'}
//             `}>
//               {hostType === 'business' && (
//                 <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
//               )}
//             </div>
//             <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0 text-lg">🏪</div>
//             <div>
//               <p className="text-sm font-semibold text-gray-900">Business / Shop</p>
//               <p className="text-xs text-gray-500 mt-0.5">I am renting on behalf of a business or shop.</p>
//             </div>
//           </button>
//         </div>
//       </div>

//       {/* ── Business Information — only for business host ── */}
//       {hostType === 'business' && (
//         <div className="border border-gray-200 rounded-xl p-5 mb-4 bg-white">
//           <h4 className="text-sm font-bold text-gray-900 mb-4">Business Information</h4>

//           {/* Business Name + Business Description — side by side */}
//           <div className="grid grid-cols-2 gap-4 mb-4">
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                 Business Name <span className="text-red-500">*</span>
//               </label>
//               <input
//                 type="text"
//                 placeholder="e.g. Vinay Camera Rentals"
//                 value={businessName}
//                 onChange={e => setBusinessName(e.target.value)}
//                 className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors"
//               />
//             </div>
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                 Business Description <span className="text-red-500">*</span>
//               </label>
//               <div className="relative">
//                 <textarea
//                   rows={3}
//                   placeholder="Describe your business, services, and what makes your shop trustworthy."
//                   value={businessDescription}
//                   onChange={e => setBusinessDescription(e.target.value.slice(0, BIZ_DESC_MAX))}
//                   className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors resize-none"
//                 />
//                 <span className="absolute bottom-2 right-2.5 text-xs text-gray-400">
//                   {businessDescription.length} / {BIZ_DESC_MAX}
//                 </span>
//               </div>
//             </div>
//           </div>

//           {/* Shop Front Photo */}
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1.5">
//               Shop Front Photo <span className="text-red-500">*</span>
//             </label>
//             {shopFrontPreview ? (
//               /* Preview state */
//               <div className="border border-gray-200 rounded-xl p-4 flex items-center gap-4 bg-gray-50">
//                 <img
//                   src={shopFrontPreview}
//                   alt="Shop front preview"
//                   className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
//                 />
//                 <div className="flex-1">
//                   <p className="text-sm font-medium text-gray-700">{shopFrontPhoto?.name}</p>
//                   <p className="text-xs text-gray-400 mt-0.5">
//                     {shopFrontPhoto ? (shopFrontPhoto.size / 1024 / 1024).toFixed(2) + ' MB' : ''}
//                   </p>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={handleRemoveShopPhoto}
//                   className="w-8 h-8 flex items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-500 hover:bg-red-100 transition-colors flex-shrink-0"
//                   aria-label="Remove shop photo"
//                 >
//                   🗑
//                 </button>
//               </div>
//             ) : (
//               /* Upload card */
//               <div
//                 className="border-2 border-dashed border-gray-300 rounded-xl p-5 flex items-center gap-5 bg-gray-50 cursor-pointer hover:border-green-400 transition-colors"
//                 onClick={() => shopPhotoRef.current.click()}
//               >
//                 <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center flex-shrink-0 text-2xl border border-gray-200">
//                   🖼️
//                 </div>
//                 <div className="flex-1">
//                   <p className="text-sm font-medium text-gray-700 mb-0.5">Upload a clear photo of your shop front</p>
//                   <p className="text-xs text-gray-400 mb-2.5">This helps renters trust your business</p>
//                   <button
//                     type="button"
//                     onClick={e => { e.stopPropagation(); shopPhotoRef.current.click() }}
//                     className="border border-green-600 bg-green-600 text-white rounded-lg px-4 py-1.5 text-xs font-semibold hover:bg-green-700 transition-colors"
//                   >
//                     Upload Photo
//                   </button>
//                   <p className="text-xs text-gray-400 mt-1.5">JPG, PNG up to 5MB</p>
//                 </div>
//                 <div className="w-16 h-16 flex-shrink-0 opacity-60 text-5xl flex items-center justify-center">🏪</div>
//               </div>
//             )}
//             <input
//               ref={shopPhotoRef}
//               type="file"
//               accept="image/jpeg,image/jpg,image/png"
//               className="hidden"
//               onChange={handleShopPhotoUpload}
//             />
//           </div>
//         </div>
//       )}

//       {/* ── Host Bio ── */}
//       <div className="mb-4">
//         <label className="block text-sm font-medium text-gray-700 mb-1.5">Host Bio</label>
//         <div className="relative">
//           <textarea
//             rows={3}
//             placeholder="Tell renters about yourself and the kinds of items you plan to rent."
//             value={data.hostBio}
//             onChange={e => onChange('hostBio', e.target.value.slice(0, BIO_MAX))}
//             className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors resize-none"
//           />
//           <span className="absolute bottom-2 right-2.5 text-xs text-gray-400">
//             {data.hostBio.length} / {BIO_MAX}
//           </span>
//         </div>
//         <p className="text-xs text-gray-400 mt-1.5">
//           Example: I rent out photography equipment and ensure all items are well maintained.
//         </p>
//       </div>

//       {/* ── Profile Picture ── */}
//       <div className="mb-4">
//         <label className="block text-sm font-medium text-gray-700 mb-1.5">
//           Profile Picture <span className="text-gray-400 font-normal">(Optional)</span>
//         </label>
//         {profilePreview ? (
//           /* Preview state */
//           <div className="border-2 border-dashed border-gray-200 rounded-xl p-5 flex items-center gap-5 bg-gray-50">
//             <div className="relative flex-shrink-0">
//               <img src={profilePreview} alt="Profile preview" className="w-14 h-14 rounded-full object-cover" />
//             </div>
//             <div className="flex-1">
//               <p className="text-sm font-medium text-gray-700">Profile photo uploaded</p>
//               <button
//                 type="button"
//                 onClick={() => profileRef.current.click()}
//                 className="border border-green-600 bg-green-600 text-white rounded-lg px-4 py-1.5 text-xs font-semibold hover:bg-green-700 transition-colors mt-2"
//               >
//                 Change Image
//               </button>
//             </div>
//             <button
//               type="button"
//               onClick={removeProfilePic}
//               className="w-8 h-8 flex items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-500 hover:bg-red-100 transition-colors flex-shrink-0"
//               aria-label="Remove profile picture"
//             >
//               🗑
//             </button>
//           </div>
//         ) : (
//           /* Upload card */
//           <div
//             className="border-2 border-dashed border-gray-300 rounded-xl p-5 flex items-center gap-5 bg-gray-50 cursor-pointer hover:border-green-400 transition-colors"
//             onClick={() => profileRef.current.click()}
//           >
//             <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 text-2xl border border-gray-200">
//               👤
//             </div>
//             <div>
//               <p className="text-sm text-gray-500 mb-2">Add a profile picture to help renters know you better.</p>
//               <button
//                 type="button"
//                 onClick={e => { e.stopPropagation(); profileRef.current.click() }}
//                 className="border border-green-600 bg-green-600 text-white rounded-lg px-4 py-1.5 text-xs font-semibold hover:bg-green-700 transition-colors"
//               >
//                 Upload Image
//               </button>
//               <p className="text-xs text-gray-400 mt-1.5">JPG, PNG up to 5MB</p>
//             </div>
//           </div>
//         )}
//         <input ref={profileRef} type="file" accept="image/*" className="hidden" onChange={handleProfileFile} />
//       </div>

//       <div className="flex justify-end mt-6">
//         <button
//           onClick={validate}
//           className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-7 py-3 rounded-xl text-sm transition-colors"
//         >
//           Save & Continue →
//         </button>
//       </div>
//     </div>
//   )
// }

// // ─── STEP 2 — Address Details ─────────────────────────────────
// function Step2({ data, onChange, onNext, onBack }) {
//   function validate() {
//     if (!data.address1.trim()) { alert('Please enter Address Line 1.'); return }
//     if (!data.city.trim())     { alert('Please enter your city.'); return }
//     if (!data.state)           { alert('Please select your state.'); return }
//     if (!data.pincode.trim())  { alert('Please enter your pincode.'); return }
//     onNext()
//   }

//   return (
//     <div className="bg-white border border-gray-200 rounded-2xl p-9">
//       <h3 className="text-xl font-bold text-gray-900 mb-1">Address Details</h3>
//       <p className="text-sm text-gray-500 mb-7">Add your address so renters can locate you easily.</p>

//       <div className="mb-4">
//         <label className="block text-sm font-medium text-gray-700 mb-1.5">Address Line 1</label>
//         <div className="relative">
//           <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-base">📍</span>
//           <input
//             type="text"
//             placeholder="House / Flat / Building / Street"
//             value={data.address1}
//             onChange={e => onChange('address1', e.target.value)}
//             className="w-full h-11 border border-gray-200 rounded-xl pl-10 pr-3.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors"
//           />
//         </div>
//       </div>

//       <div className="mb-4">
//         <label className="block text-sm font-medium text-gray-700 mb-1.5">
//           Address Line 2 <span className="text-gray-400 font-normal">(Optional)</span>
//         </label>
//         <input
//           type="text"
//           placeholder="Area / Locality / Landmark"
//           value={data.address2}
//           onChange={e => onChange('address2', e.target.value)}
//           className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors"
//         />
//       </div>

//       <div className="grid grid-cols-2 gap-4">
//         <div className="mb-4">
//           <label className="block text-sm font-medium text-gray-700 mb-1.5">City</label>
//           <div className="relative">
//             <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-base">🏙️</span>
//             <input
//               type="text"
//               placeholder="Enter your city"
//               value={data.city}
//               onChange={e => onChange('city', e.target.value)}
//               className="w-full h-11 border border-gray-200 rounded-xl pl-10 pr-3.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors"
//             />
//           </div>
//         </div>
//         <SelectField label="State" value={data.state} onChange={e => onChange('state', e.target.value)}>
//           <option value="">Select your state</option>
//           {INDIAN_STATES.map(st => <option key={st} value={st}>{st}</option>)}
//         </SelectField>
//       </div>

//       <div className="grid grid-cols-2 gap-4">
//         <div className="mb-4">
//           <label className="block text-sm font-medium text-gray-700 mb-1.5">Pincode</label>
//           <div className="relative">
//             <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-base">✉️</span>
//             <input
//               type="text"
//               placeholder="Enter pincode"
//               value={data.pincode}
//               onChange={e => onChange('pincode', e.target.value)}
//               className="w-full h-11 border border-gray-200 rounded-xl pl-10 pr-3.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors"
//             />
//           </div>
//         </div>
//         <SelectField label="Country" value={data.country} onChange={e => onChange('country', e.target.value)}>
//           <option>India</option>
//           <option>United States</option>
//           <option>United Kingdom</option>
//         </SelectField>
//       </div>

//       <div className="flex items-center gap-2.5 mt-1">
//         <input
//           id="perm-addr"
//           type="checkbox"
//           checked={data.isPermanent}
//           onChange={e => onChange('isPermanent', e.target.checked)}
//           className="w-4 h-4 accent-green-600 cursor-pointer"
//         />
//         <label htmlFor="perm-addr" className="text-sm text-gray-700 cursor-pointer">This is my permanent address</label>
//       </div>

//       <div className="flex justify-between mt-7">
//         <button
//           onClick={onBack}
//           className="flex items-center gap-2 border border-gray-200 text-gray-700 font-semibold px-6 py-3 rounded-xl text-sm hover:bg-gray-50 transition-colors"
//         >
//           ← Back
//         </button>
//         <button
//           onClick={validate}
//           className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-7 py-3 rounded-xl text-sm transition-colors"
//         >
//           Save & Continue →
//         </button>
//       </div>
//     </div>
//   )
// }

// // ─── STEP 3 — Terms & Conditions ──────────────────────────────
// function Step3({ agreed, setAgreed, onSubmit, onBack, loading }) {
//   function handleSubmit() {
//     if (!agreed) { alert('Please agree to the Terms & Conditions to continue.'); return }
//     onSubmit()
//   }

//   return (
//     <div className="bg-white border border-gray-200 rounded-2xl p-9">
//       <h3 className="text-xl font-bold text-gray-900 mb-1">Terms & Conditions</h3>
//       <p className="text-sm text-gray-500 mb-6">Please read and accept the terms to become a host on Rentora.</p>

//       <div className="border border-gray-200 rounded-xl p-5 h-72 overflow-y-auto bg-gray-50 text-sm text-gray-600 leading-relaxed">
//         {TNC_SECTIONS.map(s => (
//           <div key={s.title} className="mb-4">
//             <h4 className="font-bold text-gray-900 mb-1">{s.title}</h4>
//             <p>{s.body}</p>
//           </div>
//         ))}
//       </div>

//       <div className="flex items-start gap-2.5 mt-4">
//         <input
//           id="agree-tnc"
//           type="checkbox"
//           checked={agreed}
//           onChange={e => setAgreed(e.target.checked)}
//           className="w-4 h-4 mt-0.5 accent-green-600 cursor-pointer flex-shrink-0"
//         />
//         <label htmlFor="agree-tnc" className="text-sm text-gray-700 cursor-pointer">
//           I have read, understood and agree to the{' '}
//           <a href="#" className="text-green-600 underline">Terms & Conditions</a>
//           {' '}and{' '}
//           <a href="#" className="text-green-600 underline">Privacy Policy</a>.
//         </label>
//       </div>

//       <div className="flex justify-between mt-7">
//         <button
//           onClick={onBack}
//           className="flex items-center gap-2 border border-gray-200 text-gray-700 font-semibold px-6 py-3 rounded-xl text-sm hover:bg-gray-50 transition-colors"
//         >
//           ← Back
//         </button>
//         <button
//           onClick={handleSubmit}
//           disabled={loading}
//           className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-semibold px-7 py-3 rounded-xl text-sm transition-colors"
//         >
//           {loading ? 'Submitting…' : 'I Agree & Become a Host →'}
//         </button>
//       </div>

//       <p className="text-center text-xs text-gray-400 mt-4 flex items-center justify-center gap-1.5">
//         🔒 Your information is safe and secure with us.
//       </p>
//     </div>
//   )
// }

// // ─── Success screen ───────────────────────────────────────────
// function SuccessScreen({ onHome }) {
//   return (
//     <div className="bg-white border border-gray-200 rounded-2xl p-9 text-center">
//       <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">🎉</div>
//       <h3 className="text-2xl font-bold text-gray-900 mb-2">Welcome to Rentora Hosting!</h3>
//       <p className="text-gray-500 text-base">Your host profile has been created successfully.<br />Start listing your items and earning today!</p>
//       <button
//         onClick={onHome}
//         className="mt-6 bg-green-600 hover:bg-green-700 text-white font-semibold px-8 py-3.5 rounded-xl text-base transition-colors"
//       >
//         Go to Home →
//       </button>
//     </div>
//   )
// }

// // ─── MAIN PAGE ────────────────────────────────────────────────
// export default function HostRegisterPage() {
//   const navigate    = useNavigate()
//   const { user }    = useAuth()

//   // ── Navigation state ──
//   const [step,    setStep]    = useState(1)
//   const [done,    setDone]    = useState(false)
//   const [agreed,  setAgreed]  = useState(false)
//   const [loading, setLoading] = useState(false)

//   // ── Basic Info ──
//   const [basicInfo, setBasicInfo] = useState({
//     fullName:   '',
//     email:      '',
//     hostBio:    '',
//     profilePic: null,
//   })

//   // ── Address ──
//   const [address, setAddress] = useState({
//     address1: '', address2: '', city: '', state: '',
//     pincode: '', country: 'India', isPermanent: true,
//   })

//   // ── OTP / Email verification ──
//   const [otp,            setOtp]            = useState(['', '', '', '', '', ''])
//   const [showOtpSection, setShowOtpSection] = useState(false)
//   const [isOtpSending,   setIsOtpSending]   = useState(false)
//   const [isOtpVerifying, setIsOtpVerifying] = useState(false)
//   const [isEmailVerified, setIsEmailVerified] = useState(false)

//   // ── Host type ──
//   const [hostType, setHostType] = useState('individual')

//   // ── Business info ──
//   const [businessName,        setBusinessName]        = useState('')
//   const [businessDescription, setBusinessDescription] = useState('')
//   const [shopFrontPhoto,      setShopFrontPhoto]      = useState(null)
//   const [shopFrontPreview,    setShopFrontPreview]    = useState(null)
//   const shopPhotoRef = useRef()

//   // ── Auto-fill from auth ──
//   useEffect(() => {
//     if (user) {
//       setBasicInfo(prev => ({
//         ...prev,
//         fullName: user.fullName || '',
//         email:    user.email    || '',
//       }))
//     }
//   }, [user])

//   // ── Helpers ──
//   function changeBasic(key, val)   { setBasicInfo(p => ({ ...p, [key]: val })) }
//   function changeAddress(key, val) { setAddress(p => ({ ...p, [key]: val })) }

//   // ── OTP handlers ──
//   const handleSendOtp = async () => {
//     setIsOtpSending(true)
//     try {
//       // TODO: replace with real API call
//       // await authService.sendOtp(basicInfo.email)
//       await new Promise(r => setTimeout(r, 1000))
//       setShowOtpSection(true)
//       setOtp(['', '', '', '', '', ''])
//     } catch (err) {
//       console.error('Failed to send OTP:', err)
//       alert('Failed to send OTP. Please try again.')
//     } finally {
//       setIsOtpSending(false)
//     }
//   }

//   const handleVerifyOtp = async () => {
//     setIsOtpVerifying(true)
//     try {
//       // TODO: replace with real API call
//       // await authService.verifyOtp(basicInfo.email, otp.join(''))
//       await new Promise(r => setTimeout(r, 1000))
//       setIsEmailVerified(true)
//       setShowOtpSection(false)
//     } catch (err) {
//       console.error('OTP verification failed:', err)
//       alert('Invalid OTP. Please try again.')
//     } finally {
//       setIsOtpVerifying(false)
//     }
//   }

//   const handleResendOtp = async () => {
//     try {
//       // TODO: replace with real API call
//       // await authService.resendOtp(basicInfo.email)
//       await new Promise(r => setTimeout(r, 800))
//       setOtp(['', '', '', '', '', ''])
//     } catch (err) {
//       console.error('Resend OTP failed:', err)
//       alert('Failed to resend OTP. Please try again.')
//     }
//   }

//   // ── Shop photo handlers ──
//   const handleShopPhotoUpload = (e) => {
//     const file = e.target.files[0]
//     if (!file) return
//     if (file.size > 5 * 1024 * 1024) {
//       alert('File size must be under 5MB.')
//       return
//     }
//     setShopFrontPhoto(file)
//     setShopFrontPreview(URL.createObjectURL(file))
//   }

//   const handleRemoveShopPhoto = () => {
//     setShopFrontPhoto(null)
//     setShopFrontPreview(null)
//     if (shopPhotoRef.current) shopPhotoRef.current.value = ''
//   }

//   // ── Final submit ──
//   async function handleSubmit() {
//     setLoading(true)
//     try {
//       // TODO: call your API here, e.g.:
//       // await hostService.registerHost({
//       //   ...basicInfo, ...address,
//       //   hostType, businessName, businessDescription, shopFrontPhoto,
//       // })
//       await new Promise(r => setTimeout(r, 1200))
//       setDone(true)
//     } catch (err) {
//       console.error('Registration failed:', err)
//       alert('Something went wrong. Please try again.')
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <div className="min-h-screen bg-white">

//       {/* back link */}
//       <div className="px-12 py-3 border-b border-gray-100">
//         <button
//           onClick={() => navigate('/become-a-host')}
//           className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 bg-transparent border-none cursor-pointer"
//         >
//           ← Back to Home
//         </button>
//       </div>

//       {/* page title */}
//       <div className="px-12 pt-8 pb-0">
//         <h2 className="text-3xl font-bold text-gray-900">
//           Become a <span className="text-green-600">Host</span> on Rentora
//         </h2>
//         <p className="text-sm text-gray-500 mt-1">Share your items, reach thousands of renters, and start earning.</p>
//       </div>

//       {/* 3-column layout */}
//       <div className="grid grid-cols-[280px_1fr_280px] gap-6 px-12 py-8">

//         {/* LEFT */}
//         <div className="flex flex-col gap-4">
//           <StepsNav current={done ? 4 : step} />
//           <div className="bg-white border border-gray-200 rounded-2xl p-5">
//             <h5 className="text-sm font-bold text-gray-900 mb-2 flex items-center gap-2">🎧 Need Help?</h5>
//             <p className="text-sm text-gray-500 leading-relaxed">Our support team is here to help you.</p>
//             <a href="#" className="text-green-600 text-sm font-semibold flex items-center gap-1 mt-2">
//               Contact Support →
//             </a>
//           </div>
//         </div>

//         {/* FORM */}
//         <div>
//           {done ? (
//             <SuccessScreen onHome={() => navigate('/')} />
//           ) : step === 1 ? (
//             <Step1
//               data={basicInfo}
//               onChange={changeBasic}
//               otp={otp}
//               setOtp={setOtp}
//               showOtpSection={showOtpSection}
//               setShowOtpSection={setShowOtpSection}
//               isOtpSending={isOtpSending}
//               isOtpVerifying={isOtpVerifying}
//               isEmailVerified={isEmailVerified}
//               hostType={hostType}
//               setHostType={setHostType}
//               businessName={businessName}
//               setBusinessName={setBusinessName}
//               businessDescription={businessDescription}
//               setBusinessDescription={setBusinessDescription}
//               shopFrontPhoto={shopFrontPhoto}
//               shopFrontPreview={shopFrontPreview}
//               handleSendOtp={handleSendOtp}
//               handleVerifyOtp={handleVerifyOtp}
//               handleResendOtp={handleResendOtp}
//               handleShopPhotoUpload={handleShopPhotoUpload}
//               handleRemoveShopPhoto={handleRemoveShopPhoto}
//               shopPhotoRef={shopPhotoRef}
//               onNext={() => setStep(2)}
//             />
//           ) : step === 2 ? (
//             <Step2
//               data={address}
//               onChange={changeAddress}
//               onNext={() => setStep(3)}
//               onBack={() => setStep(1)}
//             />
//           ) : (
//             <Step3
//               agreed={agreed}
//               setAgreed={setAgreed}
//               onSubmit={handleSubmit}
//               onBack={() => setStep(2)}
//               loading={loading}
//             />
//           )}
//         </div>

//         {/* RIGHT */}
//         <TipsSidebar />

//       </div>

//       {/* footer strip */}
//       <div className="bg-gray-50 px-12 py-5 flex items-center gap-8 border-t border-gray-100 flex-wrap">
//         <div className="flex items-center gap-3">
//           <div className="w-11 h-11 bg-green-100 rounded-xl flex items-center justify-center text-lg">🎁</div>
//           <span className="font-semibold text-sm text-gray-900">Why Host on Rentora?</span>
//         </div>
//         <div className="flex gap-6 flex-wrap">
//           {footerChecks.map(fc => (
//             <div key={fc} className="flex items-center gap-2 text-sm text-gray-700">
//               <span className="text-green-600 font-bold">✓</span> {fc}
//             </div>
//           ))}
//         </div>
//       </div>

//     </div>
//   )
// }
// src/pages/becomeAHost/HostRegisterPage.jsx


// import { useState, useRef, useEffect } from 'react'
// import { useNavigate } from 'react-router-dom'
// import { useAuth } from '../../hooks/useAuth'
// import { toast } from 'react-toastify'

// // ─── Step config ──────────────────────────────────────────────
// const STEPS = [
//   { num: 1, title: 'Basic Information', sub: 'Tell us about yourself' },
//   { num: 2, title: 'Address Details',   sub: 'Add your address' },
//   { num: 3, title: 'Terms & Condition', sub: 'Review and accept' },
// ]

// const INDIAN_STATES = [
//   'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh',
//   'Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka',
//   'Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram',
//   'Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana',
//   'Tripura','Uttar Pradesh','Uttarakhand','West Bengal',
//   'Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli',
//   'Daman and Diu','Delhi','Lakshadweep','Puducherry',
// ]

// const TNC_SECTIONS = [
//   { title: '1. Eligibility',            body: 'You must be at least 18 years old and legally capable of entering into binding contracts to become a host on Rentora.' },
//   { title: '2. Listing Responsibility', body: 'You agree to provide accurate information about the items you list, including details, condition, pricing, and availability.' },
//   { title: '3. User Conduct',           body: 'You agree to treat all users with respect and not engage in any fraudulent, harmful, or illegal activity on the platform.' },
//   { title: '4. Payments & Earnings',    body: 'Earnings from rentals will be credited to your Rentora wallet. You can withdraw your earnings in accordance with our payout policies.' },
//   { title: '5. Cancellations',          body: 'Hosts are expected to honor confirmed bookings. Repeated cancellations may affect your account.' },
//   { title: '6. Privacy Policy',         body: "Your personal data will be handled in accordance with Rentora's Privacy Policy. We are committed to protecting your data and ensuring transparency in how it is used." },
//   { title: '7. Dispute Resolution',     body: 'In case of disputes between hosts and renters, Rentora will act as an intermediary to help resolve issues fairly and promptly.' },
// ]

// const footerChecks = ['Earn Extra Income', 'Reach Thousands of Renters', 'Safe & Secure Platform', '24/7 Support']

// // ─── Sidebar step indicator ───────────────────────────────────
// function StepsNav({ current }) {
//   return (
//     <div className="bg-white border border-gray-200 rounded-2xl p-6">
//       {STEPS.map((s, i) => {
//         const isDone   = s.num < current
//         const isActive = s.num === current
//         return (
//           <div key={s.num} className="relative">
//             {i < STEPS.length - 1 && (
//               <div className={`absolute left-[15px] top-[44px] w-0.5 h-[calc(100%-12px)] ${isDone ? 'bg-green-600' : 'bg-gray-200'}`} />
//             )}
//             <div className={`flex items-start gap-3.5 py-3 ${i < STEPS.length - 1 ? 'border-b border-gray-100' : ''}`}>
//               <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0
//                 ${isDone   ? 'bg-green-600 border-2 border-green-600 text-white' : ''}
//                 ${isActive ? 'border-2 border-green-600 text-green-600 bg-white'  : ''}
//                 ${!isDone && !isActive ? 'border-2 border-gray-300 text-gray-400 bg-white' : ''}
//               `}>
//                 {isDone ? '✓' : s.num}
//               </div>
//               <div className="flex-1">
//                 <p className={`text-sm font-semibold ${isActive ? 'text-green-600' : 'text-gray-900'}`}>{s.title}</p>
//                 <p className="text-xs text-gray-400 mt-0.5">{s.sub}</p>
//               </div>
//               {isActive && <span className="text-green-600 text-lg mt-0.5">—</span>}
//             </div>
//           </div>
//         )
//       })}
//     </div>
//   )
// }

// // ─── Tips sidebar ─────────────────────────────────────────────
// const tips = [
//   { icon: '👤', title: 'Complete Your Profile', desc: 'A complete profile builds trust with potential renters.' },
//   { icon: '📷', title: 'Add Clear Photos',       desc: 'High-quality photos get more bookings.' },
//   { icon: '🔔', title: 'Be Responsive',          desc: 'Quick responses lead to happy renters and good reviews.' },
//   { icon: '📋', title: 'Follow Guidelines',      desc: 'Follow our policy to ensure a safe and smooth experience.' },
//   { icon: '🛡️', title: 'Safe & Secure',          desc: 'We verify all hosts and secure your payments.' },
// ]

// function TipsSidebar() {
//   return (
//     <div className="bg-white border border-gray-200 rounded-2xl p-6">
//       <h5 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">💡 Tips for Success</h5>
//       {tips.map((t, i) => (
//         <div key={t.title} className={`flex gap-3 py-3 ${i < tips.length - 1 ? 'border-b border-gray-100' : ''}`}>
//           <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">{t.icon}</div>
//           <div>
//             <p className="text-sm font-semibold text-gray-900">{t.title}</p>
//             <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{t.desc}</p>
//           </div>
//         </div>
//       ))}
//     </div>
//   )
// }

// // ─── Shared SelectField ───────────────────────────────────────
// function SelectField({ label, children, ...props }) {
//   return (
//     <div className="mb-4 w-full">
//       <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
//       <select
//         className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-[inherit] text-gray-900 bg-white outline-none focus:border-green-500 transition-colors appearance-none cursor-pointer h-11"
//         style={{
//           backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23999' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
//           backgroundRepeat: 'no-repeat',
//           backgroundPosition: 'right 12px center',
//           paddingRight: '38px',
//         }}
//         {...props}
//       >
//         {children}
//       </select>
//     </div>
//   )
// }

// // ─── STEP 1 — Basic Information ───────────────────────────────
// function Step1({
//   data, onChange,
//   hostType, setHostType,
//   businessName, setBusinessName,
//   businessDescription, setBusinessDescription,
//   shopFrontPhoto, shopFrontPreview,
//   handleShopPhotoUpload, handleRemoveShopPhoto,
//   shopPhotoRef,
//   onNext,
// }) {
//   const profileRef    = useRef()
//   const [profilePreview, setProfilePreview] = useState(null)
//   const BIO_MAX     = 500
//   const BIZ_DESC_MAX = 200

//   function handleProfileFile(e) {
//     const file = e.target.files[0]
//     if (!file) return
//     onChange('profilePic', file)
//     setProfilePreview(URL.createObjectURL(file))
//   }

//   function removeProfilePic() {
//     onChange('profilePic', null)
//     setProfilePreview(null)
//     profileRef.current.value = ''
//   }

//   function validate() {
//     if (!data.fullName.trim()) { toast.error('Please enter your full name.'); return }
//     if (!data.hostBio.trim())  { toast.error('Please enter your host bio.'); return }
//     if (hostType === 'business') {
//       if (!businessName.trim())        { toast.error('Please enter your business name.'); return }
//       if (!businessDescription.trim()) { toast.error('Please enter your business description.'); return }
//     }
//     onNext()
//   }

//   return (
//     <div className="bg-white border border-gray-200 rounded-2xl p-8">
//       <h3 className="text-xl font-bold text-gray-900 mb-1">Basic Information</h3>
//       <p className="text-sm text-gray-500 mb-6">Let's start with some basic details.</p>

//       {/* Full Name */}
//       <div className="mb-4">
//         <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
//         <div className="relative">
//           <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">👤</span>
//           <input
//             type="text"
//             placeholder="Enter your full name"
//             value={data.fullName}
//             onChange={e => onChange('fullName', e.target.value)}
//             className="w-full h-11 border border-gray-200 rounded-xl pl-10 pr-3.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors"
//           />
//         </div>
//       </div>

//       {/* Registered Email — read only */}
//       <div className="mb-4">
//         <label className="block text-sm font-medium text-gray-700 mb-1.5">Registered Email</label>
//         <div className="relative">
//           <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">✉️</span>
//           <input
//             type="email"
//             value={data.email}
//             readOnly
//             tabIndex={-1}
//             className="w-full h-11 border border-gray-200 rounded-xl pl-10 pr-3.5 text-sm text-gray-500 bg-gray-50 outline-none cursor-not-allowed"
//           />
//         </div>
//         <p className="text-xs text-gray-400 mt-1">This is your registered account email.</p>
//       </div>

//       {/* Host Type */}
//       <div className="mb-4">
//         <label className="block text-sm font-medium text-gray-700 mb-3">Host Type</label>
//         <div className="grid grid-cols-2 gap-3">
//           {[
//             { value: 'individual', icon: '🧑', title: 'Individual',      desc: 'I am renting as an individual.' },
//             { value: 'business',   icon: '🏪', title: 'Business / Shop', desc: 'I am renting on behalf of a business.' },
//           ].map(opt => (
//             <button
//               key={opt.value}
//               type="button"
//               onClick={() => setHostType(opt.value)}
//               className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all
//                 ${hostType === opt.value ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-white hover:border-gray-300'}
//               `}
//             >
//               <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0
//                 ${hostType === opt.value ? 'border-green-500' : 'border-gray-300'}
//               `}>
//                 {hostType === opt.value && <div className="w-2.5 h-2.5 rounded-full bg-green-500" />}
//               </div>
//               <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0 text-lg">{opt.icon}</div>
//               <div>
//                 <p className="text-sm font-semibold text-gray-900">{opt.title}</p>
//                 <p className="text-xs text-gray-500 mt-0.5">{opt.desc}</p>
//               </div>
//             </button>
//           ))}
//         </div>
//       </div>

//       {/* Business fields — only shown for business host */}
//       {hostType === 'business' && (
//         <div className="border border-gray-200 rounded-xl p-5 mb-4 bg-white">
//           <h4 className="text-sm font-bold text-gray-900 mb-4">Business Information</h4>
//           <div className="grid grid-cols-2 gap-4 mb-4">
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                 Business Name <span className="text-red-500">*</span>
//               </label>
//               <input
//                 type="text"
//                 placeholder="e.g. Vinay Camera Rentals"
//                 value={businessName}
//                 onChange={e => setBusinessName(e.target.value)}
//                 className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors"
//               />
//             </div>
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                 Business Description <span className="text-red-500">*</span>
//               </label>
//               <div className="relative">
//                 <textarea
//                   rows={3}
//                   placeholder="Describe your business and services."
//                   value={businessDescription}
//                   onChange={e => setBusinessDescription(e.target.value.slice(0, BIZ_DESC_MAX))}
//                   className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors resize-none"
//                 />
//                 <span className="absolute bottom-2 right-2.5 text-xs text-gray-400">
//                   {businessDescription.length}/{BIZ_DESC_MAX}
//                 </span>
//               </div>
//             </div>
//           </div>

//           {/* Shop Front Photo */}
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1.5">
//               Shop Front Photo <span className="text-gray-400 font-normal">(Optional — add via Cloudinary later)</span>
//             </label>
//             {shopFrontPreview ? (
//               <div className="border border-gray-200 rounded-xl p-4 flex items-center gap-4 bg-gray-50">
//                 <img src={shopFrontPreview} alt="Shop front" className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
//                 <div className="flex-1">
//                   <p className="text-sm font-medium text-gray-700">{shopFrontPhoto?.name}</p>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={handleRemoveShopPhoto}
//                   className="w-8 h-8 flex items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
//                 >
//                   🗑
//                 </button>
//               </div>
//             ) : (
//               <div
//                 className="border-2 border-dashed border-gray-300 rounded-xl p-5 flex items-center gap-5 bg-gray-50 cursor-pointer hover:border-green-400 transition-colors"
//                 onClick={() => shopPhotoRef.current.click()}
//               >
//                 <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-2xl border border-gray-200">🖼️</div>
//                 <div className="flex-1">
//                   <p className="text-sm font-medium text-gray-700 mb-0.5">Upload a photo of your shop front</p>
//                   <button
//                     type="button"
//                     onClick={e => { e.stopPropagation(); shopPhotoRef.current.click() }}
//                     className="border border-green-600 bg-green-600 text-white rounded-lg px-4 py-1.5 text-xs font-semibold hover:bg-green-700 transition-colors mt-1"
//                   >
//                     Upload Photo
//                   </button>
//                   <p className="text-xs text-gray-400 mt-1">JPG, PNG up to 5MB</p>
//                 </div>
//               </div>
//             )}
//             <input ref={shopPhotoRef} type="file" accept="image/jpeg,image/jpg,image/png" className="hidden" onChange={handleShopPhotoUpload} />
//           </div>
//         </div>
//       )}

//       {/* Host Bio */}
//       <div className="mb-4">
//         <label className="block text-sm font-medium text-gray-700 mb-1.5">Host Bio</label>
//         <div className="relative">
//           <textarea
//             rows={3}
//             placeholder="Tell renters about yourself and the kinds of items you plan to rent."
//             value={data.hostBio}
//             onChange={e => onChange('hostBio', e.target.value.slice(0, BIO_MAX))}
//             className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors resize-none"
//           />
//           <span className="absolute bottom-2 right-2.5 text-xs text-gray-400">
//             {data.hostBio.length}/{BIO_MAX}
//           </span>
//         </div>
//       </div>

//       {/* Profile Picture — optional, Cloudinary later */}
//       <div className="mb-4">
//         <label className="block text-sm font-medium text-gray-700 mb-1.5">
//           Profile Picture <span className="text-gray-400 font-normal">(Optional — add via Cloudinary later)</span>
//         </label>
//         {profilePreview ? (
//           <div className="border-2 border-dashed border-gray-200 rounded-xl p-5 flex items-center gap-5 bg-gray-50">
//             <img src={profilePreview} alt="Profile preview" className="w-14 h-14 rounded-full object-cover flex-shrink-0" />
//             <div className="flex-1">
//               <p className="text-sm font-medium text-gray-700">Profile photo selected</p>
//               <p className="text-xs text-gray-400 mt-0.5">Will be uploaded when Cloudinary is configured.</p>
//             </div>
//             <button
//               type="button"
//               onClick={removeProfilePic}
//               className="w-8 h-8 flex items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
//             >
//               🗑
//             </button>
//           </div>
//         ) : (
//           <div
//             className="border-2 border-dashed border-gray-300 rounded-xl p-5 flex items-center gap-5 bg-gray-50 cursor-pointer hover:border-green-400 transition-colors"
//             onClick={() => profileRef.current.click()}
//           >
//             <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center text-2xl border border-gray-200">👤</div>
//             <div>
//               <p className="text-sm text-gray-500 mb-2">Add a profile picture to help renters know you better.</p>
//               <button
//                 type="button"
//                 onClick={e => { e.stopPropagation(); profileRef.current.click() }}
//                 className="border border-green-600 bg-green-600 text-white rounded-lg px-4 py-1.5 text-xs font-semibold hover:bg-green-700 transition-colors"
//               >
//                 Upload Image
//               </button>
//               <p className="text-xs text-gray-400 mt-1.5">JPG, PNG up to 5MB</p>
//             </div>
//           </div>
//         )}
//         <input ref={profileRef} type="file" accept="image/*" className="hidden" onChange={handleProfileFile} />
//       </div>

//       <div className="flex justify-end mt-6">
//         <button
//           onClick={validate}
//           className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-7 py-3 rounded-xl text-sm transition-colors"
//         >
//           Save & Continue →
//         </button>
//       </div>
//     </div>
//   )
// }

// // ─── STEP 2 — Address Details ─────────────────────────────────
// function Step2({ data, onChange, onNext, onBack }) {
//   function validate() {
//     if (!data.address1.trim()) { toast.error('Please enter Address Line 1.'); return }
//     if (!data.city.trim())     { toast.error('Please enter your city.'); return }
//     if (!data.state)           { toast.error('Please select your state.'); return }
//     if (!data.pincode.trim())  { toast.error('Please enter your pincode.'); return }
//     onNext()
//   }

//   return (
//     <div className="bg-white border border-gray-200 rounded-2xl p-9">
//       <h3 className="text-xl font-bold text-gray-900 mb-1">Address Details</h3>
//       <p className="text-sm text-gray-500 mb-7">Add your address so renters can locate you easily.</p>

//       <div className="mb-4">
//         <label className="block text-sm font-medium text-gray-700 mb-1.5">Address Line 1</label>
//         <div className="relative">
//           <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">📍</span>
//           <input
//             type="text"
//             placeholder="House / Flat / Building / Street"
//             value={data.address1}
//             onChange={e => onChange('address1', e.target.value)}
//             className="w-full h-11 border border-gray-200 rounded-xl pl-10 pr-3.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors"
//           />
//         </div>
//       </div>

//       <div className="mb-4">
//         <label className="block text-sm font-medium text-gray-700 mb-1.5">
//           Address Line 2 <span className="text-gray-400 font-normal">(Optional)</span>
//         </label>
//         <input
//           type="text"
//           placeholder="Area / Locality / Landmark"
//           value={data.address2}
//           onChange={e => onChange('address2', e.target.value)}
//           className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors"
//         />
//       </div>

//       <div className="grid grid-cols-2 gap-4">
//         <div className="mb-4">
//           <label className="block text-sm font-medium text-gray-700 mb-1.5">City</label>
//           <div className="relative">
//             <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">🏙️</span>
//             <input
//               type="text"
//               placeholder="Enter your city"
//               value={data.city}
//               onChange={e => onChange('city', e.target.value)}
//               className="w-full h-11 border border-gray-200 rounded-xl pl-10 pr-3.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors"
//             />
//           </div>
//         </div>
//         <SelectField label="State" value={data.state} onChange={e => onChange('state', e.target.value)}>
//           <option value="">Select your state</option>
//           {INDIAN_STATES.map(st => <option key={st} value={st}>{st}</option>)}
//         </SelectField>
//       </div>

//       <div className="grid grid-cols-2 gap-4">
//         <div className="mb-4">
//           <label className="block text-sm font-medium text-gray-700 mb-1.5">Pincode</label>
//           <div className="relative">
//             <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">✉️</span>
//             <input
//               type="text"
//               placeholder="Enter pincode"
//               value={data.pincode}
//               onChange={e => onChange('pincode', e.target.value)}
//               className="w-full h-11 border border-gray-200 rounded-xl pl-10 pr-3.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors"
//             />
//           </div>
//         </div>
//         <SelectField label="Country" value={data.country} onChange={e => onChange('country', e.target.value)}>
//           <option>India</option>
//           <option>United States</option>
//           <option>United Kingdom</option>
//         </SelectField>
//       </div>

//       <div className="flex items-center gap-2.5 mt-1">
//         <input
//           id="perm-addr"
//           type="checkbox"
//           checked={data.isPermanent}
//           onChange={e => onChange('isPermanent', e.target.checked)}
//           className="w-4 h-4 accent-green-600 cursor-pointer"
//         />
//         <label htmlFor="perm-addr" className="text-sm text-gray-700 cursor-pointer">
//           This is my permanent address
//         </label>
//       </div>

//       <div className="flex justify-between mt-7">
//         <button
//           onClick={onBack}
//           className="flex items-center gap-2 border border-gray-200 text-gray-700 font-semibold px-6 py-3 rounded-xl text-sm hover:bg-gray-50 transition-colors"
//         >
//           ← Back
//         </button>
//         <button
//           onClick={validate}
//           className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-7 py-3 rounded-xl text-sm transition-colors"
//         >
//           Save & Continue →
//         </button>
//       </div>
//     </div>
//   )
// }

// // ─── STEP 3 — Terms & Conditions ──────────────────────────────
// function Step3({ agreed, setAgreed, onSubmit, onBack, loading }) {
//   function handleSubmit() {
//     if (!agreed) { toast.error('Please agree to the Terms & Conditions to continue.'); return }
//     onSubmit()
//   }

//   return (
//     <div className="bg-white border border-gray-200 rounded-2xl p-9">
//       <h3 className="text-xl font-bold text-gray-900 mb-1">Terms & Conditions</h3>
//       <p className="text-sm text-gray-500 mb-6">Please read and accept the terms to become a host on Rentora.</p>

//       <div className="border border-gray-200 rounded-xl p-5 h-72 overflow-y-auto bg-gray-50 text-sm text-gray-600 leading-relaxed">
//         {TNC_SECTIONS.map(s => (
//           <div key={s.title} className="mb-4">
//             <h4 className="font-bold text-gray-900 mb-1">{s.title}</h4>
//             <p>{s.body}</p>
//           </div>
//         ))}
//       </div>

//       <div className="flex items-start gap-2.5 mt-4">
//         <input
//           id="agree-tnc"
//           type="checkbox"
//           checked={agreed}
//           onChange={e => setAgreed(e.target.checked)}
//           className="w-4 h-4 mt-0.5 accent-green-600 cursor-pointer flex-shrink-0"
//         />
//         <label htmlFor="agree-tnc" className="text-sm text-gray-700 cursor-pointer">
//           I have read, understood and agree to the{' '}
//           <a href="#" className="text-green-600 underline">Terms & Conditions</a>
//           {' '}and{' '}
//           <a href="#" className="text-green-600 underline">Privacy Policy</a>.
//         </label>
//       </div>

//       <div className="flex justify-between mt-7">
//         <button
//           onClick={onBack}
//           className="flex items-center gap-2 border border-gray-200 text-gray-700 font-semibold px-6 py-3 rounded-xl text-sm hover:bg-gray-50 transition-colors"
//         >
//           ← Back
//         </button>
//         <button
//           onClick={handleSubmit}
//           disabled={loading}
//           className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-semibold px-7 py-3 rounded-xl text-sm transition-colors"
//         >
//           {loading ? (
//             <>
//               <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
//                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
//                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
//               </svg>
//               Submitting…
//             </>
//           ) : 'I Agree & Become a Host →'}
//         </button>
//       </div>

//       <p className="text-center text-xs text-gray-400 mt-4">
//         🔒 Your information is safe and secure with us.
//       </p>
//     </div>
//   )
// }

// // ─── Success screen ───────────────────────────────────────────
// function SuccessScreen({ onHome }) {
//   return (
//     <div className="bg-white border border-gray-200 rounded-2xl p-9 text-center">
//       <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">🎉</div>
//       <h3 className="text-2xl font-bold text-gray-900 mb-2">Welcome to Rentora Hosting!</h3>
//       <p className="text-gray-500 text-base">
//         Your host profile has been created successfully.<br />
//         Start listing your items and earning today!
//       </p>
//       <button
//         onClick={onHome}
//         className="mt-6 bg-green-600 hover:bg-green-700 text-white font-semibold px-8 py-3.5 rounded-xl text-base transition-colors"
//       >
//         Go to Home →
//       </button>
//     </div>
//   )
// }

// // ─── MAIN PAGE ────────────────────────────────────────────────
// export default function HostRegisterPage() {
//   const navigate             = useNavigate()
//   const { user, isHost, becomeHost, isLoading } = useAuth()

//   // ── Guard: HOST users should not be here ──────────────────
//   useEffect(() => {
//     if (isHost) navigate('/become-a-host', { replace: true })
//   }, [isHost, navigate])

//   // ── Navigation state ──────────────────────────────────────
//   const [step,   setStep]   = useState(1)
//   const [done,   setDone]   = useState(false)
//   const [agreed, setAgreed] = useState(false)

//   // ── Basic Info ────────────────────────────────────────────
//   const [basicInfo, setBasicInfo] = useState({
//     fullName:   '',
//     email:      '',
//     hostBio:    '',
//     profilePic: null,
//   })

//   // ── Address ───────────────────────────────────────────────
//   const [address, setAddress] = useState({
//     address1: '', address2: '', city: '', state: '',
//     pincode: '', country: 'India', isPermanent: true,
//   })

//   // ── Host type + business fields ───────────────────────────
//   const [hostType,            setHostType]            = useState('individual')
//   const [businessName,        setBusinessName]        = useState('')
//   const [businessDescription, setBusinessDescription] = useState('')
//   const [shopFrontPhoto,      setShopFrontPhoto]      = useState(null)
//   const [shopFrontPreview,    setShopFrontPreview]    = useState(null)
//   const shopPhotoRef = useRef()

//   // ── Auto-fill from auth ───────────────────────────────────
//   useEffect(() => {
//     if (user) {
//       setBasicInfo(prev => ({
//         ...prev,
//         fullName: user.fullName || '',
//         email:    user.email    || '',
//       }))
//     }
//   }, [user])

//   // ── Helpers ───────────────────────────────────────────────
//   function changeBasic(key, val)   { setBasicInfo(p => ({ ...p, [key]: val })) }
//   function changeAddress(key, val) { setAddress(p => ({ ...p, [key]: val })) }

//   const handleShopPhotoUpload = (e) => {
//     const file = e.target.files[0]
//     if (!file) return
//     if (file.size > 5 * 1024 * 1024) { toast.error('File size must be under 5MB.'); return }
//     setShopFrontPhoto(file)
//     setShopFrontPreview(URL.createObjectURL(file))
//   }

//   const handleRemoveShopPhoto = () => {
//     setShopFrontPhoto(null)
//     setShopFrontPreview(null)
//     if (shopPhotoRef.current) shopPhotoRef.current.value = ''
//   }

//   // ── Final submit — calls real API ─────────────────────────
//   async function handleSubmit() {
//     // Build payload matching BecomeHostRequest DTO
//     const payload = {
//       // Basic info
//       fullName:            basicInfo.fullName,
//       hostBio:             basicInfo.hostBio,
//       hostType:            hostType,

//       // Business (null for individual)
//       businessName:        hostType === 'business' ? businessName        : null,
//       businessDescription: hostType === 'business' ? businessDescription : null,

//       // Address
//       address1:    address.address1,
//       address2:    address.address2 || null,
//       city:        address.city,
//       state:       address.state,
//       pincode:     address.pincode,
//       country:     address.country,
//       isPermanent: address.isPermanent,
//     }

//     const success = await becomeHost(payload)

//     if (success) {
//       // Redux now has role=HOST, navbar will re-render automatically
//       setDone(true)
//     }
//     // On failure: becomeHost dispatches toast.error via authSlice rejected handler
//   }

//   return (
//     <div className="min-h-screen bg-white">

//       {/* back link */}
//       <div className="px-12 py-3 border-b border-gray-100">
//         <button
//           onClick={() => navigate('/become-a-host')}
//           className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 bg-transparent border-none cursor-pointer"
//         >
//           ← Back to Home
//         </button>
//       </div>

//       {/* page title */}
//       <div className="px-12 pt-8 pb-0">
//         <h2 className="text-3xl font-bold text-gray-900">
//           Become a <span className="text-green-600">Host</span> on Rentora
//         </h2>
//         <p className="text-sm text-gray-500 mt-1">Share your items, reach thousands of renters, and start earning.</p>
//       </div>

//       {/* 3-column layout */}
//       <div className="grid grid-cols-[280px_1fr_280px] gap-6 px-12 py-8">

//         {/* LEFT */}
//         <div className="flex flex-col gap-4">
//           <StepsNav current={done ? 4 : step} />
//           <div className="bg-white border border-gray-200 rounded-2xl p-5">
//             <h5 className="text-sm font-bold text-gray-900 mb-2">🎧 Need Help?</h5>
//             <p className="text-sm text-gray-500 leading-relaxed">Our support team is here to help you.</p>
//             <a href="#" className="text-green-600 text-sm font-semibold flex items-center gap-1 mt-2">
//               Contact Support →
//             </a>
//           </div>
//         </div>

//         {/* FORM */}
//         <div>
//           {done ? (
//             <SuccessScreen onHome={() => navigate('/')} />
//           ) : step === 1 ? (
//             <Step1
//               data={basicInfo}
//               onChange={changeBasic}
//               hostType={hostType}
//               setHostType={setHostType}
//               businessName={businessName}
//               setBusinessName={setBusinessName}
//               businessDescription={businessDescription}
//               setBusinessDescription={setBusinessDescription}
//               shopFrontPhoto={shopFrontPhoto}
//               shopFrontPreview={shopFrontPreview}
//               handleShopPhotoUpload={handleShopPhotoUpload}
//               handleRemoveShopPhoto={handleRemoveShopPhoto}
//               shopPhotoRef={shopPhotoRef}
//               onNext={() => setStep(2)}
//             />
//           ) : step === 2 ? (
//             <Step2
//               data={address}
//               onChange={changeAddress}
//               onNext={() => setStep(3)}
//               onBack={() => setStep(1)}
//             />
//           ) : (
//             <Step3
//               agreed={agreed}
//               setAgreed={setAgreed}
//               onSubmit={handleSubmit}
//               onBack={() => setStep(2)}
//               loading={isLoading}
//             />
//           )}
//         </div>

//         {/* RIGHT */}
//         <TipsSidebar />
//       </div>

//       {/* footer strip */}
//       <div className="bg-gray-50 px-12 py-5 flex items-center gap-8 border-t border-gray-100 flex-wrap">
//         <div className="flex items-center gap-3">
//           <div className="w-11 h-11 bg-green-100 rounded-xl flex items-center justify-center text-lg">🎁</div>
//           <span className="font-semibold text-sm text-gray-900">Why Host on Rentora?</span>
//         </div>
//         <div className="flex gap-6 flex-wrap">
//           {footerChecks.map(fc => (
//             <div key={fc} className="flex items-center gap-2 text-sm text-gray-700">
//               <span className="text-green-600 font-bold">✓</span> {fc}
//             </div>
//           ))}
//         </div>
//       </div>

//     </div>
//   )
// }

// src/pages/becomeAHost/HostRegisterPage.jsx

import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useCloudinaryUpload } from '../../hooks/useCloudinaryUpload'
import { toast } from 'react-toastify'

// ─── Step config ──────────────────────────────────────────────
const STEPS = [
  { num: 1, title: 'Basic Information', sub: 'Tell us about yourself' },
  { num: 2, title: 'Address Details',   sub: 'Add your address' },
  { num: 3, title: 'Terms & Condition', sub: 'Review and accept' },
]

const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh',
  'Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka',
  'Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram',
  'Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana',
  'Tripura','Uttar Pradesh','Uttarakhand','West Bengal',
  'Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli',
  'Daman and Diu','Delhi','Lakshadweep','Puducherry',
]

const TNC_SECTIONS = [
  { title: '1. Eligibility',            body: 'You must be at least 18 years old and legally capable of entering into binding contracts to become a host on Rentora.' },
  { title: '2. Listing Responsibility', body: 'You agree to provide accurate information about the items you list, including details, condition, pricing, and availability.' },
  { title: '3. User Conduct',           body: 'You agree to treat all users with respect and not engage in any fraudulent, harmful, or illegal activity on the platform.' },
  { title: '4. Payments & Earnings',    body: 'Earnings from rentals will be credited to your Rentora wallet. You can withdraw your earnings in accordance with our payout policies.' },
  { title: '5. Cancellations',          body: 'Hosts are expected to honor confirmed bookings. Repeated cancellations may affect your account.' },
  { title: '6. Privacy Policy',         body: "Your personal data will be handled in accordance with Rentora's Privacy Policy. We are committed to protecting your data and ensuring transparency in how it is used." },
  { title: '7. Dispute Resolution',     body: 'In case of disputes between hosts and renters, Rentora will act as an intermediary to help resolve issues fairly and promptly.' },
]

const footerChecks = ['Earn Extra Income', 'Reach Thousands of Renters', 'Safe & Secure Platform', '24/7 Support']

// ─── Upload Progress Bar ──────────────────────────────────────
function UploadProgressBar({ progress }) {
  if (progress === 0 || progress === 100) return null
  return (
    <div className="mt-2">
      <div className="flex justify-between text-xs text-gray-500 mb-1">
        <span>Uploading to Cloudinary...</span>
        <span>{progress}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-1.5">
        <div
          className="bg-green-600 h-1.5 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}

// ─── Sidebar step indicator ───────────────────────────────────
function StepsNav({ current }) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6">
      {STEPS.map((s, i) => {
        const isDone   = s.num < current
        const isActive = s.num === current
        return (
          <div key={s.num} className="relative">
            {i < STEPS.length - 1 && (
              <div className={`absolute left-[15px] top-[44px] w-0.5 h-[calc(100%-12px)] ${isDone ? 'bg-green-600' : 'bg-gray-200'}`} />
            )}
            <div className={`flex items-start gap-3.5 py-3 ${i < STEPS.length - 1 ? 'border-b border-gray-100' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0
                ${isDone   ? 'bg-green-600 border-2 border-green-600 text-white' : ''}
                ${isActive ? 'border-2 border-green-600 text-green-600 bg-white'  : ''}
                ${!isDone && !isActive ? 'border-2 border-gray-300 text-gray-400 bg-white' : ''}
              `}>
                {isDone ? '✓' : s.num}
              </div>
              <div className="flex-1">
                <p className={`text-sm font-semibold ${isActive ? 'text-green-600' : 'text-gray-900'}`}>{s.title}</p>
                <p className="text-xs text-gray-400 mt-0.5">{s.sub}</p>
              </div>
              {isActive && <span className="text-green-600 text-lg mt-0.5">—</span>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── Tips sidebar ─────────────────────────────────────────────
const tips = [
  { icon: '👤', title: 'Complete Your Profile', desc: 'A complete profile builds trust with potential renters.' },
  { icon: '📷', title: 'Add Clear Photos',       desc: 'High-quality photos get more bookings.' },
  { icon: '🔔', title: 'Be Responsive',          desc: 'Quick responses lead to happy renters and good reviews.' },
  { icon: '📋', title: 'Follow Guidelines',      desc: 'Follow our policy to ensure a safe and smooth experience.' },
  { icon: '🛡️', title: 'Safe & Secure',          desc: 'We verify all hosts and secure your payments.' },
]

function TipsSidebar() {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6">
      <h5 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">💡 Tips for Success</h5>
      {tips.map((t, i) => (
        <div key={t.title} className={`flex gap-3 py-3 ${i < tips.length - 1 ? 'border-b border-gray-100' : ''}`}>
          <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">{t.icon}</div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{t.title}</p>
            <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{t.desc}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Shared SelectField ───────────────────────────────────────
function SelectField({ label, children, ...props }) {
  return (
    <div className="mb-4 w-full">
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      <select
        className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-[inherit] text-gray-900 bg-white outline-none focus:border-green-500 transition-colors appearance-none cursor-pointer h-11"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23999' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'right 12px center',
          paddingRight: '38px',
        }}
        {...props}
      >
        {children}
      </select>
    </div>
  )
}

// ─── STEP 1 — Basic Information ───────────────────────────────
function Step1({
  data, onChange,
  hostType, setHostType,
  businessName, setBusinessName,
  businessDescription, setBusinessDescription,
  onNext,
}) {
  const profileRef = useRef()
  const shopPhotoRef = useRef()
  const BIO_MAX      = 500
  const BIZ_DESC_MAX = 200

  // ── Cloudinary upload hooks ────────────────────────────────
  // const profileUpload  = useCloudinaryUpload('profile_pics')
  // const shopPhotoUpload = useCloudinaryUpload('shop_photos')
  // ── Cloudinary upload hooks — pass initialUrl so state restores on back navigation
const profileUpload  = useCloudinaryUpload('profile_pics', data.profilePictureUrl)
const shopPhotoUpload = useCloudinaryUpload('shop_photos',  data.shopFrontPhotoUrl)

  // Expose Cloudinary URLs to parent via onChange
  useEffect(() => {
    onChange('profilePictureUrl', profileUpload.cloudinaryUrl)
  }, [profileUpload.cloudinaryUrl])

  useEffect(() => {
    onChange('shopFrontPhotoUrl', shopPhotoUpload.cloudinaryUrl)
  }, [shopPhotoUpload.cloudinaryUrl])

  // ── Handle profile picture selection ──────────────────────
  async function handleProfileFile(e) {
    const file = e.target.files[0]
    if (!file) return
    const url = await profileUpload.upload(file)
    if (!url) toast.error('Profile picture upload failed. Please try again.')
  }

  // ── Handle shop photo selection ───────────────────────────
  async function handleShopPhotoFile(e) {
    const file = e.target.files[0]
    if (!file) return
    const url = await shopPhotoUpload.upload(file)
    if (!url) toast.error('Shop photo upload failed. Please try again.')
  }

  function validate() {
    if (!data.fullName.trim()) { toast.error('Please enter your full name.'); return }
    if (!data.hostBio.trim())  { toast.error('Please enter your host bio.'); return }
    if (hostType === 'business') {
      if (!businessName.trim())        { toast.error('Please enter your business name.'); return }
      if (!businessDescription.trim()) { toast.error('Please enter your business description.'); return }
    }
    // Block next if images are still uploading
    if (profileUpload.uploading || shopPhotoUpload.uploading) {
      toast.error('Please wait for images to finish uploading.')
      return
    }
    onNext()
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-8">
      <h3 className="text-xl font-bold text-gray-900 mb-1">Basic Information</h3>
      <p className="text-sm text-gray-500 mb-6">Let's start with some basic details.</p>

      {/* Full Name */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">👤</span>
          <input
            type="text"
            placeholder="Enter your full name"
            value={data.fullName}
            onChange={e => onChange('fullName', e.target.value)}
            className="w-full h-11 border border-gray-200 rounded-xl pl-10 pr-3.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors"
          />
        </div>
      </div>

      {/* Registered Email — read only */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Registered Email</label>
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">✉️</span>
          <input
            type="email"
            value={data.email}
            readOnly
            tabIndex={-1}
            className="w-full h-11 border border-gray-200 rounded-xl pl-10 pr-3.5 text-sm text-gray-500 bg-gray-50 outline-none cursor-not-allowed"
          />
        </div>
        <p className="text-xs text-gray-400 mt-1">This is your registered account email.</p>
      </div>

      {/* Host Type */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-3">Host Type</label>
        <div className="grid grid-cols-2 gap-3">
          {[
            { value: 'individual', icon: '🧑', title: 'Individual',      desc: 'I am renting as an individual.' },
            { value: 'business',   icon: '🏪', title: 'Business / Shop', desc: 'I am renting on behalf of a business.' },
          ].map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setHostType(opt.value)}
              className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all
                ${hostType === opt.value ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-white hover:border-gray-300'}
              `}
            >
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0
                ${hostType === opt.value ? 'border-green-500' : 'border-gray-300'}
              `}>
                {hostType === opt.value && <div className="w-2.5 h-2.5 rounded-full bg-green-500" />}
              </div>
              <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0 text-lg">{opt.icon}</div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{opt.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{opt.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Business fields */}
      {hostType === 'business' && (
        <div className="border border-gray-200 rounded-xl p-5 mb-4 bg-white">
          <h4 className="text-sm font-bold text-gray-900 mb-4">Business Information</h4>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Business Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Vinay Camera Rentals"
                value={businessName}
                onChange={e => setBusinessName(e.target.value)}
                className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Business Description <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <textarea
                  rows={3}
                  placeholder="Describe your business and services."
                  value={businessDescription}
                  onChange={e => setBusinessDescription(e.target.value.slice(0, BIZ_DESC_MAX))}
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors resize-none"
                />
                <span className="absolute bottom-2 right-2.5 text-xs text-gray-400">
                  {businessDescription.length}/{BIZ_DESC_MAX}
                </span>
              </div>
            </div>
          </div>

          {/* Shop Front Photo — Cloudinary upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Shop Front Photo <span className="text-red-500">*</span>
            </label>
            {shopPhotoUpload.previewUrl ? (
              <div className="border border-gray-200 rounded-xl p-4 flex items-center gap-4 bg-gray-50">
                <div className="relative flex-shrink-0">
                  <img
                    src={shopPhotoUpload.previewUrl}
                    alt="Shop front"
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  {shopPhotoUpload.uploading && (
                    <div className="absolute inset-0 bg-black/40 rounded-lg flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                  {shopPhotoUpload.cloudinaryUrl && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-700">
                    {shopPhotoUpload.cloudinaryUrl ? '✅ Uploaded to Cloudinary' : 'Uploading...'}
                  </p>
                  <UploadProgressBar progress={shopPhotoUpload.progress} />
                </div>
                {!shopPhotoUpload.uploading && (
                  <button
                    type="button"
                    onClick={() => {
                      shopPhotoUpload.remove()
                      onChange('shopFrontPhotoUrl', null)
                      shopPhotoRef.current.value = ''
                    }}
                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                  >
                    🗑
                  </button>
                )}
              </div>
            ) : (
              <div
                className="border-2 border-dashed border-gray-300 rounded-xl p-5 flex items-center gap-5 bg-gray-50 cursor-pointer hover:border-green-400 transition-colors"
                onClick={() => shopPhotoRef.current.click()}
              >
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-2xl border border-gray-200">🖼️</div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-700 mb-0.5">Upload a photo of your shop front</p>
                  <button
                    type="button"
                    onClick={e => { e.stopPropagation(); shopPhotoRef.current.click() }}
                    className="border border-green-600 bg-green-600 text-white rounded-lg px-4 py-1.5 text-xs font-semibold hover:bg-green-700 transition-colors mt-1"
                  >
                    Upload Photo
                  </button>
                  <p className="text-xs text-gray-400 mt-1">JPG, PNG up to 5MB</p>
                </div>
              </div>
            )}
            <input
              ref={shopPhotoRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              className="hidden"
              onChange={handleShopPhotoFile}
            />
            {shopPhotoUpload.error && (
              <p className="text-xs text-red-500 mt-1">{shopPhotoUpload.error}</p>
            )}
          </div>
        </div>
      )}

      {/* Host Bio */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Host Bio</label>
        <div className="relative">
          <textarea
            rows={3}
            placeholder="Tell renters about yourself and the kinds of items you plan to rent."
            value={data.hostBio}
            onChange={e => onChange('hostBio', e.target.value.slice(0, BIO_MAX))}
            className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors resize-none"
          />
          <span className="absolute bottom-2 right-2.5 text-xs text-gray-400">
            {data.hostBio.length}/{BIO_MAX}
          </span>
        </div>
      </div>

      {/* Profile Picture — Cloudinary upload */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Profile Picture <span className="text-gray-400 font-normal">(Optional)</span>
        </label>
        {profileUpload.previewUrl ? (
          <div className="border-2 border-dashed border-gray-200 rounded-xl p-5 flex items-center gap-5 bg-gray-50">
            <div className="relative flex-shrink-0">
              <img
                src={profileUpload.previewUrl}
                alt="Profile preview"
                className="w-14 h-14 rounded-full object-cover"
              />
              {/* Uploading spinner overlay */}
              {profileUpload.uploading && (
                <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                </div>
              )}
              {/* Success tick */}
              {profileUpload.cloudinaryUrl && (
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-white">
                  <span className="text-white text-xs leading-none">✓</span>
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-700">
                {profileUpload.cloudinaryUrl
                  ? '✅ Profile picture uploaded'
                  : 'Uploading to Cloudinary...'}
              </p>
              <UploadProgressBar progress={profileUpload.progress} />
            </div>
            {!profileUpload.uploading && (
              <button
                type="button"
                onClick={() => {
                  profileUpload.remove()
                  onChange('profilePictureUrl', null)
                  profileRef.current.value = ''
                }}
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
              >
                🗑
              </button>
            )}
          </div>
        ) : (
          <div
            className="border-2 border-dashed border-gray-300 rounded-xl p-5 flex items-center gap-5 bg-gray-50 cursor-pointer hover:border-green-400 transition-colors"
            onClick={() => profileRef.current.click()}
          >
            <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center text-2xl border border-gray-200">👤</div>
            <div>
              <p className="text-sm text-gray-500 mb-2">Add a profile picture to help renters know you better.</p>
              <button
                type="button"
                onClick={e => { e.stopPropagation(); profileRef.current.click() }}
                className="border border-green-600 bg-green-600 text-white rounded-lg px-4 py-1.5 text-xs font-semibold hover:bg-green-700 transition-colors"
              >
                Upload Image
              </button>
              <p className="text-xs text-gray-400 mt-1.5">JPG, PNG, WEBP up to 5MB</p>
            </div>
          </div>
        )}
        <input
          ref={profileRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          className="hidden"
          onChange={handleProfileFile}
        />
        {profileUpload.error && (
          <p className="text-xs text-red-500 mt-1">{profileUpload.error}</p>
        )}
      </div>

      <div className="flex justify-end mt-6">
        <button
          onClick={validate}
          disabled={profileUpload.uploading || shopPhotoUpload.uploading}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-semibold px-7 py-3 rounded-xl text-sm transition-colors"
        >
          {(profileUpload.uploading || shopPhotoUpload.uploading) ? 'Uploading...' : 'Save & Continue →'}
        </button>
      </div>
    </div>
  )
}

// ─── STEP 2 — Address Details ─────────────────────────────────
function Step2({ data, onChange, onNext, onBack }) {
  function validate() {
    if (!data.address1.trim()) { toast.error('Please enter Address Line 1.'); return }
    if (!data.city.trim())     { toast.error('Please enter your city.'); return }
    if (!data.state)           { toast.error('Please select your state.'); return }
    if (!data.pincode.trim())  { toast.error('Please enter your pincode.'); return }
    onNext()
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-9">
      <h3 className="text-xl font-bold text-gray-900 mb-1">Address Details</h3>
      <p className="text-sm text-gray-500 mb-7">Add your address so renters can locate you easily.</p>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Address Line 1</label>
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">📍</span>
          <input type="text" placeholder="House / Flat / Building / Street" value={data.address1}
            onChange={e => onChange('address1', e.target.value)}
            className="w-full h-11 border border-gray-200 rounded-xl pl-10 pr-3.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors" />
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Address Line 2 <span className="text-gray-400 font-normal">(Optional)</span>
        </label>
        <input type="text" placeholder="Area / Locality / Landmark" value={data.address2}
          onChange={e => onChange('address2', e.target.value)}
          className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">City</label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">🏙️</span>
            <input type="text" placeholder="Enter your city" value={data.city}
              onChange={e => onChange('city', e.target.value)}
              className="w-full h-11 border border-gray-200 rounded-xl pl-10 pr-3.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors" />
          </div>
        </div>
        <SelectField label="State" value={data.state} onChange={e => onChange('state', e.target.value)}>
          <option value="">Select your state</option>
          {INDIAN_STATES.map(st => <option key={st} value={st}>{st}</option>)}
        </SelectField>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Pincode</label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">✉️</span>
            <input type="text" placeholder="Enter pincode" value={data.pincode}
              onChange={e => onChange('pincode', e.target.value)}
              className="w-full h-11 border border-gray-200 rounded-xl pl-10 pr-3.5 text-sm text-gray-900 bg-white outline-none focus:border-green-500 transition-colors" />
          </div>
        </div>
        <SelectField label="Country" value={data.country} onChange={e => onChange('country', e.target.value)}>
          <option>India</option>
          <option>United States</option>
          <option>United Kingdom</option>
        </SelectField>
      </div>

      <div className="flex items-center gap-2.5 mt-1">
        <input id="perm-addr" type="checkbox" checked={data.isPermanent}
          onChange={e => onChange('isPermanent', e.target.checked)}
          className="w-4 h-4 accent-green-600 cursor-pointer" />
        <label htmlFor="perm-addr" className="text-sm text-gray-700 cursor-pointer">This is my permanent address</label>
      </div>

      <div className="flex justify-between mt-7">
        <button onClick={onBack} className="flex items-center gap-2 border border-gray-200 text-gray-700 font-semibold px-6 py-3 rounded-xl text-sm hover:bg-gray-50 transition-colors">← Back</button>
        <button onClick={validate} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-7 py-3 rounded-xl text-sm transition-colors">Save & Continue →</button>
      </div>
    </div>
  )
}

// ─── STEP 3 — Terms & Conditions ──────────────────────────────
function Step3({ agreed, setAgreed, onSubmit, onBack, loading }) {
  function handleSubmit() {
    if (!agreed) { toast.error('Please agree to the Terms & Conditions to continue.'); return }
    onSubmit()
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-9">
      <h3 className="text-xl font-bold text-gray-900 mb-1">Terms & Conditions</h3>
      <p className="text-sm text-gray-500 mb-6">Please read and accept the terms to become a host on Rentora.</p>

      <div className="border border-gray-200 rounded-xl p-5 h-72 overflow-y-auto bg-gray-50 text-sm text-gray-600 leading-relaxed">
        {TNC_SECTIONS.map(s => (
          <div key={s.title} className="mb-4">
            <h4 className="font-bold text-gray-900 mb-1">{s.title}</h4>
            <p>{s.body}</p>
          </div>
        ))}
      </div>

      <div className="flex items-start gap-2.5 mt-4">
        <input id="agree-tnc" type="checkbox" checked={agreed}
          onChange={e => setAgreed(e.target.checked)}
          className="w-4 h-4 mt-0.5 accent-green-600 cursor-pointer flex-shrink-0" />
        <label htmlFor="agree-tnc" className="text-sm text-gray-700 cursor-pointer">
          I have read, understood and agree to the{' '}
          <a href="#" className="text-green-600 underline">Terms & Conditions</a>
          {' '}and{' '}
          <a href="#" className="text-green-600 underline">Privacy Policy</a>.
        </label>
      </div>

      <div className="flex justify-between mt-7">
        <button onClick={onBack} className="flex items-center gap-2 border border-gray-200 text-gray-700 font-semibold px-6 py-3 rounded-xl text-sm hover:bg-gray-50 transition-colors">← Back</button>
        <button onClick={handleSubmit} disabled={loading}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-semibold px-7 py-3 rounded-xl text-sm transition-colors">
          {loading ? (
            <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
            </svg>Submitting…</>
          ) : 'I Agree & Become a Host →'}
        </button>
      </div>
      <p className="text-center text-xs text-gray-400 mt-4">🔒 Your information is safe and secure with us.</p>
    </div>
  )
}

// ─── Success screen ───────────────────────────────────────────
function SuccessScreen({ onHome }) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-9 text-center">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">🎉</div>
      <h3 className="text-2xl font-bold text-gray-900 mb-2">Welcome to Rentora Hosting!</h3>
      <p className="text-gray-500 text-base">Your host profile has been created successfully.<br />Start listing your items and earning today!</p>
      <button onClick={onHome} className="mt-6 bg-green-600 hover:bg-green-700 text-white font-semibold px-8 py-3.5 rounded-xl text-base transition-colors">
        Go to Home →
      </button>
    </div>
  )
}

// ─── MAIN PAGE ────────────────────────────────────────────────
export default function HostRegisterPage() {
  const navigate = useNavigate()
  const { user, isHost, becomeHost, isLoading } = useAuth()

  // Guard: HOST users should not be here
  useEffect(() => {
    if (isHost) navigate('/become-a-host', { replace: true })
  }, [isHost, navigate])

  const [step,   setStep]   = useState(1)
  const [done,   setDone]   = useState(false)
  const [agreed, setAgreed] = useState(false)

  // Basic Info — includes Cloudinary URLs
  const [basicInfo, setBasicInfo] = useState({
    fullName:           '',
    email:              '',
    hostBio:            '',
    profilePictureUrl:  null,   // Cloudinary URL after upload
    shopFrontPhotoUrl:  null,   // Cloudinary URL after upload
  })

  const [address, setAddress] = useState({
    address1: '', address2: '', city: '', state: '',
    pincode: '', country: 'India', isPermanent: true,
  })

  const [hostType,            setHostType]            = useState('individual')
  const [businessName,        setBusinessName]        = useState('')
  const [businessDescription, setBusinessDescription] = useState('')

  // Auto-fill from auth
  useEffect(() => {
    if (user) {
      setBasicInfo(prev => ({
        ...prev,
        fullName: user.fullName || '',
        email:    user.email    || '',
      }))
    }
  }, [user])

  function changeBasic(key, val)   { setBasicInfo(p => ({ ...p, [key]: val })) }
  function changeAddress(key, val) { setAddress(p => ({ ...p, [key]: val })) }

  // Final submit
  async function handleSubmit() {
    const payload = {
      fullName:            basicInfo.fullName,
      hostBio:             basicInfo.hostBio,
      hostType:            hostType,
      profilePictureUrl:   basicInfo.profilePictureUrl   || null,
      shopFrontPhotoUrl:   hostType === 'business' ? (basicInfo.shopFrontPhotoUrl || null) : null,
      businessName:        hostType === 'business' ? businessName        : null,
      businessDescription: hostType === 'business' ? businessDescription : null,
      addressLine1: address.address1,
      addressLine2: address.address2 || null,
      city:        address.city,
      state:       address.state,
      pincode:     address.pincode,
      country:     address.country,
      isPermanent: address.isPermanent,
    }

    const success = await becomeHost(payload)
    if (success) setDone(true)
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="px-12 py-3 border-b border-gray-100">
        <button onClick={() => navigate('/become-a-host')}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 bg-transparent border-none cursor-pointer">
          ← Back to Home
        </button>
      </div>

      <div className="px-12 pt-8 pb-0">
        <h2 className="text-3xl font-bold text-gray-900">
          Become a <span className="text-green-600">Host</span> on Rentora
        </h2>
        <p className="text-sm text-gray-500 mt-1">Share your items, reach thousands of renters, and start earning.</p>
      </div>

      <div className="grid grid-cols-[280px_1fr_280px] gap-6 px-12 py-8">
        <div className="flex flex-col gap-4">
          <StepsNav current={done ? 4 : step} />
          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <h5 className="text-sm font-bold text-gray-900 mb-2">🎧 Need Help?</h5>
            <p className="text-sm text-gray-500 leading-relaxed">Our support team is here to help you.</p>
            <a href="#" className="text-green-600 text-sm font-semibold flex items-center gap-1 mt-2">Contact Support →</a>
          </div>
        </div>

        <div>
          {done ? (
            <SuccessScreen onHome={() => navigate('/')} />
          ) : step === 1 ? (
            <Step1
              data={basicInfo}
              onChange={changeBasic}
              hostType={hostType}
              setHostType={setHostType}
              businessName={businessName}
              setBusinessName={setBusinessName}
              businessDescription={businessDescription}
              setBusinessDescription={setBusinessDescription}
              onNext={() => setStep(2)}
            />
          ) : step === 2 ? (
            <Step2 data={address} onChange={changeAddress} onNext={() => setStep(3)} onBack={() => setStep(1)} />
          ) : (
            <Step3 agreed={agreed} setAgreed={setAgreed} onSubmit={handleSubmit} onBack={() => setStep(2)} loading={isLoading} />
          )}
        </div>

        <TipsSidebar />
      </div>

      <div className="bg-gray-50 px-12 py-5 flex items-center gap-8 border-t border-gray-100 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-green-100 rounded-xl flex items-center justify-center text-lg">🎁</div>
          <span className="font-semibold text-sm text-gray-900">Why Host on Rentora?</span>
        </div>
        <div className="flex gap-6 flex-wrap">
          {footerChecks.map(fc => (
            <div key={fc} className="flex items-center gap-2 text-sm text-gray-700">
              <span className="text-green-600 font-bold">✓</span> {fc}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}