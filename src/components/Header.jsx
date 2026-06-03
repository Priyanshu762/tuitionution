import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { Bell, Search, Terminal, ChevronDown, User, Check, Sparkles } from 'lucide-react';
import { useLocation } from 'react-router-dom';

export default function Header({ onOpenCommandCenter }) {
  const { 
    role, 
    setRole, 
    searchQuery, 
    setSearchQuery, 
    notifications, 
    setNotifications
  } = useContext(AppContext);

  const location = useLocation();

  const getTabNameFromPath = (path) => {
    if (path.startsWith('/dashboard')) return 'Dashboard';
    if (path.startsWith('/enquiries')) return 'Enquiries';
    if (path.startsWith('/teachers')) return 'Teachers';
    if (path.startsWith('/marketplace')) return 'Marketplace';
    if (path.startsWith('/demos')) return 'Demos';
    if (path.startsWith('/students')) return 'Students';
    if (path.startsWith('/revenue')) return 'Revenue';
    if (path.startsWith('/comms')) return 'Comms';
    if (path.startsWith('/documents')) return 'Documents';
    if (path.startsWith('/activities')) return 'Activities';
    if (path.startsWith('/permissions')) return 'Permissions';
    if (path.startsWith('/analytics')) return 'Analytics';
    return 'Dashboard';
  };

  const activeTabName = getTabNameFromPath(location.pathname);
  const [roleOpen, setRoleOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const roles = ["Super Admin", "Admin", "Staff Manager", "Counsellor", "Operations", "Teacher"];

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    setRoleOpen(false);
  };

  return (
    <header className="h-16 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-900 px-6 flex items-center justify-between z-40 select-none">
      {/* Search Bar / Context Identifier */}
      <div className="flex items-center gap-4 flex-1 max-w-md">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 dark:text-zinc-500" />
          <input
            type="text"
            placeholder={`Search across ${activeTabName.toLowerCase()}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 text-zinc-800 dark:text-zinc-200 text-xs focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all placeholder-zinc-400 dark:placeholder-zinc-500"
          />
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-3.5">
        {/* Command Center Quick Access */}
        <button
          onClick={onOpenCommandCenter}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 text-xs font-semibold transition-all cursor-pointer"
        >
          <Terminal className="h-3.5 w-3.5 text-indigo-500" />
          <span className="hidden sm:inline">Command Center</span>
          <span className="hidden lg:inline px-1 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-[8px] text-zinc-400 font-bold ml-1">⌘K</span>
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button 
            onClick={() => { setNotifOpen(!notifOpen); setRoleOpen(false); }}
            className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors relative cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-white dark:ring-zinc-950"></span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl shadow-xl z-50 overflow-hidden animate-fade-in">
              <div className="px-4 py-3 bg-zinc-50 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-900 dark:text-white">Recent Alerts</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllRead}
                    className="text-[10px] font-bold text-emerald-500 hover:text-emerald-400 cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-900">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-xs text-zinc-500">No new alerts.</div>
                ) : (
                  notifications.map(notif => (
                    <div 
                      key={notif.id} 
                      className={`p-3 text-xs transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900/30 ${
                        !notif.read ? 'bg-zinc-50/50 dark:bg-zinc-900/20' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <span className={`font-bold ${!notif.read ? 'text-zinc-900 dark:text-white' : 'text-zinc-600 dark:text-zinc-400'}`}>
                          {notif.title}
                        </span>
                        <span className="text-[9px] text-zinc-400 dark:text-zinc-500 whitespace-nowrap">{notif.time}</span>
                      </div>
                      <p className="text-zinc-500 dark:text-zinc-400 text-[11px] mt-0.5 leading-snug">{notif.desc}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Role Select Dropdown */}
        <div className="relative">
          <button 
            onClick={() => { setRoleOpen(!roleOpen); setNotifOpen(false); }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 text-xs font-semibold cursor-pointer select-none transition-colors"
          >
            <div className="w-5 h-5 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-500 font-extrabold text-[10px]">
              {role.charAt(0)}
            </div>
            <span className="max-w-[80px] sm:max-w-none truncate">{role}</span>
            <ChevronDown className="h-3 w-3 text-zinc-400 dark:text-zinc-500" />
          </button>

          {roleOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl shadow-xl z-50 py-1 divide-y divide-zinc-100 dark:divide-zinc-900 animate-fade-in">
              <div className="px-3.5 py-2">
                <span className="text-[9px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block">Simulate Role</span>
              </div>
              <div className="py-1">
                {roles.map(r => (
                  <button
                    key={r}
                    onClick={() => handleRoleChange(r)}
                    className="w-full flex items-center justify-between px-3.5 py-2 text-xs text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-900/60 font-medium transition-colors text-left"
                  >
                    <span>{r}</span>
                    {role === r && <Check className="h-3.5 w-3.5 text-emerald-500" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
