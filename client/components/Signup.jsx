import { Framer } from "lucide-react";
import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { sanitizeInput } from "../utils/sanitizeInput";
import { clearAllCache, setCachedData } from "../utils/dataCache";
import { trackBackendRequest } from "../utils/backendStatus";

const BASE_URL = import.meta.env.VITE_API_URL;

export const SignupPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    phno: "",
    aadhar: "",
    designation: "",
    address: "",
  });

  const [errors, setErrors] = useState({});
  const [usernameStatus, setUsernameStatus] = useState("");
  const [emailStatus, setEmailStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const passwordRef = useRef(null);

  const validate = () => {
    const newErrors = {};

    if (!/^[a-z0-9._]+$/.test(formData.username)) {
      newErrors.username =
        "Use only lowercase letters, numbers, dots, or underscores.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!/^\d{10}$/.test(formData.phno)) {
      newErrors.phno = "Phone number must be 10 digits.";
    }

    if (!/^\d{12}$/.test(formData.aadhar)) {
      newErrors.aadhar = "Aadhar must be 12 digits.";
    }

    if (!/(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}/.test(formData.password)) {
      newErrors.password =
        "Min 8 chars with 1 uppercase, 1 lowercase, and 1 number.";
    }

    if (!formData.designation) {
      newErrors.designation = "Please select a role.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!validate()) {
      toast.error("Please fix form errors.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await trackBackendRequest(() =>
        fetch(`${BASE_URL}/api/auth/signup`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(formData),
        })
      );

      if (res.status === 409) {
        toast.error("Username or email already exists.");
      } else if (!res.ok) {
        toast.error("Signup failed. Please try again.");
      } else {
        clearAllCache();
        setCachedData("auth:status", true, { persist: true });
        toast.success("Account created successfully!");
        navigate("/home", { replace: true });
      }
    } catch {
      toast.error("Server error. Please try again later.");
    } finally {
      setSubmitting(false);
    }
  };

  const checkUsername = async () => {
    const username = sanitizeInput(formData.username.trim());
    if (!username) return;
    try {
      const res = await fetch(`${BASE_URL}/api/users/check-username`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });
      const data = await res.json();
      setUsernameStatus(data.available ? "Available" : "Already taken");
    } catch {
      setUsernameStatus("");
    }
  };

  const checkEmail = async () => {
    const email = sanitizeInput(formData.email.trim());
    if (!email) return;
    try {
      const res = await fetch(`${BASE_URL}/api/users/check-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setEmailStatus(data.available ? "Available" : "Already exists");
    } catch {
      setEmailStatus("");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "password" ? value : sanitizeInput(value),
    }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  return (
    <section className="login1 w-full min-h-screen flex justify-center items-center py-10 px-4 font-sans">
      <div className="relative z-10 w-full max-w-3xl bg-white/95 backdrop-blur-xl p-6 sm:p-8 border border-white/30 rounded-2xl shadow-2xl shadow-black/40 fade-in">
        <div className="text-center mb-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2.5 text-2xl sm:text-3xl font-extrabold text-gray-900 mb-2"
          >
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-500 to-violet-600 flex items-center justify-center text-white shadow-md">
              <Framer className="w-5 h-5" />
            </span>
            <span>Startup Stn.</span>
          </Link>
          <p className="text-gray-500 text-sm sm:text-base">
            Create your account to launch, join, or invest in startups
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { label: "Full Name", name: "name", type: "text", placeholder: "Jane Doe" },
            { label: "Username", name: "username", type: "text", placeholder: "janedoe", note: usernameStatus, onBlur: checkUsername },
            { label: "Email", name: "email", type: "email", placeholder: "jane@startup.com", note: emailStatus, onBlur: checkEmail },
            { label: "Phone (10 digits)", name: "phno", type: "text", placeholder: "9876543210" },
            { label: "Password", name: "password", type: "password", placeholder: "Strong password", ref: passwordRef },
            { label: "City / Address", name: "address", type: "text", placeholder: "Bengaluru, India" },
            { label: "Aadhar Number (12 digits)", name: "aadhar", type: "text", placeholder: "123456789012" },
          ].map(({ label, name, type, note, onBlur, ref, placeholder }) => (
            <div key={name}>
              <label className="block text-sm font-medium text-gray-700">
                {label}
                <input
                  type={type}
                  name={name}
                  ref={ref}
                  required
                  placeholder={placeholder}
                  value={formData[name]}
                  onChange={handleChange}
                  onBlur={onBlur}
                  className={`mt-1 block w-full px-3.5 py-2.5 border rounded-xl text-gray-900 placeholder:text-gray-400 ${
                    errors[name] ? "border-red-400" : "border-gray-300"
                  } focus:outline-none focus:ring-2 focus:ring-pink-500/40 focus:border-pink-500 transition`}
                />
                {note && (
                  <p
                    className={`text-xs font-medium mt-1 ${
                      note === "Available" ? "text-emerald-600" : "text-red-500"
                    }`}
                  >
                    {note}
                  </p>
                )}
                {errors[name] && (
                  <p className="text-xs text-red-500 mt-1">{errors[name]}</p>
                )}
              </label>
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Designation
              <select
                name="designation"
                value={formData.designation}
                onChange={handleChange}
                className={`mt-1 block w-full px-3.5 py-2.5 border rounded-xl text-gray-900 bg-white ${
                  errors.designation ? "border-red-400" : "border-gray-300"
                } focus:outline-none focus:ring-2 focus:ring-pink-500/40 focus:border-pink-500 transition`}
              >
                <option value="">Select a role</option>
                <option value="Dev">Developer / Talent</option>
                <option value="Founder">Founder</option>
                <option value="Investor">Investor</option>
              </select>
              {errors.designation && (
                <p className="text-xs text-red-500 mt-1">{errors.designation}</p>
              )}
            </label>
          </div>

          <div className="col-span-full pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gradient-to-r from-pink-600 to-violet-600 hover:from-pink-700 hover:to-violet-700 text-white font-semibold py-2.5 px-4 rounded-xl shadow-lg shadow-pink-600/20 transition-all duration-200 disabled:opacity-70 cursor-pointer"
            >
              {submitting ? "Creating account..." : "Create Account"}
            </button>
          </div>
        </form>

        <p className="mt-5 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-pink-600 hover:text-violet-700 transition">
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
};
