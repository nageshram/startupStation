import { useState } from 'react';
import { authFetch } from '../utils/authFetch.js';
import { useCachedQuery } from '../utils/dataCache.js';
import { toast } from 'react-toastify';
import { useUser } from '../pages/UserContext.jsx';
import { RequestListSkeleton } from '../components/Skeletons.jsx';

const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  completed: 'bg-blue-50 text-blue-700 border-blue-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
};

const Requests = () => {
  const { user, refreshUser } = useUser();
  const [filter, setFilter] = useState('all');

  const {
    data = { sent: [], received: [] },
    isInitialLoading,
    mutate,
  } = useCachedQuery('requests:me', '/api/requests', {
    ttl: 30 * 1000,
    initialData: { sent: [], received: [] },
  });

  const sent = data?.sent || [];
  const received = data?.received || [];

  const updateReceivedStatus = (reqId, status) => {
    mutate((prev) => ({
      ...(prev || { sent: [], received: [] }),
      received: (prev?.received || []).map((r) =>
        r._id === reqId ? { ...r, status } : r
      ),
    }));
  };

  const deleteReq = async (reqId) => {
    const previous = data;
    mutate((prev) => ({
      ...(prev || { sent: [], received: [] }),
      sent: (prev?.sent || []).filter((r) => r._id !== reqId),
    }));
    const response = await authFetch(`/api/requests/${reqId}`, { method: 'DELETE' });
    if (response.ok) {
      toast.success('Request deleted');
    } else {
      mutate(previous);
      toast.error('Failed to delete request');
    }
  };

  const acceptReq = async (reqId) => {
    updateReceivedStatus(reqId, 'accepted');
    const response = await authFetch(`/api/requests/${reqId}/accept`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!response.ok) {
      updateReceivedStatus(reqId, 'pending');
      return;
    }
    await refreshUser();
    toast.success('Request accepted!');
  };

  const acceptResignReq = async (reqId) => {
    updateReceivedStatus(reqId, 'accepted');
    const response = await authFetch(`/api/requests/accept/resign/${reqId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!response.ok) {
      updateReceivedStatus(reqId, 'pending');
      return;
    }
    await refreshUser();
    toast.success('Resignation accepted');
  };

  const confirmJobProposal = async (reqId) => {
    const response = await authFetch(`/api/requests/${reqId}/confirm/job-proposal`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
    });
    const resData = await response.json();
    if (!response.ok) {
      toast.error(resData.msg || 'Failed to confirm job proposal');
      return;
    }
    updateReceivedStatus(reqId, 'completed');
    await refreshUser();
    toast.success('Job proposal confirmed!');
  };

  const confirmInvestProposal = async (reqId) => {
    const response = await authFetch(`/api/requests/${reqId}/confirm/invest-proposal`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
    });
    if (response.ok) {
      updateReceivedStatus(reqId, 'completed');
      await refreshUser();
      toast.success('Investment proposal confirmed!');
    }
  };

  const rejectRequest = async (id) => {
    updateReceivedStatus(id, 'rejected');
    const res = await authFetch(`/api/requests/reject/${id}`, { method: 'PUT' });
    if (!res.ok) {
      updateReceivedStatus(id, 'pending');
      toast.error('Failed to reject request');
      return;
    }
    toast.success('Request rejected');
  };

  const filteredReceived =
    filter === 'all' ? received : received.filter((r) => r.status === filter);

  if (isInitialLoading) return <RequestListSkeleton />;

  return (
    <div className="p-5 sm:p-6 w-full bg-white shadow-sm border border-gray-100 rounded-2xl fade-in">
      <h1 className="text-2xl font-bold text-gray-900 mb-5">Manage Requests</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sent Requests */}
        <div className="bg-slate-50/70 rounded-xl border border-gray-100 p-4 space-y-3">
          <h2 className="text-base font-bold text-gray-800">My Sent Requests</h2>
          {sent.length > 0 ? (
            sent.map((request) => (
              <div
                key={request._id}
                className="border border-gray-100 rounded-xl p-4 bg-white shadow-xs space-y-1.5 text-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-gray-900 truncate">
                    {request.startupId?.name || 'Startup'}
                  </p>
                  <span
                    className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border capitalize shrink-0 ${
                      STATUS_STYLES[request.status] || 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {request.status}
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  To <span className="text-pink-600 font-medium">@{request.receiver?.username}</span>
                  {request.rolename ? ` • Role: ${request.rolename}` : ''}
                </p>
                {request.desc && (
                  <p className="text-xs text-gray-600 pt-1">{request.desc}</p>
                )}
                {request.status !== 'completed' && request.status !== 'accepted' && (
                  <button
                    className="text-xs font-semibold text-red-500 hover:text-red-700 pt-2 cursor-pointer"
                    onClick={() => deleteReq(request._id)}
                  >
                    Delete request
                  </button>
                )}
              </div>
            ))
          ) : (
            <p className="text-gray-400 text-sm italic py-4 text-center">
              No requests sent yet.
            </p>
          )}
        </div>

        {/* Received Requests */}
        <div className="bg-slate-50/70 rounded-xl border border-gray-100 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-gray-800">Incoming Requests</h2>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="border border-gray-200 bg-white text-xs font-medium px-2.5 py-1.5 rounded-lg"
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="completed">Completed</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {filteredReceived.length > 0 ? (
            filteredReceived.map((request) => (
              <div
                key={request._id}
                className="border border-gray-100 rounded-xl p-4 bg-white shadow-xs space-y-2 text-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-gray-900 truncate">
                    {request.sender?.name}
                  </p>
                  <span
                    className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border capitalize shrink-0 ${
                      STATUS_STYLES[request.status] || 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {request.status}
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  Startup: <span className="font-medium text-gray-700">{request.startupId?.name}</span>
                  {request.rolename ? ` • Role: ${request.rolename}` : ''}
                </p>
                {request.desc && (
                  <p className="text-xs text-gray-600">{request.desc}</p>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  {user?.designation === 'Founder' && request.status === 'pending' && (
                    <>
                      {(request.type === 'job' || request.type === 'invest') && (
                        <button
                          onClick={() => acceptReq(request._id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg cursor-pointer"
                        >
                          Accept {request.type === 'job' ? 'Job' : 'Investment'}
                        </button>
                      )}
                      {request.type === 'resignation' && (
                        <button
                          onClick={() => acceptResignReq(request._id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg cursor-pointer"
                        >
                          Approve Resignation
                        </button>
                      )}
                    </>
                  )}

                  {user?.designation === 'Investor' &&
                    (request.status === 'accepted' || request.status === 'pending') &&
                    request.type === 'invest-proposal' && (
                      <button
                        onClick={() => confirmInvestProposal(request._id)}
                        className="bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg cursor-pointer"
                      >
                        Confirm Investment
                      </button>
                    )}

                  {user?.designation === 'Dev' &&
                    (request.status === 'accepted' || request.status === 'pending') &&
                    request.type === 'job-proposal' && (
                      <button
                        onClick={() => confirmJobProposal(request._id)}
                        className="bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg cursor-pointer"
                      >
                        Confirm &amp; Join Team
                      </button>
                    )}

                  {request.status !== 'completed' &&
                    request.status !== 'accepted' &&
                    request.status !== 'rejected' && (
                      <button
                        onClick={() => rejectRequest(request._id)}
                        className="bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold px-3.5 py-1.5 rounded-lg cursor-pointer"
                      >
                        Reject
                      </button>
                    )}
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-400 text-sm italic py-4 text-center">
              No matching requests found.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Requests;
