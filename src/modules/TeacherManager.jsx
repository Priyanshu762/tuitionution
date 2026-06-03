import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { SlideOver, Badge, Timeline } from '../components/Common';
import { 
  FolderLock, Globe, Search, UserCheck, Star, DollarSign, Calendar, BookOpen, 
  MapPin, Check, X, ShieldAlert, Award, FileText, ArrowUpRight
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function TeacherManager() {
  const { 
    teachers, 
    enquiries, 
    searchQuery,
    applyForTuition, 
    updateDocumentStatus,
    selectedTeacher, 
    setSelectedTeacher,
    role,
    showToast
  } = useContext(AppContext);

  const navigate = useNavigate();
  const location = useLocation();

  // Tab state within Teacher Manager
  const [subTab, setSubTab] = useState('Directory'); // Directory, Marketplace, DocumentVerification

  // Synchronize internal tabs with global navigation selections
  useEffect(() => {
    if (role === 'Teacher') {
      setSubTab('Marketplace');
    } else if (location.pathname === '/marketplace') {
      setSubTab('Marketplace');
    } else if (location.pathname === '/teachers') {
      setSubTab('Directory');
    } else if (location.pathname === '/documents') {
      setSubTab('DocumentVerification');
    }
  }, [location.pathname, role]);

  // Marketplace filters
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [modeFilter, setModeFilter] = useState('All');
  const [budgetFilter, setBudgetFilter] = useState('All');

  // Search filtered tutors
  const filteredTutors = teachers.filter(t => {
    const matchesSearch = searchQuery === '' || 
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.phone.includes(searchQuery) ||
      t.subjects.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesTab = subTab === 'Directory' || 
      (subTab === 'DocumentVerification' && Object.values(t.documents).some(status => status === 'Pending'));

    return matchesSearch && matchesTab;
  });

  // Marketplace: Available tuition leads
  // Leas in New or Teacher Searching state
  const availableLeads = enquiries.filter(enq => {
    const isAvailable = ['New', 'Teacher Searching'].includes(enq.status);
    
    const matchesSubject = subjectFilter === 'All' || enq.subject === subjectFilter;
    const matchesMode = modeFilter === 'All' || enq.mode === modeFilter;
    
    let matchesBudget = true;
    if (budgetFilter === 'Low') matchesBudget = enq.budget < 5000;
    else if (budgetFilter === 'Medium') matchesBudget = enq.budget >= 5000 && enq.budget <= 7000;
    else if (budgetFilter === 'High') matchesBudget = enq.budget > 7000;

    return isAvailable && matchesSubject && matchesMode && matchesBudget;
  });

  const handleApproveDocument = (teacherId, docType) => {
    updateDocumentStatus(teacherId, docType, 'Verified');
    showToast(`Verified ${docType} for tutor.`, 'success');
  };

  const handleTutorApply = (enquiryId) => {
    // Simulate first tutor in directory applying
    const simulatedTutor = teachers[0]; // Aaron Sharma or similar
    applyForTuition(simulatedTutor.id, enquiryId);
    showToast(`Application successfully submitted under tutor: ${simulatedTutor.name}! Counselor will review the matching.`, 'success');
  };

  return (
    <div className="space-y-5 pb-12 animate-fade-in text-left">
      
      {/* Module Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-zinc-900 dark:text-white tracking-tight">Tutor Operations</h1>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">Verify credentials, track earnings, and list leads on the open marketplace.</p>
        </div>

        {/* Sub-tab Switcher */}
        {role !== 'Teacher' && (
          <div className="flex rounded-lg border border-zinc-200 dark:border-zinc-800 p-1 bg-zinc-50 dark:bg-zinc-900/40">
            <button
              onClick={() => navigate('/teachers')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
                subTab === 'Directory' 
                  ? 'bg-white dark:bg-zinc-950 text-indigo-500 shadow-sm border border-zinc-200/50 dark:border-zinc-800' 
                  : 'text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-200'
              }`}
            >
              Directory
            </button>
            <button
              onClick={() => navigate('/marketplace')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
                subTab === 'Marketplace' 
                  ? 'bg-white dark:bg-zinc-950 text-indigo-500 shadow-sm border border-zinc-200/50 dark:border-zinc-800' 
                  : 'text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-200'
              }`}
            >
              Marketplace Feed
            </button>
            <button
              onClick={() => navigate('/documents')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
                subTab === 'DocumentVerification' 
                  ? 'bg-white dark:bg-zinc-950 text-indigo-500 shadow-sm border border-zinc-200/50 dark:border-zinc-800' 
                  : 'text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-200'
              }`}
            >
              Pending Verifications
              {teachers.filter(t => Object.values(t.documents).some(status => status === 'Pending')).length > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse-slow"></span>
              )}
            </button>
          </div>
        )}
      </div>

      {/* RENDER TAB 1: DIRECTORY */}
      {subTab === 'Directory' && (
        <div className="border border-zinc-200/60 dark:border-zinc-900 rounded-xl bg-white dark:bg-zinc-950 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-zinc-150 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/10 text-zinc-400 font-extrabold uppercase text-[9px] tracking-wider">
                  <th className="py-3 px-4">Tutor Profile</th>
                  <th className="py-3 px-4">Subject Focus</th>
                  <th className="py-3 px-4">Rating</th>
                  <th className="py-3 px-4">Success Rate</th>
                  <th className="py-3 px-4">Active Pupils</th>
                  <th className="py-3 px-4">Earnings Generated</th>
                  <th className="py-3 px-4">Docs Verified</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900 text-zinc-700 dark:text-zinc-300">
                {filteredTutors.map(t => {
                  const verifiedCount = Object.values(t.documents).filter(s => s === 'Verified').length;
                  const totalDocs = Object.keys(t.documents).length;

                  return (
                    <tr 
                      key={t.id}
                      onClick={() => navigate('/teachers/' + t.id)}
                      className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20 transition-all cursor-pointer group"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-bold text-zinc-600 dark:text-zinc-300 uppercase shrink-0 text-xs">
                            {t.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <span className="font-bold text-zinc-900 dark:text-white block group-hover:text-indigo-500 transition-colors">{t.name}</span>
                            <span className="text-[10px] text-zinc-400 dark:text-zinc-500">{t.experience} yrs exp • {t.gender}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-zinc-800 dark:text-zinc-250">
                        {t.subjects.join(', ')}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-amber-500">
                        ★ {t.rating}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-emerald-500">
                        {t.performance.acceptanceRate}%
                      </td>
                      <td className="py-3.5 px-4 font-bold text-zinc-900 dark:text-white">
                        {t.performance.activeStudents}
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-zinc-900 dark:text-white">
                        ₹{t.performance.revenueGenerated.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 font-medium">
                        <span className={`text-[10px] font-bold ${verifiedCount === totalDocs ? 'text-emerald-500' : 'text-amber-500'}`}>
                          {verifiedCount}/{totalDocs} Verified
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Badge status={t.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RENDER TAB 2: MARKETPLACE */}
      {subTab === 'Marketplace' && (
        <div className="space-y-4">
          
          {/* Marketplace Toolbar */}
          <div className="p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-zinc-400 text-xs">
              <Globe className="h-4.5 w-4.5 text-emerald-500" />
              <span className="font-extrabold">Marketplace Filters:</span>
            </div>

            <select 
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="px-2.5 py-1 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300 font-semibold"
            >
              <option value="All">All Subjects</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Biology">Biology</option>
            </select>

            <select 
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value)}
              className="px-2.5 py-1 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300 font-semibold"
            >
              <option value="All">All Modes</option>
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
            </select>

            <select 
              value={budgetFilter}
              onChange={(e) => setBudgetFilter(e.target.value)}
              className="px-2.5 py-1 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300 font-semibold"
            >
              <option value="All">All Budgets</option>
              <option value="Low">Below ₹5,000</option>
              <option value="Medium">₹5,000 - ₹7,000</option>
              <option value="High">Above ₹7,000</option>
            </select>

            <div className="ml-auto text-[10px] text-zinc-400 font-bold bg-zinc-100 dark:bg-zinc-900 px-2 py-1 rounded-md">
              Simulating Tutor: <span className="text-emerald-500">Aarav Sharma</span>
            </div>
          </div>

          {/* Marketplace Card Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableLeads.length === 0 ? (
              <div className="col-span-full py-16 text-center text-zinc-450 italic border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
                No new tuition leads available on the marketplace. Check back later.
              </div>
            ) : (
              availableLeads.slice(0, 15).map(lead => (
                <div key={lead.id} className="p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 flex flex-col justify-between hover:shadow-md transition-all">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-wider">{lead.id}</span>
                      <span className={`inline-flex px-2 py-0.5 rounded text-[8px] font-extrabold uppercase ${
                        lead.mode === 'Online' 
                          ? 'bg-sky-500/10 text-sky-400' 
                          : 'bg-zinc-850 text-zinc-400'
                      }`}>
                        {lead.mode}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-extrabold text-sm text-zinc-900 dark:text-white leading-tight">{lead.subject} tutor required</h3>
                      <p className="text-[10px] text-zinc-450 dark:text-zinc-500 mt-1">Class: {lead.classLevel} ({lead.board}) • {lead.location}</p>
                    </div>

                    <div className="flex justify-between items-center bg-zinc-50 dark:bg-zinc-900/40 p-2 rounded-lg text-xs border border-zinc-100 dark:border-zinc-900/60">
                      <div>
                        <span className="text-[9px] text-zinc-400 dark:text-zinc-500 block uppercase leading-none">Monthly Fee</span>
                        <span className="font-extrabold text-emerald-500 mt-0.5 block">₹{lead.budget.toLocaleString()}/mo</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[9px] text-zinc-400 dark:text-zinc-500 block uppercase leading-none">Timing</span>
                        <span className="font-semibold text-zinc-850 dark:text-zinc-300 mt-0.5 block truncate max-w-[100px]">{lead.preferredTiming}</span>
                      </div>
                    </div>

                    <p className="text-[11px] text-zinc-555 dark:text-zinc-450 italic leading-snug">
                      "{lead.notes}"
                    </p>
                  </div>

                  <div className="pt-4 border-t border-zinc-100 dark:border-zinc-900/60 mt-4 flex items-center justify-between gap-2">
                    <button 
                      onClick={() => showToast("Enquiry saved to your portfolio.", "success")}
                      className="px-2.5 py-1.5 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 text-[10px] font-bold text-zinc-600 dark:text-zinc-400 rounded-lg transition-colors"
                    >
                      Save Enquiry
                    </button>
                    <button 
                      onClick={() => handleTutorApply(lead.id)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold rounded-lg flex items-center gap-1 shadow-sm transition-all"
                    >
                      Apply for Tuition
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* RENDER TAB 3: DOCUMENT APPROVALS */}
      {subTab === 'DocumentVerification' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {teachers.filter(t => Object.values(t.documents).some(status => status === 'Pending')).length === 0 ? (
              <div className="py-16 text-center text-zinc-450 italic border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-950">
                All tutors fully verified. No pending uploads.
              </div>
            ) : (
              teachers
                .filter(t => Object.values(t.documents).some(status => status === 'Pending'))
                .map(t => (
                  <div key={t.id} className="p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h4 
                        onClick={() => navigate('/teachers/' + t.id)}
                        className="font-extrabold text-sm text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        {t.name}
                      </h4>
                      <p className="text-[10px] text-zinc-500">{t.subjects.join(', ')} • {t.experience} yrs exp</p>
                      <div className="flex flex-wrap gap-2 pt-1.5">
                        {Object.entries(t.documents).map(([doc, status]) => (
                          <span 
                            key={doc}
                            className={`inline-flex px-2 py-0.5 rounded text-[9px] font-bold border ${
                              status === 'Verified' 
                                ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                                : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                            }`}
                          >
                            {doc}: {status}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {Object.entries(t.documents)
                        .filter(([_, status]) => status === 'Pending')
                        .map(([doc, _]) => (
                          <button
                            key={doc}
                            onClick={() => handleApproveDocument(t.id, doc)}
                            className="px-2.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-300 rounded-lg text-[10px] font-bold flex items-center gap-1.5 transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            Verify {doc}
                          </button>
                        ))
                      }
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>
      )}

      {/* TEACHER PROFILE DETAILS DRAWER */}
      <SlideOver
        isOpen={!!selectedTeacher}
        onClose={() => setSelectedTeacher(null)}
        title={`Tutor Profile: ${selectedTeacher?.id}`}
        subtitle={`Member since ${selectedTeacher?.joinedDate}`}
      >
        {selectedTeacher && (
          <div className="space-y-6 text-left text-xs">
            
            {/* Quick performance counters */}
            <div className="grid grid-cols-3 gap-3 p-4 rounded-xl border border-zinc-200 dark:border-zinc-900 bg-zinc-50 dark:bg-zinc-900/30">
              <div className="text-center">
                <span className="text-[9px] text-zinc-400 uppercase block tracking-wider font-extrabold">Active Pupils</span>
                <span className="text-lg font-black text-zinc-850 dark:text-zinc-200 mt-1 block">{selectedTeacher.performance.activeStudents}</span>
              </div>
              <div className="text-center border-x border-zinc-200 dark:border-zinc-800">
                <span className="text-[9px] text-zinc-400 uppercase block tracking-wider font-extrabold">Acceptance Rate</span>
                <span className="text-lg font-black text-emerald-500 mt-1 block">{selectedTeacher.performance.acceptanceRate}%</span>
              </div>
              <div className="text-center">
                <span className="text-[9px] text-zinc-400 uppercase block tracking-wider font-extrabold">Revenue Earned</span>
                <span className="text-lg font-black text-zinc-850 dark:text-zinc-200 mt-1 block">₹{selectedTeacher.performance.revenueGenerated.toLocaleString()}</span>
              </div>
            </div>

            {/* Profile Overview */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Personal & Bank Details</h4>
              <div className="p-3.5 rounded-lg border border-zinc-150 dark:border-zinc-900 space-y-2">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <span className="text-zinc-400 block text-[9px]">Full Name</span>
                    <span className="font-bold text-zinc-850 dark:text-zinc-200">{selectedTeacher.name}</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[9px]">Gender</span>
                    <span className="font-semibold text-zinc-850 dark:text-zinc-200">{selectedTeacher.gender}</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[9px]">Contact Phone</span>
                    <span className="font-semibold text-zinc-850 dark:text-zinc-200">{selectedTeacher.phone}</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[9px]">Email Address</span>
                    <span className="font-semibold text-zinc-850 dark:text-zinc-200">{selectedTeacher.email}</span>
                  </div>
                </div>

                <div className="border-t border-zinc-100 dark:border-zinc-900/60 pt-2.5 mt-2.5 space-y-1.5">
                  <span className="text-zinc-400 block text-[9px] uppercase tracking-wider font-extrabold">Bank Registry (Direct Deposit)</span>
                  <div className="grid grid-cols-3 gap-2">
                    <div>Bank: <span className="font-semibold text-zinc-850 dark:text-zinc-350">{selectedTeacher.bankDetails.bankName}</span></div>
                    <div>Account: <span className="font-semibold text-zinc-850 dark:text-zinc-350">{selectedTeacher.bankDetails.accountNo}</span></div>
                    <div>IFSC: <span className="font-semibold text-zinc-850 dark:text-zinc-350">{selectedTeacher.bankDetails.ifsc}</span></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Professional expertise details */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Tuition Details</h4>
              <div className="p-3.5 rounded-lg border border-zinc-150 dark:border-zinc-900 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-zinc-400 block text-[9px]">Expertise Subjects</span>
                    <span className="font-semibold text-indigo-500 dark:text-indigo-400 block mt-0.5">{selectedTeacher.subjects.join(', ')}</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[9px]">Class Levels</span>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200 block mt-0.5">{selectedTeacher.classes.join(', ')}</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[9px]">Locations Covered</span>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-250 block mt-0.5 truncate">{selectedTeacher.locations.join(', ')}</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[9px]">Expected Fees</span>
                    <span className="font-bold text-emerald-500 block mt-0.5">₹{selectedTeacher.expectedFees.toLocaleString()}/mo</span>
                  </div>
                </div>
                <div className="border-t border-zinc-100 dark:border-zinc-900/60 pt-2 font-medium">
                  Bio & Notes: <span className="text-zinc-500 italic font-normal">{selectedTeacher.notes}</span>
                </div>
              </div>
            </div>

            {/* Document center status (Module 12) */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Document Upload Registry</h4>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(selectedTeacher.documents).map(([doc, status]) => (
                  <div key={doc} className="p-2.5 rounded-lg border border-zinc-100 dark:border-zinc-900 flex justify-between items-center">
                    <span className="font-bold text-zinc-700 dark:text-zinc-300">{doc}</span>
                    {status === 'Verified' ? (
                      <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Verified
                      </span>
                    ) : (
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => handleApproveDocument(selectedTeacher.id, doc)}
                          className="px-2 py-0.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-350 text-[9px] font-extrabold rounded"
                        >
                          Verify
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}
      </SlideOver>

    </div>
  );
}
