import React, { useEffect, useState, useRef } from 'react';
import { ArrowLeft, Send, Search } from 'lucide-react';
import Messagesocket from '../utils/socket.js';
import { authFetch } from '../utils/authFetch.js';
import { useCachedQuery } from '../utils/dataCache.js';
import SmartImage from './SmartImage';
import { ChatListSkeleton, MessagesSkeleton } from './Skeletons';

const MessagingPanel = ({ user, activeChatUser, setActiveChatUser, setErrors }) => {
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const messagesEndRef = useRef(null);

  const {
    data: chatList = [],
    isInitialLoading: chatsLoading,
    mutate: setChatList,
  } = useCachedQuery(
    user?.username ? `chats:${user.username}` : null,
    '/api/messages/contact/chatlist',
    {
      enabled: Boolean(user?.username),
      ttl: 30 * 1000,
      initialData: [],
    }
  );

  const {
    data: messages = [],
    isInitialLoading: messagesLoading,
    mutate: setMessages,
  } = useCachedQuery(
    activeChatUser?.username ? `messages:${activeChatUser.username}` : null,
    `/api/messages/with/${activeChatUser?.username}`,
    {
      enabled: Boolean(activeChatUser?.username),
      ttl: 15 * 1000,
      initialData: [],
    }
  );

  useEffect(() => {
    if (!user?.username) return;
    Messagesocket.emit('join', user.username);
  }, [user?.username]);

  useEffect(() => {
    if (!activeChatUser?.username || !user?.username) return;

    const handler = (msg) => {
      if (
        (msg.sender === activeChatUser.username && msg.receiver === user.username) ||
        (msg.sender === user.username && msg.receiver === activeChatUser.username)
      ) {
        setMessages((prev) => [...(Array.isArray(prev) ? prev : []), msg]);
      }
      const peerUsername = msg.sender === user.username ? msg.receiver : msg.sender;
      setChatList((prev) => {
        if (!Array.isArray(prev)) return prev;
        const idx = prev.findIndex((c) => c.user?.username === peerUsername);
        if (idx === -1) return prev;
        const copy = [...prev];
        copy[idx] = { ...copy[idx], lastMessage: msg.text, seen: true };
        return copy;
      });
    };

    Messagesocket.on('newMessage', handler);
    return () => Messagesocket.off('newMessage', handler);
  }, [activeChatUser?.username, user?.username, setMessages, setChatList]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = async () => {
    const text = newMessage.trim();
    if (!text || !activeChatUser) return;
    const chatId = [user.username, activeChatUser.username].sort().join('_');
    const tempId = `temp-${Date.now()}`;
    const optimisticMsg = {
      _id: tempId,
      chatId,
      sender: user.username,
      receiver: activeChatUser.username,
      text,
      optimistic: true,
    };

    // Instant optimistic UI update — zero perceived delay!
    setMessages((prev) => [...(Array.isArray(prev) ? prev : []), optimisticMsg]);
    setNewMessage('');
    setChatList((prev) => {
      const list = Array.isArray(prev) ? prev : [];
      const idx = list.findIndex((c) => c.user?.username === activeChatUser.username);
      if (idx !== -1) {
        const updated = [...list];
        updated[idx] = { ...updated[idx], lastMessage: text, seen: true };
        return updated;
      }
      return [{ user: activeChatUser, lastMessage: text, seen: true }, ...list];
    });

    try {
      const res = await authFetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatId,
          receiver: activeChatUser.username,
          text,
        }),
      });
      const data = await res.json();
      setMessages((prev) =>
        (Array.isArray(prev) ? prev : []).map((m) => (m._id === tempId ? data : m))
      );
      Messagesocket.emit('sendMessage', data);
    } catch (err) {
      setMessages((prev) =>
        (Array.isArray(prev) ? prev : []).filter((m) => m._id !== tempId)
      );
      setErrors?.('Failed to send message: ' + err.message);
    }
  };

  const handleUserSearch = async (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    if (val.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    try {
      const res = await authFetch(
        `/api/messages/search/users?q=${encodeURIComponent(val.trim())}`
      );
      const users = await res.json();
      setSearchResults(
        Array.isArray(users) ? users.filter((u) => u.username !== user.username) : []
      );
    } catch {
      setSearchResults([]);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 h-[72vh] flex flex-col relative overflow-hidden">
      {/* Header */}
      {!activeChatUser ? (
        <div className="border-b border-gray-100 p-3.5 space-y-2.5 bg-slate-50/60">
          <div className="flex items-center justify-between">
            <span className="font-bold text-base text-gray-900">Messages</span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-violet-100 text-violet-700">
              {chatList.length}
            </span>
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search users..."
              className="w-full border border-gray-200 rounded-xl pl-8 pr-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500"
              value={searchTerm}
              onChange={handleUserSearch}
            />
          </div>
        </div>
      ) : (
        <div className="flex items-center border-b border-gray-100 px-3.5 py-2.5 bg-slate-50/80 gap-2.5">
          <button
            className="p-1.5 rounded-lg text-gray-600 hover:bg-gray-200 transition cursor-pointer"
            onClick={() => setActiveChatUser(null)}
            title="Back to chats"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <SmartImage
            src={activeChatUser.photo}
            folder="profile_pics"
            transform="w-80,h-80,fo-face,c-maintain_ratio,f-auto,q-80"
            className="w-9 h-9 rounded-full object-cover"
            wrapperClassName="w-9 h-9 rounded-full shrink-0"
            alt={activeChatUser.name}
          />
          <div className="min-w-0">
            <div className="font-semibold text-gray-900 text-sm truncate">
              {activeChatUser.name}
            </div>
            <div className="text-xs text-gray-500 truncate">
              @{activeChatUser.username}
            </div>
          </div>
        </div>
      )}

      {/* Search Results Dropdown */}
      {!activeChatUser && searchResults.length > 0 && (
        <div className="absolute left-3 right-3 top-24 bg-white border border-gray-100 rounded-xl shadow-lg z-20 max-h-56 overflow-y-auto fade-in">
          {searchResults.map((u) => (
            <div
              key={u.username}
              className="flex items-center gap-2.5 px-3 py-2 cursor-pointer hover:bg-violet-50 transition"
              onClick={() => {
                setActiveChatUser(u);
                setSearchResults([]);
                setSearchTerm('');
                if (!chatList.some((chat) => chat.user?.username === u.username)) {
                  setChatList((prev) => [
                    { user: u, lastMessage: '', seen: true },
                    ...(Array.isArray(prev) ? prev : []),
                  ]);
                }
              }}
            >
              <SmartImage
                src={u.photo}
                folder="profile_pics"
                transform="w-80,h-80,fo-face,c-maintain_ratio,f-auto,q-80"
                className="w-8 h-8 rounded-full object-cover"
                wrapperClassName="w-8 h-8 rounded-full shrink-0"
                alt={u.name}
              />
              <div className="min-w-0">
                <div className="font-semibold text-gray-800 text-sm truncate">
                  {u.name}
                </div>
                <div className="text-xs text-gray-500">@{u.username}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Chat List or Message Thread */}
      {!activeChatUser ? (
        <div className="flex-1 overflow-y-auto">
          {chatsLoading && chatList.length === 0 ? (
            <ChatListSkeleton count={5} />
          ) : chatList.length === 0 ? (
            <div className="flex items-center justify-center text-center text-gray-400 text-sm h-48 px-6">
              No chats yet. Search for a user above to start a conversation!
            </div>
          ) : (
            <div className="divide-y divide-gray-100 fade-in">
              {chatList.map((chat) => (
                <button
                  type="button"
                  key={chat.user?.username}
                  onClick={() => setActiveChatUser(chat.user)}
                  className="w-full text-left flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-violet-50/50 transition"
                >
                  <SmartImage
                    src={chat.user?.photo}
                    folder="profile_pics"
                    transform="w-80,h-80,fo-face,c-maintain_ratio,f-auto,q-80"
                    className="w-10 h-10 rounded-full object-cover"
                    wrapperClassName="w-10 h-10 rounded-full shrink-0"
                    alt={chat.user?.name}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-gray-900 text-sm truncate">
                      {chat.user?.name}
                    </div>
                    <div className="text-xs text-gray-500 truncate">
                      {chat.lastMessage || `@${chat.user?.username}`}
                    </div>
                  </div>
                  {!chat.seen && (
                    <span className="w-2.5 h-2.5 rounded-full bg-pink-600 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0">
          {messagesLoading && messages.length === 0 ? (
            <MessagesSkeleton />
          ) : (
            <div className="flex-1 p-3 space-y-2 overflow-y-auto fade-in">
              {messages.map((msg, idx) => {
                const mine = msg.sender === user.username;
                return (
                  <div
                    key={msg._id || idx}
                    className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`px-3.5 py-2 rounded-2xl text-sm shadow-xs max-w-[78%] break-words transition-opacity ${
                        mine
                          ? 'bg-gradient-to-r from-pink-600 to-violet-600 text-white rounded-br-sm'
                          : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                      } ${msg.optimistic ? 'opacity-75' : 'opacity-100'}`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          )}

          <div className="border-t border-gray-100 p-2.5 flex gap-2 bg-slate-50/50">
            <input
              type="text"
              placeholder="Type a message..."
              className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button
              onClick={handleSend}
              disabled={!newMessage.trim()}
              className="bg-gradient-to-r from-pink-600 to-violet-600 text-white px-3.5 py-2 rounded-xl hover:opacity-95 transition disabled:opacity-40 cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessagingPanel;
