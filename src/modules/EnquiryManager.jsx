import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { BRAND_CONFIG } from '../config/branding';
import { SlideOver, Modal, Badge, Timeline } from '../components/Common';
import { 
  Plus, Search, SlidersHorizontal, User, Phone, MapPin, Sparkles, BookOpen, Clock, 
  HelpCircle, Check, X, ArrowRight, UserPlus, Calendar, ChevronRight, LayoutGrid, 
  List, Settings2, Trash2, Edit3, Filter, Star, DollarSign, UserCheck, Copy
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function EnquiryManager({ 
  showCreateModal, 
  setShowCreateModal, 
  showDemoModal, 
  setShowDemoModal, 
  selectedDemoEnquiry, 
  setSelectedDemoEnquiry 
}) {
  const { 
    enquiries, 
    teachers, 
    students,
    searchQuery,
    crmStages,
    addEnquiry, 
    assignTeacher, 
    scheduleDemo,
    completeDemo,
    selectedEnquiry, 
    setSelectedEnquiry,
    addCrmStage,
    renameCrmStage,
    deleteCrmStage,
    moveEnquiry,
    role,
    showToast
  } = useContext(AppContext);

  const navigate = useNavigate();

  const getStageColor = (stageName) => {
    const list = [
      'bg-indigo-100/90 dark:bg-indigo-950/60 border-indigo-300/80 dark:border-indigo-800/80',
      'bg-amber-100/90 dark:bg-amber-950/60 border-amber-300/80 dark:border-amber-800/80',
      'bg-emerald-100/90 dark:bg-emerald-950/60 border-emerald-300/80 dark:border-emerald-800/80',
      'bg-rose-100/90 dark:bg-rose-950/60 border-rose-300/80 dark:border-rose-800/80',
      'bg-sky-100/90 dark:bg-sky-950/60 border-sky-300/80 dark:border-sky-800/80',
      'bg-violet-100/90 dark:bg-violet-950/60 border-violet-300/80 dark:border-violet-800/80',
      'bg-fuchsia-100/90 dark:bg-fuchsia-950/60 border-fuchsia-300/80 dark:border-fuchsia-800/80',
      'bg-teal-100/90 dark:bg-teal-950/60 border-teal-300/80 dark:border-teal-800/80',
      'bg-orange-100/90 dark:bg-orange-950/60 border-orange-300/80 dark:border-orange-800/80',
      'bg-lime-100/90 dark:bg-lime-950/60 border-lime-300/80 dark:border-lime-800/80',
      'bg-pink-100/90 dark:bg-pink-950/60 border-pink-300/80 dark:border-pink-800/80',
      'bg-cyan-100/90 dark:bg-cyan-950/60 border-cyan-300/80 dark:border-cyan-800/80'
    ];
    let hash = 0;
    for (let i = 0; i < stageName.length; i++) {
      hash = stageName.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % list.length;
    return list[index];
  };

  // View States
  const [viewMode, setViewMode] = useState('Kanban'); // Kanban or List
  const [createdShareEnq, setCreatedShareEnq] = useState(null);
  const [stageModalOpen, setStageModalOpen] = useState(false);
  const [newStageName, setNewStageName] = useState('');
  const [renameTarget, setRenameTarget] = useState(null);
  const [renameNewName, setRenameNewName] = useState('');

  // Inline Quick Add state
  const [quickAddColumn, setQuickAddColumn] = useState(null);
  const [quickAddName, setQuickAddName] = useState('');
  const [quickAddPhone, setQuickAddPhone] = useState('');
  const [quickAddSubject, setQuickAddSubject] = useState('Mathematics');

  // Filter local states
  const [statusFilter, setStatusFilter] = useState('All');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [modeFilter, setModeFilter] = useState('All');
  const [compareTutors, setCompareTutors] = useState([]);

  // Advanced Tutor filtration state inside recommendation engine
  const [showAdvFilters, setShowAdvFilters] = useState(false);
  const [advGenderFilter, setAdvGenderFilter] = useState('All');
  const [advRatingFilter, setAdvRatingFilter] = useState('All');
  const [advDistanceFilter, setAdvDistanceFilter] = useState(10); // max 10km
  const [advFeeFilter, setAdvFeeFilter] = useState('All');
  const [advAvailabilityFilter, setAdvAvailabilityFilter] = useState('All');

  // Create Enquiry form state
  const [newEnq, setNewEnq] = useState({
    studentName: '',
    parentName: '',
    phone: '',
    whatsapp: '',
    location: '',
    subject: 'Mathematics',
    classLevel: 'Class 10',
    board: 'CBSE',
    genderPreference: 'No Preference',
    budget: '',
    mode: 'Offline',
    preferredTiming: '5:00 PM - 7:00 PM',
    notes: ''
  });

  // Demo scheduler modal local state
  const [demoForm, setDemoForm] = useState({
    date: '',
    time: '5:00 PM',
    mode: 'Offline',
    notes: ''
  });

  // Demo feedback modal local state
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [demoOutcome, setDemoOutcome] = useState('Accepted'); // Accepted or Rejected
  const [demoNotes, setDemoNotes] = useState('');

  // Helper to calculate relative time elapsed
  const getRelativeTime = (isoString) => {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs} hour${diffHrs > 1 ? 's' : ''} ago`;
    const diffDays = Math.floor(diffHrs / 24);
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  // Handle Drag & Drop Event
  const handleDragStart = (e, enqId) => {
    e.dataTransfer.setData("text/plain", enqId);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    const enqId = e.dataTransfer.getData("text/plain");
    if (enqId) {
      moveEnquiry(enqId, targetStatus);
    }
  };

  // Handle forms
  const handleCreateEnquiry = (e) => {
    e.preventDefault();
    if (!newEnq.studentName || !newEnq.phone) {
      showToast("Please fill in Student Name and Phone Number.", "warning");
      return;
    }
    const created = addEnquiry(newEnq);
    setShowCreateModal(false);
    if (created) {
      setCreatedShareEnq(created);
    }
    
    setNewEnq({
      studentName: '',
      parentName: '',
      phone: '',
      whatsapp: '',
      location: '',
      subject: 'Mathematics',
      classLevel: 'Class 10',
      board: 'CBSE',
      genderPreference: 'No Preference',
      budget: '',
      mode: 'Offline',
      preferredTiming: '5:00 PM - 7:00 PM',
      notes: ''
    });
  };

  // Inline Quick Add Lead Submission
  const handleQuickAddSubmit = (e, stageName) => {
    e.preventDefault();
    if (!quickAddName.trim() || !quickAddPhone.trim()) {
      showToast("Please fill in Name and Phone Number.", "warning");
      return;
    }

    const quickObj = {
      studentName: quickAddName,
      parentName: 'Parent of ' + quickAddName,
      phone: quickAddPhone,
      whatsapp: quickAddPhone,
      location: 'Indiranagar',
      subject: quickAddSubject,
      classLevel: 'Class 10',
      board: 'CBSE',
      genderPreference: 'No Preference',
      budget: 5000,
      mode: 'Offline',
      preferredTiming: '5:00 PM - 7:00 PM',
      notes: 'Quick added from Kanban board.'
    };

    const created = addEnquiry(quickObj);
    if (created) {
      if (stageName !== 'New') {
        moveEnquiry(created.id, stageName);
      }
      setCreatedShareEnq(created);
    }

    setQuickAddName('');
    setQuickAddPhone('');
    setQuickAddColumn(null);
  };

  const handleOpenDemoScheduler = (enq) => {
    setSelectedDemoEnquiry(enq);
    setDemoForm({
      date: new Date(Date.now() + 24 * 3600000).toISOString().split('T')[0], // tomorrow
      time: '5:00 PM',
      mode: enq.mode,
      notes: `Demo class for ${enq.studentName}.`
    });
    setShowDemoModal(true);
  };

  const handleScheduleDemo = (e) => {
    e.preventDefault();
    if (!selectedDemoEnquiry) return;
    
    const matchedTeacher = teachers.find(t => t.id === selectedDemoEnquiry.assignedTeacherId);
    
    scheduleDemo({
      enquiryId: selectedDemoEnquiry.id,
      teacherId: selectedDemoEnquiry.assignedTeacherId,
      teacherName: matchedTeacher?.name || 'Tutor',
      studentName: selectedDemoEnquiry.studentName,
      subject: selectedDemoEnquiry.subject,
      classLevel: selectedDemoEnquiry.classLevel,
      phone: selectedDemoEnquiry.phone,
      date: demoForm.date,
      time: demoForm.time,
      mode: demoForm.mode,
      notes: demoForm.notes
    });

    setShowDemoModal(false);
    setSelectedEnquiry(prev => ({
      ...prev,
      status: 'Demo Scheduled'
    }));
  };

  const handleLogFeedback = (outcome) => {
    setDemoOutcome(outcome);
    setDemoNotes(outcome === 'Accepted' 
      ? 'Demo class was excellent. Student felt comfortable with the teaching style. Proceed with billing.'
      : 'Tutor pace was too fast for the student. Need to schedule a demo with a different tutor.'
    );
    setFeedbackOpen(true);
  };

  const submitDemoFeedback = (e) => {
    e.preventDefault();
    const activeDemo = selectedEnquiry.demoHistory.find(d => d.status === 'Scheduled');
    if (!activeDemo) return;

    completeDemo(activeDemo.id, demoOutcome, demoNotes);
    setFeedbackOpen(false);
    
    setSelectedEnquiry(prev => {
      const nextStatus = demoOutcome === 'Accepted' ? 'Accepted' : 'Teacher Searching';
      return {
        ...prev,
        status: nextStatus,
        assignedTeacherId: demoOutcome === 'Accepted' ? prev.assignedTeacherId : null,
        demoHistory: prev.demoHistory.map(dh => dh.id === activeDemo.id ? { ...dh, status: 'Completed', notes: demoNotes } : dh)
      };
    });
  };

  // Filter Logic
  const getFilteredEnquiries = () => {
    return enquiries.filter(enq => {
      const matchesSearch = searchQuery === '' || 
        enq.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        enq.parentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        enq.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        enq.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        enq.location.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'All' || enq.status === statusFilter;
      const matchesSubject = subjectFilter === 'All' || enq.subject === subjectFilter;
      const matchesMode = modeFilter === 'All' || enq.mode === modeFilter;

      return matchesSearch && matchesStatus && matchesSubject && matchesMode;
    });
  };

  const filteredEnquiries = getFilteredEnquiries();

  const getMatchColor = (score) => {
    if (score >= 90) return "text-emerald-500 border-emerald-500/20 bg-emerald-500/5";
    if (score >= 80) return "text-indigo-500 border-indigo-500/20 bg-indigo-500/5";
    return "text-amber-500 border-amber-500/20 bg-amber-500/5";
  };

  const handleToggleCompare = (teacherId) => {
    if (compareTutors.includes(teacherId)) {
      setCompareTutors(prev => prev.filter(id => id !== teacherId));
    } else {
      if (compareTutors.length >= 3) {
        showToast("You can compare a maximum of 3 teachers.", "warning");
        return;
      }
      setCompareTutors(prev => [...prev, teacherId]);
    }
  };

  // Stage Customization Handlers
  const handleAddStage = (e) => {
    e.preventDefault();
    if (!newStageName.trim()) return;
    addCrmStage(newStageName.trim());
    setNewStageName('');
  };

  const handleStartRename = (oldName) => {
    setRenameTarget(oldName);
    setRenameNewName(oldName);
  };

  const handleRenameSubmit = (e) => {
    e.preventDefault();
    if (!renameNewName.trim() || renameNewName === renameTarget) {
      setRenameTarget(null);
      return;
    }
    renameCrmStage(renameTarget, renameNewName.trim());
    setRenameTarget(null);
  };

  // Filter recommendations based on advanced matching filters
  const getFilteredRecommendations = () => {
    if (!selectedEnquiry) return [];
    return selectedEnquiry.recommendations.filter(rec => {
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
    <div className="space-y-5 pb-12 animate-fade-in text-left">
      
      {/* Module Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-zinc-900 dark:text-white tracking-tight">Tuition Enquiry CRM</h1>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">Manage leads, run AI matches, schedule demos, and log placements.</p>
        </div>

        {/* View Switcher, Customize Stages & Add Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Toggle buttons */}
          <div className="flex rounded-lg border border-zinc-200 dark:border-zinc-800 p-1 bg-zinc-50 dark:bg-zinc-900/40">
            <button
              onClick={() => setViewMode('Kanban')}
              className={`p-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1 ${
                viewMode === 'Kanban' 
                  ? 'bg-white dark:bg-zinc-950 text-indigo-500 shadow-sm border border-zinc-200/50 dark:border-zinc-800' 
                  : 'text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-200'
              }`}
              title="Kanban Board view"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Kanban View</span>
            </button>
            <button
              onClick={() => setViewMode('List')}
              className={`p-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1 ${
                viewMode === 'List' 
                  ? 'bg-white dark:bg-zinc-950 text-indigo-500 shadow-sm border border-zinc-200/50 dark:border-zinc-800' 
                  : 'text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-200'
              }`}
              title="Data Table list"
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Table List</span>
            </button>
          </div>

          <button
            onClick={() => setStageModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <Settings2 className="h-3.5 w-3.5 text-zinc-450" />
            <span>Customize Stages</span>
          </button>

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-sm shadow-emerald-600/10 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>New Enquiry</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar (Used for Table View primarily, but syncs stats) */}
      <div className="p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 text-zinc-400 text-xs">
          <SlidersHorizontal className="h-4.5 w-4.5" />
          <span className="font-bold">Global Filters:</span>
        </div>

        {/* Status Filter */}
        <select 
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-2.5 py-1 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300 font-semibold focus:outline-none"
        >
          <option value="All">All Statuses</option>
          {crmStages.map(stg => (
            <option key={stg} value={stg}>{stg}</option>
          ))}
        </select>

        {/* Subject Filter */}
        <select 
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="px-2.5 py-1 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300 font-semibold focus:outline-none"
        >
          <option value="All">All Subjects</option>
          <option value="Mathematics">Mathematics</option>
          <option value="Physics">Physics</option>
          <option value="Chemistry">Chemistry</option>
          <option value="Biology">Biology</option>
          <option value="English">English</option>
          <option value="Coding">Coding</option>
        </select>

        {/* Mode Filter */}
        <select 
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value)}
          className="px-2.5 py-1 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300 font-semibold focus:outline-none"
        >
          <option value="All">All Modes</option>
          <option value="Online">Online</option>
          <option value="Offline">Offline</option>
          <option value="Hybrid">Hybrid</option>
        </select>

        <span className="text-[10px] text-zinc-400 font-bold ml-auto">
          Showing {filteredEnquiries.length} of {enquiries.length} enquiries
        </span>
      </div>

      {/* RENDER KANBAN VIEW MODE */}
      {viewMode === 'Kanban' && (
        <div className="flex gap-4 overflow-x-auto pb-4 items-start select-none">
          {crmStages.map((stageName, index) => {
            // Get leads in this column
            const stageLeads = filteredEnquiries.filter(e => e.status === stageName);
            const isQuickAddOpen = quickAddColumn === stageName;
            const stageColor = getStageColor(stageName);

            return (
              <div 
                key={stageName}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, stageName)}
                className={`w-80 shrink-0 ${stageColor} border rounded-xl p-3 flex flex-col max-h-[75vh]`}
              >
                {/* Column header */}
                <div className="flex items-center justify-between mb-3 shrink-0 px-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-xs text-zinc-800 dark:text-zinc-250 truncate max-w-[150px]">{stageName}</span>
                    <span className="px-1.5 py-0.5 rounded bg-zinc-205 dark:bg-zinc-900 font-extrabold text-[9px] text-zinc-500">{stageLeads.length}</span>
                  </div>
                  
                  {/* Inline quick add toggle */}
                  <button 
                    onClick={() => {
                      if (isQuickAddOpen) setQuickAddColumn(null);
                      else {
                        setQuickAddColumn(stageName);
                        setQuickAddName('');
                        setQuickAddPhone('');
                      }
                    }}
                    className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
                    title="Quick add enquiry to this column"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* INLINE QUICK ADD FORM SLOT */}
                {isQuickAddOpen && (
                  <form 
                    onSubmit={(e) => handleQuickAddSubmit(e, stageName)} 
                    className="p-3 rounded-lg border border-indigo-500/20 bg-indigo-500/5 mb-3 space-y-2 text-xs text-left animate-fade-in shrink-0"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider block">Quick Create Lead</span>
                      <button 
                        type="button" 
                        onClick={() => setQuickAddColumn(null)} 
                        className="text-zinc-450 hover:text-zinc-300"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <input 
                        type="text" 
                        required
                        placeholder="Student Name"
                        value={quickAddName}
                        onChange={(e) => setQuickAddName(e.target.value)}
                        className="form-input text-[11px] py-1" 
                      />
                      <input 
                        type="tel" 
                        required
                        placeholder="+91 Mobile No"
                        value={quickAddPhone}
                        onChange={(e) => setQuickAddPhone(e.target.value)}
                        className="form-input text-[11px] py-1" 
                      />
                      <select
                        value={quickAddSubject}
                        onChange={(e) => setQuickAddSubject(e.target.value)}
                        className="form-input text-[11px] py-1 font-semibold"
                      >
                        <option value="Mathematics">Maths</option>
                        <option value="Physics">Physics</option>
                        <option value="Chemistry">Chemistry</option>
                        <option value="Biology">Biology</option>
                        <option value="English">English</option>
                        <option value="Coding">Coding</option>
                      </select>
                    </div>

                    <button 
                      type="submit" 
                      className="w-full py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-bold text-[10px] shadow"
                    >
                      Save Lead
                    </button>
                  </form>
                )}

                {/* Cards Container */}
                <div className="flex-1 overflow-y-auto space-y-2.5 pr-0.5 min-h-[150px]">
                  {stageLeads.length === 0 ? (
                    <div className="py-8 text-center text-[10px] text-zinc-400 italic border border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg">
                      Drag cards here
                    </div>
                  ) : (
                    stageLeads.map(enq => {
                      const tutor = teachers.find(t => t.id === enq.assignedTeacherId);
                      const activeStu = students.find(s => s.enquiryId === enq.id);
                      const diffMs = Date.now() - new Date(enq.dateCreated).getTime();
                      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
                      const isStuck = diffDays > 5 && !['Accepted', 'Rejected', 'Closed'].includes(enq.status);

                      return (
                        <div 
                          key={enq.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, enq.id)}
                          onClick={() => navigate('/enquiries/' + enq.id)}
                          className={`p-3 bg-white dark:bg-zinc-950 border rounded-lg hover:shadow transition-all cursor-grab active:cursor-grabbing text-xs space-y-2 ${
                            isStuck 
                              ? 'border-rose-500/40 bg-rose-500/[0.01] dark:bg-rose-950/[0.03] hover:border-rose-500/60' 
                              : 'border-zinc-200/60 dark:border-zinc-900 hover:border-indigo-500/40'
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] font-bold text-zinc-400 block uppercase leading-none">{enq.id}</span>
                            <span className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-500 font-bold text-[8px]">
                              {enq.mode}
                            </span>
                          </div>

                          <div>
                            <span 
                              onClick={(e) => {
                                if (activeStu) {
                                  e.stopPropagation();
                                  navigate('/students/' + activeStu.id);
                                }
                              }}
                              className={`font-extrabold block truncate leading-tight ${
                                activeStu 
                                  ? 'text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer' 
                                  : 'text-zinc-900 dark:text-white'
                              }`}
                            >
                              {enq.studentName}
                            </span>
                            <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block mt-0.5">{enq.subject} • {enq.classLevel}</span>
                          </div>

                          <div className="flex justify-between items-center text-[10px] border-t border-zinc-100 dark:border-zinc-900/60 pt-2">
                            <span className="font-extrabold text-emerald-500">₹{enq.budget.toLocaleString()}/mo</span>
                            
                            {/* Match Score Indicator */}
                            {tutor ? (
                              <span 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate('/teachers/' + tutor.id);
                                }}
                                className="inline-flex items-center text-indigo-600 dark:text-indigo-400 hover:underline font-bold gap-0.5 text-[9px] bg-indigo-50 dark:bg-indigo-500/10 px-1.5 py-0.5 rounded cursor-pointer"
                              >
                                Match: {tutor.name.split(' ')[0]}
                              </span>
                            ) : (
                              <span className="inline-flex items-center text-amber-500 font-bold gap-0.5 text-[9px] bg-amber-50 dark:bg-amber-500/10 px-1.5 py-0.5 rounded animate-pulse-slow">
                                <Sparkles className="w-2.5 h-2.5" /> AI Match
                              </span>
                            )}
                          </div>

                          {/* Relative Age & Stuck Indicator Row */}
                          <div className="flex justify-between items-center text-[9px] text-zinc-400 border-t border-zinc-100 dark:border-zinc-900/60 pt-2">
                            <span className="flex items-center gap-1">
                              <Clock className={`w-3 h-3 ${isStuck ? 'text-rose-500 animate-pulse' : 'text-zinc-400'}`} />
                              <span className={isStuck ? 'text-rose-500 font-bold' : ''}>
                                {getRelativeTime(enq.dateCreated)}
                              </span>
                            </span>
                            {isStuck && (
                              <span className="px-1.5 py-0.5 bg-rose-500/10 text-rose-500 rounded font-black text-[8px] uppercase tracking-widest leading-none">
                                STUCK
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* RENDER TABLE VIEW MODE */}
      {viewMode === 'List' && (
        <div className="border border-zinc-200/60 dark:border-zinc-900 rounded-xl bg-white dark:bg-zinc-950 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-zinc-150 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/10 text-zinc-400 font-extrabold uppercase text-[9px] tracking-wider">
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Subject & Class</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Budget</th>
                  <th className="py-3 px-4">Mode</th>
                  <th className="py-3 px-4">Assigned Tutor</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900/50 text-zinc-700 dark:text-zinc-300">
                {filteredEnquiries.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="py-12 text-center text-zinc-400 italic">No matching enquiries found. Try tweaking your search query or filters.</td>
                  </tr>
                ) : (
                  filteredEnquiries.map(enq => {
                    const assignedTutor = teachers.find(t => t.id === enq.assignedTeacherId);
                    const diffMs = Date.now() - new Date(enq.dateCreated).getTime();
                    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
                    const isStuck = diffDays > 5 && !['Accepted', 'Rejected', 'Closed'].includes(enq.status);

                    return (
                      <tr 
                        key={enq.id}
                        onClick={() => navigate('/enquiries/' + enq.id)}
                        className={`hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20 transition-all cursor-pointer group ${
                          isStuck ? 'bg-rose-500/[0.01] dark:bg-rose-950/[0.02]' : ''
                        }`}
                      >
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-indigo-500 dark:text-indigo-400">{enq.id}</span>
                          <span className={`block text-[9px] font-bold mt-0.5 ${isStuck ? 'text-rose-500' : 'text-zinc-400'}`}>
                            {getRelativeTime(enq.dateCreated)}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div>
                            <span 
                              onClick={(e) => {
                                const activeStu = students.find(s => s.enquiryId === enq.id);
                                if (activeStu) {
                                  e.stopPropagation();
                                  navigate('/students/' + activeStu.id);
                                }
                              }}
                              className={`font-bold block transition-colors ${
                                students.some(s => s.enquiryId === enq.id) 
                                  ? 'text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer' 
                                  : 'text-zinc-900 dark:text-white group-hover:text-emerald-500'
                              }`}
                            >
                              {enq.studentName}
                            </span>
                            {isStuck && (
                              <span className="inline-flex px-1.5 py-0.5 bg-rose-500/10 text-rose-500 rounded font-black text-[8px] uppercase tracking-wider leading-none mt-1">
                                STUCK
                              </span>
                            )}
                            <span className="text-[10px] text-zinc-450 dark:text-zinc-500 block mt-0.5">{enq.parentName}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div>
                            <span className="font-semibold text-zinc-800 dark:text-zinc-200 block">{enq.subject}</span>
                            <span className="text-[10px] text-zinc-400 dark:text-zinc-500">{enq.classLevel} ({enq.board})</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-medium text-zinc-500 dark:text-zinc-400">{enq.location}</td>
                        <td className="py-3.5 px-4 font-bold text-zinc-950 dark:text-zinc-100">₹{enq.budget.toLocaleString()}/mo</td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-bold ${
                            enq.mode === 'Online' 
                              ? 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400' 
                              : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-400'
                          }`}>
                            {enq.mode}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          {assignedTutor ? (
                            <div className="flex items-center gap-1.5">
                              <span 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate('/teachers/' + assignedTutor.id);
                                }}
                                className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer block truncate max-w-[100px]"
                              >
                                {assignedTutor.name}
                              </span>
                              <span className="text-[10px] text-amber-500 font-extrabold">★ {assignedTutor.rating}</span>
                            </div>
                          ) : (
                            <span className="text-zinc-400 italic text-[11px]">Unassigned</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge status={enq.status} />
                        </td>
                        <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => navigate('/enquiries/' + enq.id)}
                            className="p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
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

      {/* CREATE NEW ENQUIRY FORM MODAL */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create New Tuition Enquiry">
        <form onSubmit={handleCreateEnquiry} className="space-y-4 text-left">
          
          {/* Row 1: Student & Parent Name */}
          <div className="grid grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Student Name *</label>
              <input 
                type="text" 
                required
                placeholder="e.g. Rahul Verma"
                value={newEnq.studentName}
                onChange={(e) => setNewEnq({...newEnq, studentName: e.target.value})}
                className="form-input" 
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Parent/Guardian Name</label>
              <input 
                type="text" 
                placeholder="e.g. Ramesh Verma"
                value={newEnq.parentName}
                onChange={(e) => setNewEnq({...newEnq, parentName: e.target.value})}
                className="form-input" 
              />
            </div>
          </div>

          {/* Row 2: Phone & WhatsApp */}
          <div className="grid grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Mobile Number *</label>
              <input 
                type="tel" 
                required
                placeholder="+91 XXXXX XXXXX"
                value={newEnq.phone}
                onChange={(e) => setNewEnq({...newEnq, phone: e.target.value})}
                className="form-input" 
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">WhatsApp Number</label>
              <input 
                type="tel" 
                placeholder="+91 XXXXX XXXXX"
                value={newEnq.whatsapp}
                onChange={(e) => setNewEnq({...newEnq, whatsapp: e.target.value})}
                className="form-input" 
              />
            </div>
          </div>

          {/* Row 3: Class, Board & Subject */}
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Class</label>
              <select 
                value={newEnq.classLevel}
                onChange={(e) => setNewEnq({...newEnq, classLevel: e.target.value})}
                className="form-input"
              >
                <option value="Class 8">Class 8</option>
                <option value="Class 9">Class 9</option>
                <option value="Class 10">Class 10</option>
                <option value="Class 11">Class 11</option>
                <option value="Class 12">Class 12</option>
                <option value="IIT-JEE Prep">IIT-JEE Prep</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Board</label>
              <select 
                value={newEnq.board}
                onChange={(e) => setNewEnq({...newEnq, board: e.target.value})}
                className="form-input"
              >
                <option value="CBSE">CBSE</option>
                <option value="ICSE">ICSE</option>
                <option value="ISC">ISC</option>
                <option value="IB">IB</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Subject</label>
              <select 
                value={newEnq.subject}
                onChange={(e) => setNewEnq({...newEnq, subject: e.target.value})}
                className="form-input"
              >
                <option value="Mathematics">Maths</option>
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Biology">Biology</option>
                <option value="English">English</option>
                <option value="Coding">Coding</option>
              </select>
            </div>
          </div>

          {/* Row 4: Location, Mode & Budget */}
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1 col-span-1">
              <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Mode</label>
              <select 
                value={newEnq.mode}
                onChange={(e) => setNewEnq({...newEnq, mode: e.target.value})}
                className="form-input"
              >
                <option value="Offline">Offline</option>
                <option value="Online">Online</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
            <div className="space-y-1 col-span-1">
              <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Monthly Budget</label>
              <input 
                type="number" 
                placeholder="₹4,000"
                value={newEnq.budget}
                onChange={(e) => setNewEnq({...newEnq, budget: e.target.value})}
                className="form-input" 
              />
            </div>
            <div className="space-y-1 col-span-1">
              <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Locality</label>
              <input 
                type="text" 
                placeholder="Indiranagar"
                value={newEnq.location}
                onChange={(e) => setNewEnq({...newEnq, location: e.target.value})}
                className="form-input" 
              />
            </div>
          </div>

          {/* Timing Preference & Tutor Gender Preference */}
          <div className="grid grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Tutor Gender Preference</label>
              <select 
                value={newEnq.genderPreference}
                onChange={(e) => setNewEnq({...newEnq, genderPreference: e.target.value})}
                className="form-input"
              >
                <option value="No Preference">No Preference</option>
                <option value="Male">Male Only</option>
                <option value="Female">Female Only</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Preferred Timing</label>
              <input 
                type="text" 
                placeholder="5:00 PM - 7:00 PM"
                value={newEnq.preferredTiming}
                onChange={(e) => setNewEnq({...newEnq, preferredTiming: e.target.value})}
                className="form-input" 
              />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Operational Notes / Special Requirements</label>
            <textarea 
              rows="3" 
              placeholder="Enter student deficiencies or timing notes..."
              value={newEnq.notes}
              onChange={(e) => setNewEnq({...newEnq, notes: e.target.value})}
              className="form-input resize-none"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2.5">
            <button 
              type="button" 
              onClick={() => setShowCreateModal(false)}
              className="px-4 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs font-semibold text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-md shadow-emerald-600/15 transition-all"
            >
              Add Lead
            </button>
          </div>
        </form>
      </Modal>

      {/* ENQUIRY DETAILS SLIDE OVER DRAWER */}
      <SlideOver
        isOpen={!!selectedEnquiry}
        onClose={() => { setSelectedEnquiry(null); setCompareTutors([]); }}
        title={`Enquiry Profile: ${selectedEnquiry?.id}`}
        subtitle={`Registered on ${new Date(selectedEnquiry?.dateCreated).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}`}
      >
        {selectedEnquiry && (
          <div className="space-y-6 text-left">
            
            {/* Status Header Badge */}
            <div className="p-4 rounded-xl border border-zinc-150 dark:border-zinc-900 bg-zinc-50 dark:bg-zinc-900/30 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-extrabold uppercase block tracking-wider">Current Pipeline Status</span>
                <div className="mt-1 flex items-center gap-2">
                  <Badge status={selectedEnquiry.status} />
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-extrabold uppercase block tracking-wider">Assigned Coordinator</span>
                <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300 mt-1 block">{selectedEnquiry.assignedStaff}</span>
              </div>
            </div>

            {/* Student & Parent Info */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Student Profiles & Contact Details</h4>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="space-y-2 p-3 rounded-lg border border-zinc-100 dark:border-zinc-900">
                  <div>
                    <span className="text-zinc-400 dark:text-zinc-500 block text-[10px]">Student Name</span>
                    <span className="font-bold text-zinc-800 dark:text-zinc-200">{selectedEnquiry.studentName}</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 dark:text-zinc-500 block text-[10px]">Subject & Class</span>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">{selectedEnquiry.subject} ({selectedEnquiry.classLevel})</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 dark:text-zinc-500 block text-[10px]">Preferred Board</span>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">{selectedEnquiry.board}</span>
                  </div>
                </div>

                <div className="space-y-2 p-3 rounded-lg border border-zinc-100 dark:border-zinc-900">
                  <div>
                    <span className="text-zinc-400 dark:text-zinc-500 block text-[10px]">Parent/Guardian</span>
                    <span className="font-bold text-zinc-800 dark:text-zinc-200">{selectedEnquiry.parentName}</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 dark:text-zinc-500 block text-[10px]">Contact Mobile</span>
                    <span className="font-semibold text-indigo-500 dark:text-indigo-400">{selectedEnquiry.phone}</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 dark:text-zinc-500 block text-[10px]">Timing Preference</span>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">{selectedEnquiry.preferredTiming}</span>
                  </div>
                </div>
              </div>
              
              <div className="p-3 rounded-lg border border-zinc-100 dark:border-zinc-900 text-xs">
                <div className="grid grid-cols-3 gap-2 mb-2">
                  <div>
                    <span className="text-zinc-400 block text-[9px]">Location</span>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-250 flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                      {selectedEnquiry.location}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[9px]">Preferred Gender</span>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-250 block mt-0.5">{selectedEnquiry.genderPreference}</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[9px]">Budget Ceiling</span>
                    <span className="font-bold text-emerald-500 block mt-0.5">₹{selectedEnquiry.budget.toLocaleString()}/mo</span>
                  </div>
                </div>
                <div className="border-t border-zinc-100 dark:border-zinc-900/60 pt-2 mt-2">
                  <span className="text-zinc-400 block text-[9px]">Notes</span>
                  <p className="text-zinc-650 dark:text-zinc-450 italic mt-0.5">{selectedEnquiry.notes}</p>
                </div>
              </div>
            </div>

            {/* PIPELINE CONTROL WORKFLOW PANEL */}
            {selectedEnquiry.status === 'Demo Scheduled' && (
              <div className="p-4 rounded-xl border border-sky-500/30 bg-sky-500/5 text-xs space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="font-extrabold text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
                    <Calendar className="w-4.5 h-4.5" />
                    Demo Class Scheduled & Pending
                  </h4>
                  <span className="text-[10px] text-sky-600 font-semibold">Tutor: {teachers.find(t => t.id === selectedEnquiry.assignedTeacherId)?.name}</span>
                </div>
                <p className="text-zinc-550 dark:text-zinc-400 leading-snug">The demo class has been scheduled. Once conducted, you must log the outcome below to decide the placement status.</p>
                <div className="flex gap-2 pt-1.5">
                  <button
                    onClick={() => handleLogFeedback('Accepted')}
                    className="flex-1 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold flex items-center justify-center gap-1 text-xs shadow-sm transition-all"
                  >
                    <Check className="h-4 w-4" />
                    Accept Student (Join)
                  </button>
                  <button
                    onClick={() => handleLogFeedback('Rejected')}
                    className="flex-1 px-3 py-2 bg-rose-600 hover:bg-rose-50 text-rose-700 dark:text-rose-400 hover:bg-rose-500/10 rounded-lg border border-rose-500/20 font-bold flex items-center justify-center gap-1 text-xs transition-all"
                  >
                    <X className="h-4 w-4" />
                    Reject Tutor (Re-match)
                  </button>
                </div>
              </div>
            )}

            {/* AI TEACHER RECOMMENDATIONS ENGINE */}
            {['New', 'Contacted', 'Teacher Searching', ...crmStages.filter(st => !['Demo Scheduled', 'Demo Completed', 'Accepted', 'Rejected', 'Closed'].includes(st))].includes(selectedEnquiry.status) && (
              <div className="space-y-4">
                
                {/* Advanced filter console toggle */}
                <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-900 pb-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-500 animate-pulse-slow" />
                    AI Tutor Recommendation Engine
                  </h4>
                  
                  <button
                    onClick={() => setShowAdvFilters(!showAdvFilters)}
                    className="flex items-center gap-1 text-[10px] font-bold text-indigo-500 hover:text-indigo-400"
                  >
                    <Filter className="w-3 h-3" />
                    <span>{showAdvFilters ? "Hide" : "Show"} Advanced Filters</span>
                  </button>
                </div>

                {/* Advanced Filters Expandable Container */}
                {showAdvFilters && (
                  <div className="p-3 rounded-lg border border-zinc-150 dark:border-zinc-850 bg-zinc-55/40 dark:bg-zinc-900/30 text-xs space-y-3 animate-fade-in">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[9px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Min Rating</label>
                        <select 
                          value={advRatingFilter}
                          onChange={(e) => setAdvRatingFilter(e.target.value)}
                          className="form-input text-[11px] py-1 mt-1"
                        >
                          <option value="All">All Ratings</option>
                          <option value="4.2">4.2 ★ and above</option>
                          <option value="4.5">4.5 ★ and above</option>
                          <option value="4.8">4.8 ★ and above</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[9px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Max Distance</label>
                        <select 
                          value={advDistanceFilter}
                          onChange={(e) => setAdvDistanceFilter(parseInt(e.target.value))}
                          className="form-input text-[11px] py-1 mt-1"
                        >
                          <option value="10">Under 10 km</option>
                          <option value="5">Under 5 km</option>
                          <option value="3">Under 3 km</option>
                          <option value="2">Under 2 km</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[9px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Tutor Gender</label>
                        <select 
                          value={advGenderFilter}
                          onChange={(e) => setAdvGenderFilter(e.target.value)}
                          className="form-input text-[11px] py-1 mt-1"
                        >
                          <option value="All">All Genders</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[9px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Max Expected Fee</label>
                        <select 
                          value={advFeeFilter}
                          onChange={(e) => setAdvFeeFilter(e.target.value)}
                          className="form-input text-[11px] py-1 mt-1"
                        >
                          <option value="All">No Cap</option>
                          <option value="5000">₹5,000 /mo or less</option>
                          <option value="7000">₹7,000 /mo or less</option>
                          <option value="9000">₹9,000 /mo or less</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[9px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Availability Match</label>
                      <select 
                        value={advAvailabilityFilter}
                        onChange={(e) => setAdvAvailabilityFilter(e.target.value)}
                        className="form-input text-[11px] py-1 mt-1"
                      >
                        <option value="All">All Schedules</option>
                        <option value="Weekdays">Weekdays Evening</option>
                        <option value="Weekends">Weekends Only</option>
                      </select>
                    </div>

                    <button
                      onClick={() => {
                        setAdvGenderFilter('All');
                        setAdvRatingFilter('All');
                        setAdvDistanceFilter(10);
                        setAdvFeeFilter('All');
                        setAdvAvailabilityFilter('All');
                      }}
                      className="text-[10px] text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 font-bold block text-right mt-1 ml-auto"
                    >
                      Clear Advanced Filters
                    </button>
                  </div>
                )}

                {/* Compare tutor count feedback */}
                {compareTutors.length > 0 && (
                  <div className="flex justify-between items-center bg-indigo-500/5 border border-indigo-500/20 p-2.5 rounded-lg">
                    <span className="text-[10px] text-indigo-400 font-semibold">{compareTutors.length} tutors selected for side-by-side comparison</span>
                    <button
                      onClick={() => {
                        const matchedTutors = teachers.filter(t => compareTutors.includes(t.id));
                        showToast(`Comparing matching tutors:\n\n` + matchedTutors.map(t => 
                          `${t.name}:\n- Rating: ${t.rating} ★\n- Exp: ${t.experience} yrs\n- Fee: ₹${t.expectedFees.toLocaleString()}\n- Success: ${t.performance.acceptanceRate}%\n- Gender: ${t.gender}`
                        ).join('\n\n'), "info");
                      }}
                      className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[10px] font-bold"
                    >
                      Compare
                    </button>
                  </div>
                )}

                <div className="space-y-3">
                  {filteredRecommendations.length === 0 ? (
                    <div className="py-6 text-center text-zinc-500 italic border border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg">
                      No matching tutors found with active advanced filters.
                    </div>
                  ) : (
                    filteredRecommendations.map((rec) => {
                      const tutor = teachers.find(t => t.id === rec.teacherId);
                      const isAssigned = selectedEnquiry.assignedTeacherId === rec.teacherId;
                      
                      return (
                        <div 
                          key={rec.teacherId}
                          className={`p-3.5 rounded-xl border transition-all ${
                            isAssigned 
                              ? 'border-emerald-500/40 bg-emerald-500/5' 
                              : 'border-zinc-150 dark:border-zinc-900 bg-white dark:bg-zinc-950 hover:border-zinc-300 dark:hover:border-zinc-800'
                          }`}
                        >
                          <div className="flex justify-between items-start gap-2.5">
                            <div className="flex items-start gap-2.5 min-w-0">
                              {/* Match Score Gauge */}
                              <div className={`w-11 h-11 rounded-lg border flex flex-col items-center justify-center shrink-0 ${getMatchColor(rec.matchScore)}`}>
                                <span className="text-[14px] font-black leading-none">{rec.matchScore}%</span>
                                <span className="text-[8px] font-bold uppercase tracking-wider block mt-0.5">Match</span>
                              </div>
                              
                              <div className="truncate">
                                <span className="font-extrabold text-zinc-900 dark:text-white text-xs block leading-tight">{rec.name}</span>
                                <span className="text-[10px] text-zinc-450 dark:text-zinc-500 block mt-0.5 truncate">
                                  Exp: {rec.experience} yrs • {rec.distanceKm} km away • {tutor?.gender} • {tutor?.rating} ★
                                </span>
                                <span className="text-[10px] text-zinc-500 dark:text-zinc-450 block mt-0.5">
                                  Subjects: {tutor?.subjects.join(', ')}
                                </span>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <span className="text-xs font-bold text-zinc-900 dark:text-zinc-200 block">₹{rec.expectedFees.toLocaleString()}/mo</span>
                              <span className="text-[9px] text-emerald-500 font-bold block mt-0.5">{rec.conversionRate}% Acceptance</span>
                            </div>
                          </div>

                          {/* Recommendation Action bar */}
                          <div className="border-t border-zinc-100 dark:border-zinc-900/60 pt-3 mt-3 flex items-center justify-between gap-2.5">
                            <div className="flex items-center gap-2">
                              <label className="flex items-center gap-1.5 text-[10px] font-semibold text-zinc-450 dark:text-zinc-500 cursor-pointer select-none">
                                <input 
                                  type="checkbox" 
                                  checked={compareTutors.includes(rec.teacherId)}
                                  onChange={() => handleToggleCompare(rec.teacherId)}
                                  className="rounded border-zinc-300 dark:border-zinc-800 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 bg-transparent"
                                />
                                Compare
                              </label>
                            </div>

                            <div className="flex gap-2">
                              {isAssigned ? (
                                <button
                                  onClick={() => handleOpenDemoScheduler(selectedEnquiry)}
                                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 shadow-sm transition-all"
                                >
                                  <Calendar className="w-3.5 h-3.5" />
                                  Schedule Demo
                                </button>
                              ) : (
                                <button
                                  onClick={() => assignTeacher(selectedEnquiry.id, rec.teacherId)}
                                  className="px-3 py-1.5 bg-zinc-105 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-805 text-zinc-700 dark:text-zinc-300 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all"
                                >
                                  <UserPlus className="w-3.5 h-3.5 text-zinc-400" />
                                  Assign Tutor
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* DEMO CLASS HISTORY */}
            {selectedEnquiry.demoHistory.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Scheduled Demo History</h4>
                <div className="space-y-2.5">
                  {selectedEnquiry.demoHistory.map(demo => (
                    <div key={demo.id} className="p-3 rounded-lg border border-zinc-150 dark:border-zinc-900 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-zinc-800 dark:text-zinc-200">{demo.teacherName}</span>
                        <Badge status={demo.status} />
                      </div>
                      <div className="grid grid-cols-2 gap-2 mt-2 text-[11px] text-zinc-500 dark:text-zinc-450">
                        <div>Date: <span className="font-medium text-zinc-850 dark:text-zinc-300">{demo.date} at {demo.time}</span></div>
                        <div>Mode: <span className="font-medium text-zinc-850 dark:text-zinc-300">{demo.mode}</span></div>
                      </div>
                      {demo.notes && (
                        <p className="text-[10px] text-zinc-450 italic mt-2 border-t border-zinc-100 dark:border-zinc-900/60 pt-1.5">
                          Outcome Notes: {demo.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* COMMUNICATIONS HISTORY */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Outreach & Communications Log</h4>
              <Timeline items={selectedEnquiry.communicationHistory} />
            </div>

          </div>
        )}
      </SlideOver>

      {/* SCHEDULE DEMO MODAL */}
      <Modal isOpen={showDemoModal} onClose={() => setShowDemoModal(false)} title={`Schedule Demo: ${selectedDemoEnquiry?.id}`}>
        {selectedDemoEnquiry && (
          <form onSubmit={handleScheduleDemo} className="space-y-4 text-left">
            <div className="p-3 rounded-lg border border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/30 text-xs space-y-1">
              <div>Student: <span className="font-bold text-zinc-800 dark:text-zinc-200">{selectedDemoEnquiry.studentName}</span></div>
              <div>Assigned Tutor: <span className="font-bold text-zinc-800 dark:text-zinc-200">{teachers.find(t => t.id === selectedDemoEnquiry.assignedTeacherId)?.name}</span></div>
              <div>Subject: <span className="font-semibold text-zinc-800 dark:text-zinc-200">{selectedDemoEnquiry.subject}</span></div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Demo Date</label>
                <input 
                  type="date" 
                  required
                  value={demoForm.date}
                  onChange={(e) => setDemoForm({...demoForm, date: e.target.value})}
                  className="form-input" 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Demo Time</label>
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
              <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Mode</label>
              <select 
                value={demoForm.mode}
                onChange={(e) => setDemoForm({...demoForm, mode: e.target.value})}
                className="form-input"
              >
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Coordinator Notes</label>
              <textarea 
                rows="2"
                placeholder="Details for the tutor..."
                value={demoForm.notes}
                onChange={(e) => setDemoForm({...demoForm, notes: e.target.value})}
                className="form-input resize-none" 
              />
            </div>

            <div className="pt-2 flex justify-end gap-2.5">
              <button 
                type="button" 
                onClick={() => setShowDemoModal(false)}
                className="px-4 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs font-semibold text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-md shadow-indigo-600/15 transition-all"
              >
                Schedule Slot
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* DEMO FEEDBACK / PLACEMENT LOG MODAL */}
      <Modal isOpen={feedbackOpen} onClose={() => setFeedbackOpen(false)} title="Log Demo Class Outcome">
        <form onSubmit={submitDemoFeedback} className="space-y-4 text-left">
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Decision Outcome</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-xs font-bold text-zinc-755 dark:text-zinc-250 cursor-pointer">
                <input 
                  type="radio" 
                  name="outcome"
                  checked={demoOutcome === 'Accepted'}
                  onChange={() => { setDemoOutcome('Accepted'); setDemoNotes('Demo class was excellent. Parent accepted tutor. Proceed with billing.'); }}
                  className="text-emerald-500 focus:ring-emerald-500" 
                />
                Accept Placement (Enroll Student)
              </label>
              <label className="flex items-center gap-2 text-xs font-bold text-zinc-755 dark:text-zinc-250 cursor-pointer">
                <input 
                  type="radio" 
                  name="outcome"
                  checked={demoOutcome === 'Rejected'}
                  onChange={() => { setDemoOutcome('Rejected'); setDemoNotes('Tutor pace was too fast for the student. Need to schedule a demo with a different tutor.'); }}
                  className="text-rose-500 focus:ring-rose-500" 
                />
                Reject Tutor (Suggest replacement)
              </label>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Feedback Notes (Stored in Activity Log)</label>
            <textarea 
              rows="3"
              value={demoNotes}
              onChange={(e) => setDemoNotes(e.target.value)}
              className="form-input resize-none" 
            />
          </div>

          {demoOutcome === 'Accepted' && selectedEnquiry && (
            <div className="p-3.5 rounded-lg border border-emerald-500/30 bg-emerald-500/5 text-xs text-emerald-800 dark:text-emerald-450 space-y-1 animate-fade-in">
              <span className="font-extrabold uppercase text-[9px] tracking-wider block">Billing Commission Calculation</span>
              <div>Monthly Fee: ₹{selectedEnquiry.budget.toLocaleString()}</div>
              <div>Commission Collected (50% cut): <span className="font-extrabold">₹{(selectedEnquiry.budget * 0.5).toLocaleString()}</span></div>
              <div className="text-[10px] text-zinc-400 mt-1">This commission represents the one-time matching service charge. The student will be transferred to active status.</div>
            </div>
          )}

          <div className="pt-2 flex justify-end gap-2.5">
            <button 
              type="button" 
              onClick={() => setFeedbackOpen(false)}
              className="px-4 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs font-semibold text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-md shadow-emerald-600/15 transition-all"
            >
              Confirm Log
            </button>
          </div>
        </form>
      </Modal>

      {/* STAGE CONFIGURATION MANAGEMENT MODAL */}
      <Modal isOpen={stageModalOpen} onClose={() => setStageModalOpen(false)} title="Customize CRM Stages / Pipeline Fields">
        <div className="space-y-6 text-left text-xs">
          
          {/* Add Stage Form */}
          <form onSubmit={handleAddStage} className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 space-y-2.5">
            <span className="text-[9px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Add Pipeline Stage</span>
            <div className="flex gap-2">
              <input 
                type="text" 
                required
                placeholder="e.g. Verification Audit"
                value={newStageName}
                onChange={(e) => setNewStageName(e.target.value)}
                className="form-input" 
              />
              <button 
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold shrink-0 shadow-sm"
              >
                Add Stage
              </button>
            </div>
          </form>

          {/* List of active stages with Edit / Delete */}
          <div className="space-y-3">
            <span className="text-[9px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Pipeline Stages Sequence</span>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {crmStages.map((stg) => {
                const isRenaming = renameTarget === stg;
                return (
                  <div 
                    key={stg} 
                    className="p-2.5 rounded-lg border border-zinc-150 dark:border-zinc-900 bg-zinc-50/20 dark:bg-zinc-950 flex items-center justify-between gap-3"
                  >
                    {isRenaming ? (
                      <form onSubmit={handleRenameSubmit} className="flex-1 flex gap-2">
                        <input 
                          type="text" 
                          value={renameNewName}
                          onChange={(e) => setRenameNewName(e.target.value)}
                          className="form-input py-1 text-[11px]" 
                          autoFocus
                        />
                        <button 
                          type="submit" 
                          className="p-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          type="button" 
                          onClick={() => setRenameTarget(null)} 
                          className="p-1 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-500"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    ) : (
                      <>
                        <span className="font-bold text-zinc-900 dark:text-zinc-200">{stg}</span>
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleStartRename(stg)}
                            className="p-1 rounded hover:bg-zinc-150 dark:hover:bg-zinc-900 text-zinc-450 hover:text-zinc-700 dark:hover:text-zinc-350"
                            title="Rename Stage"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (crmStages.length <= 2) {
                                showToast("CRM must retain at least 2 stages.", "warning");
                                return;
                              }
                              if (confirm(`Are you sure you want to delete stage "${stg}"? All enquiries in this stage will migrate to fallback.`)) {
                                deleteCrmStage(stg);
                              }
                            }}
                            className="p-1 rounded hover:bg-zinc-150 dark:hover:bg-zinc-900 text-zinc-450 hover:text-rose-500"
                            title="Delete Stage"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </Modal>

      {/* DETAILS SHARE / CLIPBOARD MODAL */}
      <Modal isOpen={!!createdShareEnq} onClose={() => setCreatedShareEnq(null)} title="Enquiry Registered Successfully">
        {createdShareEnq && (() => {
          const messageText = `*New Tuition Enquiry Received!* 📚✨

*Enquiry ID:* ${createdShareEnq.id}
*Student Name:* ${createdShareEnq.studentName}
*Parent Name:* ${createdShareEnq.parentName || 'N/A'}
*Class/Level:* ${createdShareEnq.classLevel} (${createdShareEnq.board})
*Subject:* ${createdShareEnq.subject}
*Preferred Mode:* ${createdShareEnq.mode}
*Monthly Budget:* ₹${createdShareEnq.budget ? createdShareEnq.budget.toLocaleString() : 'N/A'}/mo
*Preferred Timing:* ${createdShareEnq.preferredTiming || 'N/A'}
*Location:* ${createdShareEnq.location || 'N/A'}
*Contact Number:* ${createdShareEnq.phone}
*Operational Notes:* ${createdShareEnq.notes || 'None'}

_${BRAND_CONFIG.appName} Matching Engine_`;

          const cleanPhone = createdShareEnq.phone.replace(/\D/g, '');
          const waPhone = cleanPhone.length === 10 ? '91' + cleanPhone : cleanPhone;
          const waUrl = `https://api.whatsapp.com/send?phone=${waPhone}&text=${encodeURIComponent(messageText)}`;

          return (
            <div className="space-y-4 text-left text-xs">
              <p className="text-zinc-550 dark:text-zinc-400">
                Tuition enquiry registered successfully! You can copy the formatted details below.
              </p>

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Details Preview</label>
                <textarea
                  readOnly
                  rows="10"
                  value={messageText}
                  className="w-full px-3 py-2 text-xs border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none bg-zinc-50 dark:bg-zinc-900/40 text-zinc-700 dark:text-zinc-300 font-mono text-[11px] resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(messageText);
                    showToast("Details copied to clipboard!", "success");
                  }}
                  className="flex items-center justify-center gap-1.5 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-lg font-bold text-xs transition-all cursor-pointer col-span-2"
                >
                  <Copy className="w-4 h-4 text-zinc-400" />
                  Copy Details
                </button>
              </div>

              <div className="pt-2 flex justify-end gap-2.5 border-t border-zinc-100 dark:border-zinc-900/60">
                <button
                  type="button"
                  onClick={() => setCreatedShareEnq(null)}
                  className="px-4 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs font-semibold text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
                >
                  Dismiss
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCreatedShareEnq(null);
                    navigate('/enquiries/' + createdShareEnq.id);
                  }}
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-600 text-white rounded-lg text-xs font-semibold shadow-md transition-all"
                >
                  View Full Profile
                </button>
              </div>
            </div>
          );
        })()}
      </Modal>

    </div>
  );
}
