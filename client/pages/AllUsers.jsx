import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { authFetch } from '../utils/authFetch.js';
import { useCachedQuery } from '../utils/dataCache.js';
import { toast } from 'react-toastify';
import { useUser } from './UserContext.jsx';
import { UserGridSkeleton } from '../components/Skeletons.jsx';
import SmartImage from '../components/SmartImage.jsx';

const AllUsers = () => {
  const { user } = useUser();
  const [page, setPage] = useState(1);
  const [designationFilter, setDesignationFilter] = useState('');

  const queryUrl = `/api/users/all?page=${page}&limit=6${
    designationFilter ? `&designation=${designationFilter}` : ''
  }`;

  const { data, isInitialLoading, mutate } = useCachedQuery(
    `admin:users:${page}:${designationFilter}`,
    queryUrl,
    {
      enabled: Boolean(user?.designation === 'Admin'),
      ttl: 60 * 1000,
    }
  );

  const users = data?.users || [];
  const totalPages = data?.pages || 1;

  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    const prevData = data;
    mutate((prev) =>
      prev
        ? { ...prev, users: (prev.users || []).filter((u) => u._id !== userId) }
        : prev
    );
    const res = await authFetch(`/api/users/${userId}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('User deleted');
    } else {
      mutate(prevData);
      toast.error('Failed to delete user');
    }
  };

  if (user && user.designation !== 'Admin') {
    return (
      <div className="p-6 bg-white rounded-2xl border border-red-100 text-red-600 text-center font-medium">
        Access Denied
      </div>
    );
  }

  return (
    <div className="space-y-5 fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">All Users</h1>
        <select
          className="border border-gray-200 bg-white px-3 py-2 rounded-xl text-sm text-gray-700"
          value={designationFilter}
          onChange={(e) => {
            setDesignationFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Designations</option>
          <option value="Dev">Dev</option>
          <option value="Founder">Founder</option>
          <option value="Investor">Investor</option>
          <option value="Admin">Admin</option>
        </select>
      </div>

      {isInitialLoading ? (
        <UserGridSkeleton count={6} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.map((u) => (
            <div
              key={u._id}
              className="border border-gray-100 rounded-2xl shadow-sm p-4 bg-white space-y-2.5"
            >
              <div className="flex items-center gap-3">
                <SmartImage
                  src={u.photo}
                  folder="profile_pics"
                  transform="w-80,h-80,fo-face,c-maintain_ratio,f-auto,q-80"
                  alt={u.name}
                  className="w-11 h-11 rounded-full object-cover"
                  wrapperClassName="w-11 h-11 rounded-full shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-900 text-sm truncate">{u.name}</p>
                  <p className="text-xs text-pink-600 truncate">@{u.username}</p>
                </div>
                {u.designation !== 'Admin' && (
                  <button
                    onClick={() => handleDelete(u._id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                    title="Delete user"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="text-xs text-gray-600 space-y-1 pt-2 border-t border-gray-100">
                <p className="truncate">
                  <span className="font-medium text-gray-700">Email:</span> {u.email}
                </p>
                <p>
                  <span className="font-medium text-gray-700">Phone:</span> {u.phno}
                </p>
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-700 font-semibold">
                  {u.designation}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center pt-4 gap-2 flex-wrap">
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i + 1}
              onClick={() => setPage(i + 1)}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-xl border transition cursor-pointer ${
                page === i + 1
                  ? 'bg-gradient-to-r from-pink-600 to-violet-600 text-white border-transparent'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default AllUsers;
