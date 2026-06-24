// Seedable random helper to keep data consistent on hot reload
import { BRAND_CONFIG } from '../config/branding';
let seed = 42;
function random() {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

function randomItem(arr) {
  return arr[Math.floor(random() * arr.length)];
}

function randomRange(min, max) {
  return Math.floor(random() * (max - min + 1)) + min;
}

function randomItems(arr, count) {
  const shuffled = [...arr].sort(() => random() - 0.5);
  return shuffled.slice(0, count);
}

const INDIAN_NAMES = {
  first: ["Aarav", "Kabir", "Aanya", "Priya", "Vikram", "Ananya", "Siddharth", "Neha", "Rohan", "Aditya", 
          "Sanjay", "Rajesh", "Amit", "Vijay", "Deepak", "Sunita", "Preeti", "Karan", "Ishaan", "Riya",
          "Divya", "Rahul", "Meera", "Varun", "Arjun", "Shruti", "Gaurav", "Nisha", "Kunal", "Sneha",
          "Harish", "Pooja", "Manish", "Shweta", "Suresh", "Kiran", "Alok", "Kavita", "Ravi", "Asha"],
  last: ["Sharma", "Patel", "Singh", "Reddy", "Nair", "Verma", "Sen", "Gupta", "Malhotra", "Mehta",
         "Joshi", "Rao", "Chawla", "Bose", "Das", "Choudhury", "Bahl", "Kapoor", "Kumar", "Iyer",
         "Pillai", "Deshmukh", "Kulkarni", "Prasad", "Dubey", "Mishra", "Pandey", "Chatterjee", "Roy", "Grover"]
};

const LOCATIONS = ["Indiranagar", "Koramangala", "HSR Layout", "Whitefield", "Jayanagar", "Gachibowli", 
                     "Bandra West", "Connaught Place", "Dwarka", "Salt Lake", "Andheri East", "JP Nagar", "Online"];

const SUBJECTS = ["Mathematics", "Physics", "Chemistry", "Biology", "English", "Coding", "Economics", "Accounts", "Hindi"];
const CLASSES = ["Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12", "IIT-JEE Prep", "NEET Prep"];
const BOARDS = ["CBSE", "ICSE", "ISC", "State Board", "IB", "IGCSE"];
const MODES = ["Online", "Offline", "Hybrid"];
const TIMINGS = ["4:00 PM - 5:30 PM", "5:30 PM - 7:00 PM", "7:00 PM - 8:30 PM", "Weekends Morning", "Weekends Evening"];
const STAFF = ["Counsellor Anjali", "Operations Rahul", "Staff Manager Sameer", "Counsellor Divya"];
const DOCUMENTS = ["Aadhaar Card", "PAN Card", "Degree Certificate", "Teaching Resume", "Profile Photo"];

export function generateMockData() {
  const teachers = [];
  const students = [];
  const enquiries = [];
  const activities = [];
  const revenueRecords = [];
  const demos = [];
  const chats = {}; // By phone number

  // 1. Generate 100 Teachers
  for (let i = 1; i <= 100; i++) {
    const gender = random() > 0.5 ? "Male" : "Female";
    const firstName = randomItem(INDIAN_NAMES.first);
    const lastName = randomItem(INDIAN_NAMES.last);
    const name = `${firstName} ${lastName}`;
    
    const exp = randomRange(2, 15);
    const rating = (4.0 + random() * 0.9).toFixed(1);
    const successRate = randomRange(75, 98);
    const activeSt = randomRange(1, 8);
    const avgTicket = randomRange(4, 12) * 1000;
    
    // Random subjects (1 to 3)
    const tSubjects = randomItems(SUBJECTS, randomRange(1, 3));
    const tClasses = randomItems(CLASSES, randomRange(2, 5));
    const tBoards = randomItems(BOARDS, randomRange(1, 3));
    const tLocations = randomItems(LOCATIONS.filter(l => l !== "Online"), randomRange(1, 4));
    if (random() > 0.3) tLocations.push("Online"); // Most support online

    teachers.push({
      id: `T-${1000 + i}`,
      name,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${BRAND_CONFIG.domain}`,
      phone: `+91 9${randomRange(1000, 9999)} ${randomRange(10000, 99999)}`,
      whatsapp: `+91 9${randomRange(1000, 9999)} ${randomRange(10000, 99999)}`,
      gender,
      rating: parseFloat(rating),
      experience: exp,
      subjects: tSubjects,
      classes: tClasses,
      boards: tBoards,
      locations: tLocations,
      expectedFees: randomRange(3, 8) * 1000,
      bankDetails: {
        bankName: randomItem(["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank"]),
        accountNo: `9102${randomRange(100000, 999999)}${randomRange(10, 99)}`,
        ifsc: randomItem(["SBIN0001234", "HDFC0000112", "ICIC0000245", "UTIB0000456"])
      },
      performance: {
        totalLeads: randomRange(10, 50),
        totalDemos: randomRange(8, 40),
        acceptanceRate: successRate,
        rejections: randomRange(1, 8),
        revenueGenerated: randomRange(30, 220) * 1000,
        avgTicketSize: avgTicket,
        activeStudents: activeSt
      },
      documents: {
        Aadhaar: random() > 0.05 ? "Verified" : "Pending",
        PAN: random() > 0.1 ? "Verified" : "Pending",
        Resume: random() > 0.15 ? "Verified" : "Pending",
        Certificates: random() > 0.2 ? "Verified" : "Pending",
        Photo: random() > 0.05 ? "Verified" : "Pending"
      },
      availability: randomItem([["Weekdays Evening"], ["Weekends"], ["Weekdays Evening", "Weekends"]]),
      status: random() > 0.1 ? "Approved" : "Pending Approval",
      notes: `Specializes in simplified teaching methods. ${exp} years teaching ${tSubjects.join(", ")}.`,
      joinedDate: new Date(Date.now() - exp * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });
  }

  // Helper to generate recommendations for an enquiry
  function getRecommendations(sub, cls, loc, budget, genderPref) {
    return teachers
      .map(t => {
        let score = 50;
        
        // Subject match (critical)
        if (t.subjects.includes(sub)) score += 25;
        else if (t.subjects.some(s => s.toLowerCase().includes(sub.toLowerCase()) || sub.toLowerCase().includes(s.toLowerCase()))) score += 15;
        
        // Class level match
        if (t.classes.includes(cls)) score += 10;
        
        // Location match
        if (loc === "Online" || t.locations.includes(loc)) score += 15;
        
        // Budget match (if expected fee <= budget)
        if (t.expectedFees <= budget) score += 10;
        else if (t.expectedFees <= budget * 1.2) score += 5;
        
        // Gender preference
        if (genderPref === "No Preference" || t.gender === genderPref) score += 10;
        
        // Rating bonus
        score += Math.round((t.rating - 4.0) * 10);
        
        // Clamp score
        score = Math.min(99, Math.max(40, score));
        
        return {
          teacherId: t.id,
          name: t.name,
          matchScore: score,
          rating: t.rating,
          experience: t.experience,
          distanceKm: parseFloat((1.0 + random() * 8.0).toFixed(1)),
          expectedFees: t.expectedFees,
          conversionRate: t.performance.acceptanceRate
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 5);
  }

  // 2. Generate 500 Enquiries
  const statuses = ["New", "Contacted", "Teacher Searching", "Demo Scheduled", "Demo Completed", "Accepted", "Rejected", "Closed"];
  const createdDateStart = Date.now() - 90 * 24 * 60 * 60 * 1000; // 90 days ago

  for (let i = 1; i <= 500; i++) {
    const studentFirstName = randomItem(INDIAN_NAMES.first);
    const parentFirstName = randomItem(INDIAN_NAMES.first);
    const lastName = randomItem(INDIAN_NAMES.last);
    
    const subject = randomItem(SUBJECTS);
    const classLevel = randomItem(CLASSES);
    const board = randomItem(BOARDS);
    const location = randomItem(LOCATIONS);
    const budget = randomRange(3, 10) * 1000;
    const genderPref = randomItem(["No Preference", "Male", "Female"]);
    const mode = randomItem(MODES);
    const timing = randomItem(TIMINGS);
    
    // Status distribution
    let status = "Closed";
    const randVal = random();
    if (randVal < 0.15) status = "New";
    else if (randVal < 0.30) status = "Contacted";
    else if (randVal < 0.45) status = "Teacher Searching";
    else if (randVal < 0.60) status = "Demo Scheduled";
    else if (randVal < 0.70) status = "Demo Completed";
    else if (randVal < 0.90) status = "Accepted";
    else if (randVal < 0.97) status = "Rejected";
    else status = "Closed";

    // Date created
    const createdTimestamp = createdDateStart + (random() * (Date.now() - createdDateStart));
    const dateCreated = new Date(createdTimestamp).toISOString();
    
    const enquiryId = `ENQ-${10000 + i}`;
    const parentMobile = `+91 9${randomRange(1000, 9999)} ${randomRange(10000, 99999)}`;
    
    const recs = getRecommendations(subject, classLevel, location, budget, genderPref);
    
    enquiries.push({
      id: enquiryId,
      studentName: `${studentFirstName} ${lastName}`,
      parentName: `${parentFirstName} ${lastName}`,
      phone: parentMobile,
      whatsapp: parentMobile,
      location,
      subject,
      classLevel,
      board,
      genderPreference: genderPref,
      budget,
      mode,
      preferredTiming: timing,
      status,
      notes: `Student needs help in ${subject}. Prefers ${mode} mode in ${location}.`,
      dateCreated,
      assignedStaff: randomItem(STAFF),
      recommendations: recs,
      assignedTeacherId: (status === "Accepted" || status === "Demo Scheduled" || status === "Demo Completed" || status === "Rejected") ? recs[0]?.teacherId : null,
      demoHistory: [],
      communicationHistory: []
    });
  }

  // Sort enquiries by date created (newest first)
  enquiries.sort((a, b) => new Date(b.dateCreated) - new Date(a.dateCreated));

  // 3. Generate Demos, Student Profiles, Revenue and Logs based on Enquiries
  let studentCounter = 1;
  let revenueCounter = 1;
  let demoCounter = 1;

  enquiries.forEach((enq) => {
    // Communication seeding
    const phoneKey = enq.phone.replace(/\s+/g, '');
    chats[phoneKey] = [
      {
        id: `m-init-${enq.id}`,
        sender: 'system',
        type: 'sms',
        text: `Hello ${enq.parentName}, thank you for contacting ${BRAND_CONFIG.appName}. We have received your enquiry for ${enq.studentName} (Class: ${enq.classLevel}, Subject: ${enq.subject}). A counselor will contact you shortly.`,
        timestamp: new Date(new Date(enq.dateCreated).getTime() + 5 * 60 * 1000).toISOString(),
        status: 'read'
      }
    ];

    enq.communicationHistory.push({
      id: `comm-1-${enq.id}`,
      type: 'SMS',
      direction: 'Outbound',
      summary: 'Automated Welcome Message Sent',
      timestamp: new Date(new Date(enq.dateCreated).getTime() + 5 * 60 * 1000).toISOString()
    });

    if (enq.status !== "New") {
      // Contacted step
      const contactTime = new Date(new Date(enq.dateCreated).getTime() + randomRange(2, 24) * 60 * 60 * 1000).toISOString();
      enq.communicationHistory.push({
        id: `comm-2-${enq.id}`,
        type: 'Call',
        direction: 'Outbound',
        summary: `Discussed requirement with ${enq.parentName}. Confirmed board and timings. Searching for teachers.`,
        timestamp: contactTime
      });
      chats[phoneKey].push({
        id: `m-search-${enq.id}`,
        sender: 'counselor',
        type: 'sms',
        text: `Dear ${enq.parentName}, as discussed, we are currently screening the best matching home/online tutors for ${enq.subject} (${enq.classLevel}). We will share profiles shortly.`,
        timestamp: contactTime,
        status: 'read'
      });
    }

    if (["Demo Scheduled", "Demo Completed", "Accepted", "Rejected"].includes(enq.status)) {
      const teacherId = enq.assignedTeacherId;
      const teacher = teachers.find(t => t.id === teacherId);
      
      if (teacher) {
        const scheduleTime = new Date(new Date(enq.dateCreated).getTime() + randomRange(24, 72) * 60 * 60 * 1000);
        const demoTime = new Date(scheduleTime.getTime() + randomRange(24, 48) * 60 * 60 * 1000);
        
        const demoId = `DEMO-${10000 + demoCounter++}`;
        const demoObj = {
          id: demoId,
          enquiryId: enq.id,
          teacherId: teacher.id,
          teacherName: teacher.name,
          studentName: enq.studentName,
          subject: enq.subject,
          classLevel: enq.classLevel,
          date: demoTime.toISOString().split('T')[0],
          time: randomItem(["5:00 PM", "6:00 PM", "7:00 PM"]),
          mode: enq.mode,
          status: enq.status === "Demo Scheduled" ? "Scheduled" : 
                  enq.status === "Rejected" ? "Completed" : "Completed",
          notes: enq.status === "Accepted" ? "Demo went extremely well. Parent accepted tutor." : 
                 enq.status === "Rejected" ? "Student found the pace too fast. Need replacement." : "Demo class conducted successfully."
        };
        
        demos.push(demoObj);
        enq.demoHistory.push(demoObj);

        // Add communications
        chats[phoneKey].push({
          id: `m-demo-${enq.id}`,
          sender: 'system',
          type: 'sms',
          text: `Demo Class Scheduled!\n\nTutor: ${teacher.name} (${teacher.rating} ⭐)\nSubject: ${enq.subject}\nDate: ${demoObj.date}\nTime: ${demoObj.time}\nMode: ${demoObj.mode}\n\nOur coordinator will follow up post demo.`,
          timestamp: scheduleTime.toISOString(),
          status: 'read'
        });

        if (enq.status === "Accepted") {
          // Student joined
          const joinTime = new Date(demoTime.getTime() + 12 * 60 * 60 * 1000).toISOString();
          const studentId = `STU-${20000 + studentCounter++}`;
          
          students.push({
            id: studentId,
            enquiryId: enq.id,
            name: enq.studentName,
            parentName: enq.parentName,
            phone: enq.phone,
            whatsapp: enq.whatsapp,
            location: enq.location,
            subject: enq.subject,
            classLevel: enq.classLevel,
            board: enq.board,
            mode: enq.mode,
            budget: enq.budget,
            teacherId: teacher.id,
            teacherName: teacher.name,
            joinedDate: joinTime.split('T')[0],
            feeStatus: random() > 0.15 ? "Paid" : "Pending",
            notes: "Requires regular testing on math problem solving.",
            documents: {
              Photo: "Verified",
              IDProof: "Verified",
              ConsentForm: "Verified"
            }
          });

          // Commission
          const commissionAmount = enq.budget * 0.5; // 50%
          const revId = `REV-${50000 + revenueCounter++}`;
          revenueRecords.push({
            id: revId,
            date: joinTime,
            enquiryId: enq.id,
            studentId,
            studentName: enq.studentName,
            teacherId: teacher.id,
            teacherName: teacher.name,
            monthlyFee: enq.budget,
            commissionCollected: commissionAmount,
            status: "Collected"
          });
        }
      }
    }
  });

  // 4. Generate 1000 Activities/Audit Logs chronologically
  // We'll generate a set of actions that trace back the enquiries, students, and teachers.
  const activityTypes = [
    { type: "Enquiry Created", desc: (e) => `Tuition enquiry ${e.id} created for ${e.studentName} (${e.subject})` },
    { type: "Status Changed", desc: (e) => `Enquiry ${e.id} status changed to "${e.status}"` },
    { type: "Teacher Assigned", desc: (e, t) => `Teacher ${t.name} assigned to enquiry ${e.id}` },
    { type: "Demo Scheduled", desc: (e, t) => `Demo scheduled with teacher ${t.name} for student ${e.studentName}` },
    { type: "Demo Completed", desc: (e, t) => `Demo class completed by ${t.name} for ${e.studentName}` },
    { type: "Student Joined", desc: (e) => `Student ${e.studentName} officially joined under ${BRAND_CONFIG.appName}` },
    { type: "Commission Deducted", desc: (e) => `Platform commission of ₹${(e.budget * 0.5).toLocaleString()} processed for ${e.studentName}` },
    { type: "Message Sent", desc: (e) => `SMS notifications dispatched to parent of ${e.studentName}` }
  ];

  // We loop through our data and build explicit audit records
  let logId = 1;
  
  // Mix of structured real activities and filler logs to hit 1000
  enquiries.forEach((enq, index) => {
    // Created log
    activities.push({
      id: `ACT-${100000 + logId++}`,
      timestamp: enq.dateCreated,
      type: "Enquiry Created",
      description: `New enquiry ${enq.id} received for ${enq.studentName} (Subject: ${enq.subject}, Class: ${enq.classLevel})`,
      user: enq.assignedStaff,
      linkId: enq.id,
      category: "CRM"
    });

    if (enq.status !== "New") {
      const t = enq.assignedTeacherId ? teachers.find(tr => tr.id === enq.assignedTeacherId) : null;
      
      activities.push({
        id: `ACT-${100000 + logId++}`,
        timestamp: new Date(new Date(enq.dateCreated).getTime() + 1 * 3600000).toISOString(),
        type: "Status Changed",
        description: `Enquiry ${enq.id} status advanced to Contacted by ${enq.assignedStaff}`,
        user: enq.assignedStaff,
        linkId: enq.id,
        category: "CRM"
      });

      if (t) {
        activities.push({
          id: `ACT-${100000 + logId++}`,
          timestamp: new Date(new Date(enq.dateCreated).getTime() + 24 * 3600000).toISOString(),
          type: "Teacher Assigned",
          description: `AI recommended match: Teacher ${t.name} assigned to enquiry ${enq.id}`,
          user: "AI Engine",
          linkId: enq.id,
          category: "Matching"
        });

        if (["Demo Scheduled", "Demo Completed", "Accepted", "Rejected"].includes(enq.status)) {
          activities.push({
            id: `ACT-${100000 + logId++}`,
            timestamp: new Date(new Date(enq.dateCreated).getTime() + 28 * 3600000).toISOString(),
            type: "Demo Scheduled",
            description: `Demo scheduled between student ${enq.studentName} and tutor ${t.name}`,
            user: "Operations Rahul",
            linkId: enq.id,
            category: "Operations"
          });

          if (["Demo Completed", "Accepted", "Rejected"].includes(enq.status)) {
            activities.push({
              id: `ACT-${100000 + logId++}`,
              timestamp: new Date(new Date(enq.dateCreated).getTime() + 72 * 3600000).toISOString(),
              type: "Demo Completed",
              description: `Demo feedback received for tutor ${t.name}. Outcome: ${enq.status === "Accepted" ? "Accepted" : "Rejected"}`,
              user: "Operations Rahul",
              linkId: enq.id,
              category: "Operations"
            });

            if (enq.status === "Accepted") {
              activities.push({
                id: `ACT-${100000 + logId++}`,
                timestamp: new Date(new Date(enq.dateCreated).getTime() + 80 * 3600000).toISOString(),
                type: "Student Joined",
                description: `Student ${enq.studentName} enrolled successfully. Active placement finalized.`,
                user: "System",
                linkId: enq.id,
                category: "Billing"
              });

              activities.push({
                id: `ACT-${100000 + logId++}`,
                timestamp: new Date(new Date(enq.dateCreated).getTime() + 81 * 3600000).toISOString(),
                type: "Commission Deducted",
                description: `₹${(enq.budget * 0.5).toLocaleString()} platform commission deducted from first month billing`,
                user: "System Ledger",
                linkId: enq.id,
                category: "Billing"
              });
            }
          }
        }
      }
    }
  });

  // Now, add general filler activity logs to reach exactly 1000 logs
  const fillerUsers = ["Counsellor Anjali", "Operations Rahul", "Staff Sameer", "Tutor Rohan", "System AI"];
  const fillerCategories = ["General", "CRM", "Security", "Matching", "Billing"];
  const fillerTypes = ["Document Uploaded", "Profile Verified", "Call Logged", "Message Sent", "Backup Generated"];
  const fillerDescs = [
    "Tutor profile updated verification credentials",
    "Sent SMS payment reminders for pending fees",
    "Verified PAN card registry in database",
    "Tutor expressed interest in marketplace enquiry",
    "System completed nocturnal database snapshot backup"
  ];

  while (activities.length < 1000) {
    const timeDelta = randomRange(1, 90) * 24 * 3600000 + randomRange(1, 23) * 3600000;
    const logTime = new Date(Date.now() - timeDelta).toISOString();
    
    activities.push({
      id: `ACT-${100000 + logId++}`,
      timestamp: logTime,
      type: randomItem(fillerTypes),
      description: randomItem(fillerDescs),
      user: randomItem(fillerUsers),
      linkId: `GEN-${randomRange(100, 999)}`,
      category: randomItem(fillerCategories)
    });
  }

  // Sort activities chronologically (newest first)
  activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  return {
    teachers,
    students,
    enquiries,
    activities,
    revenueRecords,
    demos,
    chats
  };
}
