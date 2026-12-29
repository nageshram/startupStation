import React from 'react';
import { Mail, Phone, Home, Sparkles } from 'lucide-react';
import { useCachedQuery } from '../utils/dataCache';
import SmartImage from './SmartImage';

const ProfileDetails = ({ user, setActiveChatUser, setDrawer }) => {
  const { data: suggestions = {}, isInitialLoading } = useCachedQuery(
    user && user.designation !== 'Admin'
      ? `suggestions:${user.designation}:${user._id}`
      : null,
    `/api/suggestions/${user?.designation}`,
    {
      enabled: Boolean(user && user.designation !== 'Admin'),
      ttl: 3 * 60 * 1000,
      initialData: {},
    }
  );

  if (!user) return null;

  const openChat = (targetUser) => {
    setActiveChatUser?.(targetUser);
    setDrawer?.('messages');
  };

  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-5 text-sm fade-in">
      <div className="flex flex-col items-center text-center">
        <SmartImage
          src={user.photo}
          folder="profile_pics"
          transform="w-240,h-240,fo-face,c-maintain_ratio,f-auto,q-80"
          alt={user.name}
          className="w-24 h-24 rounded-full object-cover border-2 border-violet-100 shadow-sm"
          wrapperClassName="w-24 h-24 rounded-full"
        />
        <h2 className="mt-3 font-bold text-lg text-gray-900">{user.name}</h2>
        <p className="text-pink-600 font-semibold text-sm">@{user.username}</p>
        <span className="mt-1.5 px-3 py-0.5 rounded-full bg-violet-50 text-violet-700 text-xs font-semibold capitalize">
          {user.designation}
        </span>
      </div>

      <div className="space-y-2.5 pt-3 border-t border-gray-100 text-gray-600">
        <p className="flex items-center gap-2.5 break-all">
          <Mail className="text-violet-500 w-4 h-4 shrink-0" />
          <span>{user.email}</span>
        </p>
        <p className="flex items-center gap-2.5">
          <Phone className="text-violet-500 w-4 h-4 shrink-0" />
          <span>{user.phno}</span>
        </p>
        <p className="flex items-center gap-2.5">
          <Home className="text-violet-500 w-4 h-4 shrink-0" />
          <span>{user.address}</span>
        </p>

        {user?.designation === 'Dev' && user?.dev && (
          <div className="pt-2 space-y-1.5">
            {user.dev.desc && (
              <p className="text-xs text-gray-500 leading-relaxed">
                {user.dev.desc}
              </p>
            )}
            {user.dev.skills?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(Array.isArray(user.dev.skills)
                  ? user.dev.skills
                  : String(user.dev.skills).split(',')
                )
                  .map((sk) => sk.trim())
                  .filter(Boolean)
                  .map((sk) => (
                    <span
                      key={sk}
                      className="px-2 py-0.5 rounded-full bg-pink-50 text-pink-700 text-[11px] font-medium"
                    >
                      {sk}
                    </span>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>

      {user.designation !== 'Admin' && (
        <div className="pt-3 border-t border-gray-100">
          <h3 className="text-gray-900 font-bold text-sm mb-3 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-pink-600" />
            Suggested for you
          </h3>

          {isInitialLoading ? (
            <div className="space-y-2">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-2.5 p-2 rounded-xl border border-gray-100"
                >
                  <div className="w-9 h-9 rounded-full skeleton-shimmer shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-24 rounded skeleton-shimmer" />
                    <div className="h-2.5 w-16 rounded skeleton-shimmer" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {user.designation === 'Founder' &&
                (suggestions.devs?.length > 0 ||
                  suggestions.investors?.length > 0) && (
                  <>
                    {suggestions.devs?.map((s) => (
                      <div
                        key={`dev-${s._id || s.username}`}
                        className="p-2.5 border border-gray-100 rounded-xl hover:bg-violet-50/40 transition flex items-center gap-2.5"
                      >
                        <SmartImage
                          src={s.photo}
                          folder="profile_pics"
                          transform="w-80,h-80,fo-face,c-maintain_ratio,f-auto,q-80"
                          alt={s.name}
                          className="w-9 h-9 rounded-full object-cover"
                          wrapperClassName="w-9 h-9 rounded-full shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-800 text-xs truncate">
                            {s.name}
                          </p>
                          <p className="text-[11px] text-gray-500 truncate">
                            @{s.username}
                          </p>
                        </div>
                        <button
                          className="px-2.5 py-1 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-[11px] font-medium transition cursor-pointer shrink-0"
                          onClick={() => openChat(s)}
                        >
                          Chat
                        </button>
                      </div>
                    ))}
                    {suggestions.investors?.map((s) => (
                      <div
                        key={`inv-${s._id || s.username}`}
                        className="p-2.5 border border-gray-100 rounded-xl hover:bg-violet-50/40 transition flex items-center gap-2.5"
                      >
                        <SmartImage
                          src={s.photo}
                          folder="profile_pics"
                          transform="w-80,h-80,fo-face,c-maintain_ratio,f-auto,q-80"
                          alt={s.name}
                          className="w-9 h-9 rounded-full object-cover"
                          wrapperClassName="w-9 h-9 rounded-full shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-800 text-xs truncate">
                            {s.name}
                          </p>
                          <p className="text-[11px] text-gray-500 truncate">
                            @{s.username}
                          </p>
                        </div>
                        <button
                          className="px-2.5 py-1 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-[11px] font-medium transition cursor-pointer shrink-0"
                          onClick={() => openChat(s)}
                        >
                          Chat
                        </button>
                      </div>
                    ))}
                  </>
                )}

              {(user.designation === 'Dev' ||
                user.designation === 'Investor') &&
                suggestions.startups?.length > 0 &&
                suggestions.startups.map((s) => (
                  <div
                    key={`startup-${s._id}`}
                    className="p-2.5 border border-gray-100 rounded-xl hover:bg-violet-50/40 transition flex items-center gap-2.5"
                  >
                    <SmartImage
                      src={s.photo}
                      folder="startup_pics"
                      transform="w-120,h-120,c-maintain_ratio,f-auto,q-80"
                      alt={s.name}
                      className="w-9 h-9 rounded-full object-cover"
                      wrapperClassName="w-9 h-9 rounded-full shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 text-xs truncate">
                        {s.name}
                      </p>
                      <p className="text-[11px] text-gray-500 truncate">
                        @{s.founder?.username}
                      </p>
                    </div>
                    {s.founder?.username && (
                      <button
                        className="px-2.5 py-1 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-[11px] font-medium transition cursor-pointer shrink-0"
                        onClick={() =>
                          openChat({
                            username: s.founder.username,
                            name: s.founder.name,
                            photo: s.founder.photo,
                            designation: 'Founder',
                          })
                        }
                      >
                        Chat
                      </button>
                    )}
                  </div>
                ))}

              {((user.designation === 'Founder' &&
                !suggestions.devs?.length &&
                !suggestions.investors?.length) ||
                ((user.designation === 'Dev' ||
                  user.designation === 'Investor') &&
                  !suggestions.startups?.length)) && (
                <p className="text-gray-400 italic text-xs text-center py-2">
                  No suggestions yet
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProfileDetails;
