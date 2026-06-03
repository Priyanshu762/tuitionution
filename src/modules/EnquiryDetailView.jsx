import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { Badge, Timeline } from '../components/Common';
import { 
  ArrowLeft, MapPin, Calendar, Sparkles, BookOpen, Clock, Check, X, 
  UserPlus, Phone, MessageSquare, Plus, FileText, SendHorizontal, Filter, Star, Info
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
  const [chatMessage, setChatMessage] = useState('');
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

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    sendMessage(enq.phone, chatMessage, 'counselor');
    setChatMessage('');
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
      
      {/* 1. Header Breadcrumbs & Back Nav */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-900 pb-5">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/enquiries')}
            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-widest">Enquiry Workspace</span>
              <Badge status={enq.status} />
            </div>
            <h1 className="text-xl font-black text-zinc-900 dark:text-white mt-1 leading-none tracking-tight">
              {enq.studentName} ({enq.id})
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div>
            <span className="text-[9px] text-zinc-400 font-extrabold uppercase tracking-wider block">Lead Owner</span>
            <span className="font-bold text-zinc-700 dark:text-zinc-300 block mt-0.5">{enq.assignedStaff}</span>
          </div>
          <div className="text-right">
            <span className="text-[9px] text-zinc-400 font-extrabold uppercase tracking-wider block">Created</span>
            <span className="font-bold text-zinc-700 dark:text-zinc-300 block mt-0.5">
              {new Date(enq.dateCreated).toLocaleDateString([], { month: 'short', day: 'numeric' })}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Three-Column Workspace layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Column 1: Lead Profile Sidebar */}
        <div className="space-y-6">
          <div className="p-5 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 space-y-4">
            <h3 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Lead Profile Details</h3>
            
            <div className="space-y-3.5 text-xs">
              <div>
                <span className="text-zinc-400 block text-[9px]">Student Name</span>
                <span className="font-bold text-zinc-850 dark:text-zinc-200">{enq.studentName}</span>
              </div>
              <div>
                <span className="text-zinc-400 block text-[9px]">Parent Name</span>
                <span className="font-bold text-zinc-850 dark:text-zinc-200">{enq.parentName}</span>
              </div>
              <div>
                <span className="text-zinc-400 block text-[9px]">Mobile / WhatsApp</span>
                <span className="font-semibold text-indigo-500">{enq.phone}</span>
              </div>
              
              <div className="border-t border-zinc-100 dark:border-zinc-900 pt-3 grid grid-cols-2 gap-3">
                <div>
                  <span className="text-zinc-400 block text-[9px]">Class Level</span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200 block mt-0.5">{enq.classLevel}</span>
                </div>
                <div>
                  <span className="text-zinc-400 block text-[9px]">Board</span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200 block mt-0.5">{enq.board}</span>
                </div>
                <div>
                  <span className="text-zinc-400 block text-[9px]">Budget Ceiling</span>
                  <span className="font-bold text-emerald-500 block mt-0.5">₹{enq.budget.toLocaleString()}/mo</span>
                </div>
                <div>
                  <span className="text-zinc-400 block text-[9px]">Proximity locality</span>
                  <span className="font-semibold text-zinc-850 dark:text-zinc-300 block mt-0.5 truncate flex items-center gap-0.5">
                    <MapPin className="w-3 h-3 text-zinc-400 shrink-0" />
                    {enq.location}
                  </span>
                </div>
              </div>

              <div className="border-t border-zinc-100 dark:border-zinc-900 pt-3 space-y-2">
                <div>
                  <span className="text-zinc-400 block text-[9px]">Study Mode Preference</span>
                  <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 font-bold block w-fit mt-1">{enq.mode}</span>
                </div>
                <div>
                  <span className="text-zinc-400 block text-[9px]">Gender Preference</span>
                  <span className="font-semibold text-zinc-850 dark:text-zinc-200 block mt-0.5">{enq.genderPreference}</span>
                </div>
                <div>
                  <span className="text-zinc-400 block text-[9px]">Timing Preference</span>
                  <span className="font-semibold text-zinc-850 dark:text-zinc-200 block mt-0.5">{enq.preferredTiming}</span>
                </div>
              </div>

              <div className="border-t border-zinc-100 dark:border-zinc-900 pt-3">
                <span className="text-zinc-400 block text-[9px]">Operational Notes</span>
                <p className="text-zinc-600 dark:text-zinc-450 italic mt-1 leading-relaxed bg-zinc-50 dark:bg-zinc-900/30 p-2.5 rounded-lg border border-zinc-100 dark:border-zinc-900/60">
                  {enq.notes}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Column 2: Center Workspace (Timeline, WhatsApp simulator) */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* WhatsApp Direct Chat Console */}
          <div className="p-5 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 flex flex-col h-96">
            <h3 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider mb-3">WhatsApp Chat Thread</h3>
            
            <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 border border-zinc-100 dark:border-zinc-900/60 rounded-lg p-3 bg-zinc-50/20 dark:bg-zinc-950/20">
              {activeChats.length === 0 ? (
                <div className="h-full flex items-center justify-center text-zinc-500 italic text-[11px]">No messaging logs found.</div>
              ) : (
                activeChats.map((msg, idx) => {
                  const isCounselor = msg.sender === 'counselor';
                  const isSystem = msg.sender === 'system';
                  
                  let bubbleClass = "bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800 text-zinc-800 dark:text-zinc-250";
                  let alignClass = "justify-start";
                  
                  if (isCounselor) {
                    bubbleClass = "bg-indigo-600 text-white font-medium";
                    alignClass = "justify-end";
                  } else if (isSystem) {
                    bubbleClass = "bg-zinc-100 dark:bg-zinc-900/40 text-zinc-500 border border-dashed border-zinc-200 dark:border-zinc-850 text-center text-[10px]";
                    alignClass = "justify-center";
                  }

                  return (
                    <div key={idx} className={`flex ${alignClass}`}>
                      <div className={`p-2.5 rounded-xl shadow-xs text-[11px] max-w-[85%] ${bubbleClass}`}>
                        <p className="leading-snug">{msg.text}</p>
                        <span className="text-[7.5px] opacity-60 block text-right mt-1">
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handleSendChat} className="mt-3 flex gap-2">
              <input
                type="text"
                placeholder="Type WhatsApp dispatch..."
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                className="form-input text-xs"
              />
              <button 
                type="submit"
                className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors flex items-center justify-center"
              >
                <SendHorizontal className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Activity timeline logs */}
          <div className="p-5 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950">
            <h3 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider mb-4">Outreach Trail</h3>
            <Timeline items={enq.communicationHistory} />
          </div>

        </div>

        {/* Column 3: AI Matching engine & Trials scheduler */}
        <div className="space-y-6">
          
          {/* PIPELINE CONTROL WORKFLOW PANEL */}
          {enq.status === 'Demo Scheduled' && (
            <div className="p-5 rounded-xl border border-sky-500/30 bg-sky-500/5 text-xs space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="font-extrabold text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
                  <Calendar className="w-4.5 h-4.5" />
                  Trial Scheduled & Awaiting Log
                </h4>
                <Badge status="Demo Scheduled" />
              </div>
              <p className="text-zinc-550 dark:text-zinc-400 leading-snug">
                The demo class is active. Once concluded, log feedback below to finalize placement or re-search tutors.
              </p>
              
              {showFeedbackForm ? (
                <form onSubmit={handleFeedbackSubmit} className="space-y-3 pt-2 text-left border-t border-sky-500/20">
                  <div className="space-y-1">
                    <label className="text-[9px] font-extrabold text-zinc-450 uppercase block">Trial Outcome</label>
                    <div className="flex gap-4 font-bold text-zinc-750">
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
                    <label className="text-[9px] font-extrabold text-zinc-450 uppercase block">Feedback Notes</label>
                    <textarea 
                      rows="2"
                      value={demoNotes}
                      onChange={(e) => setDemoNotes(e.target.value)}
                      className="form-input text-xs resize-none"
                    />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <button 
                      type="button" 
                      onClick={() => setShowFeedbackForm(false)}
                      className="px-2.5 py-1 border border-zinc-200 dark:border-zinc-800 rounded text-[10px]"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="px-3 py-1 bg-emerald-600 text-white rounded text-[10px] font-bold"
                    >
                      Confirm Log
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  onClick={() => handleOpenFeedback('Accepted')}
                  className="w-full py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg font-bold flex items-center justify-center gap-1"
                >
                  Log Demo Feedback
                </button>
              )}
            </div>
          )}

          {/* AI MATCH DRAWER */}
          {!['Demo Scheduled', 'Demo Completed', 'Accepted', 'Rejected', 'Closed'].includes(enq.status) && (
            <div className="p-5 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 space-y-4">
              
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-900 pb-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-500 animate-pulse-slow" />
                  AI Tutor Recommendations
                </h4>
                
                <button
                  onClick={() => setShowAdvFilters(!showAdvFilters)}
                  className="flex items-center gap-1 text-[9px] font-bold text-indigo-500 hover:text-indigo-400"
                >
                  <Filter className="w-2.5 h-2.5" />
                  <span>Filters</span>
                </button>
              </div>

              {/* Advanced filters */}
              {showAdvFilters && (
                <div className="p-3 rounded-lg border border-zinc-150 dark:border-zinc-850 bg-zinc-50/50 dark:bg-zinc-900/40 text-[10px] space-y-2.5 animate-fade-in">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[8px] text-zinc-400 uppercase font-extrabold block">Rating</span>
                      <select 
                        value={advRatingFilter} 
                        onChange={(e) => setAdvRatingFilter(e.target.value)}
                        className="form-input text-[10px] py-0.5 mt-0.5"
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
                        className="form-input text-[10px] py-0.5 mt-0.5"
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
                        className="form-input text-[10px] py-0.5 mt-0.5"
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
                        className="form-input text-[10px] py-0.5 mt-0.5"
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
                            : 'border-zinc-150 dark:border-zinc-900 bg-white dark:bg-zinc-950'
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
                                className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer block truncate leading-tight"
                              >
                                {rec.name}
                              </span>
                              <span className="text-[10px] text-zinc-400 mt-0.5 block truncate">
                                Exp: {rec.experience} yrs • {rec.distanceKm} km • {tutor?.gender}
                              </span>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="font-bold text-zinc-800 dark:text-zinc-200 block">₹{rec.expectedFees.toLocaleString()}</span>
                            <span className="text-[8px] text-zinc-450 block">{rec.conversionRate}% Conv</span>
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex justify-end pt-2 border-t border-zinc-100 dark:border-zinc-900/60">
                          {isAssigned ? (
                            <button
                              onClick={handleOpenDemoScheduler}
                              className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[10px] font-bold flex items-center gap-1 shadow-sm"
                            >
                              <Calendar className="w-3.5 h-3.5" />
                              Schedule Demo
                            </button>
                          ) : (
                            <button
                              onClick={() => assignTeacher(enq.id, rec.teacherId)}
                              className="px-2.5 py-1 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 rounded text-[10px] font-bold"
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
            <div className="p-5 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 space-y-3">
              <h3 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Demo Trail Records</h3>
              <div className="space-y-2">
                {enq.demoHistory.map(demo => (
                  <div key={demo.id} className="p-3 rounded-lg border border-zinc-100 dark:border-zinc-900 bg-zinc-50/10 dark:bg-zinc-900/10 text-xs">
                    <div className="flex justify-between items-center">
                      <span 
                        onClick={() => navigate('/teachers/' + demo.teacherId)}
                        className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        {demo.teacherName}
                      </span>
                      <Badge status={demo.status} />
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-2 text-[10px] text-zinc-400">
                      <div>Date: <span className="font-medium text-zinc-700 dark:text-zinc-350">{demo.date}</span></div>
                      <div>Time: <span className="font-medium text-zinc-700 dark:text-zinc-350">{demo.time}</span></div>
                    </div>
                    {demo.notes && (
                      <p className="text-[10px] text-zinc-450 italic mt-2 border-t border-zinc-100 dark:border-zinc-900/60 pt-1.5">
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
          <div className="relative w-full max-w-md bg-white dark:bg-zinc-950 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-2xl z-10 text-xs">
            <h3 className="font-black text-sm text-zinc-900 dark:text-white mb-4">Schedule Trial Class</h3>
            <form onSubmit={handleScheduleDemoSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold text-zinc-400 uppercase block">Date</label>
                  <input 
                    type="date" 
                    required 
                    value={demoForm.date}
                    onChange={(e) => setDemoForm({...demoForm, date: e.target.value})}
                    className="form-input" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold text-zinc-400 uppercase block">Time</label>
                  <input 
                    type="text" 
                    required 
                    value={demoForm.time}
                    onChange={(e) => setDemoForm({...demoForm, time: e.target.value})}
                    className="form-input" 
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-extrabold text-zinc-400 uppercase block">Mode</label>
                <select 
                  value={demoForm.mode}
                  onChange={(e) => setDemoForm({...demoForm, mode: e.target.value})}
                  className="form-input font-semibold"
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
                  className="form-input resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowDemoForm(false)}
                  className="px-3.5 py-1.5 border border-zinc-200 dark:border-zinc-800 rounded-md text-zinc-500"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-md shadow-sm"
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
