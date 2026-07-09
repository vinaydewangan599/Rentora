import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail, Lock, Eye, EyeOff, Globe, Home, Users,
  ShieldCheck, ChevronDown,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import GoogleAuthButton from "../../components/auth/GoogleAuthButton";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword]         = useState("");

  // ✅ FIXED: connected to useAuth hook
  const { login, isLoading, error } = useAuth();

  const inp = "w-full rounded-[10px] border border-[#D0D5DD] text-sm outline-none focus:border-[#08B63E] transition";

  // ✅ FIXED: handleSubmit sends correct field name 'emailOrPhone' matching backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    await login({ emailOrPhone, password });
  };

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
        <div className="xl:w-[45%] xl:flex xl:items-center xl:justify-center xl:overflow-y-auto">
          <div className="w-full max-w-[440px] mx-auto py-1">

            <h1 className="text-2xl xl:text-[32px] font-bold leading-none">Login</h1>
            <p className="text-[#667085] mt-1 mb-5 text-xs sm:text-sm">
              Welcome back! Please login to your account.
            </p>

            {/* ✅ FIXED: show backend error if any */}
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-[10px]">
                <p className="text-red-600 text-xs">{error}</p>
              </div>
            )}

            {/* ✅ FIXED: form onSubmit connected */}
            <form className="space-y-3" onSubmit={handleSubmit}>

              {/* Email or Phone */}
              <div>
                <label className="block text-xs font-semibold mb-1">Email or Phone Number</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-[#98A2B3] w-3.5 h-3.5" />
                  <input
                    type="text"
                    placeholder="Enter email or phone number"
                    value={emailOrPhone}
                    onChange={(e) => setEmailOrPhone(e.target.value)}
                    className={`${inp} h-[44px] pl-9 pr-4`}
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-[#98A2B3] w-3.5 h-3.5" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${inp} h-[44px] pl-9 pr-9`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                  >
                    {showPassword
                      ? <EyeOff className="w-3.5 h-3.5 text-[#98A2B3]" />
                      : <Eye    className="w-3.5 h-3.5 text-[#98A2B3]" />}
                  </button>
                </div>

                {/* Remember + Forgot */}
                <div className="flex items-center justify-between mt-2.5">
                  <div className="flex items-center gap-2">
                    <input type="checkbox" className="w-3.5 h-3.5 accent-[#08B63E]" />
                    <span className="text-xs text-[#344054]">Remember me</span>
                  </div>
                  <Link to="/forgot-password" className="text-[#08B63E] text-xs font-semibold">
                    Forgot Password?
                  </Link>
                </div>
              </div>

              {/* ✅ FIXED: type="submit", shows loading state */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-[44px] rounded-[10px] bg-[#08B63E] text-white font-bold text-sm hover:bg-green-700 transition disabled:opacity-60"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Logging in…
                  </span>
                ) : "Login"}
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
        <span className="text-sm text-[#344054]">New to Rentora?</span>
        <Link to="/register" className="text-[#08B63E] font-semibold ml-1.5 text-sm">
          Create an account
        </Link>
      </footer>
    </div>
  );
}