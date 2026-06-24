import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { Badge, Timeline } from '../components/Common';
import { 
  ArrowLeft, MapPin, Calendar, Sparkles, BookOpen, Clock, Check, X, 
  UserPlus, Phone, MessageSquare, Plus, FileText, SendHorizontal, Filter, Star, Info,
  CheckCheck, Video, MoreVertical, Smile, Paperclip
} from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';

export default function EnquiryDetailView() {
  const { 
    setCurrentTeacherId,
    setCurrentStudentId,
    enquiries, 
    teachers, 
    assignTeacher, 
    scheduleDemo, 
    completeDemo, 
    sendMessage, 
    chats,
    role
  } = useContext(AppContext);

  const { id } = useParams();
  const navigate = useNavigate();

  // Fetch target enquiry
  const enq = enquiries.find(e => e.id === id);

  // Advanced Matching Filter states
  const [showAdvFilters, setShowAdvFilters] = useState(false);
  const [advGenderFilter, setAdvGenderFilter] = useState('All');
  const [advRatingFilter, setAdvRatingFilter] = useState('All');
  const [advDistanceFilter, setAdvDistanceFilter] = useState(10); // max 10km
  const [advFeeFilter, setAdvFeeFilter] = useState('All');
  const [advAvailabilityFilter, setAdvAvailabilityFilter] = useState('All');

  // Form states
  const [chatMessageStudent, setChatMessageStudent] = useState('');
  const [chatMessageTeacher, setChatMessageTeacher] = useState('');
  const [compareTutors, setCompareTutors] = useState([]);
  
  // Demo scheduling state
  const [showDemoForm, setShowDemoForm] = useState(false);
  const [demoForm, setDemoForm] = useState({
    date: new Date(Date.now() + 24 * 3600000).toISOString().split('T')[0],
    time: '5:00 PM',
    mode: 'Offline',
    notes: ''
  });

  // Demo feedback logging state
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [demoOutcome, setDemoOutcome] = useState('Accepted');
  const [demoNotes, setDemoNotes] = useState('');

  if (!enq) {
    return (
      <div className="py-12 text-center text-zinc-500">
        <p className="text-sm">Enquiry not found or session expired.</p>
        <button 
          onClick={() => navigate('/enquiries')}
          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded text-xs font-bold"
        >
          Back to CRM Board
        </button>
      </div>
    );
  }

  const phoneKey = enq.phone.replace(/\s+/g, '');
  const activeChats = chats[phoneKey] || [];

  const handleSendStudentChat = (e) => {
    e.preventDefault();
    if (!chatMessageStudent.trim()) return;
    sendMessage(enq.phone, chatMessageStudent, 'counselor');
    setChatMessageStudent('');
  };

  const handleSendTeacherChat = (e) => {
    e.preventDefault();
    const matchedTeacher = teachers.find(t => t.id === enq.assignedTeacherId);
    if (!chatMessageTeacher.trim() || !matchedTeacher) return;
    sendMessage(matchedTeacher.phone, chatMessageTeacher, 'counselor');
    setChatMessageTeacher('');
  };

  const handleOpenDemoScheduler = () => {
    setDemoForm({
      date: new Date(Date.now() + 24 * 3600000).toISOString().split('T')[0],
      time: '5:00 PM',
      mode: enq.mode,
      notes: `Demo class for ${enq.studentName}.`
    });
    setShowDemoForm(true);
  };

  const handleScheduleDemoSubmit = (e) => {
    e.preventDefault();
    const matchedTeacher = teachers.find(t => t.id === enq.assignedTeacherId);
    scheduleDemo({
      enquiryId: enq.id,
      teacherId: enq.assignedTeacherId,
      teacherName: matchedTeacher?.name || 'Tutor',
      studentName: enq.studentName,
      subject: enq.subject,
      classLevel: enq.classLevel,
      phone: enq.phone,
      date: demoForm.date,
      time: demoForm.time,
      mode: demoForm.mode,
      notes: demoForm.notes
    });
    setShowDemoForm(false);
  };

  const handleOpenFeedback = (outcome) => {
    setDemoOutcome(outcome);
    setDemoNotes(outcome === 'Accepted'
      ? 'Demo class was excellent. Student was very engaged. Proceeding with enrollment.'
      : 'Tutor pace was too fast for the student. Need to schedule replacement demo.'
    );
    setShowFeedbackForm(true);
  };

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    const activeDemo = enq.demoHistory.find(d => d.status === 'Scheduled');
    if (!activeDemo) return;
    completeDemo(activeDemo.id, demoOutcome, demoNotes);
    setShowFeedbackForm(false);
  };

  const getMatchColor = (score) => {
    if (score >= 90) return "text-emerald-500 border-emerald-500/20 bg-emerald-500/5";
    if (score >= 80) return "text-indigo-500 border-indigo-500/20 bg-indigo-500/5";
    return "text-amber-500 border-amber-500/20 bg-amber-500/5";
  };

  // Filter recommendations based on advanced matching filters
  const getFilteredRecommendations = () => {
    return enq.recommendations.filter(rec => {
      const tutor = teachers.find(t => t.id === rec.teacherId);
      if (!tutor) return false;

      // Gender filter
      if (advGenderFilter !== 'All' && tutor.gender !== advGenderFilter) return false;

      // Rating filter
      if (advRatingFilter !== 'All') {
        const minRating = parseFloat(advRatingFilter);
        if (tutor.rating < minRating) return false;
      }

      // Distance filter
      if (rec.distanceKm > advDistanceFilter) return false;

      // Expected fee ceiling
      if (advFeeFilter !== 'All') {
        const ceiling = parseInt(advFeeFilter);
        if (tutor.expectedFees > ceiling) return false;
      }

      // Availability filter
      if (advAvailabilityFilter !== 'All') {
        const hasAvail = tutor.availability.some(av => av.toLowerCase().includes(advAvailabilityFilter.toLowerCase()));
        if (!hasAvail) return false;
      }

      return true;
    });
  };

  const filteredRecommendations = getFilteredRecommendations();

  return (
    <div className="space-y-6 pb-12 animate-fade-in text-left">
      
      {/* 1. Header Toolbar with Back Button */}
      <div className="flex items-center gap-3">
        <button 
          onClick={() => navigate('/enquiries')}
          className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <span className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-widest leading-none block">Enquiry Workspace</span>
          <h1 className="text-xs font-black text-zinc-700 leading-none mt-1">
            Back to Enquiries CRM
          </h1>
        </div>
      </div>

      {/* 2. Premium Hero Stats Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-zinc-950 text-white border border-zinc-900 p-6 shadow-xl bg-dots">
        <div className="absolute top-[-30px] right-[-30px] w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-[-30px] left-[-30px] w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-[10px] font-black tracking-widest text-indigo-400 bg-indigo-950 border border-indigo-900/60 px-2 py-0.5 rounded uppercase">
                {enq.id}
              </span>
              <Badge status={enq.status} />
              <span className="text-[10px] text-zinc-500 font-bold">
                Coordinator: {enq.assignedStaff}
              </span>
            </div>
            
            <h1 className="text-2xl font-black tracking-tight text-white leading-tight">
              {enq.studentName}
            </h1>
            <p className="text-xs text-zinc-450">
              Needs tutoring in <span className="text-white font-bold">{enq.subject}</span> for <span className="text-white font-bold">{enq.classLevel}</span> ({enq.board} Board)
            </p>
          </div>
          
          {/* Quick Metrics */}
          <div className="flex gap-6 border-t md:border-t-0 md:border-l border-zinc-800 pt-4 md:pt-0 md:pl-6 shrink-0">
            {[
              { label: "Ceiling Budget", value: `₹${enq.budget.toLocaleString()}/mo`, color: "text-emerald-400" },
              { label: "Study Mode", value: enq.mode, color: "text-indigo-400" },
              { label: "Preference", value: enq.genderPreference === "No Preference" ? "Any Tutor" : `${enq.genderPreference} Tutor` }
            ].map(m => (
              <div key={m.label}>
                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block">{m.label}</span>
                <span className={`text-sm font-black block mt-0.5 ${m.color || 'text-zinc-200'}`}>{m.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Main Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Profile details & timeline log (col-span-4) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Profile card */}
          <div className="p-5 rounded-xl border border-zinc-200 bg-white shadow-sm space-y-4">
            <h3 className="font-extrabold text-xs text-zinc-950 uppercase tracking-wider">Lead Profile Details</h3>
            
            <div className="space-y-3.5 text-xs text-zinc-600">
              <div>
                <span className="text-zinc-400 block text-[9px] font-bold uppercase tracking-wider">Student Name</span>
                <span className="font-bold text-zinc-900 mt-0.5 block">{enq.studentName}</span>
              </div>
              <div>
                <span className="text-zinc-400 block text-[9px] font-bold uppercase tracking-wider">Parent Name</span>
                <span className="font-bold text-zinc-900 mt-0.5 block">{enq.parentName}</span>
              </div>
              <div>
                <span className="text-zinc-400 block text-[9px] font-bold uppercase tracking-wider">Mobile Number</span>
                <span className="font-semibold text-indigo-600 mt-0.5 block">{enq.phone}</span>
              </div>
              
              <div className="border-t border-zinc-100 pt-3 grid grid-cols-2 gap-3">
                <div>
                  <span className="text-zinc-400 block text-[9px] font-bold uppercase tracking-wider">Class Level</span>
                  <span className="font-semibold text-zinc-800 block mt-0.5">{enq.classLevel}</span>
                </div>
                <div>
                  <span className="text-zinc-400 block text-[9px] font-bold uppercase tracking-wider">Board</span>
                  <span className="font-semibold text-zinc-800 block mt-0.5">{enq.board}</span>
                </div>
                <div>
                  <span className="text-zinc-400 block text-[9px] font-bold uppercase tracking-wider">Preferred Gender</span>
                  <span className="font-semibold text-zinc-800 block mt-0.5">{enq.genderPreference}</span>
                </div>
                <div>
                  <span className="text-zinc-400 block text-[9px] font-bold uppercase tracking-wider">Timing Preference</span>
                  <span className="font-semibold text-zinc-800 block mt-0.5">{enq.preferredTiming}</span>
                </div>
              </div>

              <div className="border-t border-zinc-100 pt-3">
                <span className="text-zinc-400 block text-[9px] font-bold uppercase tracking-wider">Locality Zone</span>
                <span className="font-semibold text-zinc-800 block mt-0.5 flex items-center gap-0.5">
                  <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                  {enq.location}
                </span>
              </div>

              <div className="border-t border-zinc-100 pt-3">
                <span className="text-zinc-400 block text-[9px] font-bold uppercase tracking-wider">Operational Notes</span>
                <p className="text-zinc-600 italic mt-1 leading-relaxed bg-zinc-50 p-2.5 rounded-lg border border-zinc-200">
                  {enq.notes}
                </p>
              </div>
            </div>
          </div>

          {/* Timeline / Outreach Trail */}
          <div className="p-5 rounded-xl border border-zinc-200 bg-white shadow-sm">
            <h3 className="font-extrabold text-xs text-zinc-950 uppercase tracking-wider mb-4">Outreach Trail</h3>
            <Timeline items={enq.communicationHistory} />
          </div>

        </div>

        {/* Right Column: Dual Chats & Recommendations/Control (col-span-8) */}
        <div className="lg:col-span-8 space-y-6">
                   {/* Dual WhatsApp Outbound Console */}
          <div className="p-5 rounded-xl border border-zinc-200 bg-white shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
              <div>
                <h3 className="font-extrabold text-xs text-zinc-950 uppercase tracking-wider flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-emerald-500 animate-pulse-slow" />
                  Dual-Channel WhatsApp Outreach Simulator
                </h3>
                <p className="text-[10px] text-zinc-500 mt-0.5">Simulate parallel, interactive communication threads with parent/student and tutor.</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Box 1: Student / Parent Chat */}
              <div className="flex flex-col h-[400px] rounded-xl border border-zinc-200 bg-[#efeae2] overflow-hidden shadow-sm">
                {/* WhatsApp Web Style Header */}
                <div className="px-3 py-2 bg-[#f0f2f5] border-b border-zinc-200 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                      {enq.parentName.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <span className="font-extrabold text-[11px] text-zinc-800 block truncate leading-tight">{enq.parentName}</span>
                      <span className="text-[8px] text-emerald-600 font-bold block mt-0.5 flex items-center gap-1 leading-none">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        {enq.phone} • Parent
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 text-zinc-500 shrink-0">
                    <button type="button" className="hover:text-zinc-800 transition-colors p-1 cursor-pointer" title="Voice Call"><Phone className="w-3.5 h-3.5" /></button>
                    <button type="button" className="hover:text-zinc-800 transition-colors p-1 cursor-pointer" title="Video Call"><Video className="w-3.5 h-3.5" /></button>
                    <button type="button" className="hover:text-zinc-800 transition-colors p-1 cursor-pointer" title="More Options"><MoreVertical className="w-3.5 h-3.5" /></button>
                  </div>
                </div>

                {/* Messages Body */}
                <div 
                  className="flex-1 overflow-y-auto p-3 space-y-2 flex flex-col"
                  style={{
                    backgroundImage: "radial-gradient(#dfdcd6 1px, transparent 1px)",
                    backgroundSize: "16px 16px"
                  }}
                >
                  {activeChats.length === 0 ? (
                    <div className="my-auto text-center text-zinc-500 italic text-[10px] bg-white/95 p-3 rounded-lg border border-zinc-200 mx-auto max-w-[80%] shadow-sm">
                      No chat logs recorded. Use the inputs below to start conversation.
                    </div>
                  ) : (
                    activeChats.map((msg, idx) => {
                      const isCounselor = msg.sender === 'counselor';
                      const isSystem = msg.sender === 'system';
                      if (isSystem) {
                        return (
                          <div key={idx} className="bg-[#ffeecd] text-zinc-700 text-[8.5px] py-1 px-2.5 rounded-lg border border-amber-200/50 mx-auto text-center max-w-[90%] font-medium shadow-sm leading-normal">
                            {msg.text}
                          </div>
                        );
                      }
                      return (
                        <div 
                          key={idx} 
                          className={`p-2 rounded-xl shadow-[0_1px_0.5px_rgba(0,0,0,0.13)] text-[11px] max-w-[85%] leading-relaxed flex flex-col relative pb-4.5 ${
                            isCounselor 
                              ? "bg-[#d9fdd3] text-zinc-850 border border-[#c1e7ba] self-end rounded-tr-none" 
                              : "bg-white text-zinc-850 border border-zinc-200/70 self-start rounded-tl-none"
                          }`}
                        >
                          <p className="pr-4 whitespace-pre-wrap">{msg.text}</p>
                          <div className="text-[7px] text-zinc-400 font-semibold absolute bottom-0.5 right-1.5 flex items-center gap-0.5 select-none leading-none">
                            <span>
                              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            {isCounselor && (
                              <CheckCheck className={`w-2.5 h-2.5 ${msg.status === 'read' ? 'text-sky-500' : 'text-zinc-450'}`} />
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Input Bar */}
                <form onSubmit={handleSendStudentChat} className="px-3 py-1.5 bg-[#f0f2f5] border-t border-zinc-200 flex items-center gap-2 shrink-0">
                  <div className="flex gap-1.5 text-zinc-500 shrink-0">
                    <button type="button" className="hover:text-zinc-800 transition-colors p-1 cursor-pointer"><Smile className="w-4 h-4" /></button>
                    <button type="button" className="hover:text-zinc-800 transition-colors p-1 cursor-pointer"><Paperclip className="w-4 h-4" /></button>
                  </div>
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={chatMessageStudent}
                    onChange={(e) => setChatMessageStudent(e.target.value)}
                    className="flex-1 px-3 py-1.5 bg-white border border-zinc-200 text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <button 
                    type="submit"
                    className="w-7 h-7 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full transition-colors flex items-center justify-center shrink-0 shadow-sm cursor-pointer"
                  >
                    <SendHorizontal className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>

              {/* Box 2: Teacher Chat */}
              <div className="flex flex-col h-[400px] rounded-xl border border-zinc-200 bg-[#efeae2] overflow-hidden shadow-sm">
                {(() => {
                  const teacher = teachers.find(t => t.id === enq.assignedTeacherId);
                  const teacherPhoneKey = teacher ? teacher.phone.replace(/\s+/g, '') : null;
                  const teacherChats = teacherPhoneKey ? (chats[teacherPhoneKey] || []) : [];

                  if (teacher) {
                    return (
                      <>
                        {/* WhatsApp Web Style Header */}
                        <div className="px-3 py-2 bg-[#f0f2f5] border-b border-zinc-200 flex items-center justify-between shrink-0">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-500 to-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                              {teacher.name.charAt(0)}
                            </div>
                            <div className="min-w-0">
                              <span className="font-extrabold text-[11px] text-zinc-800 block truncate leading-tight">{teacher.name}</span>
                              <span className="text-[9px] text-emerald-600 font-bold block mt-0.5 flex items-center gap-1 leading-none">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                {teacher.phone} • Tutor
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2.5 text-zinc-500 shrink-0">
                            <button type="button" className="hover:text-zinc-800 transition-colors p-1 cursor-pointer" title="Voice Call"><Phone className="w-3.5 h-3.5" /></button>
                            <button type="button" className="hover:text-zinc-800 transition-colors p-1 cursor-pointer" title="Video Call"><Video className="w-3.5 h-3.5" /></button>
                            <button type="button" className="hover:text-zinc-800 transition-colors p-1 cursor-pointer" title="More Options"><MoreVertical className="w-3.5 h-3.5" /></button>
                          </div>
                        </div>

                        {/* Messages Body */}
                        <div 
                          className="flex-1 overflow-y-auto p-3 space-y-2 flex flex-col"
                          style={{
                            backgroundImage: "radial-gradient(#dfdcd6 1px, transparent 1px)",
                            backgroundSize: "16px 16px"
                          }}
                        >
                          {teacherChats.length === 0 ? (
                            <div className="my-auto text-center text-zinc-500 italic text-[10px] bg-white/95 p-3 rounded-lg border border-zinc-200 mx-auto max-w-[80%] shadow-sm">
                              No chat logs recorded. Message the tutor to initiate communication.
                            </div>
                          ) : (
                            teacherChats.map((msg, idx) => {
                              const isCounselor = msg.sender === 'counselor';
                              const isSystem = msg.sender === 'system';
                              if (isSystem) {
                                return (
                                  <div key={idx} className="bg-[#ffeecd] text-zinc-700 text-[8.5px] py-1 px-2.5 rounded-lg border border-amber-200/50 mx-auto text-center max-w-[90%] font-medium shadow-sm leading-normal">
                                    {msg.text}
                                  </div>
                                );
                              }
                              return (
                                <div 
                                  key={idx} 
                                  className={`p-2 rounded-xl shadow-[0_1px_0.5px_rgba(0,0,0,0.13)] text-[11px] max-w-[85%] leading-relaxed flex flex-col relative pb-4.5 ${
                                    isCounselor 
                                      ? "bg-[#d9fdd3] text-zinc-850 border border-[#c1e7ba] self-end rounded-tr-none" 
                                      : "bg-white text-zinc-850 border border-zinc-200/70 self-start rounded-tl-none"
                                  }`}
                                >
                                  <p className="pr-4 whitespace-pre-wrap">{msg.text}</p>
                                  <div className="text-[7px] text-zinc-400 font-semibold absolute bottom-0.5 right-1.5 flex items-center gap-0.5 select-none leading-none">
                                    <span>
                                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                    {isCounselor && (
                                      <CheckCheck className={`w-2.5 h-2.5 ${msg.status === 'read' ? 'text-sky-500' : 'text-zinc-450'}`} />
                                    )}
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>

                        {/* Input Bar */}
                        <form onSubmit={handleSendTeacherChat} className="px-3 py-1.5 bg-[#f0f2f5] border-t border-zinc-200 flex items-center gap-2 shrink-0">
                          <div className="flex gap-1.5 text-zinc-500 shrink-0">
                            <button type="button" className="hover:text-zinc-800 transition-colors p-1 cursor-pointer"><Smile className="w-4 h-4" /></button>
                            <button type="button" className="hover:text-zinc-800 transition-colors p-1 cursor-pointer"><Paperclip className="w-4 h-4" /></button>
                          </div>
                          <input
                            type="text"
                            placeholder="Type a message..."
                            value={chatMessageTeacher}
                            onChange={(e) => setChatMessageTeacher(e.target.value)}
                            className="flex-1 px-3 py-1.5 bg-white border border-zinc-200 text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                          <button 
                            type="submit"
                            className="w-7 h-7 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full transition-colors flex items-center justify-center shrink-0 shadow-sm cursor-pointer"
                          >
                            <SendHorizontal className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      </>
                    );
                  }

                  return (
                    <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 p-6 text-center my-auto bg-white">
                      <div className="w-12 h-12 rounded-full bg-zinc-50 flex items-center justify-center border border-zinc-150 mb-3 animate-pulse">
                        <UserPlus className="w-6 h-6 text-zinc-400" />
                      </div>
                      <h4 className="font-extrabold text-xs text-zinc-800">Tutor Chat Offline</h4>
                      <p className="text-[10px] text-zinc-500 max-w-xs mt-1 leading-normal">Assign an educator from the AI recommendations panel below to open a parallel communication channel with them.</p>
                    </div>
                  );
                })()}
              </div>

            </div>
          </div>

          {/* PIPELINE CONTROL WORKFLOW PANEL */}
          {enq.status === 'Demo Scheduled' && (
            <div className="p-5 rounded-xl border border-sky-500/30 bg-sky-50/50 text-xs space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="font-extrabold text-sky-700 flex items-center gap-1.5">
                  <Calendar className="w-4.5 h-4.5" />
                  Trial Scheduled & Awaiting Log
                </h4>
                <Badge status="Demo Scheduled" />
              </div>
              <p className="text-zinc-650 leading-snug">
                The demo class is active. Once concluded, log feedback below to finalize placement or re-search tutors.
              </p>
              
              {showFeedbackForm ? (
                <form onSubmit={handleFeedbackSubmit} className="space-y-3 pt-2 text-left border-t border-sky-500/20">
                  <div className="space-y-1">
                    <label className="text-[9px] font-extrabold text-zinc-400 uppercase block">Trial Outcome</label>
                    <div className="flex gap-4 font-bold text-zinc-700">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input 
                          type="radio" 
                          name="outcome"
                          checked={demoOutcome === 'Accepted'}
                          onChange={() => { setDemoOutcome('Accepted'); setDemoNotes('Demo class went very well. Parent agreed to proceed.'); }}
                        />
                        Accept & Enroll
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input 
                          type="radio" 
                          name="outcome"
                          checked={demoOutcome === 'Rejected'}
                          onChange={() => { setDemoOutcome('Rejected'); setDemoNotes('Student felt the tutor pace was slightly fast.'); }}
                        />
                        Reject Tutor
                      </label>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-extrabold text-zinc-400 uppercase block">Feedback Notes</label>
                    <textarea 
                      rows="2"
                      value={demoNotes}
                      onChange={(e) => setDemoNotes(e.target.value)}
                      className="w-full p-2 border border-zinc-200 rounded text-xs focus:ring-1 focus:ring-sky-500 resize-none"
                    />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <button 
                      type="button" 
                      onClick={() => setShowFeedbackForm(false)}
                      className="px-2.5 py-1 border border-zinc-200 rounded text-[10px] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="px-3 py-1 bg-emerald-600 text-white rounded text-[10px] font-bold cursor-pointer"
                    >
                      Confirm Log
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  onClick={() => handleOpenFeedback('Accepted')}
                  className="w-full py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg font-bold flex items-center justify-center gap-1 text-xs shadow transition-colors cursor-pointer"
                >
                  Log Demo Feedback
                </button>
              )}
            </div>
          )}

          {/* AI MATCH DRAWER */}
          {!['Demo Scheduled', 'Demo Completed', 'Accepted', 'Rejected', 'Closed'].includes(enq.status) && (
            <div className="p-5 rounded-xl border border-zinc-200 bg-white shadow-sm space-y-4">
              
              <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-zinc-950 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-500 animate-pulse-slow" />
                  AI Tutor Recommendations
                </h4>
                
                <button
                  onClick={() => setShowAdvFilters(!showAdvFilters)}
                  className="flex items-center gap-1 text-[9px] font-bold text-indigo-600 hover:text-indigo-500 cursor-pointer"
                >
                  <Filter className="w-2.5 h-2.5" />
                  <span>Filters</span>
                </button>
              </div>

              {/* Advanced filters */}
              {showAdvFilters && (
                <div className="p-3 rounded-lg border border-zinc-150 bg-zinc-50/50 text-[10px] space-y-2.5 animate-fade-in">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[8px] text-zinc-400 uppercase font-extrabold block">Rating</span>
                      <select 
                        value={advRatingFilter} 
                        onChange={(e) => setAdvRatingFilter(e.target.value)}
                        className="w-full border border-zinc-200 rounded px-1 py-0.5 mt-0.5"
                      >
                        <option value="All">All</option>
                        <option value="4.2">4.2+</option>
                        <option value="4.5">4.5+</option>
                      </select>
                    </div>
                    <div>
                      <span className="text-[8px] text-zinc-400 uppercase font-extrabold block">Distance</span>
                      <select 
                        value={advDistanceFilter} 
                        onChange={(e) => setAdvDistanceFilter(parseInt(e.target.value))}
                        className="w-full border border-zinc-200 rounded px-1 py-0.5 mt-0.5"
                      >
                        <option value="10">10 km</option>
                        <option value="5">5 km</option>
                        <option value="3">3 km</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[8px] text-zinc-400 uppercase font-extrabold block">Gender</span>
                      <select 
                        value={advGenderFilter} 
                        onChange={(e) => setAdvGenderFilter(e.target.value)}
                        className="w-full border border-zinc-200 rounded px-1 py-0.5 mt-0.5"
                      >
                        <option value="All">All</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>
                    <div>
                      <span className="text-[8px] text-zinc-400 uppercase font-extrabold block">Budget Limit</span>
                      <select 
                        value={advFeeFilter} 
                        onChange={(e) => setAdvFeeFilter(e.target.value)}
                        className="w-full border border-zinc-200 rounded px-1 py-0.5 mt-0.5"
                      >
                        <option value="All">No Cap</option>
                        <option value="5000">₹5,000</option>
                        <option value="7000">₹7,000</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Tutor matches list */}
              <div className="space-y-3">
                {filteredRecommendations.length === 0 ? (
                  <p className="text-zinc-500 italic text-[11px] text-center py-4">No matching tutors found.</p>
                ) : (
                  filteredRecommendations.map(rec => {
                    const tutor = teachers.find(t => t.id === rec.teacherId);
                    const isAssigned = enq.assignedTeacherId === rec.teacherId;

                    return (
                      <div 
                        key={rec.teacherId} 
                        className={`p-3 rounded-lg border text-xs space-y-2.5 transition-all ${
                          isAssigned 
                            ? 'border-emerald-500/40 bg-emerald-500/5' 
                            : 'border-zinc-150 bg-white hover:border-zinc-300'
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex items-start gap-2 min-w-0">
                            <div className={`w-9 h-9 rounded border flex items-center justify-center shrink-0 font-bold text-xs ${getMatchColor(rec.matchScore)}`}>
                              {rec.matchScore}%
                            </div>
                            <div className="truncate">
                              <span 
                                onClick={() => navigate('/teachers/' + rec.teacherId)}
                                className="font-bold text-indigo-600 hover:underline cursor-pointer block truncate leading-tight"
                              >
                                {rec.name}
                              </span>
                              <span className="text-[10px] text-zinc-400 mt-0.5 block truncate">
                                Exp: {rec.experience} yrs • {rec.distanceKm} km • {tutor?.gender}
                              </span>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="font-bold text-zinc-800 block">₹{rec.expectedFees.toLocaleString()}</span>
                            <span className="text-[8px] text-zinc-450 block">{rec.conversionRate}% Conv</span>
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex justify-end pt-2 border-t border-zinc-100">
                          {isAssigned ? (
                            <button
                              onClick={handleOpenDemoScheduler}
                              className="px-2.5 py-1 bg-indigo-650 hover:bg-indigo-600 text-white rounded text-[10px] font-bold flex items-center gap-1 shadow-sm transition-colors cursor-pointer"
                            >
                              <Calendar className="w-3.5 h-3.5" />
                              Schedule Demo
                            </button>
                          ) : (
                            <button
                              onClick={() => assignTeacher(enq.id, rec.teacherId)}
                              className="px-2.5 py-1 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border border-zinc-200 rounded text-[10px] font-bold transition-all cursor-pointer"
                            >
                              Assign Tutor
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TRIAL LOGS GRID */}
          {enq.demoHistory.length > 0 && (
            <div className="p-5 rounded-xl border border-zinc-200 bg-white shadow-sm space-y-3">
              <h3 className="font-extrabold text-xs text-zinc-950 uppercase tracking-wider">Demo Trail Records</h3>
              <div className="space-y-2">
                {enq.demoHistory.map(demo => (
                  <div key={demo.id} className="p-3 rounded-lg border border-zinc-100 bg-zinc-50/10 text-xs">
                    <div className="flex justify-between items-center">
                      <span 
                        onClick={() => navigate('/teachers/' + demo.teacherId)}
                        className="font-bold text-indigo-655 hover:underline cursor-pointer"
                      >
                        {demo.teacherName}
                      </span>
                      <Badge status={demo.status} />
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-2 text-[10px] text-zinc-400">
                      <div>Date: <span className="font-medium text-zinc-700">{demo.date}</span></div>
                      <div>Time: <span className="font-medium text-zinc-700">{demo.time}</span></div>
                    </div>
                    {demo.notes && (
                      <p className="text-[10px] text-zinc-450 italic mt-2 border-t border-zinc-100 pt-1.5">
                        Feedback: "{demo.notes}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SCHEDULE TRIAL MODAL OVERLAY */}
      {showDemoForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm" onClick={() => setShowDemoForm(false)} />
          <div className="relative w-full max-w-md bg-white rounded-xl border border-zinc-200 p-6 shadow-2xl z-10 text-xs text-zinc-700 text-left">
            <h3 className="font-black text-sm text-zinc-900 mb-4">Schedule Trial Class</h3>
            <form onSubmit={handleScheduleDemoSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold text-zinc-400 uppercase block">Date</label>
                  <input 
                    type="date" 
                    required 
                    value={demoForm.date}
                    onChange={(e) => setDemoForm({...demoForm, date: e.target.value})}
                    className="w-full p-2 border border-zinc-200 rounded text-xs" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold text-zinc-400 uppercase block">Time</label>
                  <input 
                    type="text" 
                    required 
                    value={demoForm.time}
                    onChange={(e) => setDemoForm({...demoForm, time: e.target.value})}
                    className="w-full p-2 border border-zinc-200 rounded text-xs" 
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-extrabold text-zinc-400 uppercase block">Mode</label>
                <select 
                  value={demoForm.mode}
                  onChange={(e) => setDemoForm({...demoForm, mode: e.target.value})}
                  className="w-full p-2 border border-zinc-200 rounded text-xs"
                >
                  <option value="Online">Online</option>
                  <option value="Offline">Offline</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-extrabold text-zinc-400 uppercase block">Coordinator Notes</label>
                <textarea 
                  rows="2"
                  value={demoForm.notes}
                  onChange={(e) => setDemoForm({...demoForm, notes: e.target.value})}
                  className="w-full p-2 border border-zinc-200 rounded text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowDemoForm(false)}
                  className="px-3.5 py-1.5 border border-zinc-200 rounded-md text-zinc-500 cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-md shadow-sm cursor-pointer"
                >
                  Schedule Trial
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
