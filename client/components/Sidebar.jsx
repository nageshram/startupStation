import { Link, useLocation } from 'react-router-dom';
import {
  User,
  Inbox,
  CheckSquare,
  Rocket,
  BarChart3,
  Building2,
  Users,
  FileText,
} from 'lucide-react';
import SmartImage from './SmartImage';

const Sidebar = ({ user }) => {
  const location = useLocation();

  if (!user) {
    return (
      <aside className="h-full p-5 bg-slate-900 rounded-none sm:rounded-2xl m-0 sm:m-3 space-y-6">
        <div className="flex flex-col items-center space-y-3 pb-4 border-b border-slate-700">
          <div className="w-20 h-20 rounded-full bg-slate-800 animate-pulse" />
          <div className="h-4 w-28 rounded bg-slate-800 animate-pulse" />
          <div className="h-3 w-20 rounded bg-slate-800 animate-pulse" />
        </div>
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-9 rounded-xl bg-slate-800 animate-pulse" />
          ))}
        </div>
      </aside>
    );
  }

  const navItems = [
    { to: '/dashboard', label: 'Profile', icon: User, exact: true },
    { to: '/dashboard/requests', label: 'Requests', icon: Inbox },
  ];

  if (user.designation === 'Founder') {
    navItems.push(
      { to: '/dashboard/founder-tasks', label: 'Tasks', icon: CheckSquare },
      { to: '/dashboard/manage-startup', label: 'My Startup', icon: Rocket }
    );
    if (user?.startupId) {
      navItems.push({
        to: '/dashboard/founder-analytics',
        label: 'Analytics',
        icon: BarChart3,
      });
    }
  }

  if (user.designation === 'Dev' && user?.dev?.teamId) {
    navItems.push({
      to: '/dashboard/dev-tasks',
      label: 'Tasks',
      icon: CheckSquare,
    });
  }

  if (user.designation === 'Admin') {
    navItems.push(
      { to: '/dashboard/all-startups', label: 'Startups', icon: Building2 },
      { to: '/dashboard/all-users', label: 'Users', icon: Users }
    );
  }

  if (user.designation === 'Investor') {
    navItems.push({
      to: '/dashboard/investor-analytics',
      label: 'Analytics',
      icon: BarChart3,
    });
  }

  navItems.push({
    to: '/dashboard/documents',
    label: 'Documents',
    icon: FileText,
  });

  const isActive = (item) =>
    item.exact
      ? location.pathname === item.to || location.pathname === `${item.to}/`
      : location.pathname.startsWith(item.to);

  return (
    <aside className="h-full p-5 sm:m-3 shadow-lg bg-slate-900 sm:rounded-2xl flex flex-col">
      <div className="flex flex-col items-center gap-2.5 pb-5 mb-4 border-b border-slate-700/80">
        <SmartImage
          src={user.photo}
          folder="profile_pics"
          transform="w-200,h-200,fo-face,c-maintain_ratio,f-auto,q-80"
          alt={user.name}
          className="w-20 h-20 rounded-full object-cover border-2 border-pink-500/60 shadow-md"
          wrapperClassName="w-20 h-20 rounded-full"
        />
        <div className="text-center">
          <h5 className="text-base font-bold text-white leading-tight">
            {user.name}
          </h5>
          <p className="text-xs text-pink-400 font-medium mt-0.5">
            @{user.username}
          </p>
          <span className="inline-block mt-2 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide rounded-full bg-slate-800 text-violet-300 border border-slate-700">
            {user.designation}
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                active
                  ? 'bg-gradient-to-r from-pink-600 to-violet-600 text-white shadow-md shadow-pink-600/20'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
