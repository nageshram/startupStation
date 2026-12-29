import React, { useEffect, useState, useCallback } from 'react';
import Navbar from '../components/Navbar1.jsx';
import ProfileDetails from '../components/ProfileDetails.jsx';
import StartupFeed from '../components/StartupFeed.jsx';
import MessagingPanel from '../components/MessagingPanel.jsx';
import { User, MessageSquare, Rocket } from 'lucide-react';
import { useCachedQuery } from '../utils/dataCache.js';
import notificationSocket from '../utils/socket.js';
import {
  ProfileCardSkeleton,
  StartupCardSkeleton,
  ChatListSkeleton,
} from '../components/Skeletons.jsx';

const HomePage = () => {
  const [errors, setErrors] = useState('');
  const [activeChatUser, setActiveChatUser] = useState(null);
  const [drawer, setDrawer] = useState('feed');

  const {
    data: user,
    isInitialLoading: userLoading,
    error: userError,
  } = useCachedQuery('user:me', '/api/users', {
    ttl: 2 * 60 * 1000,
    initialData: null,
  });

  const {
    data: notifications = [],
    mutate: setNotifications,
  } = useCachedQuery('notifications:me', '/api/notifications', {
    ttl: 30 * 1000,
    initialData: [],
  });

  useEffect(() => {
    if (userError) setErrors('Failed to load user');
  }, [userError]);

  useEffect(() => {
    if (!user?._id) return;
    notificationSocket.emit('join-user', user._id);

    const handleNotification = (notification) => {
      setNotifications((prev) => [notification, ...(Array.isArray(prev) ? prev : [])]);
    };

    notificationSocket.on('new-notification', handleNotification);
    return () => {
      notificationSocket.off('new-notification', handleNotification);
    };
  }, [user?._id, setNotifications]);

  const handleSelectChat = useCallback((chatUser) => {
    setActiveChatUser(chatUser);
    setDrawer('messages');
  }, []);

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'feed', label: 'Startups', icon: Rocket },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      <Navbar
        notifications={Array.isArray(notifications) ? notifications : []}
        user={user}
        setErrors={setErrors}
        setNotifications={setNotifications}
      />

      {errors && (
        <div className="mx-4 mt-3 px-4 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-center text-sm font-medium flex items-center justify-between max-w-7xl lg:mx-auto w-auto">
          <span>{errors}</span>
          <button
            onClick={() => setErrors('')}
            className="text-red-500 hover:text-red-800 ml-3 font-bold cursor-pointer"
          >
            &times;
          </button>
        </div>
      )}

      {/* Mobile Tab Switcher */}
      <div className="md:hidden sticky top-[57px] z-10 bg-white/95 backdrop-blur border-b border-gray-200 px-3 py-2 flex gap-2 shadow-sm">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = drawer === id;
          return (
            <button
              key={id}
              onClick={() => setDrawer(id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-pink-600 to-violet-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          );
        })}
      </div>

      {/* Desktop 3-Column Layout */}
      <main className="hidden md:grid md:grid-cols-12 gap-5 p-4 lg:p-6 max-w-[1440px] w-full mx-auto flex-1">
        {/* Left: Profile & Suggestions */}
        <aside className="md:col-span-4 lg:col-span-3 sticky top-20 self-start">
          {userLoading && !user ? (
            <ProfileCardSkeleton />
          ) : (
            user && (
              <ProfileDetails
                user={user}
                setErrors={setErrors}
                setActiveChatUser={handleSelectChat}
                setDrawer={setDrawer}
              />
            )
          )}
        </aside>

        {/* Center: Startup Feed */}
        <section className="md:col-span-8 lg:col-span-6 min-w-0">
          {userLoading && !user ? (
            <StartupCardSkeleton count={2} />
          ) : (
            user && (
              <StartupFeed
                user={user}
                setErrors={setErrors}
                setActiveChatUser={handleSelectChat}
                setDrawer={setDrawer}
              />
            )
          )}
        </section>

        {/* Right: Messaging Panel */}
        <aside className="md:col-span-12 lg:col-span-3 lg:sticky lg:top-20 self-start">
          {userLoading && !user ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-4 h-[72vh]">
              <ChatListSkeleton count={5} />
            </div>
          ) : (
            user && (
              <MessagingPanel
                user={user}
                activeChatUser={activeChatUser}
                setActiveChatUser={setActiveChatUser}
                setErrors={setErrors}
              />
            )
          )}
        </aside>
      </main>

      {/* Mobile Tabbed View (keeps panels state clean without full page reload) */}
      <main className="md:hidden px-3 py-4 flex-1">
        {drawer === 'profile' && (
          userLoading && !user ? (
            <ProfileCardSkeleton />
          ) : (
            user && (
              <ProfileDetails
                user={user}
                setErrors={setErrors}
                setActiveChatUser={handleSelectChat}
                setDrawer={setDrawer}
              />
            )
          )
        )}

        {drawer === 'feed' && (
          userLoading && !user ? (
            <StartupCardSkeleton count={2} />
          ) : (
            user && (
              <StartupFeed
                user={user}
                setErrors={setErrors}
                setActiveChatUser={handleSelectChat}
                setDrawer={setDrawer}
              />
            )
          )
        )}

        {drawer === 'messages' && (
          userLoading && !user ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-4 h-[70vh]">
              <ChatListSkeleton count={5} />
            </div>
          ) : (
            user && (
              <MessagingPanel
                user={user}
                activeChatUser={activeChatUser}
                setActiveChatUser={setActiveChatUser}
                setErrors={setErrors}
              />
            )
          )
        )}
      </main>
    </div>
  );
};

export default HomePage;
