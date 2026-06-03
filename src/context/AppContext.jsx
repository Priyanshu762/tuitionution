import React, { createContext, useState, useEffect } from 'react';
import { generateMockData } from '../data/mockGenerator';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [data, setData] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('tuitionution_logged_in') === 'true';
  });
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [role, setRole] = useState(() => {
    return localStorage.getItem('tuitionution_role') || 'Super Admin';
  });

  useEffect(() => {
    localStorage.setItem('tuitionution_role', role);
  }, [role]);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('tuitionution_theme') || 'dark';
  });
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [currentEnquiryId, setCurrentEnquiryId] = useState(null);
  const [currentTeacherId, setCurrentTeacherId] = useState(null);
  const [currentStudentId, setCurrentStudentId] = useState(null);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'success') => {
    const id = `toast-${Date.now()}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };
  const [crmStages, setCrmStages] = useState(() => {
    const saved = localStorage.getItem('tuitionution_stages');
    return saved ? JSON.parse(saved) : ['New', 'Contacted', 'Teacher Searching', 'Demo Scheduled', 'Demo Completed', 'Accepted', 'Rejected', 'Closed'];
  });

  // Initialize data on mount
  useEffect(() => {
    const mock = generateMockData();
    setData(mock);
    
    // Seed initial notifications
    setNotifications([
      {
        id: 'n-1',
        title: 'New Enquiry Created',
        desc: 'Rahul Gupta created a new tuition query for Class 10 Mathematics.',
        time: '5 mins ago',
        read: false,
        type: 'enquiry'
      },
      {
        id: 'n-2',
        title: 'Urgent Demo Scheduled',
        desc: 'Demo class for Kabir Malhotra scheduled in 2 hours.',
        time: '1 hour ago',
        read: false,
        type: 'demo'
      },
      {
        id: 'n-3',
        title: 'Teacher Registration Pending',
        desc: 'Suresh Kumar applied as a Physics Tutor (7+ yrs exp).',
        time: '3 hours ago',
        read: true,
        type: 'teacher'
      },
      {
        id: 'n-4',
        title: 'Commission Alert',
        desc: '₹3,500 commission collected for Student Rohan Roy.',
        time: '1 day ago',
        read: true,
        type: 'revenue'
      }
    ]);
  }, []);

  // Sync theme to document body
  useEffect(() => {
    const root = window.document.documentElement;
    localStorage.setItem('tuitionution_theme', theme);
    
    const applyTheme = () => {
      if (theme === 'dark') {
        root.classList.add('dark');
      } else if (theme === 'light') {
        root.classList.remove('dark');
      } else if (theme === 'system') {
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (systemPrefersDark) {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      }
    };

    applyTheme();

    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = (e) => {
        if (e.matches) {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      };
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    }
  }, [theme]);

  // Helper to add activity logs
  const logActivity = (type, description, user, linkId, category) => {
    if (!data) return;
    const newAct = {
      id: `ACT-${Date.now()}`,
      timestamp: new Date().toISOString(),
      type,
      description,
      user: user || role,
      linkId: linkId || 'GEN',
      category: category || 'System'
    };
    setData(prev => ({
      ...prev,
      activities: [newAct, ...prev.activities]
    }));
  };

  // Add Enquiry
  const addEnquiry = (enq) => {
    if (!data) return;
    
    // Pre-calculate recommendations
    const budgetInt = parseInt(enq.budget) || 5000;
    const recs = data.teachers
      .map(t => {
        let score = 50;
        if (t.subjects.includes(enq.subject)) score += 25;
        if (t.classes.includes(enq.classLevel)) score += 10;
        if (enq.location === "Online" || t.locations.includes(enq.location)) score += 15;
        if (t.expectedFees <= budgetInt) score += 10;
        if (enq.genderPreference === "No Preference" || t.gender === enq.genderPreference) score += 10;
        score += Math.round((t.rating - 4.0) * 10);
        score = Math.min(99, Math.max(40, score));
        return {
          teacherId: t.id,
          name: t.name,
          matchScore: score,
          rating: t.rating,
          experience: t.experience,
          distanceKm: parseFloat((1.0 + Math.random() * 8.0).toFixed(1)),
          expectedFees: t.expectedFees,
          conversionRate: t.performance.acceptanceRate
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 5);

    const fullEnq = {
      id: `ENQ-${10000 + data.enquiries.length + 1}`,
      ...enq,
      budget: budgetInt,
      status: 'New',
      dateCreated: new Date().toISOString(),
      assignedStaff: 'Counsellor Anjali',
      recommendations: recs,
      assignedTeacherId: null,
      demoHistory: [],
      communicationHistory: [
        {
          id: `comm-${Date.now()}`,
          type: 'WhatsApp',
          direction: 'Outbound',
          summary: 'Automated Welcome Message Sent',
          timestamp: new Date().toISOString()
        }
      ]
    };

    // Initialize Chat
    const phoneKey = enq.phone.replace(/\s+/g, '');
    const initialChats = [
      {
        id: `m-init-${fullEnq.id}`,
        sender: 'system',
        type: 'whatsapp',
        text: `Hello ${enq.parentName}, thank you for contacting TuitionUtion. We have received your enquiry for ${enq.studentName} (Class: ${enq.classLevel}, Subject: ${enq.subject}). A counselor will contact you shortly.`,
        timestamp: new Date().toISOString(),
        status: 'read'
      }
    ];

    setData(prev => ({
      ...prev,
      enquiries: [fullEnq, ...prev.enquiries],
      chats: {
        ...prev.chats,
        [phoneKey]: initialChats
      }
    }));

    logActivity("Enquiry Created", `Tuition enquiry ${fullEnq.id} created for ${enq.studentName} (${enq.subject})`, role, fullEnq.id, "CRM");
    
    // Add toast notifications
    addNotification(`New Enquiry ${fullEnq.id}`, `Created for ${enq.studentName} (${enq.subject})`, 'enquiry');
    return fullEnq;
  };

  const addNotification = (title, desc, type) => {
    const newN = {
      id: `n-${Date.now()}`,
      title,
      desc,
      time: 'Just now',
      read: false,
      type
    };
    setNotifications(prev => [newN, ...prev]);
  };

  const updateEnquiryStatus = (enqId, status) => {
    if (!data) return;
    setData(prev => {
      const updatedEnqs = prev.enquiries.map(e => {
        if (e.id === enqId) {
          return { ...e, status };
        }
        return e;
      });
      return { ...prev, enquiries: updatedEnqs };
    });
    logActivity("Status Changed", `Enquiry ${enqId} status updated to "${status}"`, role, enqId, "CRM");
  };

  // Assign Teacher to Enquiry
  const assignTeacher = (enqId, teacherId) => {
    if (!data) return;
    const teacher = data.teachers.find(t => t.id === teacherId);
    
    setData(prev => {
      const updatedEnqs = prev.enquiries.map(e => {
        if (e.id === enqId) {
          const updatedHistory = [
            ...e.communicationHistory,
            {
              id: `comm-assign-${Date.now()}`,
              type: 'System',
              direction: 'Internal',
              summary: `Assigned teacher ${teacher?.name} to this requirement`,
              timestamp: new Date().toISOString()
            }
          ];
          return { 
            ...e, 
            assignedTeacherId: teacherId, 
            status: e.status === 'New' || e.status === 'Contacted' ? 'Teacher Searching' : e.status,
            communicationHistory: updatedHistory
          };
        }
        return e;
      });
      return { ...prev, enquiries: updatedEnqs };
    });

    logActivity("Teacher Assigned", `Tutor ${teacher?.name} assigned to enquiry ${enqId}`, role, enqId, "Matching");
    addNotification("Teacher Assigned", `Tutor ${teacher?.name} assigned to ${enqId}`, 'matching');
  };

  // Schedule Demo Class
  const scheduleDemo = (demoData) => {
    if (!data) return;
    const demoId = `DEMO-${10000 + data.demos.length + 1}`;
    
    const newDemo = {
      id: demoId,
      enquiryId: demoData.enquiryId,
      teacherId: demoData.teacherId,
      teacherName: demoData.teacherName,
      studentName: demoData.studentName,
      subject: demoData.subject,
      classLevel: demoData.classLevel,
      date: demoData.date,
      time: demoData.time,
      mode: demoData.mode,
      status: 'Scheduled',
      notes: demoData.notes || 'Demo Class Scheduled.'
    };

    const phoneKey = demoData.phone.replace(/\s+/g, '');
    const newMsg = {
      id: `m-demo-sched-${Date.now()}`,
      sender: 'system',
      type: 'whatsapp',
      text: `Demo Class Scheduled!\n\nTutor: ${demoData.teacherName}\nSubject: ${demoData.subject}\nDate: ${demoData.date}\nTime: ${demoData.time}\nMode: ${demoData.mode}\n\nOur coordinator will follow up post demo.`,
      timestamp: new Date().toISOString(),
      status: 'read'
    };

    setData(prev => {
      const updatedEnqs = prev.enquiries.map(e => {
        if (e.id === demoData.enquiryId) {
          const updatedHistory = [
            ...e.communicationHistory,
            {
              id: `comm-demo-${Date.now()}`,
              type: 'WhatsApp',
              direction: 'Outbound',
              summary: `Scheduled demo class with tutor ${demoData.teacherName} for ${demoData.date}`,
              timestamp: new Date().toISOString()
            }
          ];
          return {
            ...e,
            status: 'Demo Scheduled',
            demoHistory: [...e.demoHistory, newDemo],
            communicationHistory: updatedHistory
          };
        }
        return e;
      });

      const currentChats = prev.chats[phoneKey] || [];

      return {
        ...prev,
        demos: [newDemo, ...prev.demos],
        enquiries: updatedEnqs,
        chats: {
          ...prev.chats,
          [phoneKey]: [...currentChats, newMsg]
        }
      };
    });

    logActivity("Demo Scheduled", `Demo scheduled with teacher ${demoData.teacherName} for student ${demoData.studentName}`, role, demoData.enquiryId, "Operations");
    addNotification("Demo Scheduled", `Demo scheduled for ${demoData.studentName} on ${demoData.date}`, 'demo');
  };

  // Complete Demo
  const completeDemo = (demoId, outcome, notes) => {
    if (!data) return;
    
    let demoRecord = null;
    let enquiryRecord = null;

    const updatedDemos = data.demos.map(d => {
      if (d.id === demoId) {
        demoRecord = { ...d, status: 'Completed', notes };
        return demoRecord;
      }
      return d;
    });

    if (!demoRecord) return;

    // Find and update enquiry
    const updatedEnquiries = data.enquiries.map(e => {
      if (e.id === demoRecord.enquiryId) {
        let nextStatus = outcome === 'Accepted' ? 'Accepted' : 'Teacher Searching';
        let updatedHistory = [
          ...e.communicationHistory,
          {
            id: `comm-outcome-${Date.now()}`,
            type: 'System',
            direction: 'Internal',
            summary: `Logged demo outcome: ${outcome}. Feedback: ${notes}`,
            timestamp: new Date().toISOString()
          }
        ];
        
        enquiryRecord = {
          ...e,
          status: nextStatus,
          // Clear assigned teacher if rejected so user can select another tutor
          assignedTeacherId: outcome === 'Accepted' ? e.assignedTeacherId : null,
          communicationHistory: updatedHistory,
          demoHistory: e.demoHistory.map(dh => dh.id === demoId ? { ...dh, status: 'Completed', notes } : dh)
        };
        return enquiryRecord;
      }
      return e;
    });

    let updatedStudents = [...data.students];
    let updatedRevenue = [...data.revenueRecords];
    let updatedTeachers = [...data.teachers];

    const teacher = updatedTeachers.find(t => t.id === demoRecord.teacherId);
    
    if (outcome === 'Accepted' && enquiryRecord) {
      // 1. Create student profile
      const studentId = `STU-${20000 + data.students.length + 1}`;
      const newStudent = {
        id: studentId,
        enquiryId: enquiryRecord.id,
        name: enquiryRecord.studentName,
        parentName: enquiryRecord.parentName,
        phone: enquiryRecord.phone,
        whatsapp: enquiryRecord.whatsapp,
        location: enquiryRecord.location,
        subject: enquiryRecord.subject,
        classLevel: enquiryRecord.classLevel,
        board: enquiryRecord.board,
        mode: enquiryRecord.mode,
        budget: enquiryRecord.budget,
        teacherId: demoRecord.teacherId,
        teacherName: demoRecord.teacherName,
        joinedDate: new Date().toISOString().split('T')[0],
        feeStatus: 'Pending',
        notes: `Joined post demo class ${demoRecord.id}.`,
        documents: {
          Photo: "Pending",
          IDProof: "Pending",
          ConsentForm: "Pending"
        }
      };
      updatedStudents = [newStudent, ...updatedStudents];

      // 2. Generate 50% commission
      const commission = enquiryRecord.budget * 0.5;
      const revId = `REV-${50000 + data.revenueRecords.length + 1}`;
      const newRev = {
        id: revId,
        date: new Date().toISOString(),
        enquiryId: enquiryRecord.id,
        studentId: studentId,
        studentName: enquiryRecord.studentName,
        teacherId: demoRecord.teacherId,
        teacherName: demoRecord.teacherName,
        monthlyFee: enquiryRecord.budget,
        commissionCollected: commission,
        status: "Collected"
      };
      updatedRevenue = [newRev, ...updatedRevenue];

      // 3. Update teacher performance metrics
      if (teacher) {
        teacher.performance = {
          ...teacher.performance,
          totalDemos: teacher.performance.totalDemos + 1,
          activeStudents: teacher.performance.activeStudents + 1,
          revenueGenerated: teacher.performance.revenueGenerated + commission,
          acceptanceRate: Math.round(((teacher.performance.totalDemos * (teacher.performance.acceptanceRate / 100) + 1) / (teacher.performance.totalDemos + 1)) * 100)
        };
      }

      logActivity("Student Joined", `Student ${enquiryRecord.studentName} enrolled successfully. Tutor ${demoRecord.teacherName} assigned permanently.`, role, enquiryRecord.id, "CRM");
      logActivity("Commission Deducted", `₹${commission.toLocaleString()} platform commission recorded (50% of ₹${enquiryRecord.budget})`, role, revId, "Billing");
      addNotification("Student Enrolled", `${enquiryRecord.studentName} accepted. Commission ₹${commission} collected.`, 'revenue');
    } else {
      // Rejected
      if (teacher) {
        teacher.performance = {
          ...teacher.performance,
          totalDemos: teacher.performance.totalDemos + 1,
          rejections: teacher.performance.rejections + 1,
          acceptanceRate: Math.round(((teacher.performance.totalDemos * (teacher.performance.acceptanceRate / 100)) / (teacher.performance.totalDemos + 1)) * 100)
        };
      }
      logActivity("Teacher Rejected", `Tutor ${demoRecord.teacherName} rejected for student ${demoRecord.studentName}. Re-searching tutors.`, role, demoRecord.enquiryId, "Matching");
      addNotification("Demo Rejected", `Tutor rejected for ${demoRecord.studentName}. Suggested next best tutors.`, 'matching');
    }

    setData(prev => ({
      ...prev,
      demos: updatedDemos,
      enquiries: updatedEnquiries,
      students: updatedStudents,
      revenueRecords: updatedRevenue,
      teachers: updatedTeachers
    }));
  };

  // Send WhatsApp message in chat UI
  const sendMessage = (phone, text, sender = 'counselor') => {
    if (!data) return;
    const phoneKey = phone.replace(/\s+/g, '');
    
    const newMsg = {
      id: `m-${Date.now()}`,
      sender,
      type: 'whatsapp',
      text,
      timestamp: new Date().toISOString(),
      status: 'sent'
    };

    const currentChats = data.chats[phoneKey] || [];
    
    setData(prev => ({
      ...prev,
      chats: {
        ...prev.chats,
        [phoneKey]: [...currentChats, newMsg]
      }
    }));

    // Find and update matching enquiry or student history
    const matchingEnq = data.enquiries.find(e => e.phone.replace(/\s+/g, '') === phoneKey);
    if (matchingEnq) {
      matchingEnq.communicationHistory.push({
        id: `comm-msg-${Date.now()}`,
        type: 'WhatsApp',
        direction: 'Outbound',
        summary: text.length > 50 ? `${text.slice(0, 50)}...` : text,
        timestamp: new Date().toISOString()
      });
    }

    logActivity("Message Sent", `Outbound WhatsApp chat sent to ${phone}: "${text.slice(0, 30)}..."`, role, matchingEnq?.id || 'GEN', "Communications");

    // Simulate auto-read and response after 2 seconds for a magical micro-interaction!
    setTimeout(() => {
      setData(prev => {
        const chatsCopy = { ...prev.chats };
        const thread = chatsCopy[phoneKey] ? [...chatsCopy[phoneKey]] : [];
        const msgIdx = thread.findIndex(m => m.id === newMsg.id);
        if (msgIdx !== -1) {
          thread[msgIdx] = { ...thread[msgIdx], status: 'read' };
        }
        
        // Occasional reply simulation
        if (Math.random() > 0.4 && sender === 'counselor') {
          const autoReplies = [
            "Sure, thank you. Let me check and get back to you.",
            "Ok, that timing works for us. Please schedule the demo class.",
            "We prefer a female tutor if possible. Let us know if you find one.",
            "Sounds good! Let's proceed with the scheduled demo.",
            "Thanks for the details. What is the expected fees per hour?"
          ];
          const reply = {
            id: `m-reply-${Date.now()}`,
            sender: 'parent',
            type: 'whatsapp',
            text: autoReplies[Math.floor(Math.random() * autoReplies.length)],
            timestamp: new Date().toISOString(),
            status: 'read'
          };
          thread.push(reply);
          
          if (matchingEnq) {
            matchingEnq.communicationHistory.push({
              id: `comm-msg-in-${Date.now()}`,
              type: 'WhatsApp',
              direction: 'Inbound',
              summary: reply.text,
              timestamp: new Date().toISOString()
            });
          }
        }
        
        return {
          ...prev,
          chats: {
            ...prev.chats,
            [phoneKey]: thread
          }
        };
      });
    }, 2000);
  };

  // Express Interest in Marketplace (for teacher view)
  const applyForTuition = (teacherId, enquiryId) => {
    if (!data) return;
    const teacher = data.teachers.find(t => t.id === teacherId);
    
    // Add communication entry & activity
    setData(prev => {
      const updatedEnqs = prev.enquiries.map(e => {
        if (e.id === enquiryId) {
          return {
            ...e,
            communicationHistory: [
              ...e.communicationHistory,
              {
                id: `comm-apply-${Date.now()}`,
                type: 'System',
                direction: 'Internal',
                summary: `Marketplace: Tutor ${teacher?.name} expressed interest in this requirement`,
                timestamp: new Date().toISOString()
              }
            ]
          };
        }
        return e;
      });
      return { ...prev, enquiries: updatedEnqs };
    });

    logActivity("Tutor Application", `Tutor ${teacher?.name} applied for enquiry ${enquiryId}`, teacher?.name, enquiryId, "Matching");
    addNotification("Tuition Applied", `${teacher?.name} applied for ${enquiryId}`, 'matching');
  };

  // Upload/Approve Document
  const updateDocumentStatus = (itemId, docType, newStatus) => {
    if (!data) return;
    setData(prev => {
      const updatedTeachers = prev.teachers.map(t => {
        if (t.id === itemId) {
          return {
            ...t,
            documents: {
              ...t.documents,
              [docType]: newStatus
            }
          };
        }
        return t;
      });
      return { ...prev, teachers: updatedTeachers };
    });
    logActivity("Document Status Updated", `${docType} for ${itemId} updated to ${newStatus}`, role, itemId, "Operations");
  };

  const addCrmStage = (stageName) => {
    if (crmStages.includes(stageName)) return;
    const nextStages = [...crmStages, stageName];
    setCrmStages(nextStages);
    localStorage.setItem('tuitionution_stages', JSON.stringify(nextStages));
    logActivity("Stage Added", `New CRM pipeline stage "${stageName}" added by Admin`, role, 'STG', "CRM");
  };

  const renameCrmStage = (oldName, newName) => {
    if (!newName || crmStages.includes(newName)) return;
    const nextStages = crmStages.map(s => s === oldName ? newName : s);
    setCrmStages(nextStages);
    localStorage.setItem('tuitionution_stages', JSON.stringify(nextStages));
    setData(prev => {
      if (!prev) return prev;
      const updatedEnqs = prev.enquiries.map(e => e.status === oldName ? { ...e, status: newName } : e);
      return { ...prev, enquiries: updatedEnqs };
    });
    logActivity("Stage Renamed", `CRM stage "${oldName}" renamed to "${newName}"`, role, 'STG', "CRM");
  };

  const deleteCrmStage = (stageName) => {
    const nextStages = crmStages.filter(s => s !== stageName);
    setCrmStages(nextStages);
    localStorage.setItem('tuitionution_stages', JSON.stringify(nextStages));
    const fallback = nextStages.includes('New') ? 'New' : nextStages[0] || 'Closed';
    setData(prev => {
      if (!prev) return prev;
      const updatedEnqs = prev.enquiries.map(e => e.status === stageName ? { ...e, status: fallback } : e);
      return { ...prev, enquiries: updatedEnqs };
    });
    logActivity("Stage Deleted", `CRM stage "${stageName}" removed (enquiries migrated to "${fallback}")`, role, 'STG', "CRM");
  };

  const moveEnquiry = (enqId, nextStatus) => {
    if (!data) return;
    const enq = data.enquiries.find(e => e.id === enqId);
    if (!enq) return;
    const oldStatus = enq.status;
    if (oldStatus === nextStatus) return;

    setData(prev => {
      const updatedEnqs = prev.enquiries.map(e => {
        if (e.id === enqId) {
          const updatedHistory = [
            ...e.communicationHistory,
            {
              id: `comm-move-${Date.now()}`,
              type: 'System',
              direction: 'Internal',
              summary: `Pipeline: Moved from "${oldStatus}" to "${nextStatus}" via Kanban`,
              timestamp: new Date().toISOString()
            }
          ];
          return { ...e, status: nextStatus, communicationHistory: updatedHistory };
        }
        return e;
      });
      return { ...prev, enquiries: updatedEnqs };
    });

    logActivity("Status Changed", `Enquiry ${enqId} moved from "${oldStatus}" to "${nextStatus}"`, role, enqId, "CRM");
    addNotification("Enquiry Moved", `${enqId} transitioned to ${nextStatus}`, 'enquiry');
  };

  return (
    <AppContext.Provider
      value={{
        ...data,
        isLoggedIn,
        setIsLoggedIn,
        activeTab,
        setActiveTab,
        role,
        setRole,
        theme,
        setTheme,
        selectedEnquiry,
        setSelectedEnquiry,
        currentEnquiryId,
        setCurrentEnquiryId,
        currentTeacherId,
        setCurrentTeacherId,
        currentStudentId,
        setCurrentStudentId,
        selectedTeacher,
        setSelectedTeacher,
        selectedStudent,
        setSelectedStudent,
        searchQuery,
        setSearchQuery,
        notifications,
        setNotifications,
        crmStages,
        toasts,
        showToast,
        removeToast,
        
        // Actions
        addEnquiry,
        updateEnquiryStatus,
        assignTeacher,
        scheduleDemo,
        completeDemo,
        sendMessage,
        applyForTuition,
        updateDocumentStatus,
        logActivity,
        addNotification,
        addCrmStage,
        renameCrmStage,
        deleteCrmStage,
        moveEnquiry
      }}
    >
      {data ? children : (
        <div className="flex h-screen w-screen items-center justify-center bg-zinc-950 text-white">
          <div className="text-center">
            <div className="relative h-12 w-12 mx-auto mb-4">
              <div className="absolute inset-0 rounded-full border-4 border-zinc-800"></div>
              <div className="absolute inset-0 rounded-full border-4 border-t-emerald-500 animate-spin"></div>
            </div>
            <p className="text-sm font-medium text-zinc-400">Initializing TuitionUtion SaaS Suite...</p>
          </div>
        </div>
      )}
    </AppContext.Provider>
  );
};
