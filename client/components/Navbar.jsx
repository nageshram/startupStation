import { Menu, Framer, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const mobileMenuRef = useRef(null);
  const location = useLocation();

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    closeMenu();
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e?.target)) {
        closeMenu();
      }
    };
    if (menuOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  return (
    <nav className="w-full bg-white/90 backdrop-blur-md border-b border-gray-200/80 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="w-9 h-9 bg-gradient-to-br from-pink-600 to-violet-600 text-white rounded-xl flex items-center justify-center shadow-sm">
              <Framer className="w-5 h-5" />
            </span>
            <span className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">
              Startup Stn.
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map((link) => {
              const active = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`text-sm font-semibold transition-colors ${
                    active ? "text-violet-700" : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              to="/login"
              className="text-sm font-semibold text-gray-700 hover:text-pink-600 transition-colors"
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="text-sm font-semibold bg-gradient-to-r from-pink-600 to-violet-600 text-white px-4 py-2 rounded-full shadow-sm hover:opacity-95 transition"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile Menu */}
          <div className="md:hidden relative" ref={mobileMenuRef}>
            <button
              onClick={() => setMenuOpen((prev) => !prev)}
              className="text-gray-700 p-2 rounded-lg hover:bg-gray-100 transition"
              aria-label="Toggle Menu"
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            {menuOpen && (
              <div className="absolute top-14 right-0 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 p-3 z-50 fade-in">
                <div className="flex flex-col space-y-1">
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={closeMenu}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                        location.pathname === link.to
                          ? "bg-violet-50 text-violet-700"
                          : "text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {link.label}
                    </Link>
                  ))}
                  <hr className="my-1 border-gray-100" />
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="px-3 py-2 rounded-lg text-sm font-medium text-pink-600 hover:bg-pink-50"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={closeMenu}
                    className="px-3 py-2 rounded-lg text-sm font-semibold text-center bg-gradient-to-r from-pink-600 to-violet-600 text-white"
                  >
                    Get Started
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
