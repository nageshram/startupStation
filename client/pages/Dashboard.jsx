import { useEffect, useState } from "react";
import notificationSocket from "../utils/socket.js";
import { useCachedQuery } from "../utils/dataCache.js";
import Navbar1 from "../components/Navbar1.jsx";
import Sidebar from "../components/Sidebar.jsx";
import { Outlet, useLocation } from "react-router-dom";
import { useUser } from "./UserContext.jsx";
import { X } from "lucide-react";

const Dashboard = () => {
  const [errors, setErrors] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useUser();
  const location = useLocation();

  const {
    data: notifications = [],
    mutate: setNotifications,
  } = useCachedQuery("notifications:me", "/api/notifications", {
    enabled: Boolean(user),
    ttl: 30 * 1000,
    initialData: [],
  });

  useEffect(() => {
    if (!user?._id) return;
    notificationSocket.emit("join-user", user._id);

    const handleNotification = (notification) => {
      setNotifications((prev) => [
        notification,
        ...(Array.isArray(prev) ? prev : []),
      ]);
    };

    notificationSocket.on("new-notification", handleNotification);
    return () => {
      notificationSocket.off("new-notification", handleNotification);
    };
  }, [user?._id, setNotifications]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  return (
    <section className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar1
        user={user}
        setErrors={setErrors}
        notifications={Array.isArray(notifications) ? notifications : []}
        setNotifications={setNotifications}
        toggleSidebar={() => setSidebarOpen((prev) => !prev)}
      />

      {errors && (
        <div className="mx-4 mt-3 px-4 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center justify-between">
          <span>{errors}</span>
          <button
            onClick={() => setErrors("")}
            className="font-bold cursor-pointer"
          >
            &times;
          </button>
        </div>
      )}

      <div className="flex flex-1 min-h-0 relative">
        {/* Sidebar */}
        <div
          className={`fixed inset-y-0 left-0 w-64 z-50 transform transition-transform duration-300 ease-in-out
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
            sm:translate-x-0 sm:sticky sm:top-[57px] sm:h-[calc(100vh-57px)] sm:w-64 sm:shrink-0
            max-sm:bg-slate-900 flex flex-col`}
        >
          {/* Close Button (mobile only) */}
          <div className="sm:hidden flex justify-between items-center px-5 py-4 border-b border-slate-700">
            <span className="font-bold text-lg text-white">Startup Stn.</span>
            <button
              onClick={() => setSidebarOpen(false)}
              className="text-slate-300 hover:text-white p-1 rounded-lg cursor-pointer"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            <Sidebar user={user} />
          </div>
        </div>

        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px] z-40 sm:hidden transition-opacity"
          />
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-3 sm:p-5 lg:p-6 overflow-x-hidden">
          <div className="max-w-6xl mx-auto w-full fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </section>
  );
};

export default Dashboard;
