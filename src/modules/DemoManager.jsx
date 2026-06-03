import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { SlideOver, Modal, Badge } from '../components/Common';
import { 
  CalendarDays, Calendar, Clock, BookOpen, User, Check, X, AlertCircle, ChevronLeft, ChevronRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function DemoManager() {
  const { 
    demos, 
    teachers, 
    enquiries, 
    students,
    completeDemo, 
    logActivity, 
    addNotification,
    showToast,
    role
  } = useContext(AppContext);

  const navigate = useNavigate();

  // States
  const [viewMode, setViewMode] = useState('Timeline'); // Calendar or Timeline
  const [activeOutcomeDemo, setActiveOutcomeDemo] = useState(null);
  const [demoOutcome, setDemoOutcome] = useState('Accepted');
  const [outcomeNotes, setOutcomeNotes] = useState('');

  // Filter demos for Teacher role
  const visibleDemos = role === 'Teacher' ? demos.filter(d => d.teacherId === 'T-1001') : demos;

  // Compute Demo Stats
  const totalDemos = visibleDemos.length;
  const scheduledCount = visibleDemos.filter(d => d.status === 'Scheduled').length;
  const completedCount = visibleDemos.filter(d => d.status === 'Completed').length;
  
  // Custom outcome calculations
  const acceptedCount = visibleDemos.filter(d => d.status === 'Completed' && d.notes.includes('Accepted')).length;
  const successRate = completedCount > 0 ? Math.round((acceptedCount / completedCount) * 100) : 80;

  // Simple hardcoded date tracker for calendar (June 2026)
  const currentMonth = "June 2026";
  const daysInJune = Array.from({ length: 30 }, (_, i) => i + 1);

  const getDemosForDay = (day) => {
    const formattedDay = `2026-06-${day.toString().padStart(2, '0')}`;
    return visibleDemos.filter(d => d.date === formattedDay);
  };

  const handleOpenOutcomeModal = (demo) => {
    setActiveOutcomeDemo(demo);
    setDemoOutcome('Accepted');
    setOutcomeNotes('Demo class was conducted successfully. Parents were extremely satisfied and agreed to enroll.');
  };

  const handleLogOutcomeSubmit = (e) => {
    e.preventDefault();
    if (!activeOutcomeDemo) return;

    completeDemo(activeOutcomeDemo.id, demoOutcome, outcomeNotes);
    setActiveOutcomeDemo(null);
    showToast(`Outcome recorded. Student placement updated.`, 'success');
  };

  return (
    <div className="space-y-5 pb-12 animate-fade-in text-left">
      
      {/* Module Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-zinc-900 dark:text-white tracking-tight">Demo Trial Management</h1>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium font-semibold">Coordinate trial sessions, log parental feedback, and finalize placements.</p>
        </div>

        {/* View Switcher */}
        <div className="flex rounded-lg border border-zinc-200 dark:border-zinc-800 p-1 bg-zinc-50 dark:bg-zinc-900/40">
          <button
            onClick={() => setViewMode('Timeline')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
              viewMode === 'Timeline' 
                ? 'bg-white dark:bg-zinc-950 text-indigo-500 shadow-sm border border-zinc-200/50 dark:border-zinc-800' 
                : 'text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-200'
            }`}
          >
            Schedule list
          </button>
          <button
            onClick={() => setViewMode('Calendar')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
              viewMode === 'Calendar' 
                ? 'bg-white dark:bg-zinc-950 text-indigo-500 shadow-sm border border-zinc-200/50 dark:border-zinc-800' 
                : 'text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-200'
            }`}
          >
            Calendar view
          </button>
        </div>
      </div>

      {/* Stats Counter Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-zinc-250 dark:border-zinc-900 bg-white dark:bg-zinc-950">
          <span className="text-[9px] text-zinc-400 uppercase tracking-wider font-extrabold block">Total Trials Logged</span>
          <span className="text-xl font-black text-zinc-900 dark:text-white mt-1 block">{totalDemos}</span>
        </div>
        <div className="p-4 rounded-xl border border-zinc-250 dark:border-zinc-900 bg-white dark:bg-zinc-950">
          <span className="text-[9px] text-zinc-400 uppercase tracking-wider font-extrabold block">Demos Scheduled</span>
          <span className="text-xl font-black text-indigo-500 mt-1 block">{scheduledCount}</span>
        </div>
        <div className="p-4 rounded-xl border border-zinc-250 dark:border-zinc-900 bg-white dark:bg-zinc-950">
          <span className="text-[9px] text-zinc-400 uppercase tracking-wider font-extrabold block">Demos Completed</span>
          <span className="text-xl font-black text-emerald-500 mt-1 block">{completedCount}</span>
        </div>
        <div className="p-4 rounded-xl border border-zinc-250 dark:border-zinc-900 bg-white dark:bg-zinc-950">
          <span className="text-[9px] text-zinc-400 uppercase tracking-wider font-extrabold block">Trial Success Rate</span>
          <span className="text-xl font-black text-emerald-500 mt-1 block">{successRate}%</span>
        </div>
      </div>

      {/* RENDER VIEW: TIMELINE SCHEDULE LIST */}
      {viewMode === 'Timeline' && (
        <div className="border border-zinc-200/60 dark:border-zinc-900 rounded-xl bg-white dark:bg-zinc-950 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-zinc-150 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/10 text-zinc-400 font-extrabold uppercase text-[9px] tracking-wider">
                  <th className="py-3 px-4">Demo ID</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Assigned Tutor</th>
                  <th className="py-3 px-4">Subject & Level</th>
                  <th className="py-3 px-4">Schedule Date</th>
                  <th className="py-3 px-4">Mode</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900 text-zinc-700 dark:text-zinc-300">
                {visibleDemos.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="py-12 text-center text-zinc-450 italic">No scheduled demo classes in system.</td>
                  </tr>
                ) : (
                  visibleDemos.map(demo => {
                    const activeStu = students.find(s => s.name === demo.studentName || s.enquiryId === demo.enquiryId);
                    return (
                      <tr key={demo.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-indigo-500 dark:text-indigo-400">{demo.id}</td>
                        <td className="py-3.5 px-4 font-bold">
                          {activeStu ? (
                           <span 
                              onClick={() => navigate('/students/' + activeStu.id)}
                              className="text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                            >
                              {demo.studentName}
                            </span>
                          ) : (
                            <span 
                              onClick={() => navigate('/enquiries/' + demo.enquiryId)}
                              className="text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                            >
                              {demo.studentName}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-bold">
                          <span 
                            onClick={() => navigate('/teachers/' + demo.teacherId)}
                            className="text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                          >
                            {demo.teacherName}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-semibold">{demo.subject} • {demo.classLevel}</td>
                      <td className="py-3.5 px-4 font-medium text-zinc-650 dark:text-zinc-400">
                        {demo.date} at {demo.time}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-500 font-bold text-[9px]">
                          {demo.mode}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge status={demo.status === 'Completed' && demo.notes.includes('Accepted') ? 'Accepted' : 
                                      demo.status === 'Completed' && demo.notes.includes('Rejected') ? 'Rejected' : demo.status} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {demo.status === 'Scheduled' ? (
                          <button
                            onClick={() => handleOpenOutcomeModal(demo)}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[10px] font-bold shadow-sm"
                          >
                            Log Outcome
                          </button>
                        ) : (
                          <span className="text-[10px] text-zinc-400 italic">No Action</span>
                        )}
                      </td>
                    </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RENDER VIEW: CALENDAR VIEW */}
      {viewMode === 'Calendar' && (
        <div className="border border-zinc-200/60 dark:border-zinc-900 rounded-xl bg-white dark:bg-zinc-950 p-6 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-zinc-100 dark:border-zinc-900">
            <h3 className="font-extrabold text-sm text-zinc-900 dark:text-white flex items-center gap-1.5">
              <CalendarDays className="h-4.5 w-4.5 text-indigo-500" />
              <span>{currentMonth}</span>
            </h3>
            <div className="flex gap-1">
              <button className="p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button className="p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 7-column day header */}
          <div className="grid grid-cols-7 gap-2.5 text-center font-bold text-zinc-400 dark:text-zinc-500 text-[9px] uppercase tracking-wider">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* Grid blocks */}
          <div className="grid grid-cols-7 gap-2.5">
            {/* June 1 2026 starts on Monday. So Sun block is empty */}
            <div className="aspect-square bg-zinc-50/20 dark:bg-zinc-900/10 rounded-lg border border-transparent"></div>
            
            {daysInJune.map(day => {
              const dayDemos = getDemosForDay(day);
              
              return (
                <div 
                  key={day} 
                  className={`aspect-square p-2 rounded-lg border flex flex-col justify-between overflow-hidden transition-all ${
                    dayDemos.length > 0 
                      ? 'border-indigo-500/30 bg-indigo-500/5' 
                      : 'border-zinc-100 dark:border-zinc-900/60 bg-zinc-50/50 dark:bg-zinc-950 hover:bg-zinc-50 dark:hover:bg-zinc-900/20'
                  }`}
                >
                  <span className={`text-[10px] font-bold ${dayDemos.length > 0 ? 'text-indigo-500' : 'text-zinc-400'}`}>
                    {day}
                  </span>
                  
                  <div className="mt-1 flex-1 flex flex-col justify-end space-y-1">
                    {dayDemos.slice(0, 2).map(d => (
                      <div 
                        key={d.id} 
                        onClick={(e) => {
                          e.stopPropagation();
                          const activeStu = students.find(s => s.name === d.studentName || s.enquiryId === d.enquiryId);
                          if (activeStu) navigate('/students/' + activeStu.id);
                          else navigate('/enquiries/' + d.enquiryId);
                        }}
                        className="px-1 py-0.5 rounded bg-indigo-500/10 dark:bg-indigo-500/20 text-[8px] font-semibold text-indigo-600 dark:text-indigo-400 truncate leading-none cursor-pointer hover:bg-indigo-500/30"
                        title={`${d.studentName} - ${d.subject}`}
                      >
                        {d.studentName.split(' ')[0]}
                      </div>
                    ))}
                    {dayDemos.length > 2 && (
                      <span className="text-[7px] text-zinc-400 font-bold block text-center">+{dayDemos.length - 2} more</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* LOG OUTCOME MODAL */}
      <Modal isOpen={!!activeOutcomeDemo} onClose={() => setActiveOutcomeDemo(null)} title={`Log Demo Outcome: ${activeOutcomeDemo?.id}`}>
        {activeOutcomeDemo && (
          <form onSubmit={handleLogOutcomeSubmit} className="space-y-4 text-left">
            <div className="p-3.5 rounded-lg border border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/30 text-xs">
              <div>Student: <span className="font-bold text-zinc-800 dark:text-zinc-200">{activeOutcomeDemo.studentName}</span></div>
              <div>Tutor: <span className="font-bold text-zinc-800 dark:text-zinc-200">{activeOutcomeDemo.teacherName}</span></div>
              <div>Subject: <span className="font-semibold text-zinc-800 dark:text-zinc-200">{activeOutcomeDemo.subject} ({activeOutcomeDemo.classLevel})</span></div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Decision Outcome</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-xs font-bold text-zinc-755 dark:text-zinc-250 cursor-pointer">
                  <input 
                    type="radio" 
                    name="modal_outcome"
                    checked={demoOutcome === 'Accepted'}
                    onChange={() => { setDemoOutcome('Accepted'); setOutcomeNotes('Demo class was conducted successfully. Parents were extremely satisfied and agreed to enroll.'); }}
                    className="text-emerald-500 focus:ring-emerald-500" 
                  />
                  Accept Student & Assign Permanently
                </label>
                <label className="flex items-center gap-2 text-xs font-bold text-zinc-755 dark:text-zinc-250 cursor-pointer">
                  <input 
                    type="radio" 
                    name="modal_outcome"
                    checked={demoOutcome === 'Rejected'}
                    onChange={() => { setDemoOutcome('Rejected'); setOutcomeNotes('Student found the speed of teaching slightly fast. Need to search for alternative tutors.'); }}
                    className="text-rose-500 focus:ring-rose-500" 
                  />
                  Reject Tutor (Re-search matching pool)
                </label>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Parent & Student Feedback Notes</label>
              <textarea 
                rows="3"
                value={outcomeNotes}
                onChange={(e) => setOutcomeNotes(e.target.value)}
                className="form-input resize-none text-xs" 
              />
            </div>

            <div className="pt-2 flex justify-end gap-2.5">
              <button 
                type="button" 
                onClick={() => setActiveOutcomeDemo(null)}
                className="px-4 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs font-semibold text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-md shadow-emerald-600/15 transition-all"
              >
                Record Placement
              </button>
            </div>
          </form>
        )}
      </Modal>

    </div>
  );
}
