import React, { createContext, useState, useEffect } from 'react';
import { generateMockData } from '../data/mockGenerator';
import { BRAND_CONFIG } from '../config/branding';

const STORAGE_PREFIX = BRAND_CONFIG.appName.toLowerCase().replace(/[^a-z0-9]/g, '');

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [data, setData] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem(`${STORAGE_PREFIX}_logged_in`) === 'true';
  });
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [role, setRole] = useState(() => {
    return localStorage.getItem(`${STORAGE_PREFIX}_role`) || 'Super Admin';
  });

  useEffect(() => {
    localStorage.setItem(`${STORAGE_PREFIX}_role`, role);
  }, [role]);
  const [theme, setTheme] = useState('light');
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
    const saved = localStorage.getItem(`${STORAGE_PREFIX}_stages`);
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

  // Sync theme to document body (forcing light mode)
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('dark');
  }, []);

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
        text: `Hello ${enq.parentName}, thank you for contacting ${BRAND_CONFIG.appName}. We have received your enquiry for ${enq.studentName} (Class: ${enq.classLevel}, Subject: ${enq.subject}). A counselor will contact you shortly.`,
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
    if (!teacher) return;
    
    setData(prev => {
      const enq = prev.enquiries.find(e => e.id === enqId);
      if (!enq) return prev;
      
      const parentPhoneKey = enq.phone.replace(/\s+/g, '');
      const teacherPhoneKey = teacher.phone.replace(/\s+/g, '');
      
      const parentMsgText = `Hello! We have shortlisted and assigned tutor ${teacher.name} for ${enq.studentName}'s tutoring requirement in ${enq.subject} (${enq.classLevel}). We will contact you shortly to schedule a trial class.`;
      const teacherMsgText = `Hello ${teacher.name}! You have been assigned to a new tutoring request for student ${enq.studentName} (${enq.classLevel} - ${enq.subject}). Mode: ${enq.mode}, Budget: ₹${enq.budget.toLocaleString()}/mo. Please let us know your availability so we can coordinate a trial class.`;

      const parentMsg = {
        id: `m-assigned-parent-${Date.now()}`,
        sender: 'counselor',
        type: 'whatsapp',
        text: parentMsgText,
        timestamp: new Date().toISOString(),
        status: 'sent'
      };

      const teacherMsg = {
        id: `m-assigned-teacher-${Date.now()}`,
        sender: 'counselor',
        type: 'whatsapp',
        text: teacherMsgText,
        timestamp: new Date().toISOString(),
        status: 'sent'
      };

      const updatedEnqs = prev.enquiries.map(e => {
        if (e.id === enqId) {
          const updatedHistory = [
            ...e.communicationHistory,
            {
              id: `comm-assign-${Date.now()}`,
              type: 'System',
              direction: 'Internal',
              summary: `Assigned teacher ${teacher.name} to this requirement`,
              timestamp: new Date().toISOString()
            },
            {
              id: `comm-msg-assign-parent-${Date.now()}`,
              type: 'WhatsApp',
              direction: 'Outbound',
              summary: parentMsgText.slice(0, 50) + '...',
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

      const updatedChats = { ...prev.chats };
      updatedChats[parentPhoneKey] = [...(updatedChats[parentPhoneKey] || []), parentMsg];
      updatedChats[teacherPhoneKey] = [...(updatedChats[teacherPhoneKey] || []), teacherMsg];

      return { 
        ...prev, 
        enquiries: updatedEnqs,
        chats: updatedChats
      };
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

    const teacher = data.teachers.find(t => t.id === demoData.teacherId);
    const parentPhoneKey = demoData.phone.replace(/\s+/g, '');
    const teacherPhoneKey = teacher?.phone.replace(/\s+/g, '') || '';

    const parentMsgText = `Hi! We have scheduled a trial class for ${demoData.studentName} with tutor ${demoData.teacherName}.\n\nSubject: ${demoData.subject}\nDate: ${demoData.date}\nTime: ${demoData.time}\nMode: ${demoData.mode}\n\nWe will connect with you after the trial to gather your feedback.`;
    const teacherMsgText = `Hi ${demoData.teacherName}! A trial class has been scheduled for student ${demoData.studentName}.\n\nClass/Subject: ${demoData.classLevel} - ${demoData.subject}\nDate: ${demoData.date}\nTime: ${demoData.time}\nMode: ${demoData.mode}\n\nPlease be online or reach the location on time, and update us once done.`;

    const parentMsg = {
      id: `m-demo-sched-parent-${Date.now()}`,
      sender: 'counselor',
      type: 'whatsapp',
      text: parentMsgText,
      timestamp: new Date().toISOString(),
      status: 'sent'
    };

    const teacherMsg = {
      id: `m-demo-sched-teacher-${Date.now()}`,
      sender: 'counselor',
      type: 'whatsapp',
      text: teacherMsgText,
      timestamp: new Date().toISOString(),
      status: 'sent'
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
              summary: `Scheduled trial with tutor ${demoData.teacherName} for ${demoData.date}`,
              timestamp: new Date().toISOString()
            },
            {
              id: `comm-msg-demo-parent-${Date.now()}`,
              type: 'WhatsApp',
              direction: 'Outbound',
              summary: parentMsgText.slice(0, 50) + '...',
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

      const updatedChats = { ...prev.chats };
      updatedChats[parentPhoneKey] = [...(updatedChats[parentPhoneKey] || []), parentMsg];
      if (teacherPhoneKey) {
        updatedChats[teacherPhoneKey] = [...(updatedChats[teacherPhoneKey] || []), teacherMsg];
      }

      return {
        ...prev,
        demos: [newDemo, ...prev.demos],
        enquiries: updatedEnqs,
        chats: updatedChats
      };
    });

    logActivity("Demo Scheduled", `Demo scheduled with teacher ${demoData.teacherName} for student ${demoData.studentName}`, role, demoData.enquiryId, "Operations");
    addNotification("Demo Scheduled", `Demo scheduled for ${demoData.studentName} on ${demoData.date}`, 'demo');
  };

  // Complete Demo
  const completeDemo = (demoId, outcome, notes) => {
    if (!data) return;
    
    const demoRecord = data.demos.find(d => d.id === demoId);
    if (!demoRecord) return;

    const teacher = data.teachers.find(t => t.id === demoRecord.teacherId);
    const teacherPhoneKey = teacher?.phone.replace(/\s+/g, '') || '';

    setData(prev => {
      const targetEnq = prev.enquiries.find(e => e.id === demoRecord.enquiryId);
      if (!targetEnq) return prev;

      const parentPhoneKey = targetEnq.phone.replace(/\s+/g, '');
      let nextStatus = outcome === 'Accepted' ? 'Accepted' : 'Teacher Searching';

      let parentMsgText = '';
      let teacherMsgText = '';

      if (outcome === 'Accepted') {
        parentMsgText = `Hi! We are glad to hear that the trial class with tutor ${demoRecord.teacherName} went well! We have successfully enrolled ${targetEnq.studentName} and created their official student profile. Welcome to Tuitioution!`;
        teacherMsgText = `Hi ${demoRecord.teacherName}! Congratulations! The family of ${targetEnq.studentName} has accepted your trial. You are now officially assigned as their tutor. Enrollment is completed!`;
      } else {
        parentMsgText = `Hi. Thank you for sharing your feedback. We understand the trial class with tutor ${demoRecord.teacherName} did not meet your expectations. We are actively searching for a replacement tutor and will share recommendations shortly.`;
        teacherMsgText = `Hi ${demoRecord.teacherName}. Feedback has been logged for your trial with student ${targetEnq.studentName}. The family has decided to look for another profile at this moment. We will contact you for future matching opportunities.`;
      }

      const parentMsg = {
        id: `m-demo-comp-parent-${Date.now()}`,
        sender: 'counselor',
        type: 'whatsapp',
        text: parentMsgText,
        timestamp: new Date().toISOString(),
        status: 'sent'
      };

      const teacherMsg = {
        id: `m-demo-comp-teacher-${Date.now()}`,
        sender: 'counselor',
        type: 'whatsapp',
        text: teacherMsgText,
        timestamp: new Date().toISOString(),
        status: 'sent'
      };

      const updatedHistory = [
        ...targetEnq.communicationHistory,
        {
          id: `comm-outcome-${Date.now()}`,
          type: 'System',
          direction: 'Internal',
          summary: `Logged demo outcome: ${outcome}. Feedback: ${notes}`,
          timestamp: new Date().toISOString()
        },
        {
          id: `comm-msg-outcome-parent-${Date.now()}`,
          type: 'WhatsApp',
          direction: 'Outbound',
          summary: parentMsgText.slice(0, 50) + '...',
          timestamp: new Date().toISOString()
        }
      ];

      const updatedEnquiries = prev.enquiries.map(e => {
        if (e.id === demoRecord.enquiryId) {
          return {
            ...e,
            status: nextStatus,
            assignedTeacherId: outcome === 'Accepted' ? e.assignedTeacherId : null,
            communicationHistory: updatedHistory,
            demoHistory: e.demoHistory.map(dh => dh.id === demoId ? { ...dh, status: 'Completed', notes } : dh)
          };
        }
        return e;
      });

      let updatedStudents = [...prev.students];
      let updatedRevenue = [...prev.revenueRecords];
      let updatedTeachers = prev.teachers.map(t => {
        if (t.id === demoRecord.teacherId) {
          const perf = t.performance || { totalDemos: 0, activeStudents: 0, revenueGenerated: 0, acceptanceRate: 0, rejections: 0 };
          const comm = targetEnq.budget * 0.5;
          return {
            ...t,
            activeClassesCount: outcome === 'Accepted' ? (t.activeClassesCount || 0) + 1 : (t.activeClassesCount || 0),
            performance: {
              ...perf,
              totalDemos: perf.totalDemos + 1,
              activeStudents: outcome === 'Accepted' ? perf.activeStudents + 1 : perf.activeStudents,
              revenueGenerated: outcome === 'Accepted' ? perf.revenueGenerated + comm : perf.revenueGenerated,
              rejections: outcome === 'Rejected' ? (perf.rejections || 0) + 1 : (perf.rejections || 0),
              acceptanceRate: Math.round(
                ((perf.totalDemos * (perf.acceptanceRate / 100) + (outcome === 'Accepted' ? 1 : 0)) / (perf.totalDemos + 1)) * 100
              )
            }
          };
        }
        return t;
      });

      const matchedEnqRecord = updatedEnquiries.find(e => e.id === demoRecord.enquiryId);

      if (outcome === 'Accepted' && matchedEnqRecord) {
        const studentId = `STU-${20000 + prev.students.length + 1}`;
        const newStudent = {
          id: studentId,
          enquiryId: matchedEnqRecord.id,
          name: matchedEnqRecord.studentName,
          parentName: matchedEnqRecord.parentName,
          phone: matchedEnqRecord.phone,
          whatsapp: matchedEnqRecord.whatsapp,
          location: matchedEnqRecord.location,
          subject: matchedEnqRecord.subject,
          classLevel: matchedEnqRecord.classLevel,
          board: matchedEnqRecord.board,
          mode: matchedEnqRecord.mode,
          budget: matchedEnqRecord.budget,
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

        const commission = matchedEnqRecord.budget * 0.5;
        const revId = `REV-${50000 + prev.revenueRecords.length + 1}`;
        const newRev = {
          id: revId,
          date: new Date().toISOString(),
          enquiryId: matchedEnqRecord.id,
          studentName: matchedEnqRecord.studentName,
          tutorName: demoRecord.teacherName,
          amount: commission,
          type: 'Commission',
          status: 'Collected',
          paymentMethod: 'Bank Transfer'
        };
        updatedRevenue = [newRev, ...updatedRevenue];
      }

      const updatedChats = { ...prev.chats };
      updatedChats[parentPhoneKey] = [...(updatedChats[parentPhoneKey] || []), parentMsg];
      if (teacherPhoneKey) {
        updatedChats[teacherPhoneKey] = [...(updatedChats[teacherPhoneKey] || []), teacherMsg];
      }

      return {
        ...prev,
        demos: prev.demos.map(d => d.id === demoId ? { ...d, status: 'Completed', notes } : d),
        enquiries: updatedEnquiries,
        students: updatedStudents,
        revenueRecords: updatedRevenue,
        teachers: updatedTeachers,
        chats: updatedChats
      };
    });

    const commissionAmount = demoRecord ? data.enquiries.find(e => e.id === demoRecord.enquiryId)?.budget * 0.5 : 0;
    logActivity("Demo Completed", `Demo ${demoId} outcome: ${outcome}`, role, demoRecord.enquiryId, "Operations");
    if (outcome === 'Accepted') {
      logActivity("Student Joined", `Student enrolled. Tutor ${demoRecord.teacherName} assigned.`, role, demoRecord.enquiryId, "CRM");
      logActivity("Commission Deducted", `₹${commissionAmount.toLocaleString()} platform commission recorded`, role, `REV-${Date.now()}`, "Billing");
      addNotification("Student Enrolled", `Demo accepted. Commission collected.`, 'revenue');
    } else {
      addNotification("Demo Rejected", `Tutor rejected. Suggested next best tutors.`, 'matching');
    }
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

    setData(prev => {
      const thread = prev.chats[phoneKey] || [];
      const updatedChats = {
        ...prev.chats,
        [phoneKey]: [...thread, newMsg]
      };

      const updatedEnquiries = prev.enquiries.map(e => {
        if (e.phone.replace(/\s+/g, '') === phoneKey) {
          return {
            ...e,
            communicationHistory: [
              ...e.communicationHistory,
              {
                id: `comm-msg-${Date.now()}`,
                type: 'WhatsApp',
                direction: 'Outbound',
                summary: text.length > 50 ? `${text.slice(0, 50)}...` : text,
                timestamp: new Date().toISOString()
              }
            ]
          };
        }
        return e;
      });

      return {
        ...prev,
        enquiries: updatedEnquiries,
        chats: updatedChats
      };
    });

    const matchingEnq = data.enquiries.find(e => e.phone.replace(/\s+/g, '') === phoneKey);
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

          const updatedEnquiries = prev.enquiries.map(e => {
            if (e.phone.replace(/\s+/g, '') === phoneKey) {
              return {
                ...e,
                communicationHistory: [
                  ...e.communicationHistory,
                  {
                    id: `comm-msg-in-${Date.now()}`,
                    type: 'WhatsApp',
                    direction: 'Inbound',
                    summary: reply.text,
                    timestamp: new Date().toISOString()
                  }
                ]
              };
            }
            return e;
          });
          
          return {
            ...prev,
            enquiries: updatedEnquiries,
            chats: {
              ...prev.chats,
              [phoneKey]: thread
            }
          };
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
    localStorage.setItem(`${STORAGE_PREFIX}_stages`, JSON.stringify(nextStages));
    logActivity("Stage Added", `New CRM pipeline stage "${stageName}" added by Admin`, role, 'STG', "CRM");
  };

  const renameCrmStage = (oldName, newName) => {
    if (!newName || crmStages.includes(newName)) return;
    const nextStages = crmStages.map(s => s === oldName ? newName : s);
    setCrmStages(nextStages);
    localStorage.setItem(`${STORAGE_PREFIX}_stages`, JSON.stringify(nextStages));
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
    localStorage.setItem(`${STORAGE_PREFIX}_stages`, JSON.stringify(nextStages));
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

  const logout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem(`${STORAGE_PREFIX}_logged_in`);
    showToast("Logged out successfully!", "info");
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
        logout,
        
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
            <p className="text-sm font-medium text-zinc-400">Initializing {BRAND_CONFIG.appName} SaaS Suite...</p>
          </div>
        </div>
      )}
    </AppContext.Provider>
  );
};
