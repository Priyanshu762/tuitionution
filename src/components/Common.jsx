import React, { useEffect } from 'react';
import { X, Calendar, Clock, MapPin, User, FileText, CheckCircle2 } from 'lucide-react';

// 1. SlideOver (Right Side Drawer)
export const SlideOver = ({ isOpen, onClose, title, subtitle, children }) => {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose} 
      />

      <div className="fixed inset-y-0 right-0 pl-10 max-w-full flex sm:pl-16">
        <div className="w-screen max-w-2xl transform transition-transform duration-350 ease-out animate-slide-in-right">
          <div className="h-full flex flex-col bg-white dark:bg-zinc-950 border-l border-zinc-200 dark:border-zinc-800 shadow-2xl">
            {/* Header */}
            <div className="px-6 py-5 bg-zinc-50 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white tracking-tight">{title}</h2>
                {subtitle && <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">{subtitle}</p>}
              </div>
              <button 
                onClick={onClose} 
                className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 py-6 overflow-y-auto px-6">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 2. Modal (Center Popup)
export const Modal = ({ isOpen, onClose, title, children }) => {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose} 
      />

      {/* Box */}
      <div className="relative w-full max-w-lg bg-white dark:bg-zinc-950 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden transform transition-all animate-fade-in z-10">
        <div className="px-6 py-4.5 bg-zinc-50 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
          <h3 className="font-bold text-zinc-900 dark:text-white text-base tracking-tight">{title}</h3>
          <button 
            onClick={onClose} 
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>
        <div className="px-6 py-5 max-h-[80vh] overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

// 3. Badge (Colored status pill)
export const Badge = ({ status }) => {
  let style = "bg-zinc-100 text-zinc-800 border-zinc-200 dark:bg-zinc-900 dark:text-zinc-400 dark:border-zinc-800";
  
  switch (status) {
    case 'New':
      style = "bg-blue-50 text-blue-700 border-blue-200/60 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/25";
      break;
    case 'Contacted':
      style = "bg-purple-50 text-purple-700 border-purple-200/60 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/25";
      break;
    case 'Teacher Searching':
      style = "bg-amber-50 text-amber-700 border-amber-200/60 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/25";
      break;
    case 'Demo Scheduled':
      style = "bg-sky-50 text-sky-700 border-sky-200/60 dark:bg-sky-500/10 dark:text-sky-400 dark:border-sky-500/25";
      break;
    case 'Demo Completed':
      style = "bg-teal-50 text-teal-700 border-teal-200/60 dark:bg-teal-500/10 dark:text-teal-400 dark:border-teal-500/25";
      break;
    case 'Accepted':
    case 'Approved':
    case 'Paid':
    case 'Verified':
      style = "bg-emerald-50 text-emerald-700 border-emerald-200/60 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/25";
      break;
    case 'Rejected':
    case 'Cancelled':
    case 'Failed':
      style = "bg-rose-50 text-rose-700 border-rose-200/60 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/25";
      break;
    case 'Closed':
      style = "bg-zinc-100 text-zinc-600 border-zinc-200/60 dark:bg-zinc-800/80 dark:text-zinc-400 dark:border-zinc-700/80";
      break;
    default:
      break;
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${style}`}>
      <span className="w-1 h-1 rounded-full bg-current mr-1.5 animate-pulse-slow"></span>
      {status}
    </span>
  );
};

// 4. Timeline (Vertical trace)
export const Timeline = ({ items = [] }) => {
  if (items.length === 0) {
    return <div className="text-zinc-400 text-xs py-4">No timeline activities recorded yet.</div>;
  }

  return (
    <div className="flow-root py-2">
      <ul className="-mb-8">
        {items.map((item, itemIdx) => {
          const formattedDate = new Date(item.timestamp).toLocaleString([], {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });

          return (
            <li key={item.id || itemIdx}>
              <div className="relative pb-8">
                {itemIdx !== items.length - 1 ? (
                  <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-zinc-200 dark:bg-zinc-800" aria-hidden="true" />
                ) : null}
                <div className="relative flex space-x-3">
                  <div>
                    <span className="h-8 w-8 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-500 dark:text-zinc-400 ring-4 ring-white dark:ring-zinc-950">
                      {item.type.includes('Demo') ? (
                        <Calendar className="h-3.5 w-3.5" />
                      ) : item.type.includes('Message') || item.type.includes('WhatsApp') ? (
                        <Clock className="h-3.5 w-3.5" />
                      ) : item.type.includes('Commission') || item.type.includes('Fee') ? (
                        <FileText className="h-3.5 w-3.5 text-emerald-500" />
                      ) : item.type.includes('Joined') ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <User className="h-3.5 w-3.5" />
                      )}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                    <div>
                      <p className="text-xs text-zinc-800 dark:text-zinc-200 font-medium">
                        {item.summary || item.description}
                      </p>
                      {item.user && (
                        <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block mt-0.5">
                          Logged by: {item.user}
                        </span>
                      )}
                    </div>
                    <div className="text-right text-[10px] whitespace-nowrap text-zinc-400 dark:text-zinc-500 font-medium">
                      {formattedDate}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
