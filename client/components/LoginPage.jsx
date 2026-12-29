import { Link, useNavigate } from "react-router-dom";
import { Framer, Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import { sanitizeInput } from "../utils/sanitizeInput";
import { clearAllCache, setCachedData } from "../utils/dataCache";
import { trackBackendRequest } from "../utils/backendStatus";

const BASE_URL = import.meta.env.VITE_API_URL;

export const LoginPage = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setError("");
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "password" ? value : sanitizeInput(value),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    try {
      setSubmitting(true);
      setError("");
      const res = await trackBackendRequest(() =>
        fetch(`${BASE_URL}/api/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(formData),
        })
      );

      if (res.status === 401) {
        setError("Invalid email or password. Please try again.");
      } else if (!res.ok) {
        toast.error("Something went wrong. Please try again later.");
      } else {
        clearAllCache();
        setCachedData("auth:status", true, { persist: true });
        toast.success("Welcome back!");
        navigate("/home", { replace: true });
      }
    } catch {
      toast.error("Network error. Please try again later.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="login w-full min-h-screen flex items-center justify-center px-4 py-12 font-sans">
      {/* Subtle decorative orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 -left-24 w-72 h-72 rounded-full bg-fuchsia-500/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/25 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-md fade-in">
        {/* Brand header */}
        <div className="text-center mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-white text-3xl font-extrabold tracking-tight hover:opacity-90 transition"
          >
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-violet-600 flex items-center justify-center shadow-lg shadow-pink-500/30">
              <Framer className="w-6 h-6 text-white" />
            </span>
            <span>Startup Stn.</span>
          </Link>
          <p className="mt-3 text-violet-200/90 text-sm sm:text-base">
            Sign in to connect with founders, developers &amp; investors
          </p>
        </div>

        {/* Glass card */}
        <div className="bg-white/95 backdrop-blur-xl border border-white/30 shadow-2xl shadow-black/40 rounded-2xl p-6 sm:p-8">
          <h1 className="text-xl font-bold text-gray-900 mb-1">Welcome back</h1>
          <p className="text-sm text-gray-500 mb-6">
            Enter your credentials to access your workspace
          </p>

          {error && (
            <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                  className="w-full pl-10 pr-3.5 py-2.5 border border-gray-300 rounded-xl text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500/40 focus:border-pink-500 transition"
                  placeholder="user@example.com"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <Link
                  to="/reset-password"
                  className="text-xs font-medium text-violet-600 hover:text-pink-600 transition"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  autoComplete="current-password"
                  className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-xl text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500/40 focus:border-pink-500 transition"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 transition"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-pink-600 to-violet-600 hover:from-pink-700 hover:to-violet-700 text-white font-semibold rounded-xl shadow-lg shadow-pink-600/25 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>{submitting ? "Signing in..." : "Sign In"}</span>
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            New to Startup Station?{" "}
            <Link
              to="/signup"
              className="font-semibold text-pink-600 hover:text-violet-700 transition"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
};
