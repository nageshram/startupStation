import React, { useState, useEffect, useRef } from 'react';
import { Camera, Plus, Trash2, UserMinus } from 'lucide-react';
import { authFetch } from '../utils/authFetch.js';
import { useUser } from './UserContext.jsx';
import { invalidateCache } from '../utils/dataCache.js';
import { toast } from 'react-toastify';
import { sanitizeInput } from '../utils/sanitizeInput.js';
import SmartImage from '../components/SmartImage.jsx';
import { FormSkeleton } from '../components/Skeletons.jsx';

const StartupManager = () => {
  const [form, setForm] = useState({
    name: '',
    desc: '',
    status: 'active',
    teamRoles: '',
    photo: '',
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [team, setTeam] = useState([]);
  const [newRole, setNewRole] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef(null);
  const { user, refreshUser, isInitialLoading } = useUser();

  useEffect(() => {
    if (user?.startupId) {
      const startup = user.startupId;
      setForm({
        name: startup.name || '',
        desc: startup.desc || '',
        status: startup.status || 'active',
        teamRoles: '',
        photo: startup.photo || '',
      });
      setTeam(startup.teamId?.roles || []);
    }
  }, [user]);

  useEffect(() => {
    return () => {
      if (preview && preview.startsWith('blob:')) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: sanitizeInput(value) }));
  };

  const handleUpload = async () => {
    if (!photoFile) return null;
    const formData = new FormData();
    formData.append('file', photoFile);
    const res = await authFetch('/api/upload?folder=startup_pics', {
      method: 'POST',
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Image upload failed');
    }
    return data.url || data.filename;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    try {
      const uploadedUrl = await handleUpload();
      const photoToUse = uploadedUrl || form.photo || '';

      const payload = {
        name: sanitizeInput(form.name),
        desc: sanitizeInput(form.desc),
        status: sanitizeInput(form.status),
        photo: photoToUse,
      };

      if (!user?.startupId && form.teamRoles) {
        payload.teamRoles = sanitizeInput(form.teamRoles);
      }

      const method = user?.startupId ? 'PATCH' : 'POST';
      const url = user?.startupId
        ? `/api/startup/${user.startupId._id}`
        : '/api/startup/create';

      const res = await authFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error('Failed to save startup');
      }

      setForm((prev) => ({ ...prev, photo: photoToUse }));
      setPhotoFile(null);
      setPreview('');
      invalidateCache('startups:');
      await refreshUser();
      toast.success(user?.startupId ? 'Startup updated!' : 'Startup created!');
    } catch (err) {
      toast.error(err.message || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddRole = async () => {
    const trimmed = sanitizeInput(newRole.trim());
    if (!trimmed || !user?.startupId) return;
    try {
      const res = await authFetch('/api/startup/add-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startupId: user.startupId._id,
          roleName: trimmed,
        }),
      });
      if (res.ok) {
        const newData = await res.json();
        if (newData.role) {
          setTeam((prev) => [...prev, newData.role]);
        }
        setNewRole('');
        invalidateCache('startups:');
        refreshUser();
        toast.success('Role added');
      }
    } catch {
      toast.error('Failed to add role');
    }
  };

  const handleRemoveRole = async (roleId) => {
    // Optimistically remove from state first for zero delay
    const prevTeam = team;
    setTeam((prev) => prev.filter((role) => role._id !== roleId));

    try {
      const res = await authFetch('/api/startup/remove-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ startupId: user?.startupId?._id, roleId }),
      });
      if (!res.ok) {
        setTeam(prevTeam);
        toast.error('Failed to remove role');
        return;
      }
      invalidateCache('startups:');
      refreshUser();
      toast.success('Role removed');
    } catch {
      setTeam(prevTeam);
      toast.error('Failed to remove role');
    }
  };

  const handleUnassignRole = async (roleId) => {
    const prevTeam = team;
    setTeam((prev) =>
      prev.map((role) =>
        role._id === roleId ? { ...role, assignedTo: null } : role
      )
    );

    try {
      const res = await authFetch('/api/startup/unassign-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ startupId: user?.startupId?._id, roleId }),
      });
      if (!res.ok) {
        setTeam(prevTeam);
        toast.error('Failed to unassign role');
        return;
      }
      invalidateCache('startups:');
      toast.success('Role unassigned');
    } catch {
      setTeam(prevTeam);
      toast.error('Failed to unassign role');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this startup?')) return;
    const res = await authFetch(`/api/startup/${user?.startupId._id}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      toast.success('Startup deleted');
      invalidateCache('startups:');
      await refreshUser();
    }
  };

  if (isInitialLoading && !user) return <FormSkeleton />;

  if (user?.designation !== 'Founder') {
    return (
      <div className="p-6 bg-white rounded-2xl border border-red-100 text-red-600 text-center font-medium">
        Access Denied — Founder workspace only.
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      <div className="p-5 sm:p-7 bg-white shadow-sm border border-gray-100 rounded-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Startup Manager</h1>
            <p className="text-sm text-gray-500">
              &ldquo;Every startup begins with a dream — build and share yours.&rdquo;
            </p>
          </div>
          {user?.startupId && (
            <button
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 text-xs font-semibold transition cursor-pointer self-start"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Startup
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            {/* Startup Image Upload */}
            <div className="relative shrink-0">
              {preview ? (
                <img
                  src={preview}
                  alt="Startup preview"
                  className="w-28 h-28 object-cover rounded-2xl border-2 border-pink-400 shadow-sm"
                />
              ) : (
                <SmartImage
                  src={form.photo}
                  folder="startup_pics"
                  transform="w-300,h-300,c-maintain_ratio,f-auto,q-85"
                  alt="Startup"
                  className="w-28 h-28 object-cover rounded-2xl border border-gray-200"
                  wrapperClassName="w-28 h-28 rounded-2xl"
                />
              )}
              <button
                type="button"
                className="absolute -bottom-2 -right-2 inline-flex items-center gap-1 text-xs font-semibold bg-gradient-to-r from-pink-600 to-violet-600 text-white px-2.5 py-1.5 rounded-xl shadow-md hover:opacity-95 transition cursor-pointer"
                onClick={() => fileRef.current?.click()}
              >
                <Camera className="w-3.5 h-3.5" />
                Change
              </button>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={fileRef}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (preview && preview.startsWith('blob:')) {
                    URL.revokeObjectURL(preview);
                  }
                  setPhotoFile(file);
                  setPreview(URL.createObjectURL(file));
                }}
              />
            </div>

            <div className="flex-1 w-full space-y-3.5">
              <input
                name="name"
                placeholder="Startup Name"
                value={form.name}
                onChange={handleChange}
                className="w-full border border-gray-200 px-3.5 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500"
                required
              />
              <textarea
                name="desc"
                rows={3}
                placeholder="Short description about your venture, mission, and product..."
                value={form.desc}
                onChange={handleChange}
                className="w-full border border-gray-200 px-3.5 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500 resize-none"
                required
              />
              {!user?.startupId && (
                <input
                  name="teamRoles"
                  placeholder="Initial open roles (comma separated, e.g. Frontend Dev, Designer)"
                  value={form.teamRoles}
                  onChange={handleChange}
                  className="w-full border border-gray-200 px-3.5 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500"
                  required
                />
              )}
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full border border-gray-200 px-3.5 py-2.5 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500"
              >
                <option value="active">Active</option>
                <option value="closed">Closed</option>
                <option value="on-hold">On Hold</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-gradient-to-r from-pink-600 to-violet-600 text-white px-6 py-2.5 rounded-xl font-semibold text-sm shadow-sm hover:opacity-95 transition disabled:opacity-60 cursor-pointer"
          >
            {submitting
              ? 'Saving...'
              : user?.startupId
              ? 'Update Startup'
              : 'Create Startup'}
          </button>
        </form>
      </div>

      {/* Team Roles & Investors */}
      {user?.startupId && (
        <>
          <div className="bg-white shadow-sm border border-gray-100 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-gray-900">Team Roles</h2>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  type="text"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddRole())}
                  className="flex-1 sm:w-56 border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-pink-500"
                  placeholder="Add new role..."
                />
                <button
                  type="button"
                  onClick={handleAddRole}
                  className="inline-flex items-center gap-1 bg-violet-600 hover:bg-violet-700 text-white px-3.5 py-2 rounded-xl text-sm font-semibold transition cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </button>
              </div>
            </div>

            {team.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {team.map((role) => (
                  <div
                    key={role?._id}
                    className="border border-gray-100 bg-slate-50/70 rounded-xl p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-gray-900 font-semibold truncate">
                        {role?.roleName}
                      </p>
                      {role?.assignedTo ? (
                        <div className="text-xs text-gray-600">
                          Assigned to{' '}
                          <span className="font-semibold text-violet-700">
                            {role.assignedTo.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleUnassignRole(role._id)}
                            className="ml-2 inline-flex items-center gap-0.5 text-amber-600 hover:text-amber-800 font-medium cursor-pointer"
                          >
                            <UserMinus className="w-3 h-3" /> Unassign
                          </button>
                        </div>
                      ) : (
                        <span className="inline-block text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full">
                          Open role
                        </span>
                      )}
                      <div>
                        <button
                          type="button"
                          onClick={() => handleRemoveRole(role._id)}
                          className="text-xs text-red-500 hover:text-red-700 font-medium cursor-pointer"
                        >
                          Remove role
                        </button>
                      </div>
                    </div>
                    {role?.assignedTo && (
                      <SmartImage
                        src={role.assignedTo.photo}
                        folder="profile_pics"
                        transform="w-80,h-80,fo-face,c-maintain_ratio,f-auto,q-80"
                        alt={role.assignedTo.name}
                        className="w-10 h-10 rounded-full object-cover"
                        wrapperClassName="w-10 h-10 rounded-full shrink-0"
                      />
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-sm italic">No roles defined yet.</p>
            )}
          </div>

          <section className="bg-white shadow-sm border border-gray-100 rounded-2xl p-5 sm:p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Investors</h2>
            {user?.startupId?.investors?.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {user.startupId.investors.map((inv, i) => (
                  <div
                    key={inv._id || i}
                    className="bg-slate-50 rounded-xl p-4 border border-gray-100 flex items-center gap-3"
                  >
                    <SmartImage
                      src={inv.photo}
                      folder="profile_pics"
                      transform="w-80,h-80,fo-face,c-maintain_ratio,f-auto,q-80"
                      alt={inv.name}
                      className="w-10 h-10 rounded-full object-cover"
                      wrapperClassName="w-10 h-10 rounded-full shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-gray-900 truncate">
                        {inv.name}
                      </h3>
                      <p className="text-xs text-pink-600 truncate">@{inv.username}</p>
                      <p className="text-xs text-gray-500 truncate">{inv.email}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-sm italic">No investors connected yet.</p>
            )}
          </section>
        </>
      )}
    </div>
  );
};

export default StartupManager;
