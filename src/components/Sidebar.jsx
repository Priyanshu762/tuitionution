import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  LayoutDashboard, 
  UserSquare2, 
  CalendarDays, 
  Users2, 
  FolderLock, 
  Globe, 
  Mail, 
  DollarSign, 
  ShieldCheck, 
  FileCheck, 
  BarChart3, 
  Terminal,
  Sun,
  Moon,
  Monitor
} from 'lucide-react';

import { useNavigate, useLocation } from 'react-router-dom';

export default function Sidebar() {
  const { 
    theme, 
    setTheme, 
    role
  } = useContext(AppContext);

  const navigate = useNavigate();
  const location = useLocation();

  const menuGroups = role === 'Teacher' ? [
    {
      group: "Teacher Workspace",
      items: [
        { name: "My Profile", icon: UserSquare2, path: "/teachers/T-1001" },
        { name: "Tutor Marketplace", icon: Globe, path: "/marketplace" },
        { name: "Assigned Trials", icon: CalendarDays, path: "/demos" },
        { name: "My Students", icon: Users2, path: "/students" },
      ]
    }
  ] : [
    {
      group: "Core Operations",
      items: [
        { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
        { name: "Enquiries CRM", icon: UserSquare2, path: "/enquiries" },
        { name: "Demo Schedules", icon: CalendarDays, path: "/demos" },
        { name: "Active Students", icon: Users2, path: "/students" },
      ]
    },
    {
      group: "Tutor Pool",
      items: [
        { name: "Tutor Directory", icon: FolderLock, path: "/teachers" },
        { name: "Tutor Marketplace", icon: Globe, path: "/marketplace" },
        { name: "Upload Center", icon: FileCheck, path: "/documents" },
      ]
    },
    {
      group: "Financials & Comms",
      items: [
        { name: "Revenue & Fees", icon: DollarSign, path: "/revenue" },
        { name: "Comm Center", icon: Mail, path: "/comms" },
        { name: "Global Audit Log", icon: Terminal, path: "/activities" },
      ]
    },
    {
      group: "Management",
      items: [
        { name: "Roles & Permissions", icon: ShieldCheck, path: "/permissions" },
        { name: "Advanced Analytics", icon: BarChart3, path: "/analytics" },
      ]
    }
  ];

  const handleItemClick = (path) => {
    navigate(path);
  };

  const isItemActive = (item) => {
    if (item.path === '/teachers') {
      return location.pathname === '/teachers';
    }
    return location.pathname.startsWith(item.path);
  };

  return (
    <aside className="w-64 bg-zinc-950 text-zinc-400 border-r border-zinc-900 flex flex-col h-screen select-none shrink-0">
      {/* Brand Header */}
      <div className="h-16 px-6 border-b border-zinc-900 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-500 to-indigo-600 flex items-center justify-center text-white font-extrabold text-base shadow-lg shadow-emerald-500/10">
            TU
          </div>
          <div>
            <span className="text-white font-extrabold text-sm tracking-tight block leading-none">TuitionUtion</span>
            <span className="text-[10px] text-zinc-500 font-bold block mt-0.5 uppercase tracking-wider">Enterprise CRM</span>
          </div>
        </div>
      </div>

      {/* Role State Indicator */}
      <div className="mx-4 mt-4 px-3.5 py-2.5 rounded-lg bg-zinc-900/60 border border-zinc-900 flex items-center gap-2.5">
        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse-slow"></div>
        <div className="truncate">
          <span className="text-[9px] text-zinc-500 font-extrabold uppercase tracking-widest block leading-none">Active Profile</span>
          <span className="text-xs text-zinc-300 font-semibold truncate block mt-0.5">{role}</span>
        </div>
      </div>

      {/* Menu Groups */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {menuGroups.map((group, gIdx) => (
          <div key={gIdx} className="space-y-1">
            <span className="px-3 text-[10px] font-extrabold text-zinc-600 dark:text-zinc-500 uppercase tracking-widest block mb-2">
              {group.group}
            </span>
            {group.items.map((item, iIdx) => {
              const Icon = item.icon;
              const isActive = isItemActive(item);
              return (
                <button
                  key={iIdx}
                  onClick={() => handleItemClick(item.path)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-lg transition-all ${
                    isActive 
                      ? "bg-zinc-900 text-emerald-400 border border-zinc-800 shadow-sm" 
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40 border border-transparent"
                  }`}
                >
                  <Icon className={`h-4.5 w-4.5 ${isActive ? "text-emerald-400" : "text-zinc-500"}`} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Theme Settings & Version Footer */}
      <div className="p-4 border-t border-zinc-900 flex items-center justify-between gap-2.5">
        <div className="text-[10px] text-zinc-600 font-bold uppercase tracking-wider">
          v3.4.1 (Stable)
        </div>
        <div className="flex bg-zinc-900/60 rounded-lg p-0.5 border border-zinc-800 shrink-0">
          <button
            onClick={() => setTheme('light')}
            className={`p-1.5 rounded-md transition-all cursor-pointer ${theme === 'light' ? 'bg-zinc-800 text-emerald-400 shadow-sm border border-zinc-700/50' : 'text-zinc-500 hover:text-zinc-300'}`}
            title="Light Mode"
          >
            <Sun className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setTheme('dark')}
            className={`p-1.5 rounded-md transition-all cursor-pointer ${theme === 'dark' ? 'bg-zinc-800 text-emerald-400 shadow-sm border border-zinc-700/50' : 'text-zinc-500 hover:text-zinc-300'}`}
            title="Dark Mode"
          >
            <Moon className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setTheme('system')}
            className={`p-1.5 rounded-md transition-all cursor-pointer ${theme === 'system' ? 'bg-zinc-800 text-emerald-400 shadow-sm border border-zinc-700/50' : 'text-zinc-500 hover:text-zinc-300'}`}
            title="System Mode"
          >
            <Monitor className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
