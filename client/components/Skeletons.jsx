import React from 'react';

const Bone = ({ className = '' }) => (
  <div className={`skeleton-shimmer rounded-md ${className}`} aria-hidden="true" />
);

export const ProfileCardSkeleton = () => (
  <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 space-y-5">
    <div className="flex flex-col items-center space-y-3">
      <Bone className="w-24 h-24 rounded-full" />
      <Bone className="h-5 w-36" />
      <Bone className="h-4 w-24" />
      <Bone className="h-3.5 w-20 rounded-full" />
    </div>
    <div className="space-y-3 pt-2 border-t border-gray-100">
      <Bone className="h-4 w-4/5" />
      <Bone className="h-4 w-3/5" />
      <Bone className="h-4 w-2/3" />
    </div>
    <div className="space-y-2.5 pt-3 border-t border-gray-100">
      <Bone className="h-4 w-28" />
      {[0, 1].map((i) => (
        <div key={i} className="flex items-center gap-3 p-2 border border-gray-100 rounded-lg">
          <Bone className="w-9 h-9 rounded-full shrink-0" />
          <div className="flex-1 space-y-1.5">
            <Bone className="h-3.5 w-28" />
            <Bone className="h-3 w-20" />
          </div>
          <Bone className="h-6 w-16 rounded-md" />
        </div>
      ))}
    </div>
  </div>
);

export const StartupCardSkeleton = ({ count = 3 }) => (
  <div className="space-y-6">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden max-w-lg mx-auto"
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 bg-gray-50/70">
          <Bone className="w-10 h-10 rounded-full shrink-0" />
          <div className="flex-1 space-y-1.5">
            <Bone className="h-3.5 w-32" />
            <Bone className="h-3 w-20" />
          </div>
          <Bone className="h-5 w-14 rounded-full" />
        </div>
        <Bone className="w-full h-48 rounded-none" />
        <div className="p-4 space-y-3">
          <Bone className="h-5 w-2/3" />
          <Bone className="h-3.5 w-full" />
          <Bone className="h-3.5 w-4/5" />
          <div className="flex gap-2 pt-2">
            <Bone className="h-9 flex-1 rounded-lg" />
            <Bone className="h-9 flex-1 rounded-lg" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

export const FeaturedStartupsSkeleton = ({ count = 6 }) => (
  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
      >
        <Bone className="w-full h-48 rounded-none" />
        <div className="p-6 space-y-3">
          <Bone className="h-6 w-2/3" />
          <Bone className="h-4 w-full" />
          <Bone className="h-4 w-5/6" />
          <div className="flex items-center justify-between pt-3">
            <Bone className="h-6 w-20 rounded-full" />
            <Bone className="h-4 w-24" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

export const ChatListSkeleton = ({ count = 5 }) => (
  <div className="space-y-1 p-2">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="flex items-center gap-3 px-3 py-2.5 rounded-lg">
        <Bone className="w-10 h-10 rounded-full shrink-0" />
        <div className="flex-1 space-y-1.5">
          <Bone className="h-3.5 w-28" />
          <Bone className="h-3 w-40" />
        </div>
      </div>
    ))}
  </div>
);

export const MessagesSkeleton = () => (
  <div className="flex-1 p-3 space-y-3 overflow-hidden">
    <div className="flex justify-start">
      <Bone className="h-9 w-40 rounded-xl" />
    </div>
    <div className="flex justify-end">
      <Bone className="h-9 w-48 rounded-xl" />
    </div>
    <div className="flex justify-start">
      <Bone className="h-12 w-52 rounded-xl" />
    </div>
    <div className="flex justify-end">
      <Bone className="h-9 w-36 rounded-xl" />
    </div>
  </div>
);

export const RequestListSkeleton = () => (
  <div className="p-6 w-full mx-auto bg-white shadow-sm rounded-xl border border-gray-100">
    <Bone className="h-7 w-48 mb-6" />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {[0, 1].map((col) => (
        <div key={col} className="space-y-3 p-4 rounded-xl border border-gray-100 bg-gray-50/40">
          <Bone className="h-5 w-36 mb-4" />
          {[0, 1, 2].map((card) => (
            <div key={card} className="p-4 bg-white rounded-lg border border-gray-100 space-y-2.5">
              <Bone className="h-4 w-2/3" />
              <Bone className="h-3.5 w-1/2" />
              <Bone className="h-3.5 w-full" />
              <Bone className="h-6 w-20 rounded-full" />
            </div>
          ))}
        </div>
      ))}
    </div>
  </div>
);

export const TaskBoardSkeleton = () => (
  <div className="p-6 w-full space-y-6">
    <div className="flex justify-between items-center">
      <Bone className="h-7 w-48" />
      <Bone className="h-9 w-28 rounded-lg" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {[0, 1, 2].map((col) => (
        <div key={col} className="bg-white rounded-xl border border-gray-100 p-4 space-y-3">
          <Bone className="h-5 w-24 mb-2" />
          {[0, 1].map((card) => (
            <div key={card} className="p-3.5 rounded-lg border border-gray-100 space-y-2">
              <Bone className="h-4 w-3/4" />
              <Bone className="h-3.5 w-full" />
              <Bone className="h-3 w-1/2" />
              <Bone className="h-8 w-full rounded-md" />
            </div>
          ))}
        </div>
      ))}
    </div>
  </div>
);

export const DocumentListSkeleton = () => (
  <div className="p-4 w-full space-y-4">
    <Bone className="h-7 w-40 mb-4" />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="bg-white rounded-xl border border-gray-100 p-5 space-y-3">
          <Bone className="h-5 w-28" />
          <Bone className="h-3.5 w-1/2" />
          <Bone className="h-3.5 w-2/3" />
          <Bone className="h-3.5 w-full" />
          <Bone className="h-3.5 w-5/6" />
        </div>
      ))}
    </div>
  </div>
);

export const AnalyticsSkeleton = () => (
  <div className="p-4 w-full bg-white rounded-xl border border-gray-100 shadow-sm space-y-6">
    <Bone className="h-7 w-48" />
    <div className="flex gap-3">
      <Bone className="h-9 w-28 rounded-lg" />
      <Bone className="h-9 w-28 rounded-lg" />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {[0, 1].map((i) => (
        <div key={i} className="bg-gray-50/70 p-5 rounded-xl border border-gray-100 space-y-4">
          <Bone className="h-5 w-40" />
          <Bone className="h-64 w-full rounded-xl" />
        </div>
      ))}
    </div>
  </div>
);

export const UserGridSkeleton = ({ count = 6 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="p-4 bg-white rounded-xl border border-gray-100 shadow-sm space-y-2.5">
        <Bone className="h-4 w-3/4" />
        <Bone className="h-3.5 w-1/2" />
        <Bone className="h-3.5 w-5/6" />
        <Bone className="h-3.5 w-2/3" />
        <Bone className="h-5 w-20 rounded-full" />
      </div>
    ))}
  </div>
);

export const FormSkeleton = () => (
  <div className="w-full bg-white rounded-xl shadow-sm border border-gray-100 p-6 max-w-6xl mx-auto">
    <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
      <div className="flex flex-col items-center space-y-3">
        <Bone className="w-28 h-28 rounded-full" />
        <Bone className="h-5 w-32" />
        <Bone className="h-4 w-24" />
        <Bone className="h-9 w-24 rounded-lg" />
      </div>
      <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Bone className="h-3.5 w-24" />
            <Bone className="h-10 w-full rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const PageShellSkeleton = () => (
  <div className="min-h-screen bg-gray-50 flex flex-col">
    <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-white border-b border-gray-100">
      <Bone className="h-6 w-32" />
      <div className="flex items-center gap-3">
        <Bone className="w-8 h-8 rounded-full" />
        <Bone className="h-8 w-24 rounded-full" />
        <Bone className="w-8 h-8 rounded-full" />
      </div>
    </div>
    <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-5 max-w-7xl w-full mx-auto">
      <div className="hidden md:block">
        <ProfileCardSkeleton />
      </div>
      <div>
        <StartupCardSkeleton count={2} />
      </div>
      <div className="hidden md:block">
        <div className="bg-white rounded-xl border border-gray-100 p-4 h-[70vh] space-y-3">
          <Bone className="h-8 w-full rounded-lg" />
          <ChatListSkeleton count={6} />
        </div>
      </div>
    </div>
  </div>
);
