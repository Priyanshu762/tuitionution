import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  Terminal, Search, SlidersHorizontal, Trash2, ShieldAlert, CheckCircle2, User 
} from 'lucide-react';

export default function ActivityHistory() {
  const { activities, role, showToast } = useContext(AppContext);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [keyword, setKeyword] = useState('');

  const categories = ["All", "CRM", "Matching", "Operations", "Billing", "Security", "General"];

  const filteredActivities = activities.filter(act => {
    const matchesCategory = categoryFilter === 'All' || act.category === categoryFilter;
    const matchesKeyword = keyword === '' || 
      act.description.toLowerCase().includes(keyword.toLowerCase()) ||
      act.user.toLowerCase().includes(keyword.toLowerCase()) ||
      act.type.toLowerCase().includes(keyword.toLowerCase()) ||
      act.id.toLowerCase().includes(keyword.toLowerCase());

    return matchesCategory && matchesKeyword;
  });

  const getCategoryBadge = (cat) => {
    switch (cat) {
      case 'CRM': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      case 'Matching': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'Operations': return 'text-purple-500 bg-purple-500/10 border-purple-500/20';
      case 'Billing': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      case 'Security': return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
      default: return 'text-zinc-550 bg-zinc-500/10 border-zinc-500/20';
    }
  };

  return (
    <div className="space-y-5 pb-12 animate-fade-in text-left">
      
      {/* Module Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-zinc-900 dark:text-white tracking-tight flex items-center gap-1.5">
            Global Activity History
          </h1>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">Searchable audit trail tracking all actions, status changes, and billing logs.</p>
        </div>

        {/* Clear Logs Sim */}
        <button
          onClick={() => showToast("Logs archived successfully. Active database snapshot retained.", "success")}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-450 hover:text-rose-400 rounded-lg text-xs font-semibold shadow-sm transition-all"
        >
          <Trash2 className="h-4 w-4" />
          <span>Archive Audit Logs</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 flex flex-wrap items-center gap-3 justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-zinc-400 text-xs pr-1">
            <SlidersHorizontal className="h-4.5 w-4.5" />
            <span className="font-extrabold">Category:</span>
          </div>

          <div className="flex flex-wrap gap-1">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wider border transition-all ${
                  categoryFilter === cat
                    ? 'bg-zinc-900 text-indigo-500 border-zinc-800 dark:border-zinc-805 shadow-sm'
                    : 'bg-transparent text-zinc-450 border-transparent hover:bg-zinc-50 dark:hover:bg-zinc-900/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Keyword filter */}
        <div className="relative w-full sm:w-64 mt-2 sm:mt-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
          <input
            type="text"
            placeholder="Search keywords..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full pl-9 pr-3 py-1 bg-zinc-50 dark:bg-zinc-900/40 text-xs border border-zinc-200 dark:border-zinc-850 rounded-lg focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="border border-zinc-200/60 dark:border-zinc-900 rounded-xl bg-white dark:bg-zinc-950 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-150 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/10 text-zinc-400 font-extrabold uppercase text-[9px] tracking-wider">
                <th className="py-3 px-4">Log ID</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Domain Category</th>
                <th className="py-3 px-4">Event Type</th>
                <th className="py-3 px-4">Logged Description</th>
                <th className="py-3 px-4 text-right">Authorized User</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900/50 text-zinc-700 dark:text-zinc-300 font-medium">
              {filteredActivities.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-zinc-450 italic">No audit records found.</td>
                </tr>
              ) : (
                filteredActivities.slice(0, 100).map(act => {
                  const formattedTime = new Date(act.timestamp).toLocaleString([], {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit'
                  });

                  return (
                    <tr key={act.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20 transition-colors">
                      <td className="py-3 px-4 font-bold text-indigo-500 dark:text-indigo-400">{act.id}</td>
                      <td className="py-3 px-4 text-zinc-450 text-[10px] whitespace-nowrap">{formattedTime}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex px-2 py-0.5 rounded text-[8px] font-extrabold uppercase border ${getCategoryBadge(act.category)}`}>
                          {act.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-bold text-zinc-850 dark:text-zinc-200">{act.type}</td>
                      <td className="py-3 px-4 text-zinc-650 dark:text-zinc-400 leading-snug">{act.description}</td>
                      <td className="py-3 px-4 text-right text-[10px] font-bold text-zinc-400">
                        {act.user}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
