import { useState, useMemo } from 'react';
import { authFetch } from '../utils/authFetch.js';
import { useCachedQuery, invalidateCache } from '../utils/dataCache.js';
import { Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { useUser } from './UserContext.jsx';
import { UserGridSkeleton } from '../components/Skeletons.jsx';
import SmartImage from '../components/SmartImage.jsx';
// updated version
const PAGE_SIZE = 6;

const AllStartups = () => {
  const { user } = useUser();
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const {
    data: startups = [],
    isInitialLoading,
    mutate,
  } = useCachedQuery('admin:startups', '/api/startup', {
    enabled: Boolean(user?.designation === 'Admin'),
    ttl: 60 * 1000,
    initialData: [],
  });

  const filteredStartups = useMemo(() => {
    const list = Array.isArray(startups) ? startups : [];
    if (!statusFilter) return list;
    return list.filter((s) => s.status === statusFilter);
  }, [startups, statusFilter]);

  const totalPages = Math.ceil(filteredStartups.length / PAGE_SIZE);
  const paginatedStartups = filteredStartups.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleDelete = async (startupId) => {
    if (!window.confirm('Are you sure you want to delete this startup?')) return;
    const prev = startups;
    mutate((list) => (Array.isArray(list) ? list.filter((s) => s._id !== startupId) : []));
    try {
      const res = await authFetch(`/api/startup/${startupId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      invalidateCache('startups:');
      toast.success('Startup deleted');
    } catch {
      mutate(prev);
      toast.error('Delete failed');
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
        <h2 className="text-2xl font-bold text-gray-900">All Startups</h2>
        <select
          className="border text-sm rounded-xl px-3 py-2 text-gray-700 bg-white border-gray-200"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="on-hold">On Hold</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {isInitialLoading ? (
        <UserGridSkeleton count={6} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedStartups.map((startup) => (
            <div
              key={startup._id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col"
            >
              <SmartImage
                src={startup.photo}
                folder="startup_pics"
                transform="w-500,h-260,c-at_max,f-auto,q-80"
                alt={startup.name}
                className="w-full h-36 object-cover"
                wrapperClassName="w-full h-36 block"
              />
              <div className="p-4 flex-1 flex flex-col space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-gray-900 truncate">
                    {startup.name}
                  </h3>
                  <button
                    onClick={() => handleDelete(startup._id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                    title="Delete startup"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-xs text-gray-600 line-clamp-2 flex-1">
                  {startup.desc}
                </p>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-gray-100">
                  <span className="text-gray-500 truncate">
                    Founder: {startup.founderId?.name}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold capitalize">
                    {startup.status}
                  </span>
                </div>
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
              onClick={() => setCurrentPage(i + 1)}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-xl border transition cursor-pointer ${currentPage === i + 1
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

export default AllStartups;
