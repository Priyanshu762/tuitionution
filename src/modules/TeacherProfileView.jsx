import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { Badge } from '../components/Common';
import { BRAND_CONFIG } from '../config/branding';
import { 
  ArrowLeft, Mail, Phone, MapPin, Calendar, Star, DollarSign, 
  Briefcase, CheckCircle2, UserCheck, ShieldCheck, Clock, FileText, Check, X, Users
} from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';

export default function TeacherProfileView() {
  const { 
    setCurrentStudentId,
    setCurrentEnquiryId,
    teachers, 
    students, 
    demos, 
    updateDocumentStatus,
    role
  } = useContext(AppContext);

  const { id } = useParams();
  const navigate = useNavigate();

  const teacher = teachers.find(t => t.id === id);

  if (!teacher) {
    return (
      <div className="py-12 text-center text-zinc-500">
        <p className="text-sm">Tutor profile not found or session expired.</p>
        <button 
          onClick={() => navigate('/teachers')}
          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded text-xs font-bold"
        >
          Back to Directory
        </button>
      </div>
    );
  }

  // Active Placements (Students matched with this teacher)
  const teacherStudents = students.filter(s => s.teacherId === teacher.id);

  // Demo classes history for this teacher
  const teacherDemos = demos.filter(d => d.teacherId === teacher.id);

  // Check assignment and own profile credentials
  const isOwnProfile = role === 'Teacher' && teacher.id === 'T-1001';
  const isAssigned = teacherStudents.length > 0 || teacherDemos.some(d => d.status === 'Scheduled' || d.status === 'Completed');
  const showContacts = isOwnProfile || isAssigned;

  const handleApproveDoc = (docType) => {
    updateDocumentStatus(teacher.id, docType, 'Verified');
  };

  return (
    <div className="space-y-6 pb-12 animate-fade-in text-left">
      
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-900 pb-5">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/teachers')}
            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-widest">Tutor Directory</span>
              <Badge status={teacher.status} />
            </div>
            <h1 className="text-xl font-black text-zinc-900 dark:text-white mt-1 leading-none tracking-tight">
              {teacher.name} ({teacher.id})
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div>
            <span className="text-[9px] text-zinc-400 font-extrabold uppercase tracking-wider block">Joined Date</span>
            <span className="font-bold text-zinc-700 dark:text-zinc-300 block mt-0.5">{teacher.joinedDate}</span>
          </div>
          <div className="text-right">
            <span className="text-[9px] text-zinc-400 font-extrabold uppercase tracking-wider block">Subject Expertise</span>
            <span className="font-bold text-indigo-500 dark:text-indigo-400 block mt-0.5 truncate max-w-[150px]">{teacher.subjects.slice(0, 2).join(', ')}</span>
          </div>
        </div>
      </div>

      {/* 2. Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Column 1: Teacher Profile Details Sidebar */}
        <div className="space-y-6">
          <div className="p-5 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 space-y-4">
            <div className="flex flex-col items-center py-4 border-b border-zinc-100 dark:border-zinc-900/60">
              <div className="w-16 h-16 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-500 border border-indigo-500/10 flex items-center justify-center font-black text-lg uppercase mb-3">
                {teacher.name.split(' ').map(n => n[0]).join('')}
              </div>
              <span className="font-extrabold text-sm text-zinc-900 dark:text-white">{teacher.name}</span>
              <div className="flex items-center gap-1 mt-1 text-xs text-amber-500 font-extrabold">
                <Star className="w-4 h-4 fill-amber-500 text-amber-500 shrink-0" />
                <span>{teacher.rating} Rating</span>
              </div>
            </div>

            <h3 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Contact & Personal</h3>
            
            <div className="space-y-3.5 text-xs">
              <div>
                <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">Email Address</span>
                <span className="font-semibold text-zinc-800 dark:text-zinc-200 block mt-0.5 truncate">
                  {showContacts ? teacher.email : '••••••••@' + BRAND_CONFIG.domain}
                </span>
              </div>
              <div>
                <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">Mobile Number</span>
                <span className="font-semibold text-indigo-500 block mt-0.5">
                  {showContacts ? teacher.phone : '+91 ••••• •••••'}
                </span>
              </div>
              <div>
                <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">Gender Profile</span>
                <span className="font-semibold text-zinc-800 dark:text-zinc-200 block mt-0.5">{teacher.gender}</span>
              </div>
              <div>
                <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">Teaching Experience</span>
                <span className="font-semibold text-zinc-800 dark:text-zinc-200 block mt-0.5">{teacher.experience} years</span>
              </div>
              <div>
                <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">Expected Fee Range</span>
                <span className="font-bold text-emerald-500 block mt-0.5">₹{teacher.expectedFees.toLocaleString()}/mo min</span>
              </div>

              <div className="border-t border-zinc-100 dark:border-zinc-900/60 pt-3.5 space-y-3">
                <h4 className="font-extrabold text-[10px] text-zinc-900 dark:text-white uppercase tracking-wider">Operational Registry</h4>
                <div>
                  <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">Availability</span>
                  <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 font-bold block w-fit mt-1">{teacher.availability.join(', ')}</span>
                </div>
                <div>
                  <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">Covered Localities</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {teacher.locations.map(loc => (
                      <span key={loc} className="px-1.5 py-0.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800 rounded font-semibold text-[9px] text-zinc-500">{loc}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border-t border-zinc-100 dark:border-zinc-900/60 pt-3.5">
                <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">Bank Ledger Details</span>
                <div className="mt-1.5 space-y-1 bg-zinc-50/50 dark:bg-zinc-900/30 p-2.5 rounded-lg border border-zinc-150 dark:border-zinc-900/80 text-[10px] font-semibold text-zinc-650 dark:text-zinc-400">
                  <div>Bank: <span className="text-zinc-800 dark:text-zinc-200">{showContacts ? teacher.bankDetails.bankName : '•••• Bank'}</span></div>
                  <div>Account: <span className="text-zinc-800 dark:text-zinc-200">{showContacts ? teacher.bankDetails.accountNo : '••••••••••••'}</span></div>
                  <div>IFSC: <span className="text-zinc-800 dark:text-zinc-200">{showContacts ? teacher.bankDetails.ifsc : '•••••••••••'}</span></div>
                </div>
              </div>

              <div className="border-t border-zinc-100 dark:border-zinc-900/60 pt-3.5">
                <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">Bio & Notes</span>
                <p className="text-zinc-550 dark:text-zinc-450 italic mt-1 leading-relaxed bg-zinc-50/30 dark:bg-zinc-900/10 p-2 rounded">
                  {teacher.notes}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Column 2 & 3: Main Performance, Placements, and History */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Top Performance Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950">
              <span className="text-[9px] text-zinc-400 uppercase tracking-wider font-extrabold block">Active Pupils</span>
              <span className="text-xl font-black text-zinc-900 dark:text-white mt-1 block flex items-center gap-1.5">
                <Users className="w-5 h-5 text-indigo-500" />
                {teacher.performance.activeStudents} Students
              </span>
            </div>
            <div className="p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950">
              <span className="text-[9px] text-zinc-400 uppercase tracking-wider font-extrabold block">Demo Placement Rate</span>
              <span className="text-xl font-black text-emerald-500 mt-1 block flex items-center gap-1.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                {teacher.performance.acceptanceRate}% Success
              </span>
            </div>
            <div className="p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950">
              <span className="text-[9px] text-zinc-400 uppercase tracking-wider font-extrabold block">Earned Placements</span>
              <span className="text-xl font-black text-zinc-900 dark:text-white mt-1 block flex items-center gap-1.5">
                <DollarSign className="w-5 h-5 text-emerald-500" />
                ₹{teacher.performance.revenueGenerated.toLocaleString()}
              </span>
            </div>
          </div>

          {/* ACTIVE PLACEMENTS TABLE */}
          <div className="p-5 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 overflow-hidden">
            <h3 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider mb-4">Active Placements & Pupils</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-zinc-150 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/10 text-zinc-400 font-extrabold uppercase text-[9px] tracking-wider">
                    <th className="pb-2.5 pr-4">Student Name</th>
                    <th className="pb-2.5 px-4">Subject & Level</th>
                    <th className="pb-2.5 px-4">Locality</th>
                    <th className="pb-2.5 px-4">Joined Date</th>
                    <th className="pb-2.5 px-4">Monthly Fee</th>
                    <th className="pb-2.5 pl-4 text-right">Fee Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900 text-zinc-700 dark:text-zinc-300">
                  {teacherStudents.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-6 text-center text-zinc-450 italic">No student profiles currently mapped to this tutor.</td>
                    </tr>
                  ) : (
                    teacherStudents.map(student => (
                      <tr key={student.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 transition-colors">
                        <td className="py-3 px-4">
                          <span 
                            onClick={() => navigate('/students/' + student.id)}
                            className="font-bold text-indigo-650 dark:text-indigo-400 hover:underline cursor-pointer"
                          >
                            {student.name}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-zinc-800 dark:text-zinc-200">{student.subject} ({student.classLevel})</td>
                        <td className="py-3.5 px-4 font-medium text-zinc-500">{student.location}</td>
                        <td className="py-3.5 px-4 text-zinc-500">{student.joinedDate}</td>
                        <td className="py-3.5 px-4 font-extrabold text-zinc-900 dark:text-white">₹{student.budget.toLocaleString()}</td>
                        <td className="py-3.5 pl-4 text-right">
                          <Badge status={student.feeStatus} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* CREDENTIAL VERIFICATION PANEL */}
          <div className="p-5 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950">
            <h3 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Credentials Verification Panel
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {Object.entries(teacher.documents).map(([doc, status]) => (
                <div key={doc} className="p-3.5 rounded-xl border border-zinc-150 dark:border-zinc-900 bg-zinc-50/40 dark:bg-zinc-900/10 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-zinc-800 dark:text-zinc-300 block">{doc}</span>
                    <span className={`inline-flex items-center text-[9px] font-bold mt-1 ${
                      status === 'Verified' ? 'text-emerald-500' : 'text-rose-500'
                    }`}>
                      {status === 'Verified' ? '✓ Verified' : '○ Pending Check'}
                    </span>
                  </div>
                  {status !== 'Verified' && (
                    <button
                      onClick={() => handleApproveDoc(doc)}
                      className="px-2 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[10px] font-extrabold text-zinc-200 rounded cursor-pointer transition-colors"
                    >
                      Approve
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* DEMO / TRIAL HISTORY TABLE */}
          <div className="p-5 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950">
            <h3 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider mb-4">Trial Classes & Demos History</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-zinc-150 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/10 text-zinc-400 font-extrabold uppercase text-[9px] tracking-wider">
                    <th className="pb-2.5 pr-4">Demo ID</th>
                    <th className="pb-2.5 px-4">Student</th>
                    <th className="pb-2.5 px-4">Subject & Level</th>
                    <th className="pb-2.5 px-4">Date & Time</th>
                    <th className="pb-2.5 px-4">Mode</th>
                    <th className="pb-2.5 pl-4 text-right">Status / Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900 text-zinc-700 dark:text-zinc-300">
                  {teacherDemos.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-6 text-center text-zinc-450 italic">No trial class logs found for this tutor.</td>
                    </tr>
                  ) : (
                    teacherDemos.map(demo => {
                      const matchedStudent = students.find(s => s.name === demo.studentName || s.enquiryId === demo.enquiryId);
                      return (
                        <tr key={demo.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 transition-colors">
                          <td className="py-3.5 pr-4 font-bold text-indigo-500 dark:text-indigo-400">{demo.id}</td>
                          <td className="py-3.5 px-4">
                            {matchedStudent ? (
                              <span 
                                onClick={() => navigate('/students/' + matchedStudent.id)}
                                className="font-bold text-indigo-600 dark:text-indigo-450 hover:underline cursor-pointer block"
                              >
                                {demo.studentName}
                              </span>
                            ) : (
                              <span className="font-bold text-zinc-900 dark:text-white block">{demo.studentName}</span>
                            )}
                            <span 
                              onClick={() => navigate('/enquiries/' + demo.enquiryId)}
                              className="text-[10px] text-zinc-450 dark:text-zinc-500 hover:underline cursor-pointer block mt-0.5"
                            >
                              Requirement: {demo.enquiryId}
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
                      );
                    })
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
