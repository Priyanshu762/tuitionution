import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { SlideOver, Badge } from '../components/Common';
import { 
  Users, Search, User, MapPin, DollarSign, Calendar, BookOpen, Clock, FileText, ChevronRight, Check
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function StudentManager() {
  const { 
    students, 
    teachers, 
    searchQuery, 
    selectedStudent, 
    setSelectedStudent,
    role
  } = useContext(AppContext);

  const navigate = useNavigate();

  // Filters
  const [feeStatusFilter, setFeeStatusFilter] = useState('All');
  const [classFilter, setClassFilter] = useState('All');

  const filteredStudents = students.filter(s => {
    if (role === 'Teacher' && s.teacherId !== 'T-1001') {
      return false;
    }

    const matchesSearch = searchQuery === '' || 
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      s.parentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.location.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFeeStatus = feeStatusFilter === 'All' || s.feeStatus === feeStatusFilter;
    const matchesClass = classFilter === 'All' || s.classLevel === classFilter;

    return matchesSearch && matchesFeeStatus && matchesClass;
  });

  return (
    <div className="space-y-5 pb-12 animate-fade-in text-left">
      
      {/* Module Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-zinc-900 dark:text-white tracking-tight">Active Student Directory</h1>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">Verify tutor assignments, trace monthly invoice status, and audit student files.</p>
        </div>

        {/* Filters */}
        <div className="flex rounded-lg border border-zinc-200 dark:border-zinc-800 p-1 bg-zinc-50 dark:bg-zinc-900/40">
          <select 
            value={feeStatusFilter}
            onChange={(e) => setFeeStatusFilter(e.target.value)}
            className="px-2.5 py-1 text-xs rounded bg-transparent text-zinc-650 dark:text-zinc-300 font-semibold focus:outline-none"
          >
            <option value="All">All Payments</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
          </select>
          <select 
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="px-2.5 py-1 text-xs rounded bg-transparent text-zinc-650 dark:text-zinc-300 font-semibold focus:outline-none border-l border-zinc-200 dark:border-zinc-850"
          >
            <option value="All">All Classes</option>
            <option value="Class 10">Class 10</option>
            <option value="Class 11">Class 11</option>
            <option value="Class 12">Class 12</option>
          </select>
        </div>
      </div>

      {/* Student Data Table */}
      <div className="border border-zinc-200/60 dark:border-zinc-900 rounded-xl bg-white dark:bg-zinc-950 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-150 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/10 text-zinc-400 font-extrabold uppercase text-[9px] tracking-wider">
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">Subject & Level</th>
                <th className="py-3 px-4">Parent Details</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Assigned Tutor</th>
                <th className="py-3 px-4">Monthly Fee</th>
                <th className="py-3 px-4">Joined Date</th>
                <th className="py-3 px-4 text-right">Fee Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900 text-zinc-700 dark:text-zinc-300">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-zinc-450 italic">No students matched. Try searching again.</td>
                </tr>
              ) : (
                filteredStudents.map(student => {
                  const tutor = teachers.find(t => t.id === student.teacherId);
                  return (
                    <tr 
                      key={student.id}
                      onClick={() => navigate('/students/' + student.id)}
                      className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20 transition-all cursor-pointer group"
                    >
                      <td className="py-3.5 px-4">
                        <div>
                          <span className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline block group-hover:text-indigo-500 transition-colors">{student.name}</span>
                          <span className="text-[10px] text-zinc-400 dark:text-zinc-500">Student ID: {student.id}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div>
                          <span className="font-semibold text-zinc-800 dark:text-zinc-200 block">{student.subject}</span>
                          <span className="text-[10px] text-zinc-400 dark:text-zinc-500">{student.classLevel} ({student.board})</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-zinc-650 dark:text-zinc-400">
                        <div>{student.parentName}</div>
                        <div className="text-[10px] text-zinc-400">{student.phone}</div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-zinc-500 dark:text-zinc-405">{student.location}</td>
                      <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                        <div 
                          onClick={() => navigate('/teachers/' + student.teacherId)}
                          className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                        >
                          {student.teacherName}
                        </div>
                        {tutor && <span className="text-[9px] text-amber-500 font-extrabold">★ {tutor.rating}</span>}
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-zinc-850 dark:text-zinc-150">
                        ₹{student.budget.toLocaleString()}/mo
                      </td>
                      <td className="py-3.5 px-4 font-medium text-zinc-500">
                        {student.joinedDate}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Badge status={student.feeStatus} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* STUDENT PROFILE SIDE OVER DRAWER */}
      <SlideOver
        isOpen={!!selectedStudent}
        onClose={() => setSelectedStudent(null)}
        title={`Student Profile: ${selectedStudent?.name}`}
        subtitle={`ID: ${selectedStudent?.id} • Joined on ${selectedStudent?.joinedDate}`}
      >
        {selectedStudent && (
          <div className="space-y-6 text-left text-xs">
            
            {/* Payment & Tutor status panel */}
            <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-900 bg-zinc-50 dark:bg-zinc-900/30 flex justify-between items-center">
              <div>
                <span className="text-[9px] text-zinc-400 uppercase tracking-wider font-extrabold block">Monthly Invoicing Status</span>
                <div className="mt-1 flex items-center gap-2">
                  <Badge status={selectedStudent.feeStatus} />
                </div>
              </div>
              <div className="text-right">
                <span className="text-[9px] text-zinc-400 uppercase tracking-wider font-extrabold block">Monthly Tuition Fee</span>
                <span className="text-sm font-black text-emerald-500 mt-1 block">₹{selectedStudent.budget.toLocaleString()}</span>
              </div>
            </div>

            {/* Profile Info */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Personal & Family Registry</h4>
              <div className="p-3.5 rounded-lg border border-zinc-150 dark:border-zinc-900 text-xs grid grid-cols-2 gap-3.5">
                <div>
                  <span className="text-zinc-400 block text-[9px]">Student Name</span>
                  <span className="font-bold text-zinc-850 dark:text-zinc-200 block mt-0.5">{selectedStudent.name}</span>
                </div>
                <div>
                  <span className="text-zinc-400 block text-[9px]">Parent/Guardian</span>
                  <span className="font-bold text-zinc-850 dark:text-zinc-200 block mt-0.5">{selectedStudent.parentName}</span>
                </div>
                <div>
                  <span className="text-zinc-400 block text-[9px]">Primary Contact</span>
                  <span className="font-semibold text-indigo-500 block mt-0.5">{selectedStudent.phone}</span>
                </div>
                <div>
                  <span className="text-zinc-400 block text-[9px]">Enrolled Location</span>
                  <span className="font-semibold text-zinc-850 dark:text-zinc-200 block mt-0.5">{selectedStudent.location}</span>
                </div>
              </div>
            </div>

            {/* Permanently Assigned Tutor Info */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Assigned Tutor Details</h4>
              <div className="p-3.5 rounded-lg border border-zinc-150 dark:border-zinc-900 flex justify-between items-center">
                <div>
                  <span className="font-bold text-sm text-zinc-800 dark:text-zinc-200 block">{selectedStudent.teacherName}</span>
                  <span className="text-[10px] text-zinc-450 dark:text-zinc-500 mt-0.5 block">Permanent match for {selectedStudent.subject} • Mode: {selectedStudent.mode}</span>
                </div>
                <div className="text-right">
                  <span className="text-[9px] text-zinc-400 uppercase tracking-wider font-extrabold block">Tutor ID</span>
                  <span className="text-xs font-bold text-zinc-800 dark:text-zinc-300 mt-0.5 block">{selectedStudent.teacherId}</span>
                </div>
              </div>
            </div>

            {/* Verification Documents uploads checklist */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Enrolment Documents Checklist</h4>
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(selectedStudent.documents).map(([doc, status]) => (
                  <div key={doc} className="p-2 rounded-lg border border-zinc-100 dark:border-zinc-900 text-center space-y-1">
                    <span className="text-[10px] text-zinc-400 block">{doc}</span>
                    <span className="inline-flex items-center gap-0.5 text-[9px] text-emerald-500 font-bold justify-center">
                      <Check className="w-3 h-3" /> Verified
                    </span>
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
