import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useCachedQuery } from '../utils/dataCache.js';
import { useUser } from './UserContext.jsx';
import { AnalyticsSkeleton } from '../components/Skeletons.jsx';

const COLORS = ['#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#3b82f6'];

const FounderAnalytics = () => {
  const { user } = useUser();
  const startupId = user?.startupId?._id;

  const { data: analytics, isInitialLoading } = useCachedQuery(
    startupId ? `analytics:startup:${startupId}` : null,
    `/api/analytics/startup/${startupId}`,
    {
      enabled: Boolean(user?.designation === 'Founder' && startupId),
      ttl: 60 * 1000,
    }
  );

  if (user && user.designation !== 'Founder') {
    return (
      <div className="p-6 bg-white rounded-2xl border border-red-100 text-red-600 text-center font-medium">
        Unauthorized access
      </div>
    );
  }

  if (isInitialLoading && startupId) return <AnalyticsSkeleton />;

  if (!analytics) {
    return (
      <div className="p-8 bg-white rounded-2xl border border-gray-100 text-center text-gray-500 text-sm">
        Create your startup first to unlock analytics.
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-6 w-full bg-white shadow-sm border border-gray-100 rounded-2xl fade-in">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Startup Analytics</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-50 p-5 rounded-2xl border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-3">Task Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={analytics.taskStats || []}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="50%"
                outerRadius={95}
                label
              >
                {(analytics.taskStats || []).map((entry, index) => (
                  <Cell key={entry.status || index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-50 p-5 rounded-2xl border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-3">Team Role Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.roleStats || []}>
              <XAxis dataKey="roleName" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default FounderAnalytics;
