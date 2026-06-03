import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { Badge } from '../components/Common';
import { 
  ArrowLeft, Mail, Phone, MapPin, Calendar, Star, DollarSign, 
  BookOpen, Clock, FileText, CheckCircle2, User, Landmark, ShieldCheck, Check
} from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';

export default function StudentProfileView() {
  const { 
    setCurrentTeacherId,
    setCurrentEnquiryId,
    students, 
    teachers, 
    demos, 
    revenueRecords 
  } = useContext(AppContext);

  const { id } = useParams();
  const navigate = useNavigate();

  const student = students.find(s => s.id === id);

  if (!student) {
    return (
      <div className="py-12 text-center text-zinc-500">
        <p className="text-sm">Student profile not found or session expired.</p>
        <button 
          onClick={() => navigate('/students')}
          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded text-xs font-bold"
        >
          Back to Directory
        </button>
      </div>
    );
  }

  // Find assigned teacher
  const teacher = teachers.find(t => t.id === student.teacherId);

  // Filter demos for this student
  const studentDemos = demos.filter(d => d.enquiryId === student.enquiryId);

  // Filter revenue/commissions logs for this student
  const studentRevenue = revenueRecords.filter(r => r.studentId === student.id);

  return (
    <div className="space-y-6 pb-12 animate-fade-in text-left">
      
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-900 pb-5">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/students')}
            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-widest">Student Registry</span>
              <Badge status={student.feeStatus === 'Paid' ? 'Paid' : 'Pending'} />
            </div>
            <h1 className="text-xl font-black text-zinc-900 dark:text-white mt-1 leading-none tracking-tight">
              {student.name} ({student.id})
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div>
            <span className="text-[9px] text-zinc-400 font-extrabold uppercase tracking-wider block">Joined Date</span>
            <span className="font-bold text-zinc-700 dark:text-zinc-300 block mt-0.5">{student.joinedDate}</span>
          </div>
          <div className="text-right">
            <span className="text-[9px] text-zinc-400 font-extrabold uppercase tracking-wider block">Enquiry Source</span>
            <span 
              onClick={() => navigate('/enquiries/' + student.enquiryId)}
              className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer block mt-0.5"
            >
              {student.enquiryId}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Workspace grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Column 1: Personal sidebar details */}
        <div className="space-y-6">
          <div className="p-5 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 space-y-4">
            <div className="flex flex-col items-center py-4 border-b border-zinc-100 dark:border-zinc-900/60">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-500 border border-emerald-500/10 flex items-center justify-center font-black text-lg uppercase mb-3">
                {student.name.split(' ').map(n => n[0]).join('')}
              </div>
              <span className="font-extrabold text-sm text-zinc-900 dark:text-white">{student.name}</span>
              <span className="text-[10px] text-zinc-400 mt-1 font-semibold">{student.classLevel} • {student.board}</span>
            </div>

            <h3 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Contact & Locality</h3>
            
            <div className="space-y-3.5 text-xs">
              <div>
                <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">Parent/Guardian</span>
                <span className="font-bold text-zinc-800 dark:text-zinc-250 mt-0.5 block">{student.parentName}</span>
              </div>
              <div>
                <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">WhatsApp Number</span>
                <span className="font-semibold text-indigo-500 block mt-0.5">{student.phone}</span>
              </div>
              <div>
                <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">Residence Locality</span>
                <span className="font-semibold text-zinc-800 dark:text-zinc-200 block mt-0.5 flex items-center gap-0.5">
                  <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  {student.location}
                </span>
              </div>
              <div>
                <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">Timings Preferred</span>
                <span className="font-semibold text-zinc-800 dark:text-zinc-200 block mt-0.5">{student.notes.includes('timing') ? student.notes : '5:00 PM - 7:00 PM'}</span>
              </div>
              <div>
                <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">Monthly Fee Commitment</span>
                <span className="font-black text-emerald-500 block mt-0.5">₹{student.budget.toLocaleString()}/mo</span>
              </div>
              <div>
                <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">Subject Required</span>
                <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-650 dark:text-zinc-400 font-bold block w-fit mt-1">{student.subject}</span>
              </div>

              {/* Document upload checklist */}
              <div className="border-t border-zinc-100 dark:border-zinc-900/60 pt-3.5 space-y-3">
                <h4 className="font-extrabold text-[10px] text-zinc-900 dark:text-white uppercase tracking-wider">Enrolment Document Checklist</h4>
                <div className="grid grid-cols-1 gap-2">
                  {Object.entries(student.documents).map(([doc, status]) => (
                    <div key={doc} className="p-2 rounded-lg border border-zinc-150 dark:border-zinc-900 flex justify-between items-center text-[10px] font-semibold">
                      <span className="text-zinc-600 dark:text-zinc-400">{doc}</span>
                      <span className="inline-flex items-center gap-0.5 text-[9px] text-emerald-500 font-bold">
                        <Check className="w-3 h-3" /> Verified
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Column 2 & 3: Performance, matched tutor, trial trail, ledger logs */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Matched Tutor Profile Summary Box */}
          <div className="p-5 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 space-y-4">
            <h3 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider border-b border-zinc-100 dark:border-zinc-900 pb-2">Assigned Tutor Profile</h3>
            
            {teacher ? (
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-500 flex items-center justify-center font-bold text-sm shrink-0">
                    {teacher.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <span 
                      onClick={() => navigate('/teachers/' + teacher.id)}
                      className="font-black text-sm text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer block leading-tight"
                    >
                      {teacher.name}
                    </span>
                    <span className="text-[10px] text-zinc-450 dark:text-zinc-500 mt-1 block">Rating: {teacher.rating} ★ • Experience: {teacher.experience} yrs</span>
                  </div>
                </div>
                
                <div className="flex flex-col md:items-end text-left md:text-right">
                  <span className="text-[9px] text-zinc-400 uppercase font-extrabold">Study Mode</span>
                  <span className="px-2.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-350 font-bold block mt-1">{student.mode}</span>
                </div>
              </div>
            ) : (
              <p className="text-zinc-500 italic py-2">No tutor currently mapped to student profile.</p>
            )}
          </div>

          {/* COMMISSION / BILLING LEDGER */}
          <div className="p-5 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 overflow-hidden">
            <h3 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider mb-4">Financial Ledger & Invoices</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-zinc-150 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/10 text-zinc-400 font-extrabold uppercase text-[9px] tracking-wider">
                    <th className="pb-2.5 pr-4">Invoice ID</th>
                    <th className="pb-2.5 px-4">Transaction Date</th>
                    <th className="pb-2.5 px-4">Mapped Tutor</th>
                    <th className="pb-2.5 px-4">Tuition Budget</th>
                    <th className="pb-2.5 px-4">Collected Commission</th>
                    <th className="pb-2.5 pl-4 text-right">Payment Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900 text-zinc-700 dark:text-zinc-300">
                  {studentRevenue.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-6 text-center text-zinc-450 italic">No revenue records logged for this student yet.</td>
                    </tr>
                  ) : (
                    studentRevenue.map(rev => (
                      <tr key={rev.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 transition-colors">
                        <td className="py-3.5 pr-4 font-bold text-indigo-500 dark:text-indigo-400">{rev.id}</td>
                        <td className="py-3.5 px-4 text-zinc-500">
                          {new Date(rev.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td className="py-3.5 px-4">
                          <span 
                            onClick={() => navigate('/teachers/' + rev.teacherId)}
                            className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                          >
                            {rev.teacherName}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-zinc-850 dark:text-zinc-200">₹{rev.monthlyFee.toLocaleString()}/mo</td>
                        <td className="py-3.5 px-4 font-extrabold text-emerald-500">₹{rev.commissionCollected.toLocaleString()}</td>
                        <td className="py-3.5 pl-4 text-right">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-500/10 text-emerald-500 rounded-full font-bold text-[9px]">
                            {rev.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* DEMO / TRIAL PLACEMENT LOGS */}
          <div className="p-5 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950">
            <h3 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider mb-4">Trial & Demo Records</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-zinc-150 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/10 text-zinc-400 font-extrabold uppercase text-[9px] tracking-wider">
                    <th className="pb-2.5 pr-4">Demo ID</th>
                    <th className="pb-2.5 px-4">Tutor Profile</th>
                    <th className="pb-2.5 px-4">Subject & Level</th>
                    <th className="pb-2.5 px-4">Date & Time</th>
                    <th className="pb-2.5 px-4">Mode</th>
                    <th className="pb-2.5 pl-4 text-right">Status / Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900 text-zinc-700 dark:text-zinc-300">
                  {studentDemos.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-6 text-center text-zinc-450 italic">No demo trial records logged for this student.</td>
                    </tr>
                  ) : (
                    studentDemos.map(demo => (
                      <tr key={demo.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 transition-colors">
                        <td className="py-3.5 pr-4 font-bold text-indigo-500 dark:text-indigo-400">{demo.id}</td>
                        <td className="py-3.5 px-4">
                          <span 
                            onClick={() => navigate('/teachers/' + demo.teacherId)}
                            className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                          >
                            {demo.teacherName}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-semibold">{demo.subject} ({demo.classLevel})</td>
                        <td className="py-3.5 px-4 font-medium text-zinc-500">{demo.date} • {demo.time}</td>
                        <td className="py-3.5 px-4 text-zinc-500">{demo.mode}</td>
                        <td className="py-3.5 pl-4 text-right">
                          <div className="flex flex-col items-end">
                            <Badge status={demo.status} />
                            <span className="text-[10px] text-zinc-450 dark:text-zinc-500 italic mt-1 block truncate max-w-[150px]" title={demo.notes}>
                              {demo.notes}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
