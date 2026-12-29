import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { useCachedQuery } from "../utils/dataCache";
import { trackBackendRequest } from "../utils/backendStatus";
import SmartImage from "./SmartImage";
import { FeaturedStartupsSkeleton } from "./Skeletons";

const BASE_URL = import.meta.env.VITE_API_URL;

export const FeaturedStartups = () => {
  const { data: startups = [], isInitialLoading } = useCachedQuery(
    "startups:public",
    async () => {
      const res = await trackBackendRequest(() => fetch(`${BASE_URL}/api/startup`));
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    },
    { ttl: 3 * 60 * 1000, useAuth: false, initialData: [] }
  );

  const limitedStartups = startups.slice(0, 6);

  return (
    <section id="startups" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-100 text-violet-700 text-xs font-semibold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Community Showcase
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            Featured Startups
          </h2>
          <p className="text-base md:text-lg text-gray-600">
            Discover innovative ventures actively hiring talent and raising capital on Startup Station.
          </p>
        </div>

        {isInitialLoading ? (
          <FeaturedStartupsSkeleton count={6} />
        ) : limitedStartups.length === 0 ? (
          <div className="text-center py-12 px-6 rounded-2xl border border-dashed border-gray-200 bg-gray-50 max-w-xl mx-auto">
            <p className="text-gray-600 font-medium mb-2">
              Be the first to showcase your venture
            </p>
            <p className="text-sm text-gray-500 mb-5">
              Sign up as a Founder to launch your startup profile, build your team, and connect with investors.
            </p>
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-pink-600 to-violet-600 text-white text-sm font-semibold hover:opacity-95 transition"
            >
              Launch Your Startup <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 fade-in">
            {limitedStartups.map((startup) => (
              <div
                key={startup._id}
                className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 overflow-hidden border border-gray-100 flex flex-col"
              >
                <div className="w-full h-48 overflow-hidden bg-violet-50">
                  <SmartImage
                    src={startup.photo}
                    folder="startup_pics"
                    transform="w-700,h-420,c-at_max,f-auto,q-80"
                    alt={startup.name}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
                    wrapperClassName="w-full h-48 block"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="text-xl font-bold text-gray-900 line-clamp-1">
                      {startup.name}
                    </h3>
                    <span className="shrink-0 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 capitalize">
                      {startup.status || "active"}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-5 line-clamp-3 flex-1">
                    {startup.desc}
                  </p>
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <span className="bg-violet-50 text-violet-700 px-3 py-1 rounded-full text-xs font-medium">
                      {startup.openedRoles?.length
                        ? `${startup.openedRoles.length} open role${startup.openedRoles.length > 1 ? "s" : ""}`
                        : "Community Venture"}
                    </span>
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-1 text-sm font-semibold text-pink-600 hover:text-violet-700 transition"
                    >
                      Learn more <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
