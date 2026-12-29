import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Bell, LogOut, Menu, Framer } from 'lucide-react';
import { authFetch } from '../utils/authFetch';
import { clearAllCache } from '../utils/dataCache';
import SmartImage from './SmartImage';

const BASE_URL = import.meta.env.VITE_API_URL;

const Navbar = ({ user, notifications = [], setErrors, setNotifications, toggleSidebar }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  const unreadCount = notifications.filter((n) => !n.seen).length;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch(`${BASE_URL}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
      clearAllCache();
      navigate('/login', { replace: true });
    } catch {
      setErrors?.('Logout failed');
    }
  };

  const markAllAsSeen = async () => {
    try {
      setNotifications?.((prev) =>
        Array.isArray(prev) ? prev.map((n) => ({ ...n, seen: true })) : []
      );
      await authFetch('/api/notifications/seen', { method: 'PUT' });
    } catch {
      setErrors?.('Failed to mark notifications as seen');
    }
  };

  const clearNotifications = async () => {
    try {
      const res = await authFetch('/api/notifications/clear', { method: 'DELETE' });
      if (res.ok) {
        setNotifications?.([]);
      }
    } catch {
      setErrors?.('Failed to clear notifications');
    }
  };

  useEffect(() => {
    if (dropdownOpen && unreadCount > 0) {
      const timer = setTimeout(() => {
        markAllAsSeen();
        clearNotifications();
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [dropdownOpen, unreadCount]);

  return (
    <header className="sticky top-0 z-30 flex justify-between items-center px-4 sm:px-6 py-2.5 bg-white/95 backdrop-blur-md border-b border-gray-200/80 shadow-xs">
      <div className="flex items-center gap-3">
        {currentPath.includes('dashboard') && (
          <button
            onClick={toggleSidebar}
            className="sm:hidden text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 transition cursor-pointer"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <button
          type="button"
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => navigate('/')}
        >
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-600 to-violet-600 flex items-center justify-center text-white shadow-sm">
            <Framer className="w-4 h-4" />
          </span>
          <span className="text-gray-900 font-extrabold text-lg sm:text-xl tracking-tight">
            Startup Stn.
          </span>
        </button>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Notifications */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="relative p-2 rounded-full hover:bg-gray-100 transition cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5 text-gray-700 hover:text-pink-600 transition" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 text-[10px] font-bold bg-pink-600 text-white rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white shadow-xl border border-gray-100 rounded-2xl p-3 z-50 fade-in">
              <div className="flex items-center justify-between mb-2 px-1">
                <h4 className="font-bold text-gray-800 text-sm">Notifications</h4>
                {unreadCount > 0 && (
                  <button
                    onClick={() => {
                      markAllAsSeen();
                      clearNotifications();
                    }}
                    className="text-xs text-violet-600 hover:text-pink-600 font-medium cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto space-y-1.5">
                {notifications.filter((n) => !n.seen).length > 0 ? (
                  notifications
                    .filter((n) => !n.seen)
                    .map((note, idx) => (
                      <div
                        key={note._id || idx}
                        className="text-xs sm:text-sm text-gray-700 bg-violet-50/60 border border-violet-100 rounded-xl px-3 py-2"
                      >
                        {note.message}
                      </div>
                    ))
                ) : (
                  <p className="text-gray-400 italic text-sm py-4 text-center">
                    You&apos;re all caught up!
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Navigation pill */}
        <button
          onClick={() => navigate(currentPath === '/home' ? '/dashboard' : '/home')}
          className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full border border-gray-200 hover:border-pink-300 hover:bg-pink-50/50 transition cursor-pointer"
        >
          <SmartImage
            src={user?.photo}
            folder="profile_pics"
            transform="w-80,h-80,fo-face,c-maintain_ratio,f-auto,q-80"
            alt={user?.name || 'User'}
            className="w-7 h-7 rounded-full object-cover"
            wrapperClassName="w-7 h-7 rounded-full shrink-0"
          />
          <span className="hidden sm:inline text-sm font-semibold text-gray-700">
            {currentPath === '/home' ? 'Dashboard' : 'Home'}
          </span>
        </button>

        <button
          onClick={handleLogout}
          className="p-2 rounded-full text-gray-500 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
          title="Logout"
          aria-label="Logout"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
