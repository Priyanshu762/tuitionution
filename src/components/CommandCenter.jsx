import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  X, AlertTriangle, UserCheck, Calendar, DollarSign, RefreshCw, Send, Sparkles, Plus, Play 
} from 'lucide-react';
import { Badge } from './Common';

import { useLocation, useNavigate } from 'react-router-dom';

export default function CommandCenter({ isOpen, onClose, onAddEnquiryClick, onScheduleDemoClick }) {
  const { 
    enquiries, 
    teachers, 
    demos, 
    revenueRecords, 
    updateDocumentStatus,
    assignTeacher,
    logActivity,
    addNotification,
    showToast
  } = useContext(AppContext);

  const navigate = useNavigate();

  if (!isOpen) return null;

  // Filter Command Center items
  const pendingAssignments = enquiries.filter(e => !e.assignedTeacherId && e.status === 'New').slice(0, 3);
  const pendingTeachers = teachers.filter(t => t.status === 'Pending Approval').slice(0, 3);
  const todayDemos = demos.filter(d => d.status === 'Scheduled').slice(0, 3);
  
  // Simulated failed communications
  const failedComms = [
    { id: 'f-1', parent: 'Sanjay Gupta', phone: '+91 99887 76655', error: 'WhatsApp API Rate Limit', template: 'Demo Scheduled' },
    { id: 'f-2', parent: 'Amit Sen', phone: '+91 91234 56789', error: 'Carrier Route Blocked', template: 'Welcome Message' }
  ];

  // Simulated revenue alerts (pending commission collection)
  const revenueAlerts = [
    { id: 'a-1', student: 'Rahul Gupta', amount: '₹2,500', due: '2 days overdue', status: 'Pending Verification' },
    { id: 'a-2', student: 'Aditya Sen', amount: '₹4,000', due: 'Overdue 24h', status: 'Bank Transfer Processing' }
  ];

  const handleApproveTeacher = (teacherId, teacherName) => {
    updateDocumentStatus(teacherId, 'Aadhaar', 'Verified');
    updateDocumentStatus(teacherId, 'PAN', 'Verified');
    
    // Update teacher overall status
    teachers.forEach(t => {
      if (t.id === teacherId) t.status = 'Approved';
    });
    
    logActivity("Profile Approved", `Tutor ${teacherName} credentials approved by Admin`, "Super Admin", teacherId, "Security");
    addNotification("Tutor Approved", `${teacherName} profile is now active.`, 'matching');
  };

  const handleRetryComm = (id, parent) => {
    logActivity("Message Retried", `Resent notification template to ${parent}`, "Operations", id, "Communications");
    addNotification("Message Sent", `Retry successful for ${parent}`, 'comms');
    showToast(`Success: Retried and delivered message to ${parent}`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-zinc-950/80 backdrop-blur-md" onClick={onClose} />

      {/* Panel */}
      <div className="relative w-full max-w-5xl bg-zinc-950 border border-zinc-900 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-zinc-300 animate-fade-in z-10">
        
        {/* Command Header */}
        <div className="px-6 py-4.5 bg-zinc-900/50 border-b border-zinc-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse-slow"></div>
            <h2 className="font-extrabold text-white text-sm uppercase tracking-widest">Admin Command Console</h2>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 rounded-lg border border-zinc-800 hover:bg-zinc-900 text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Console Grid */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Column 1: Operational Tasks */}
          <div className="space-y-6">
            
            {/* Quick Macros */}
            <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-900 space-y-3">
              <span className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-widest block">Quick Macros</span>
              <div className="grid grid-cols-1 gap-2">
                <button 
                  onClick={() => { onClose(); onAddEnquiryClick(); }}
                  className="w-full flex items-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Create New Enquiry
                </button>
                <button 
                  onClick={() => { onClose(); onScheduleDemoClick(); }}
                  className="w-full flex items-center gap-2 px-3 py-2 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-200 rounded-lg text-xs font-semibold transition-all"
                >
                  <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                  Schedule Demo Slot
                </button>
                <button 
                  onClick={() => { onClose(); navigate('/marketplace'); }}
                  className="w-full flex items-center gap-2 px-3 py-2 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-200 rounded-lg text-xs font-semibold transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Open Tutor Marketplace
                </button>
              </div>
            </div>

            {/* Today's Demos */}
            <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-900 space-y-3">
              <span className="text-[10px] font-extrabold text-zinc-500 uppercase tracking-widest block">Today's Demos ({todayDemos.length})</span>
              <div className="space-y-2.5">
                {todayDemos.length === 0 ? (
                  <p className="text-xs text-zinc-500 italic py-2">No demos scheduled for today.</p>
                ) : (
                  todayDemos.map(demo => (
                    <div key={demo.id} className="p-2.5 rounded-lg bg-zinc-900/60 border border-zinc-900 flex justify-between items-center text-xs">
                      <div>
                        <span className="font-bold text-zinc-200 block">{demo.studentName}</span>
                        <span className="text-[10px] text-zinc-500">{demo.subject} • {demo.time}</span>
                      </div>
                      <Badge status="Demo Scheduled" />
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

          {/* Column 2: Alerts & Matchings */}
          <div className="space-y-6">
            
            {/* Pending Assignments */}
            <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-900 space-y-3">
              <span className="text-[10px] font-extrabold text-amber-500 uppercase tracking-widest block flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                No Tutor Matched ({pendingAssignments.length})
              </span>
              <div className="space-y-2.5">
                {pendingAssignments.length === 0 ? (
                  <p className="text-xs text-zinc-500 italic py-2">All enquiries matched successfully.</p>
                ) : (
                  pendingAssignments.map(enq => (
                    <div key={enq.id} className="p-2.5 rounded-lg bg-zinc-900/60 border border-zinc-900 flex justify-between items-center text-xs">
                      <div>
                        <span className="font-bold text-zinc-200 block">{enq.studentName}</span>
                        <span className="text-[10px] text-zinc-500">{enq.subject} • {enq.location}</span>
                      </div>
                      <button
                        onClick={() => { onClose(); navigate('/enquiries'); }}
                        className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-[10px] font-bold text-zinc-300 rounded border border-zinc-700"
                      >
                        Match AI
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Pending Teacher Approvals */}
            <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-900 space-y-3">
              <span className="text-[10px] font-extrabold text-zinc-500 uppercase tracking-widest block flex items-center gap-1.5">
                <UserCheck className="h-3.5 w-3.5 text-indigo-400" />
                Tutor Applications ({pendingTeachers.length})
              </span>
              <div className="space-y-2.5">
                {pendingTeachers.length === 0 ? (
                  <p className="text-xs text-zinc-500 italic py-2">No pending applications.</p>
                ) : (
                  pendingTeachers.map(teach => (
                    <div key={teach.id} className="p-2.5 rounded-lg bg-zinc-900/60 border border-zinc-900 flex justify-between items-center text-xs">
                      <div>
                        <span className="font-bold text-zinc-200 block">{teach.name}</span>
                        <span className="text-[10px] text-zinc-500">{teach.subjects.join(', ')} • {teach.experience} yrs</span>
                      </div>
                      <button
                        onClick={() => handleApproveTeacher(teach.id, teach.name)}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-[10px] font-bold text-white rounded shadow-sm transition-colors"
                      >
                        Approve
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

          {/* Column 3: Communication & Invoicing */}
          <div className="space-y-6">
            
            {/* Failed Communications */}
            <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-900 space-y-3">
              <span className="text-[10px] font-extrabold text-rose-500 uppercase tracking-widest block flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 text-rose-500" />
                Failed Dispatch Logs
              </span>
              <div className="space-y-2.5">
                {failedComms.map(f => (
                  <div key={f.id} className="p-2.5 rounded-lg bg-zinc-900/60 border border-zinc-900 flex justify-between items-center text-xs">
                    <div className="max-w-[70%]">
                      <span className="font-bold text-zinc-200 block truncate">{f.parent}</span>
                      <span className="text-[10px] text-rose-400 font-bold block">{f.error}</span>
                      <span className="text-[9px] text-zinc-500 block">Template: {f.template}</span>
                    </div>
                    <button
                      onClick={() => handleRetryComm(f.id, f.parent)}
                      className="p-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 rounded border border-zinc-700"
                      title="Retry Dispatch"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Revenue / Invoicing alerts */}
            <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-900 space-y-3">
              <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-widest block flex items-center gap-1.5">
                <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
                Revenue & Commission Alerts
              </span>
              <div className="space-y-2.5">
                {revenueAlerts.map(a => (
                  <div key={a.id} className="p-2.5 rounded-lg bg-zinc-900/60 border border-zinc-900 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-zinc-200 block">{a.student}</span>
                      <span className="text-[9px] text-rose-400 font-medium block">{a.due}</span>
                      <span className="text-[10px] text-zinc-500 block">{a.status}</span>
                    </div>
                    <span className="font-extrabold text-emerald-400 text-xs">{a.amount}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
