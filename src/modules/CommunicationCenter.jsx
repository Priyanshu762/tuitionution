import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { BRAND_CONFIG } from '../config/branding';
import { 
  Send, Phone, Video, MoreVertical, Search, CheckCheck, Check, Sparkles, MessageSquare, 
  Mail, PhoneCall, AlertCircle, FileText, SendHorizontal
} from 'lucide-react';

export default function CommunicationCenter() {
  const { enquiries, students, teachers, chats, sendMessage } = useContext(AppContext);

  // List of active chat threads
  const [activeThreadKey, setActiveThreadKey] = useState('');
  const [messageText, setMessageText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Pre-built templates mapping
  const templates = [
    {
      title: "Welcome Message",
      text: `Hello [ParentName], welcome to ${BRAND_CONFIG.appName}! We have registered your enquiry for [StudentName] ([Subject], [Class]). A counselor will call you shortly.`
    },
    {
      title: "Demo Scheduled",
      text: `Dear [ParentName], your demo class for [Subject] is scheduled with Tutor [TutorName] on [Date] at [Time]. Please be ready. Thank you, ${BRAND_CONFIG.appName}.`
    },
    {
      title: "Demo Reminder",
      text: `Reminder: Demo class for [StudentName] ([Subject]) is scheduled today at [Time]. Please click the link to join: ${BRAND_CONFIG.domain}/live-demo`
    },
    {
      title: "Fee Collection",
      text: `Dear [ParentName], the monthly fee of [Budget] is due for [StudentName]'s tuition. Please process the transfer at ${BRAND_CONFIG.domain}/pay. Thank you.`
    }
  ];

  // Compile active threads based on enquiries & students
  const activeThreads = [];
  const processedPhones = new Set();

  // Load all students and enquiries that have chats
  students.forEach(s => {
    const phoneKey = s.phone.replace(/\s+/g, '');
    if (!processedPhones.has(phoneKey)) {
      processedPhones.add(phoneKey);
      const threadChats = chats[phoneKey] || [];
      const lastMsg = threadChats[threadChats.length - 1];
      activeThreads.push({
        key: phoneKey,
        name: s.name,
        parentName: s.parentName,
        phone: s.phone,
        type: 'Student/Parent',
        lastMessage: lastMsg?.text || 'No messages',
        timestamp: lastMsg?.timestamp || new Date().toISOString(),
        unread: false,
        subject: s.subject,
        classLevel: s.classLevel,
        budget: s.budget
      });
    }
  });

  enquiries.forEach(e => {
    const phoneKey = e.phone.replace(/\s+/g, '');
    if (!processedPhones.has(phoneKey)) {
      processedPhones.add(phoneKey);
      const threadChats = chats[phoneKey] || [];
      const lastMsg = threadChats[threadChats.length - 1];
      activeThreads.push({
        key: phoneKey,
        name: e.studentName,
        parentName: e.parentName,
        phone: e.phone,
        type: 'Enquiry Lead',
        lastMessage: lastMsg?.text || 'No messages',
        timestamp: lastMsg?.timestamp || e.dateCreated,
        unread: false,
        subject: e.subject,
        classLevel: e.classLevel,
        budget: e.budget
      });
    }
  });

  // Set first thread as active if not set
  useEffect(() => {
    if (!activeThreadKey && activeThreads.length > 0) {
      setActiveThreadKey(activeThreads[0].key);
    }
  }, [activeThreads, activeThreadKey]);

  const activeThread = activeThreads.find(t => t.key === activeThreadKey);
  const activeChats = chats[activeThreadKey] || [];

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageText.trim() || !activeThread) return;

    sendMessage(activeThread.phone, messageText, 'counselor');
    setMessageText('');
  };

  const handleApplyTemplate = (tpl) => {
    if (!activeThread) return;
    let text = tpl.text
      .replace("[ParentName]", activeThread.parentName || "Parent")
      .replace("[StudentName]", activeThread.name)
      .replace("[Subject]", activeThread.subject)
      .replace("[Class]", activeThread.classLevel)
      .replace("[Budget]", `₹${activeThread.budget.toLocaleString()}`)
      .replace("[Date]", new Date(Date.now() + 24 * 3600000).toLocaleDateString())
      .replace("[Time]", "6:00 PM")
      .replace("[TutorName]", "Aarav Sharma");

    setMessageText(text);
  };

  const formatMessageTime = (isoString) => {
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const filteredThreads = activeThreads.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    t.parentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.phone.includes(searchQuery)
  );

  return (
    <div className="h-[calc(100vh-6rem)] border border-zinc-200/60 dark:border-zinc-900 rounded-xl bg-white dark:bg-zinc-950 flex overflow-hidden animate-fade-in text-left">
      
      {/* 1. Left Side: Active Threads Panel */}
      <div className="w-80 border-r border-zinc-200 dark:border-zinc-900 flex flex-col shrink-0">
        
        {/* Search Threads */}
        <div className="p-4 border-b border-zinc-200 dark:border-zinc-900 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-zinc-900 dark:text-white">Active Channels</h3>
            <span className="text-[9px] font-extrabold text-zinc-450 dark:text-zinc-500 uppercase tracking-widest bg-zinc-100 dark:bg-zinc-900 px-2 py-0.5 rounded">Notification Hub</span>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
            <input
              type="text"
              placeholder="Search chat thread..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Thread list */}
        <div className="flex-1 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-900/60">
          {filteredThreads.map(thread => {
            const isActive = thread.key === activeThreadKey;
            return (
              <div
                key={thread.key}
                onClick={() => setActiveThreadKey(thread.key)}
                className={`p-3.5 flex items-start gap-3 cursor-pointer transition-colors ${
                  isActive 
                    ? 'bg-zinc-50 dark:bg-zinc-900/50' 
                    : 'hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20'
                }`}
              >
                <div className="w-9 h-9 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-500 font-extrabold text-xs flex items-center justify-center shrink-0 uppercase border border-indigo-500/10">
                  {thread.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-zinc-900 dark:text-white truncate text-xs leading-none">
                      {thread.name}
                    </span>
                    <span className="text-[8px] text-zinc-400 dark:text-zinc-500">
                      {formatMessageTime(thread.timestamp)}
                    </span>
                  </div>
                  <span className="text-[10px] text-zinc-450 dark:text-zinc-500 font-medium block mt-1 truncate">
                    Parent: {thread.parentName}
                  </span>
                  <p className="text-[11px] text-zinc-450 dark:text-zinc-500 mt-1 truncate">
                    {thread.lastMessage}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* 2. Center: Messages View */}
      <div className="flex-1 flex flex-col bg-zinc-50 dark:bg-zinc-950/20">
        {activeThread ? (
          <>
            {/* Thread Header */}
            <div className="h-14 px-6 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-900 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div>
                  <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white leading-none">{activeThread.name}</h4>
                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-semibold block mt-1">
                    {activeThread.type} • {activeThread.phone}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-zinc-400">
                <button className="p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-500">
                  <Phone className="w-4 h-4" />
                </button>
                <button className="p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-500">
                  <Video className="w-4 h-4" />
                </button>
                <button className="p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-500">
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Bubble Messages stream */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-dots">
              {activeChats.map((msg, idx) => {
                const isCounselor = msg.sender === 'counselor';
                const isSystem = msg.sender === 'system';
                
                let bubbleClass = "bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200";
                let containerClass = "justify-start";

                if (isCounselor) {
                  bubbleClass = "bg-indigo-600 text-white font-medium";
                  containerClass = "justify-end";
                } else if (isSystem) {
                  bubbleClass = "bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-dashed border-zinc-250 dark:border-zinc-800 text-center text-[10px]";
                  containerClass = "justify-center";
                }

                return (
                  <div key={msg.id || idx} className={`flex ${containerClass}`}>
                    <div className={`max-w-md p-3 rounded-2xl shadow-sm text-xs space-y-1 ${bubbleClass}`}>
                      {isSystem && <span className="font-extrabold uppercase text-[8px] tracking-wider block mb-0.5 text-indigo-500">System Broadcast</span>}
                      <p className="leading-relaxed whitespace-pre-line">{msg.text}</p>
                      <div className="flex justify-end items-center gap-1 mt-1 text-[8px] text-zinc-400 dark:text-zinc-500">
                        <span>{formatMessageTime(msg.timestamp)}</span>
                        {isCounselor && (
                          msg.status === 'read' ? <CheckCheck className="w-3.5 h-3.5 text-sky-400" /> : <Check className="w-3.5 h-3.5 text-white/60" />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Message input bar */}
            <form onSubmit={handleSendMessage} className="p-4 bg-white dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-900 flex gap-2 shrink-0">
              <input
                type="text"
                placeholder="Type your outbound notification message..."
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                className="flex-1 px-4 py-2 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 text-xs rounded-lg focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors flex items-center justify-center"
              >
                <SendHorizontal className="w-4 h-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-zinc-500">
            <MessageSquare className="w-12 h-12 text-zinc-400 mb-2" />
            <p className="text-xs">Select a channel conversation to inspect threads.</p>
          </div>
        )}
      </div>

      {/* 3. Right Side: Prebuilt Template Center */}
      <div className="w-72 border-l border-zinc-200 dark:border-zinc-900 p-4 space-y-4 shrink-0 overflow-y-auto hidden lg:block">
        <div>
          <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-500 animate-pulse-slow" />
            Template Registry
          </h4>
          <p className="text-[10px] text-zinc-450 dark:text-zinc-500 mt-1">Select templates to send pre-formatted notification triggers.</p>
        </div>

        <div className="space-y-3">
          {templates.map((tpl, idx) => (
            <div
              key={idx}
              onClick={() => handleApplyTemplate(tpl)}
              className="p-3 rounded-lg border border-zinc-150 dark:border-zinc-900 bg-white dark:bg-zinc-950 hover:border-indigo-500/40 hover:bg-indigo-500/5 transition-all cursor-pointer text-[11px] space-y-1"
            >
              <span className="font-bold text-zinc-800 dark:text-zinc-350">{tpl.title}</span>
              <p className="text-zinc-450 dark:text-zinc-500 leading-snug line-clamp-3">{tpl.text}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
