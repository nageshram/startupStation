import React, { useEffect, useState, useRef } from 'react';
import { Pencil } from 'lucide-react';
import { authFetch } from '../utils/authFetch.js';
import { toast } from 'react-toastify';
import { useUser } from './UserContext.jsx';
import { useCachedQuery, invalidateCache } from '../utils/dataCache.js';
import { sanitizeInput } from '../utils/sanitizeInput.js';
import SmartImage from '../components/SmartImage.jsx';
import { FormSkeleton } from '../components/Skeletons.jsx';

const UpdateProfile = () => {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});
  const [devProfile, setDevProfile] = useState({});
  const [photoFile, setPhotoFile] = useState(null);
  const [previewPic, setPreviewPic] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);
  const { user, setUser, refreshUser, isInitialLoading } = useUser();

  const { data: cachedDevProfile } = useCachedQuery(
    user?.designation === 'Dev' ? `devProfile:${user._id}` : null,
    '/api/users/dev/profile',
    {
      enabled: Boolean(user?.designation === 'Dev'),
      ttl: 2 * 60 * 1000,
    }
  );

  // Hydrate form cleanly from cached user without extra network roundtrips
  useEffect(() => {
    if (user && !editing) {
      setForm(user);
    }
  }, [user, editing]);

  useEffect(() => {
    if (cachedDevProfile && !editing) {
      setDevProfile({
        ...cachedDevProfile,
        skills: Array.isArray(cachedDevProfile.skills)
          ? cachedDevProfile.skills.join(', ')
          : cachedDevProfile.skills || '',
      });
    }
  }, [cachedDevProfile, editing]);

  // Clean up object URLs on unmount/change
  useEffect(() => {
    return () => {
      if (previewPic && previewPic.startsWith('blob:')) {
        URL.revokeObjectURL(previewPic);
      }
    };
  }, [previewPic]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: sanitizeInput(value) }));
  };

  const handleDevChange = (e) => {
    const { name, value } = e.target;
    setDevProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handlePicChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewPic && previewPic.startsWith('blob:')) {
      URL.revokeObjectURL(previewPic);
    }
    setPreviewPic(URL.createObjectURL(file));
    setPhotoFile(file);
  };

  const handleCancel = () => {
    setEditing(false);
    setPhotoFile(null);
    setPreviewPic('');
    setPassword('');
    setError('');
    if (user) setForm(user);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');

    try {
      let photoUrl = form.photo;

      // Upload new image directly to ImageKit backend route and store the returned CDN URL
      if (photoFile) {
        const imgForm = new FormData();
        imgForm.append('file', photoFile);

        const imgRes = await authFetch('/api/upload?folder=profile_pics', {
          method: 'POST',
          body: imgForm,
        });
        const imgData = await imgRes.json();
        if (!imgRes.ok) {
          throw new Error(imgData.message || 'Image upload failed');
        }
        photoUrl = imgData.url || imgData.filename;
      }

      const updateData = {};
      Object.entries(form).forEach(([key, value]) => {
        if (['_id', 'startupId', 'dev', 'createdAt', 'updatedAt', '__v'].includes(key)) {
          return;
        }
        if (key === 'username' || (typeof value === 'string' ? value.trim() !== '' : Boolean(value))) {
          updateData[key] = value;
        }
      });

      if (photoUrl) updateData.photo = photoUrl;
      if (password.trim()) updateData.password = password;

      const res = await authFetch('/api/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      });

      if (!res.ok) {
        throw new Error('Failed to update user profile');
      }

      const updatedUser = await res.json();
      // Optimistically update context cache immediately so Navbar & Sidebar update instantly!
      setUser((prev) => ({ ...(prev || {}), ...updatedUser, photo: photoUrl || updatedUser.photo }));

      if (form.designation === 'Dev') {
        const skillsArr =
          typeof devProfile.skills === 'string'
            ? devProfile.skills
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
            : devProfile.skills || [];

        const devPayload = {
          skills: skillsArr,
          github: devProfile.github || '',
          experience: devProfile.experience || '',
          portfolioLink: devProfile.portfolioLink || '',
          desc: devProfile.desc || '',
        };

        await authFetch('/api/users/dev/profile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(devPayload),
        });
        invalidateCache(`devProfile:${user._id}`);
      }

      setPhotoFile(null);
      setPreviewPic('');
      setPassword('');
      setEditing(false);
      toast.success('Profile updated!');
      refreshUser();
    } catch (err) {
      setError(err.message || 'Failed to update profile');
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (isInitialLoading && !user) return <FormSkeleton />;

  return (
    <div className="w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-8 fade-in">
      {error && (
        <div className="mb-5 text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-center">
          {error}
        </div>
      )}

      <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8">
        {/* Avatar Card */}
        <div className="flex flex-col items-center lg:w-56 shrink-0">
          <div className="relative">
            {previewPic ? (
              <img
                src={previewPic}
                alt="Preview"
                className="w-28 h-28 rounded-full object-cover border-2 border-pink-400 shadow-md"
              />
            ) : (
              <SmartImage
                src={form.photo}
                folder="profile_pics"
                transform="w-280,h-280,fo-face,c-maintain_ratio,f-auto,q-85"
                alt={form.name || 'Profile'}
                className="w-28 h-28 rounded-full object-cover border-2 border-violet-100 shadow-sm"
                wrapperClassName="w-28 h-28 rounded-full"
              />
            )}
            {editing && (
              <button
                type="button"
                className="absolute bottom-0 right-0 bg-gradient-to-r from-pink-600 to-violet-600 text-white rounded-full p-2 shadow-md hover:scale-105 transition cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
                title="Change profile photo"
                aria-label="Change profile photo"
              >
                <Pencil className="w-4 h-4" />
              </button>
            )}
            <input
              type="file"
              name="file"
              accept="image/*"
              ref={fileInputRef}
              className="hidden"
              onChange={handlePicChange}
            />
          </div>

          <h2 className="mt-3 font-bold text-lg text-gray-900 text-center">
            {form.name}
          </h2>
          <p className="text-pink-600 font-semibold text-sm">@{form.username}</p>
          <span className="mt-1.5 px-3 py-0.5 rounded-full bg-violet-50 text-violet-700 text-xs font-semibold capitalize">
            {form.designation}
          </span>

          {!editing && (
            <button
              type="button"
              className="mt-4 px-5 py-2 bg-gradient-to-r from-pink-600 to-violet-600 text-white text-sm font-semibold rounded-xl shadow-sm hover:opacity-95 transition cursor-pointer"
              onClick={() => setEditing(true)}
            >
              Edit Profile
            </button>
          )}
        </div>

        {/* Profile Form */}
        <form className="flex-1 w-full space-y-6" onSubmit={handleSave}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-bold text-gray-900 text-base border-b border-gray-100 pb-2">
                Personal Information
              </h3>

              {[
                { label: 'Full Name', name: 'name', type: 'text' },
                { label: 'Email', name: 'email', type: 'email' },
                { label: 'Phone', name: 'phno', type: 'text' },
                { label: 'Address', name: 'address', type: 'text' },
                { label: 'Aadhar', name: 'aadhar', type: 'text' },
              ].map((field) => (
                <label key={field.name} className="block text-sm font-medium text-gray-700">
                  {field.label}
                  <input
                    type={field.type}
                    name={field.name}
                    value={form[field.name] || ''}
                    onChange={handleChange}
                    disabled={!editing}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2 mt-1 text-gray-900 disabled:bg-gray-50 disabled:text-gray-600 focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500 transition"
                  />
                </label>
              ))}

              {editing && (
                <label className="block text-sm font-medium text-gray-700">
                  New Password (optional)
                  <input
                    type="password"
                    name="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Leave blank to keep current password"
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500"
                  />
                </label>
              )}
            </div>

            {form.designation === 'Dev' && (
              <div className="space-y-4">
                <h3 className="font-bold text-gray-900 text-base border-b border-gray-100 pb-2">
                  Developer Profile
                </h3>

                <label className="block text-sm font-medium text-gray-700">
                  Skills (comma separated)
                  <input
                    type="text"
                    name="skills"
                    value={devProfile.skills || ''}
                    onChange={handleDevChange}
                    disabled={!editing}
                    placeholder="e.g. React, Node.js, MongoDB"
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2 mt-1 disabled:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500"
                  />
                </label>

                <label className="block text-sm font-medium text-gray-700">
                  GitHub URL
                  <input
                    type="text"
                    name="github"
                    value={devProfile.github || ''}
                    onChange={handleDevChange}
                    disabled={!editing}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2 mt-1 disabled:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500"
                  />
                </label>

                <label className="block text-sm font-medium text-gray-700">
                  Experience
                  <input
                    type="text"
                    name="experience"
                    value={devProfile.experience || ''}
                    onChange={handleDevChange}
                    disabled={!editing}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2 mt-1 disabled:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500"
                  />
                </label>

                <label className="block text-sm font-medium text-gray-700">
                  Portfolio Link
                  <input
                    type="text"
                    name="portfolioLink"
                    value={devProfile.portfolioLink || ''}
                    onChange={handleDevChange}
                    disabled={!editing}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2 mt-1 disabled:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500"
                  />
                </label>

                <label className="block text-sm font-medium text-gray-700">
                  Bio / Description
                  <textarea
                    name="desc"
                    rows={3}
                    value={devProfile.desc || ''}
                    onChange={handleDevChange}
                    disabled={!editing}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2 mt-1 disabled:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500 resize-none"
                  />
                </label>
              </div>
            )}
          </div>

          {editing && (
            <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-100">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-semibold rounded-xl shadow-sm hover:opacity-95 transition disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                type="button"
                disabled={saving}
                className="px-6 py-2.5 bg-gray-100 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-200 transition cursor-pointer"
                onClick={handleCancel}
              >
                Cancel
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default UpdateProfile;
