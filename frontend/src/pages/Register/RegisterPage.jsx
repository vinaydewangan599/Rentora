import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail, Lock, Eye, EyeOff, Globe, Home, Users,
  ShieldCheck, ChevronDown, User, Phone, CheckCircle2,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import GoogleAuthButton from "../../components/auth/GoogleAuthButton";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm,  setShowConfirm]  = useState(false);
  const [agreed, setAgreed]             = useState(false);

  // ✅ FIXED: all form fields as controlled state
  const [fullName,        setFullName]        = useState("");
  const [phoneNumber,     setPhoneNumber]     = useState("");
  const [email,           setEmail]           = useState("");
  const [password,        setPassword]        = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // ✅ FIXED: connected to useAuth
  const { register, isLoading, error } = useAuth();

  const checks = [
    { label: "At least 8 characters",              pass: password.length >= 8 },
    { label: "Include uppercase & lowercase",       pass: /[A-Z]/.test(password) && /[a-z]/.test(password) },
    { label: "Include number or special character", pass: /[0-9!@#$%^&*]/.test(password) },
  ];

  const allChecksPassed = checks.every((c) => c.pass);

  // ✅ FIXED: handleSubmit sends all fields matching backend RegisterRequest
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!agreed) {
      alert("Please agree to Terms & Conditions to continue.");
      return;
    }
    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }
    await register({ fullName, email, phoneNumber, password, confirmPassword });
  };

  const inp = "w-full rounded-[10px] border border-[#D0D5DD] text-sm outline-none focus:border-[#08B63E] transition";

  return (
    <div className="min-h-screen xl:h-screen bg-white flex flex-col xl:overflow-hidden">

      {/* HEADER */}
      <header className="flex items-center justify-between px-4 sm:px-8 py-2.5 shrink-0 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl border-2 border-[#08B63E] flex items-center justify-center">
            <Home className="text-[#08B63E] w-4 h-4" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold leading-none tracking-tight">Rentora</h1>
            <p className="text-[11px] text-[#667085] mt-0.5">Rent Everything, Anytime</p>
          </div>
        </div>
        <div className="flex items-center gap-1 cursor-pointer select-none">
          <Globe className="w-4 h-4 text-[#344054]" />
          <span className="font-semibold text-sm text-[#344054]">EN</span>
          <ChevronDown className="w-3.5 h-3.5 text-[#344054]" />
        </div>
      </header>

      {/* BODY */}
      <div className="flex flex-col xl:flex-row flex-1 xl:min-h-0 gap-4 px-4 sm:px-6 py-3">

        {/* LEFT — image */}
        <div className="relative rounded-[18px] overflow-hidden hidden xl:block xl:w-[55%]">
          <img src="/sofa image.png" alt="room" className="w-full h-full object-cover" />
          <div className="absolute left-4 bottom-4 bg-white rounded-[16px] p-4 w-[190px] shadow-2xl">
            <div className="space-y-3">
              {[
                { val: "10K+",  label: "Happy Customers",  Icon: Users       },
                { val: "15K+",  label: "Verified Rentals", Icon: Home        },
                { val: "100%",  label: "Secure Payments",  Icon: ShieldCheck },
              ].map(({ val, label, Icon }) => (
                <div key={label} className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#08B63E] flex items-center justify-center shrink-0">
                    <Icon className="text-white w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-base font-bold leading-none">{val}</p>
                    <p className="text-[11px] text-[#667085] mt-0.5">{label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT — form */}
        <div className="xl:w-[45%] xl:flex xl:items-center xl:justify-center xl:overflow-y-auto scrollbar-none">
          <div className="w-full max-w-[440px] mx-auto py-1">

            <h1 className="text-2xl xl:text-[28px] font-bold leading-none">Create Account</h1>
            <p className="text-[#667085] mt-1 mb-3 text-xs sm:text-sm">
              Join Rentora and start renting anything you need.
            </p>

            {/* ✅ FIXED: show backend error */}
            {error && (
              <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-[10px]">
                <p className="text-red-600 text-xs">{error}</p>
              </div>
            )}

            {/* ✅ FIXED: form onSubmit connected */}
            <form className="space-y-2.5" onSubmit={handleSubmit}>

              {/* Full Name + Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold mb-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-[#98A2B3] w-3.5 h-3.5" />
                    <input
                      type="text"
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className={`${inp} h-[40px] pl-9 pr-3`}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-[#98A2B3] w-3.5 h-3.5" />
                    <input
                      type="tel"
                      placeholder="Enter your phone number"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className={`${inp} h-[40px] pl-9 pr-3`}
                    />
                  </div>
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-[#98A2B3] w-3.5 h-3.5" />
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`${inp} h-[40px] pl-9 pr-4`}
                    required
                  />
                </div>
              </div>

              {/* Password + Confirm */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold mb-1">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-[#98A2B3] w-3.5 h-3.5" />
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Create a password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`${inp} h-[40px] pl-9 pr-9`}
                      required
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2">
                      {showPassword
                        ? <EyeOff className="w-3.5 h-3.5 text-[#98A2B3]" />
                        : <Eye    className="w-3.5 h-3.5 text-[#98A2B3]" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-[#98A2B3] w-3.5 h-3.5" />
                    <input
                      type={showConfirm ? "text" : "password"}
                      placeholder="Confirm your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`${inp} h-[40px] pl-9 pr-9`}
                      required
                    />
                    <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3 top-1/2 -translate-y-1/2">
                      {showConfirm
                        ? <EyeOff className="w-3.5 h-3.5 text-[#98A2B3]" />
                        : <Eye    className="w-3.5 h-3.5 text-[#98A2B3]" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Password strength checks */}
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {checks.map(({ label, pass }) => (
                  <div key={label} className="flex items-center gap-1.5">
                    <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 transition-colors ${pass ? "text-[#08B63E]" : "text-[#D0D5DD]"}`} />
                    <span className={`text-[11px] transition-colors ${pass ? "text-[#08B63E]" : "text-[#667085]"}`}>
                      {label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Terms */}
              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 w-3.5 h-3.5 accent-[#08B63E] shrink-0"
                />
                <span className="text-xs text-[#344054] leading-5">
                  I agree to the{" "}
                  <Link to="/terms"   className="text-[#08B63E] font-semibold">Terms & Conditions</Link>
                  {" "}and{" "}
                  <Link to="/privacy" className="text-[#08B63E] font-semibold">Privacy Policy</Link>
                </span>
              </div>

              {/* ✅ FIXED: type="submit", disabled when loading or checks not passed */}
              <button
                type="submit"
                disabled={isLoading || !allChecksPassed || !agreed}
                className="w-full h-[44px] rounded-[10px] bg-[#08B63E] text-white font-bold text-sm hover:bg-green-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Creating account…
                  </span>
                ) : "Register"}
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-[#E4E7EC]" />
                <span className="text-[11px] text-[#98A2B3]">or continue with</span>
                <div className="flex-1 h-px bg-[#E4E7EC]" />
              </div>

              {/* ✅ Google Sign-In (Facebook/Apple removed) */}
              <GoogleAuthButton />

              {/* Security box */}
              <div className="bg-[#F4FAF6] border border-[#DDEEE2] rounded-[12px] p-3 flex gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#08B63E] mt-0.5 shrink-0" />
                <p className="text-[11px] text-[#667085] leading-4">
                  Your data is safe with us. We never share your information with anyone.
                </p>
              </div>

            </form>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="text-center py-2.5 shrink-0 border-t border-gray-100">
        <span className="text-sm text-[#344054]">Already have an account?</span>
        <Link to="/login" className="text-[#08B63E] font-semibold ml-1.5 text-sm">Login</Link>
      </footer>
    </div>
  );
}