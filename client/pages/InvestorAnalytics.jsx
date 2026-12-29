import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useCachedQuery } from '../utils/dataCache.js';
import { useUser } from './UserContext.jsx';
import { AnalyticsSkeleton } from '../components/Skeletons.jsx';

const COLORS = ['#8b5cf6', '#ec4899', '#10b981', '#f59e0b'];

const InvestorAnalytics = () => {
  const { user } = useUser();
  const [selectedStartup, setSelectedStartup] = useState(null);

  const { data: startups = [], isInitialLoading: startupsLoading } = useCachedQuery(
    user?.designation === 'Investor' ? `analytics:investor-startups:${user._id}` : null,
    '/api/analytics/investor-startups',
    {
      enabled: Boolean(user?.designation === 'Investor'),
      ttl: 60 * 1000,
      initialData: [],
    }
  );

  useEffect(() => {
    if (!selectedStartup && Array.isArray(startups) && startups.length > 0) {
      setSelectedStartup(startups[0]._id);
    }
  }, [startups, selectedStartup]);

  const { data: analytics, isInitialLoading: analyticsLoading } = useCachedQuery(
    selectedStartup ? `analytics:startup:${selectedStartup}` : null,
    `/api/analytics/startup/${selectedStartup}`,
    {
      enabled: Boolean(user?.designation === 'Investor' && selectedStartup),
      ttl: 60 * 1000,
    }
  );

  if (user && user.designation !== 'Investor') {
    return (
      <div className="p-6 bg-white rounded-2xl border border-red-100 text-red-600 text-center font-medium">
        Unauthorized access
      </div>
    );
  }

  if (startupsLoading || (selectedStartup && analyticsLoading && !analytics)) {
    return <AnalyticsSkeleton />;
  }

  if (!Array.isArray(startups) || startups.length === 0) {
    return (
      <div className="p-8 bg-white rounded-2xl border border-gray-100 text-center text-gray-500 text-sm">
        No analytics yet — invest in a startup to track its progress here.
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-6 space-y-5 bg-white shadow-sm border border-gray-100 rounded-2xl fade-in">
      <h2 className="text-2xl font-bold text-gray-900">Portfolio Analytics</h2>

      <div className="flex gap-2 flex-wrap">
        {startups.map((s) => (
          <button
            key={s._id}
            onClick={() => setSelectedStartup(s._id)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
              s._id === selectedStartup
                ? 'bg-gradient-to-r from-pink-600 to-violet-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      {analytics ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-50 border border-gray-100 p-5 rounded-2xl">
            <h3 className="font-semibold text-gray-800 mb-3">
              Task Status Overview
            </h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={analytics.taskStats || []}>
                <XAxis dataKey="status" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-slate-50 border border-gray-100 p-5 rounded-2xl">
            <h3 className="font-semibold text-gray-800 mb-3">Team Composition</h3>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={analytics.roleStats || []}
                  dataKey="count"
                  nameKey="roleName"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  label
                >
                  {(analytics.roleStats || []).map((entry, index) => (
                    <Cell
                      key={entry.roleName || index}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <AnalyticsSkeleton />
      )}
    </div>
  );
};

export default InvestorAnalytics;
