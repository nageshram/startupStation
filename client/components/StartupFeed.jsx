import React, { useState, useMemo } from 'react';
import { authFetch } from '../utils/authFetch';
import { useCachedQuery, invalidateCache } from '../utils/dataCache';
import { MessageSquare, Search, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { sanitizeInput } from '../utils/sanitizeInput';
import SmartImage from './SmartImage';
import { StartupCardSkeleton } from './Skeletons';

const StartupFeed = ({ user, setErrors, setActiveChatUser, setDrawer }) => {
  const {
    data: feed = [],
    isInitialLoading,
  } = useCachedQuery('startups:feed', '/api/startup/', {
    ttl: 90 * 1000,
    initialData: [],
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [activeTab, setActiveTab] = useState('');
  const [selectedRoles, setSelectedRoles] = useState({});
  const [remarks, setRemarks] = useState({});
  const [busyId, setBusyId] = useState(null);

  const visibleFeed = useMemo(() => {
    if (!Array.isArray(feed) || !user) return [];
    return [...feed]
      .reverse()
      .filter(
        (startup) =>
          !(
            user.designation === 'Founder' &&
            startup.founderId?.username === user.username
          )
      );
  }, [feed, user]);

  if (!user) return null;

  const openChat = (targetUser) => {
    setActiveChatUser?.(targetUser);
    setDrawer?.('messages');
  };

  const handleSearch = async (e) => {
    if (e.key !== 'Enter') return;
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      handleClear();
      return;
    }
    try {
      setSearching(true);
      const search = encodeURIComponent(sanitizeInput(trimmed));
      const res = await authFetch(`/api/search/${search}`, { method: 'GET' });
      const data = await res.json();
      setResults(data);

      if (data?.startups?.length > 0) setActiveTab('startups');
      else if (data?.devs?.length > 0) setActiveTab('devs');
      else if (data?.investors?.length > 0) setActiveTab('investors');
      else if (data?.founders?.length > 0) setActiveTab('founders');
      else setActiveTab('');
    } catch {
      setErrors?.('Search failed');
    } finally {
      setSearching(false);
    }
  };

  const handleClear = () => {
    setResults(null);
    setActiveTab('');
    setSearchTerm('');
  };

  const founderRequest = async ({
    receiverId,
    requestType,
    startupId,
    targetRoleId,
  }) => {
    try {
      setBusyId(receiverId);
      const res = await authFetch('/api/requests/founder-req', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receiverId, requestType, startupId, targetRoleId }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.info(data.msg || 'Proposal already sent');
        return;
      }
      invalidateCache('requests:me');
      toast.success('Proposal sent successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to send proposal');
    } finally {
      setBusyId(null);
    }
  };

  const sendInvestRequest = async (startupId, desc) => {
    try {
      setBusyId(startupId);
      const description = sanitizeInput(desc || '');
      const res = await authFetch('/api/requests/invest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ startupId, desc: description, description }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.info(data.msg || 'Failed to send investment request');
        return;
      }
      setRemarks((prev) => ({ ...prev, [startupId]: '' }));
      invalidateCache('requests:me');
      toast.success('Investment request sent!');
    } catch {
      toast.error('Failed to send investment proposal');
    } finally {
      setBusyId(null);
    }
  };

  const sendJobRequest = async (startupId, desc, targetRoleId) => {
    try {
      setBusyId(startupId);
      const description = sanitizeInput(desc || '');
      const res = await authFetch('/api/requests/job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ startupId, desc: description, description, targetRoleId }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.msg || 'Failed to send job request');
        return;
      }
      setRemarks((prev) => ({ ...prev, [startupId]: '' }));
      invalidateCache('requests:me');
      toast.success('Job request sent!');
    } catch {
      toast.error('Failed to send job request');
    } finally {
      setBusyId(null);
    }
  };

  const getOpenRoles = (startup) =>
    (startup.teamId?.roles || []).filter(
      (role) => role && (role.assignedTo === null || role.assignedTo === undefined)
    );

  return (
    <div className="space-y-5">
      {/* Search Bar */}
      <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-gray-100 space-y-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleSearch}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl bg-gray-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500 transition"
              placeholder="Search startups, devs, investors... (press Enter)"
            />
          </div>
          {results && (
            <button
              onClick={handleClear}
              className="p-2 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 transition cursor-pointer"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Search Tabs */}
        {results && (
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'startups', label: 'Startups', list: results.startups },
              { id: 'devs', label: 'Devs', list: results.devs },
              { id: 'investors', label: 'Investors', list: results.investors },
              { id: 'founders', label: 'Founders', list: results.founders },
            ]
              .filter((t) => t.list?.length > 0)
              .map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                    activeTab === t.id
                      ? 'bg-gradient-to-r from-pink-600 to-violet-600 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {t.label} ({t.list.length})
                </button>
              ))}

            {!results.devs?.length &&
              !results.investors?.length &&
              !results.startups?.length &&
              !results.founders?.length && (
                <span className="text-sm text-gray-500">No results found</span>
              )}
          </div>
        )}
      </div>

      {/* Skeleton while searching */}
      {searching ? (
        <StartupCardSkeleton count={2} />
      ) : results ? (
        <div className="space-y-4 fade-in">
          {/* Startups Search Tab */}
          {activeTab === 'startups' &&
            results.startups.map((startup) => {
              const openRoles = getOpenRoles(startup);
              return (
                <div
                  key={startup._id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex flex-col gap-4"
                >
                  <div className="flex gap-4">
                    <SmartImage
                      src={startup.photo}
                      folder="startup_pics"
                      transform="w-240,h-240,c-maintain_ratio,f-auto,q-80"
                      className="w-20 h-20 rounded-xl object-cover"
                      wrapperClassName="w-20 h-20 rounded-xl shrink-0"
                      alt={startup.name}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-gray-900 truncate">
                          {startup.name}
                        </h3>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 capitalize shrink-0">
                          {startup.status}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-600 mt-1 line-clamp-2">
                        {startup.desc}
                      </p>
                      {openRoles.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {openRoles.map((role) => (
                            <span
                              key={role._id}
                              className="px-2 py-0.5 rounded-full bg-pink-50 text-pink-700 text-[11px] font-medium"
                            >
                              {role.roleName}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="mt-2 text-xs text-gray-500 flex items-center gap-1.5">
                        <span>
                          by{' '}
                          <span className="text-pink-600 font-semibold">
                            @{startup.founderId?.username}
                          </span>
                        </span>
                        {startup.founderId?.username && (
                          <MessageSquare
                            className="w-3.5 h-3.5 text-gray-500 hover:text-violet-600 cursor-pointer"
                            onClick={() => openChat(startup.founderId)}
                          />
                        )}
                      </div>
                    </div>
                  </div>

                  {user.designation === 'Dev' && openRoles.length > 0 && (
                    <div className="flex flex-col gap-2 pt-2 border-t border-gray-100">
                      <select
                        className="border rounded-xl px-3 py-2 text-sm border-gray-200 bg-gray-50 focus:outline-none focus:border-pink-500"
                        value={selectedRoles[startup._id] || ''}
                        onChange={(e) =>
                          setSelectedRoles((prev) => ({
                            ...prev,
                            [startup._id]: e.target.value,
                          }))
                        }
                      >
                        <option value="">Select Role</option>
                        {openRoles.map((role) => (
                          <option key={role._id} value={role._id}>
                            {role.roleName}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-pink-500"
                        placeholder="Add remarks (required)"
                        value={remarks[startup._id] || ''}
                        onChange={(e) =>
                          setRemarks((prev) => ({
                            ...prev,
                            [startup._id]: e.target.value,
                          }))
                        }
                      />
                      <button
                        onClick={() =>
                          sendJobRequest(
                            startup._id,
                            remarks[startup._id],
                            selectedRoles[startup._id]
                          )
                        }
                        className="px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-sm font-semibold disabled:opacity-50 cursor-pointer"
                        disabled={
                          busyId === startup._id ||
                          !selectedRoles[startup._id] ||
                          !remarks[startup._id]?.trim()
                        }
                      >
                        {busyId === startup._id ? 'Sending...' : 'Send Job Request'}
                      </button>
                    </div>
                  )}

                  {user.designation === 'Investor' && (
                    <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-gray-100">
                      <input
                        type="text"
                        className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-pink-500"
                        placeholder="Enter your bid / note (required)"
                        value={remarks[startup._id] || ''}
                        onChange={(e) =>
                          setRemarks((prev) => ({
                            ...prev,
                            [startup._id]: e.target.value,
                          }))
                        }
                      />
                      <button
                        onClick={() =>
                          sendInvestRequest(startup._id, remarks[startup._id])
                        }
                        className="px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-sm font-semibold disabled:opacity-50 cursor-pointer shrink-0"
                        disabled={
                          busyId === startup._id || !remarks[startup._id]?.trim()
                        }
                      >
                        {busyId === startup._id ? 'Sending...' : 'Offer Funding'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

          {/* Founders Search Tab */}
          {activeTab === 'founders' &&
            results.founders.map((founder) => (
              <div
                key={founder._id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center gap-3.5"
              >
                <SmartImage
                  src={founder.photo}
                  folder="profile_pics"
                  transform="w-120,h-120,fo-face,c-maintain_ratio,f-auto,q-80"
                  className="w-12 h-12 rounded-full object-cover"
                  wrapperClassName="w-12 h-12 rounded-full shrink-0"
                  alt={founder.name}
                />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-gray-900 truncate">
                    {founder.name}
                  </div>
                  <div className="text-xs text-gray-500">@{founder.username}</div>
                </div>
                <button
                  onClick={() => openChat(founder)}
                  className="px-3.5 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Message
                </button>
              </div>
            ))}

          {/* Investors Search Tab */}
          {activeTab === 'investors' &&
            results.investors.map((inv) => (
              <div
                key={inv._id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <SmartImage
                    src={inv.photo}
                    folder="profile_pics"
                    transform="w-120,h-120,fo-face,c-maintain_ratio,f-auto,q-80"
                    className="w-12 h-12 rounded-full object-cover"
                    wrapperClassName="w-12 h-12 rounded-full shrink-0"
                    alt={inv.name}
                  />
                  <div>
                    <div className="font-semibold text-gray-900">{inv.name}</div>
                    <div className="text-xs text-gray-500">@{inv.username}</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => openChat(inv)}
                    className="px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Message
                  </button>
                  {user.designation === 'Founder' && user.startupId?._id && (
                    <button
                      disabled={busyId === inv._id}
                      onClick={() =>
                        founderRequest({
                          receiverId: inv._id,
                          requestType: 'invest',
                          startupId: user.startupId._id,
                        })
                      }
                      className="px-3 py-1.5 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-xs font-semibold disabled:opacity-50 cursor-pointer"
                    >
                      Invite
                    </button>
                  )}
                </div>
              </div>
            ))}

          {/* Devs Search Tab */}
          {activeTab === 'devs' &&
            results.devs.map((dev) => {
              const founderOpenRoles = getOpenRoles(user.startupId || {});
              return (
                <div
                  key={dev._id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <SmartImage
                      src={dev.photo}
                      folder="profile_pics"
                      transform="w-120,h-120,fo-face,c-maintain_ratio,f-auto,q-80"
                      className="w-12 h-12 rounded-full object-cover"
                      wrapperClassName="w-12 h-12 rounded-full shrink-0"
                      alt={dev.name}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-semibold text-gray-900 truncate">
                          {dev.name}
                        </div>
                        <button
                          onClick={() => openChat(dev)}
                          className="text-gray-500 hover:text-violet-600 cursor-pointer"
                          title="Message"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="text-xs text-pink-600">@{dev.username}</div>
                      {dev.skills?.length > 0 && (
                        <div className="text-xs text-gray-500 mt-1">
                          Skills:{' '}
                          {Array.isArray(dev.skills)
                            ? dev.skills.join(', ')
                            : dev.skills}
                        </div>
                      )}
                      {dev.desc && (
                        <div className="text-xs text-gray-400 mt-0.5 line-clamp-2">
                          {dev.desc}
                        </div>
                      )}
                    </div>
                  </div>

                  {user.designation === 'Founder' && founderOpenRoles.length > 0 && (
                    <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-gray-100">
                      <select
                        className="flex-1 border rounded-xl px-3 py-1.5 text-sm border-gray-200 bg-gray-50"
                        value={selectedRoles[dev._id] || ''}
                        onChange={(e) =>
                          setSelectedRoles((prev) => ({
                            ...prev,
                            [dev._id]: e.target.value,
                          }))
                        }
                      >
                        <option value="">Select Role</option>
                        {founderOpenRoles.map((role) => (
                          <option key={role._id} value={role._id}>
                            {role.roleName}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() =>
                          founderRequest({
                            receiverId: dev._id,
                            requestType: 'job',
                            startupId: user.startupId._id,
                            targetRoleId: selectedRoles[dev._id],
                          })
                        }
                        className="px-4 py-1.5 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-sm font-semibold disabled:opacity-50 cursor-pointer"
                        disabled={busyId === dev._id || !selectedRoles[dev._id]}
                      >
                        Offer Job
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      ) : isInitialLoading ? (
        <StartupCardSkeleton count={3} />
      ) : visibleFeed.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center">
          <p className="text-gray-600 font-medium">No startups in the feed yet.</p>
          <p className="text-sm text-gray-400 mt-1">
            Check back soon or create your own startup from the dashboard!
          </p>
        </div>
      ) : (
        <div className="space-y-5 fade-in">
          {visibleFeed.map((startup) => {
            const openRoles = getOpenRoles(startup);
            return (
              <article
                key={startup._id}
                className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col border border-gray-100 overflow-hidden"
              >
                {/* Header: Founder Info */}
                <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 bg-slate-50/70">
                  <SmartImage
                    src={startup.founderId?.photo}
                    folder="profile_pics"
                    transform="w-100,h-100,fo-face,c-maintain_ratio,f-auto,q-80"
                    alt={startup.founderId?.name || 'Founder'}
                    className="w-10 h-10 rounded-full object-cover border border-white shadow-xs"
                    wrapperClassName="w-10 h-10 rounded-full shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-semibold text-gray-900 text-sm truncate">
                      {startup.founderId?.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      @{startup.founderId?.username}
                    </div>
                  </div>
                  <span className="ml-auto text-[11px] font-semibold px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full capitalize shrink-0">
                    {startup.status}
                  </span>
                </div>

                {/* Startup Image */}
                <div className="w-full h-56 sm:h-64 bg-violet-50 overflow-hidden">
                  <SmartImage
                    src={startup.photo}
                    folder="startup_pics"
                    transform="w-900,h-540,c-at_max,f-auto,q-82"
                    className="object-cover w-full h-full"
                    wrapperClassName="w-full h-full block"
                    alt={startup.name}
                  />
                </div>

                {/* Body */}
                <div className="flex-1 flex flex-col px-4 sm:px-5 py-4 space-y-3">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      {startup.name}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1 leading-relaxed line-clamp-3">
                      {startup.desc}
                    </p>
                  </div>

                  {openRoles.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold text-gray-500 mr-1">
                        Open Roles:
                      </span>
                      {openRoles.map((role) => (
                        <span
                          key={role._id}
                          className="px-2.5 py-0.5 rounded-full bg-pink-50 text-pink-700 text-xs font-medium border border-pink-100"
                        >
                          {role.roleName}
                        </span>
                      ))}
                    </div>
                  )}

                  {user.designation === 'Dev' && openRoles.length > 0 && (
                    <div className="grid sm:grid-cols-2 gap-2 pt-1">
                      <select
                        className="border rounded-xl px-3 py-2 text-sm border-gray-200 bg-gray-50 focus:outline-none focus:border-pink-500"
                        value={selectedRoles[startup._id] || ''}
                        onChange={(e) =>
                          setSelectedRoles((prev) => ({
                            ...prev,
                            [startup._id]: e.target.value,
                          }))
                        }
                      >
                        <option value="">Select Role</option>
                        {openRoles.map((role) => (
                          <option key={role._id} value={role._id}>
                            {role.roleName}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-pink-500"
                        placeholder="Add remarks (required)"
                        value={remarks[startup._id] || ''}
                        onChange={(e) =>
                          setRemarks((prev) => ({
                            ...prev,
                            [startup._id]: e.target.value,
                          }))
                        }
                      />
                    </div>
                  )}

                  {user.designation === 'Investor' && (
                    <input
                      type="text"
                      className="border border-gray-200 rounded-xl px-3 py-2 w-full text-sm focus:outline-none focus:border-pink-500"
                      placeholder="Enter your investment bid / message (required)"
                      value={remarks[startup._id] || ''}
                      onChange={(e) =>
                        setRemarks((prev) => ({
                          ...prev,
                          [startup._id]: e.target.value,
                        }))
                      }
                    />
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 px-4 sm:px-5 py-3 border-t border-gray-100 bg-slate-50/60">
                  <button
                    onClick={() => openChat(startup.founderId)}
                    className="flex-1 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-semibold transition cursor-pointer"
                  >
                    Message Founder
                  </button>
                  {user.designation !== 'Admin' &&
                    user.designation !== 'Founder' && (
                      <button
                        className="flex-1 px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-sm font-semibold transition disabled:opacity-50 cursor-pointer"
                        onClick={() => {
                          if (user.designation === 'Investor') {
                            sendInvestRequest(startup._id, remarks[startup._id]);
                          } else {
                            sendJobRequest(
                              startup._id,
                              remarks[startup._id],
                              selectedRoles[startup._id]
                            );
                          }
                        }}
                        disabled={
                          busyId === startup._id ||
                          (user.designation !== 'Investor' &&
                            (!selectedRoles[startup._id] ||
                              !remarks[startup._id]?.trim())) ||
                          (user.designation === 'Investor' &&
                            !remarks[startup._id]?.trim())
                        }
                      >
                        {busyId === startup._id
                          ? 'Sending...'
                          : user.designation === 'Investor'
                          ? 'Send Invest Request'
                          : 'Send Job Request'}
                      </button>
                    )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StartupFeed;
