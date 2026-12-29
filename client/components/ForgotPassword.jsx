import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Framer, ArrowLeft } from "lucide-react";
import { toast } from "react-toastify";
import { trackBackendRequest } from "../utils/backendStatus";

const BASE_URL = import.meta.env.VITE_API_URL;

export const ForgotPassword = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [timer, setTimer] = useState(600);
  const timerRef = useRef(null);
  const navigate = useNavigate();
  const passwordRef = useRef(null);

  const handlePassword = () => {
    const pass = (passwordRef.current?.value || "").trim();
    const pattern = /(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}/;
    if (!pattern.test(pass)) {
      setError(
        "Password must contain at least 8 characters, including 1 uppercase, 1 lowercase letter, and 1 number."
      );
      return false;
    }
    setError("");
    return true;
  };

  const sendOtp = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);

    try {
      const res = await trackBackendRequest(() =>
        fetch(`${BASE_URL}/api/auth/send-otp`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        })
      );

      const data = await res.json();
      if (res.ok) {
        toast.success("OTP sent to your email!");
        setStep(2);
        setTimer(600);
      } else {
        setError(data.message || "Failed to send OTP");
      }
    } catch {
      setError("Server error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    if (!handlePassword()) return;
    setSubmitting(true);

    try {
      const res = await trackBackendRequest(() =>
        fetch(`${BASE_URL}/api/auth/reset-password-otp`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp, newPassword: password }),
        })
      );

      const data = await res.json();
      if (res.ok) {
        toast.success("Password reset successful!");
        setStep(1);
        setEmail("");
        setOtp("");
        setPassword("");
        navigate("/login");
      } else {
        setError(data.message || "Reset failed");
      }
    } catch {
      setError("Server error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (step === 2 && timer > 0) {
      timerRef.current = setTimeout(() => setTimer((prev) => prev - 1), 1000);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [step, timer]);

  const formatTime = (seconds) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <section className="login min-h-screen flex flex-col items-center justify-center px-4 py-12 font-sans">
      <div className="relative z-10 w-full max-w-md fade-in">
        <div className="text-center mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-white text-2xl sm:text-3xl font-extrabold tracking-tight"
          >
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-500 to-violet-600 flex items-center justify-center shadow-lg">
              <Framer className="w-5 h-5" />
            </span>
            <span>Startup Stn.</span>
          </Link>
        </div>

        <div className="bg-white/95 backdrop-blur-xl border border-white/30 shadow-2xl shadow-black/40 rounded-2xl p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {step === 1 ? "Reset your password" : "Enter OTP & new password"}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {step === 1
                ? "We'll email you a 6-digit verification code."
                : `Code sent to ${email} (${formatTime(timer)} left)`}
            </p>
          </div>

          {error && (
            <div className="px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={sendOtp} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 mt-1 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/40 focus:border-pink-500"
                  placeholder="user@example.com"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-gradient-to-r from-pink-600 to-violet-600 hover:from-pink-700 hover:to-violet-700 text-white font-semibold rounded-xl shadow-lg transition disabled:opacity-70 cursor-pointer"
              >
                {submitting ? "Sending OTP..." : "Send OTP"}
              </button>
            </form>
          ) : (
            <form onSubmit={resetPassword} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">
                  6-digit OTP
                </label>
                <input
                  type="text"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full px-3.5 py-2.5 mt-1 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/40 focus:border-pink-500"
                  placeholder="Enter OTP"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  New password
                </label>
                <input
                  type="password"
                  required
                  ref={passwordRef}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 mt-1 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/40 focus:border-pink-500"
                  placeholder="New password"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-gradient-to-r from-pink-600 to-violet-600 hover:from-pink-700 hover:to-violet-700 text-white font-semibold rounded-xl shadow-lg transition disabled:opacity-70 cursor-pointer"
              >
                {submitting ? "Resetting..." : "Reset Password"}
              </button>
            </form>
          )}

          <div className="pt-2 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-violet-600 hover:text-pink-600 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
