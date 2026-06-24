import React, { useContext, useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { AppProvider, AppContext } from './context/AppContext';
import { BRAND_CONFIG } from './config/branding';

const STORAGE_PREFIX = BRAND_CONFIG.appName.toLowerCase().replace(/[^a-z0-9]/g, '');
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import CommandCenter from './components/CommandCenter';
import Dashboard from './modules/Dashboard';
import EnquiryManager from './modules/EnquiryManager';
import EnquiryDetailView from './modules/EnquiryDetailView';
import TeacherProfileView from './modules/TeacherProfileView';
import StudentProfileView from './modules/StudentProfileView';
import TeacherManager from './modules/TeacherManager';
import DemoManager from './modules/DemoManager';
import CommunicationCenter from './modules/CommunicationCenter';
import RevenueManager from './modules/RevenueManager';
import StudentManager from './modules/StudentManager';
import RolePermissions from './modules/RolePermissions';
import DocumentUpload from './modules/DocumentUpload';
import ActivityHistory from './modules/ActivityHistory';
import { 
  Sparkles, ShieldCheck, Mail, DollarSign, ArrowRight, CheckCircle2, Users2, X, AlertCircle,
  BookOpen, GraduationCap, Calendar, Phone, MapPin, Send, Check, ArrowUpRight, Award, Globe,
  Star, Zap, Target, TrendingUp, Building2, ChevronRight, Timer, BadgeCheck, Copy
} from 'lucide-react';

function LandingPage() {
  const { role, setRole, isLoggedIn, showToast } = useContext(AppContext);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = BRAND_CONFIG.appName;
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      if (role === 'Teacher') {
        navigate('/marketplace', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [isLoggedIn, role, navigate]);

  const handleLandingLoginClick = (selectedRole) => {
    setRole(selectedRole);
    navigate('/login');
  };

  // State for CRM Match Simulator
  const [simulatorSubject, setSimulatorSubject] = useState('Mathematics');
  const [isMatching, setIsMatching] = useState(false);
  const [matchedTutor, setMatchedTutor] = useState({
    name: 'Aarav Sharma',
    qualification: 'M.Sc. Mathematics, IIT Delhi',
    experience: '6+ Years',
    fees: '₹800/hr',
    rating: '4.9/5',
    matchScore: 98,
    locations: 'Sector 62, Noida & Online'
  });

  const subjectTutors = {
    'Mathematics': {
      name: 'Aarav Sharma',
      qualification: 'M.Sc. Mathematics, IIT Delhi',
      experience: '6+ Years',
      fees: '₹800/hr',
      rating: '4.9/5',
      matchScore: 98,
      locations: 'Sector 62, Noida & Online'
    },
    'Physics': {
      name: 'Neha Singhal',
      qualification: 'B.Tech, IIT Roorkee',
      experience: '5+ Years',
      fees: '₹900/hr',
      rating: '4.8/5',
      matchScore: 95,
      locations: 'Sector 50, Noida & Online'
    },
    'Chemistry': {
      name: 'Dr. Vivek Varma',
      qualification: 'Ph.D. Chemistry, DU',
      experience: '12+ Years',
      fees: '₹1200/hr',
      rating: '4.95/5',
      matchScore: 97,
      locations: 'Online Only'
    },
    'English': {
      name: 'Priyanka Sen',
      qualification: 'M.A. English Literature, JNU',
      experience: '8+ Years',
      fees: '₹700/hr',
      rating: '4.7/5',
      matchScore: 92,
      locations: 'Indirapuram, Ghaziabad'
    },
    'Computer Science': {
      name: 'Rohan Mehra',
      qualification: 'M.Tech CSE, BITS Pilani',
      experience: '4+ Years',
      fees: '₹1000/hr',
      rating: '4.85/5',
      matchScore: 96,
      locations: 'Sector 15, Noida & Online'
    }
  };

  const handleSubjectChange = (subject) => {
    setSimulatorSubject(subject);
    setIsMatching(true);
    setTimeout(() => {
      setMatchedTutor(subjectTutors[subject]);
      setIsMatching(false);
    }, 600);
  };

  // State for Contact Form
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'Parent',
    subject: '',
    message: ''
  });
  const [formSubmitted, setFormSubmitted] = useState(false);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.phone || !contactForm.message) {
      showToast("Please fill in all required fields.", "error");
      return;
    }
    showToast("Thank you! Your inquiry has been logged. Our admissions counselor will contact you shortly.", "success");
    setFormSubmitted(true);
    setTimeout(() => {
      setContactForm({
        name: '',
        email: '',
        phone: '',
        role: 'Parent',
        subject: '',
        message: ''
      });
      setFormSubmitted(false);
    }, 4000);
  };

  return (
    <div className="min-h-screen text-zinc-900 flex flex-col overflow-x-hidden select-none" style={{fontFamily:'Plus Jakarta Sans, system-ui, sans-serif'}}>

      {/* ══════════════════════════════════════════════════════════════
          STICKY NAVBAR
      ══════════════════════════════════════════════════════════════ */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-lg border-b border-zinc-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-5 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-lg">{BRAND_CONFIG.appShortName}</div>
            <div>
              <span className="text-zinc-900 font-black text-base tracking-tight block leading-tight">{BRAND_CONFIG.appName}</span>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            {['#workflow','#simulator','#jobs','#values','#contact'].map((href, i) => (
              <a key={href} href={href} className="text-[11px] font-semibold text-zinc-500 hover:text-zinc-900 transition-colors">
                {['How It Works','Match Engine','Open Roles','Philosophy','Contact'][i]}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={() => handleLandingLoginClick('Teacher')} className="px-3.5 py-2 rounded-lg border border-zinc-200 text-zinc-700 text-xs font-bold hover:bg-zinc-50 transition-all cursor-pointer">
              Tutor Login
            </button>
            <button onClick={() => handleLandingLoginClick('Super Admin')} className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-sm cursor-pointer">
              Admin Portal
            </button>
          </div>
        </div>
      </header>

      {/* ══════════════════════════════════════════════════════════════
          HERO — WARM SAFFRON MESH GRADIENT
      ══════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden hero-mesh bg-dots" style={{minHeight: '92vh', display:'flex', alignItems:'center'}}>
        {/* Floating orbs */}
        <div className="orb w-96 h-96 bg-amber-300 top-[-80px] left-[-80px] animate-float-a" />
        <div className="orb w-80 h-80 bg-indigo-300 bottom-[-60px] right-[-60px] animate-float-b" />
        <div className="orb w-56 h-56 bg-emerald-300 top-[30%] right-[8%] animate-float-a" style={{animationDelay:'3s'}} />

        <div className="relative max-w-7xl mx-auto px-6 py-20 w-full grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          {/* Left: Copy */}
          <div className="lg:col-span-7 space-y-7 text-left">
            {/* Pill badge */}
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-extrabold uppercase tracking-[0.15em]">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse-slow" />
              India's Premier Tutor Placement Network
            </span>

            {/* Headline */}
            <div className="space-y-3">
              <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-[0.95] text-zinc-900 display-font">
                Find the Right <br />
                <span className="relative inline-block">
                  <span className="text-shimmer display-font">Tutor.</span>
                  <span className="absolute -bottom-1 left-0 w-full h-1 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full" />
                </span>
                <br /> In 15 Minutes.
              </h1>

              <p className="text-sm md:text-base text-zinc-600 leading-relaxed max-w-xl">
                AI-matched tutors for K-12, IIT-JEE, NEET & competitive exams. Verified credentials, transparent fees, and zero compromise on character. Serving <strong className="text-zinc-900">{BRAND_CONFIG.zones}</strong>.
              </p>
            </div>

            {/* Dual CTAs */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button onClick={() => { document.getElementById('quick-request')?.scrollIntoView({behavior:'smooth'}); }}
                className="group flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-sm font-bold transition-all shadow-xl shadow-indigo-500/25 cursor-pointer">
                <GraduationCap className="w-4 h-4" />
                Find a Tutor — Free
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button onClick={() => handleLandingLoginClick('Teacher')}
                className="group flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-800 rounded-2xl text-sm font-bold transition-all shadow-md cursor-pointer">
                <Users2 className="w-4 h-4 text-emerald-600" />
                Apply as Educator
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>
            </div>

            {/* Stats row */}
            <div className="flex flex-wrap gap-6 pt-2 border-t border-zinc-200/70">
              {[
                {n:'2,400+', l:'Active Tutors', c:'text-indigo-600'},
                {n:'98%',    l:'Demo Success', c:'text-emerald-600'},
                {n:'₹8.4L+', l:'Tutor Earnings', c:'text-amber-600'},
                {n:'15 min', l:'Avg Match Time', c:'text-rose-600'},
              ].map(s => (
                <div key={s.l}>
                  <span className={`text-2xl font-black block ${s.c}`}>{s.n}</span>
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">{s.l}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Hero card stack */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-sm">
              {/* Shadow card */}
              <div className="absolute inset-0 translate-x-4 translate-y-4 rounded-3xl bg-indigo-200/40" />
              {/* Main card */}
              <div className="relative glass-card rounded-3xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-extrabold text-zinc-400 uppercase tracking-widest">Live Match Engine</span>
                  <span className="flex items-center gap-1.5 text-emerald-600 text-[10px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-slow" /> Online Now
                  </span>
                </div>
                <img src="/hero_illustration.png" alt="CRM Illustration" className="w-full h-44 object-cover rounded-2xl border border-zinc-100" />
                {/* Match result row */}
                <div className="flex items-center gap-3 p-3 rounded-xl bg-indigo-50/70 border border-indigo-100">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-black text-sm shrink-0">AS</div>
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-bold text-zinc-900 block truncate">Aarav Sharma — Maths IIT</span>
                    <span className="text-[10px] text-zinc-500">Sector 62, Noida · ₹800/hr</span>
                  </div>
                  <div className="shrink-0 px-2.5 py-1.5 rounded-lg bg-emerald-500 text-white text-[10px] font-black">98%</div>
                </div>
                {/* Trust badges */}
                <div className="flex items-center gap-2">
                  <span className="badge-new">Verified</span>
                  <span className="badge-urgent">IIT Alumni</span>
                  <span className="badge-zone">Noida Zone</span>
                </div>
              </div>
              {/* Floating badge */}
              <div className="absolute -bottom-5 -right-5 glass-card rounded-2xl px-4 py-2.5 shadow-xl flex items-center gap-2.5 animate-badge-pop">
                <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
                <div>
                  <span className="text-[9px] text-zinc-500 font-bold uppercase block">Background Verified</span>
                  <span className="text-xs text-zinc-800 font-bold">100% Audited Tutors</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          TRUST SIGNALS WALL — White with subtle shimmer
      ══════════════════════════════════════════════════════════════ */}
      <section className="bg-white border-y border-zinc-100 py-10">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-8">Trusted by parents across NCR · Verified by academics</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
            {[
              {icon: <BadgeCheck className="w-5 h-5 text-indigo-600"/>, title:'Police Verified',     sub:'All tutor BGCs'},
              {icon: <GraduationCap className="w-5 h-5 text-emerald-600"/>, title:'University Credentials', sub:'Degree docs on record'},
              {icon: <Star className="w-5 h-5 text-amber-500"/>,   title:'4.9 / 5 Average Rating', sub:'Based on 1,240+ demos'},
              {icon: <Zap className="w-5 h-5 text-rose-500"/>,    title:'₹0 Placement Fee',       sub:'Guardians pay nothing upfront'},
            ].map(t => (
              <div key={t.title} className="flex flex-col items-center text-center gap-2 p-5 rounded-2xl border border-zinc-100 hover:border-indigo-100 hover:bg-indigo-50/30 transition-all">
                <div className="w-10 h-10 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center justify-center">{t.icon}</div>
                <span className="text-xs font-extrabold text-zinc-800 leading-tight">{t.title}</span>
                <span className="text-[10px] text-zinc-500">{t.sub}</span>
              </div>
            ))}
          </div>
          {/* Awards showcase */}
          <div className="flex flex-wrap justify-center gap-4">
            {[
              '🏆 Best EdTech Startup — NCR 2025',
              '🎖️ Quality Verified · ISO 9001',
              '⭐ CBSE Preferred Partner',
              '🏅 100+ IIT-JEE Selections',
              '🌟 Delhi Govt. Accredited',
            ].map(a => (
              <span key={a} className="px-4 py-2 rounded-full border border-zinc-200 bg-zinc-50 text-[10px] font-bold text-zinc-600 hover:border-amber-300 hover:bg-amber-50 transition-all">{a}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          GUARDIAN QUICK-REQUEST FUNNEL — Indigo Dark Section
      ══════════════════════════════════════════════════════════════ */}
      <section id="quick-request" className="section-indigo relative overflow-hidden clip-diagonal-down">
        {/* Decorative orbs */}
        <div className="orb w-80 h-80 bg-indigo-500 top-[-60px] right-[-80px] animate-float-b" />
        <div className="orb w-60 h-60 bg-violet-500 bottom-[10%] left-[-60px] animate-float-a" />

        <div className="relative max-w-7xl mx-auto px-6 pt-16 pb-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: Copy */}
          <div className="lg:col-span-5 space-y-5 text-left">
            <span className="text-[10px] font-extrabold text-indigo-300 uppercase tracking-widest">Parent / Guardian Funnel</span>
            <h2 className="text-3xl md:text-4xl font-black text-white leading-tight display-font">
              Get a Matched Tutor <br />
              <span className="text-shimmer">Under 2 Minutes.</span>
            </h2>
            <p className="text-sm text-indigo-200 leading-relaxed">
              Fill in your child's needs and our AI finds top-3 verified tutors from your area — immediately, with full credentials displayed.
            </p>
            <div className="space-y-3 pt-2">
              {['Submit class, subject, budget','AI ranks nearest tutors by score','Demo scheduled via SMS/Call','Accept & enroll — no fees'].map((s, i) => (
                <div key={s} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-indigo-500 border border-indigo-400 text-white text-[10px] font-black flex items-center justify-center shrink-0">{i+1}</span>
                  <span className="text-xs text-indigo-200 font-medium">{s}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: 3-step mini form */}
          <div className="lg:col-span-7">
            <div className="glass-card-indigo rounded-3xl p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-white font-extrabold">Quick Tuition Request</span>
                <span className="flex items-center gap-1.5 text-indigo-300 text-[10px] font-bold">
                  <Timer className="w-3.5 h-3.5" /> Takes ~90 seconds
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  {label:"Child's Name", placeholder:"e.g. Aryan Gupta", type:"text"},
                  {label:"Class / Grade", placeholder:"e.g. Class 10 CBSE", type:"text"},
                  {label:"Subjects Needed", placeholder:"e.g. Maths, Science", type:"text"},
                  {label:"Monthly Budget", placeholder:"e.g. ₹6,000 – ₹10,000", type:"text"},
                  {label:"Your Contact No.", placeholder:"+91 98765 43210", type:"tel"},
                  {label:"Preferred Zone", placeholder:"e.g. Sector 62, Noida", type:"text"},
                ].map(f => (
                  <div key={f.label} className="space-y-1">
                    <label className="text-[9px] text-indigo-300 font-extrabold uppercase tracking-wider block">{f.label}</label>
                    <input type={f.type} placeholder={f.placeholder}
                      className="w-full px-3 py-2.5 rounded-xl text-xs border border-indigo-700/60 bg-indigo-900/50 text-white placeholder-indigo-400 outline-none focus:border-indigo-400 transition-colors" />
                  </div>
                ))}
              </div>
              <button
                onClick={() => showToast("Request logged! Our counselor will contact you within 15 minutes.", "success")}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-zinc-900 font-extrabold text-sm transition-all shadow-lg shadow-amber-500/30 flex items-center justify-center gap-2 cursor-pointer">
                <Zap className="w-4 h-4" />
                Find My Tutor — Instant Match
              </button>
              <p className="text-[10px] text-indigo-400 text-center">No charges. Counselor contacts within 15 min. CBSE · ICSE · IIT-JEE · NEET covered.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          HOW IT WORKS — Infographic Flow Sections
      ══════════════════════════════════════════════════════════════ */}
      <section id="workflow" className="bg-gradient-to-b from-indigo-50/30 via-white to-zinc-50/40 border-t border-zinc-100 py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-6 space-y-16">
          <div className="text-center space-y-3 max-w-xl mx-auto">
            <span className="text-[10px] text-indigo-600 font-extrabold uppercase tracking-widest">Platform Blueprint</span>
            <h2 className="text-3xl md:text-4xl font-black text-zinc-900 leading-tight display-font">
              Two Sides. One Platform.
            </h2>
            <p className="text-sm text-zinc-500">A structured dual-sided workflow that aligns parent demand with vetted teaching professionals.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Parent Flow */}
            <div className="rounded-3xl p-8 space-y-6 border border-indigo-100" style={{background:'linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%)'}}>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-extrabold text-zinc-900">The Enquiry Pipeline</h3>
                  <p className="text-[10px] text-indigo-500 uppercase tracking-widest font-bold">For Parents & Students</p>
                </div>
              </div>
              <div className="relative pl-8 border-l-2 border-dashed border-indigo-300/60 space-y-7">
                {[
                  {n:1, t:'Submit Tuition Inquiry', d:'Specify class (K-12, IIT-JEE), subject, budget, preferred mode.', icon:<Mail className="w-3.5 h-3.5 text-indigo-400"/>},
                  {n:2, t:'AI Score-Based Matching', d:'Our engine ranks tutors by proximity, expertise, and past acceptance rates.', icon:<Sparkles className="w-3.5 h-3.5 text-indigo-500"/>},
                  {n:3, t:'Schedule Trial Demo Class', d:'1-hour free trial via SMS/Phone coordination. Flexible timing.', icon:<Calendar className="w-3.5 h-3.5 text-indigo-400"/>},
                  {n:4, t:'Permanent Enrollment', d:'On acceptance: student profile activated, no upfront fee charged.', icon:<CheckCircle2 className="w-3.5 h-3.5 text-emerald-500"/>},
                ].map(step => (
                  <div key={step.n} className="relative">
                    <span className="absolute -left-12 top-0.5 w-7 h-7 rounded-full bg-indigo-600 text-white text-xs font-black flex items-center justify-center border-4 border-white shadow-sm">{step.n}</span>
                    <h4 className="font-bold text-sm text-zinc-800 flex items-center gap-2">{step.t} {step.icon}</h4>
                    <p className="text-xs text-zinc-500 mt-1">{step.d}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Tutor Flow */}
            <div className="rounded-3xl p-8 space-y-6 border border-emerald-100" style={{background:'linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 100%)'}}>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                  <Users2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-extrabold text-zinc-900">The Educator Lifecycle</h3>
                  <p className="text-[10px] text-emerald-600 uppercase tracking-widest font-bold">For Teachers & Tutors</p>
                </div>
              </div>
              <div className="relative pl-8 border-l-2 border-dashed border-emerald-300/60 space-y-7">
                {[
                  {n:1, t:'Profile Onboarding', d:'Register subjects (e.g. CBSE Physics), locations, hourly fee expectations.', icon:<BookOpen className="w-3.5 h-3.5 text-emerald-400"/>},
                  {n:2, t:'Document Verification', d:'Admin reviews ID, degree certs, and background check before listing.', icon:<ShieldCheck className="w-3.5 h-3.5 text-emerald-500"/>},
                  {n:3, t:'Bid on Open Market', d:'Browse active parent enquiries; express interest with one click.', icon:<Globe className="w-3.5 h-3.5 text-emerald-400"/>},
                  {n:4, t:'Earn Your Full Fee', d:'Accept, teach, get paid. Only 50% commission on the very first month.', icon:<DollarSign className="w-3.5 h-3.5 text-amber-500"/>},
                ].map(step => (
                  <div key={step.n} className="relative">
                    <span className="absolute -left-12 top-0.5 w-7 h-7 rounded-full bg-emerald-600 text-white text-xs font-black flex items-center justify-center border-4 border-white shadow-sm">{step.n}</span>
                    <h4 className="font-bold text-sm text-zinc-800 flex items-center gap-2">{step.t} {step.icon}</h4>
                    <p className="text-xs text-zinc-500 mt-1">{step.d}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          AI MATCH SIMULATOR — Emerald Teal Section
      ══════════════════════════════════════════════════════════════ */}
      <section id="simulator" className="section-emerald relative overflow-hidden py-20 md:py-28">
        <div className="orb w-72 h-72 bg-emerald-300 top-[-60px] left-[5%] animate-float-a" />
        <div className="orb w-60 h-60 bg-teal-300 bottom-[-40px] right-[10%] animate-float-b" />

        <div className="relative max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-5 text-left">
            <span className="text-[10px] text-emerald-700 font-extrabold uppercase tracking-widest">Interactive Sandbox</span>
            <h2 className="text-3xl md:text-4xl font-black text-zinc-900 leading-tight display-font">
              AI Match<br/>Simulator
            </h2>
            <p className="text-sm text-zinc-600">Pick a subject — watch our ranking engine score the best tutors for that topic in real time.</p>
            <div className="flex flex-wrap gap-2 pt-1">
              {Object.keys(subjectTutors).map(subj => (
                <button key={subj} onClick={() => handleSubjectChange(subj)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    simulatorSubject === subj
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-500/20'
                      : 'bg-white text-zinc-700 border-zinc-200 hover:border-emerald-300 hover:bg-emerald-50'
                  }`}>{subj}</button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl p-6 shadow-2xl shadow-emerald-900/10 border border-emerald-100">
              <div className="flex justify-between items-center pb-4 border-b border-zinc-100 mb-4">
                <div>
                  <span className="text-[9px] text-zinc-400 font-extrabold uppercase tracking-wider block">{BRAND_CONFIG.appName} AI Output</span>
                  <h3 className="font-black text-zinc-900 text-base">Tutor Match Card</h3>
                </div>
                <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-xs font-bold text-emerald-800">
                    {isMatching ? 'Calculating...' : `${matchedTutor.matchScore}% Match`}
                  </span>
                </div>
              </div>
              {isMatching ? (
                <div className="py-14 flex flex-col items-center gap-3">
                  <div className="w-10 h-10 border-4 border-zinc-100 border-t-emerald-600 rounded-full animate-spin" />
                  <p className="text-xs text-zinc-500 font-semibold uppercase tracking-wider animate-pulse-slow">Scanning & Ranking Tutors…</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-5 animate-fade-in">
                  {[
                    {l:'Name', v: matchedTutor.name, bold:true},
                    {l:'Expertise', v:`${simulatorSubject} Specialist`, color:'text-indigo-600'},
                    {l:'Credentials', v: matchedTutor.qualification},
                    {l:'Experience', v: matchedTutor.experience},
                    {l:'Base Rate', v: matchedTutor.fees},
                    {l:'Rating', v:`${matchedTutor.rating} ⭐`, color:'text-amber-600'},
                    {l:'Service Zone', v: matchedTutor.locations, icon:<MapPin className="w-3 h-3 text-zinc-400 inline mr-1"/>},
                  ].map(f => (
                    <div key={f.l}>
                      <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider block">{f.l}</span>
                      <span className={`text-xs font-bold ${f.color || 'text-zinc-800'} ${f.bold ? 'text-sm' : ''}`}>
                        {f.icon}{f.v}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-5 pt-4 border-t border-zinc-100 flex items-center justify-between">
                <span className="text-[10px] text-zinc-400">*Availability varies by zone. Demo can be online or in-person.</span>
                <button onClick={() => handleLandingLoginClick('Super Admin')} disabled={isMatching}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer disabled:opacity-50">
                  Book Demo <ArrowRight className="w-3.5 h-3.5"/>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          TUTOR PROFESSIONAL LANDING + TESTIMONIALS — Slate Dark
      ══════════════════════════════════════════════════════════════ */}
      <section className="section-slate relative overflow-hidden py-20 md:py-28">
        <div className="orb w-80 h-80 bg-indigo-600 top-[-60px] left-[20%] animate-float-b opacity-25" />
        <div className="orb w-60 h-60 bg-emerald-600 bottom-[5%] right-[10%] animate-float-a opacity-20" />

        <div className="relative max-w-7xl mx-auto px-6 space-y-14">
          {/* Header */}
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-widest">Educator Professional Platform</span>
            <h2 className="text-3xl md:text-4xl font-black text-white leading-tight display-font">
              The Smarter Way to <span className="text-shimmer">Build Your Teaching Career</span>
            </h2>
            <p className="text-sm text-zinc-400">Join 2,400+ verified educators already earning through {BRAND_CONFIG.appName}'s verified placement network.</p>
          </div>

          {/* Benefit cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {icon:<Target className="w-5 h-5 text-indigo-400"/>, t:'AI-Matched Clients', d:'Get connected with students who match your subject expertise and teaching location automatically.', bg:'bg-indigo-950/50 border-indigo-800/40'},
              {icon:<TrendingUp className="w-5 h-5 text-emerald-400"/>, t:'Track Earnings Live', d:'Every placement, commission, and student session logged in your personal dashboard with real-time analytics.', bg:'bg-emerald-950/50 border-emerald-800/40'},
              {icon:<Award className="w-5 h-5 text-amber-400"/>, t:'Build Verified Profile', d:'Showcase credentials, subject depth, student success stories — fully backed by our document audit system.', bg:'bg-amber-950/50 border-amber-800/40'},
            ].map(b => (
              <div key={b.t} className={`p-6 rounded-2xl border space-y-3 ${b.bg} testimonial-card`}>
                <div className="w-10 h-10 rounded-xl bg-zinc-800/60 flex items-center justify-center">{b.icon}</div>
                <h3 className="font-extrabold text-white text-sm">{b.t}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{b.d}</p>
              </div>
            ))}
          </div>

          {/* Testimonials */}
          <div>
            <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest text-center mb-6">What our Educators Say</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {name:'Neha Singhal', role:'Physics · B.Tech IIT Roorkee', q:'"I was placed with 3 Class 12 students within the first week. The platform handles everything — I just teach."', rating:5, loc:'Sector 50, Noida'},
                {name:'Dr. Vivek Varma', role:'Chemistry · Ph.D DU', q:'"Finally a platform that values credentials. My verified profile gets parents who are serious about quality."', rating:5, loc:'Online — Pan India'},
                {name:'Priyanka Sen', role:'English Literature · JNU', q:'"The AI matched me with a family 800m from my home. I\'ve been teaching their twins for 14 months."', rating:5, loc:'Indirapuram'},
              ].map(t => (
                <div key={t.name} className="testimonial-card rounded-2xl p-5 space-y-4">
                  <div className="flex gap-0.5">
                    {Array(t.rating).fill(0).map((_,i) => <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400"/>)}
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed italic">"{t.q.replace(/^"|"$/g,'')}"</p>
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-[10px] font-black">{t.name[0]}</div>
                    <div>
                      <span className="text-xs font-bold text-white block">{t.name}</span>
                      <span className="text-[9px] text-zinc-500 block">{t.role} · {t.loc}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="text-center">
            <button onClick={() => handleLandingLoginClick('Teacher')}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-extrabold text-sm transition-all shadow-xl shadow-emerald-900/30 cursor-pointer">
              <Users2 className="w-4 h-4"/>
              Join Our Educator Network — Apply Now
              <ArrowRight className="w-4 h-4"/>
            </button>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          JOB BOARD — Area-wise with Badges — White Section
      ══════════════════════════════════════════════════════════════ */}
      <section id="jobs" className="bg-gradient-to-b from-zinc-50/40 via-white to-zinc-50/40 border-t border-zinc-100 py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-5">
            <div className="space-y-2">
              <span className="text-[10px] text-rose-600 font-extrabold uppercase tracking-widest">Live Tutor Job Board</span>
              <h2 className="text-3xl md:text-4xl font-black text-zinc-900 display-font">Open Vacancies Near You</h2>
              <p className="text-sm text-zinc-500">Zone-filtered, badge-highlighted tutoring requirements from verified NCR families.</p>
            </div>
            <button onClick={() => handleLandingLoginClick('Teacher')}
              className="shrink-0 px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer">
              View All 240+ Jobs <ChevronRight className="w-4 h-4"/>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {id:'JOB-1101', subject:'IIT-JEE Mathematics', grade:'Class 11–12', zone:'Sector 62, Noida', budget:'₹1,200–1,800/hr', mode:'Home Tuition', badges:['hot','urgent'], institution:''},
              {id:'JOB-1102', subject:'CBSE Science (PCB)', grade:'Class 9–10', zone:'Indirapuram', budget:'₹700–1,000/hr', mode:'Home + Online', badges:['new'], institution:''},
              {id:'JOB-1103', subject:'English Communication', grade:'Class 6–8', zone:'Vaishali, Ghaziabad', budget:'₹500–700/hr', mode:'Online Preferred', badges:['new'], institution:''},
              {id:'JOB-1104', subject:'Computer Science (Python)', grade:'Class 11 · CS Elective', zone:'Sector 50, Noida', budget:'₹900–1,200/hr', mode:'Online', badges:['urgent'], institution:''},
              {id:'JOB-1105', subject:'NEET Biology + Chemistry', grade:'Dropper / Class 12', zone:'Rajnagar, Ghaziabad', budget:'₹1,500–2,000/hr', mode:'Home Tuition', badges:['hot','urgent'], institution:''},
              {id:'JOB-1106', subject:'SSC-CGL Maths & Reasoning', grade:'Post-Grad Aspirant', zone:'Noida Extn. / Greater Noida', budget:'₹600–900/hr', mode:'Online Batch', badges:['new'], institution:'Coaching Centre'},
            ].map(job => (
              <div key={job.id} className="job-card p-5 rounded-2xl border border-zinc-200 hover:border-indigo-200 bg-white space-y-3.5"
                onClick={() => showToast(`Viewing ${job.subject} — ${job.zone}. Login as Tutor to apply.`, 'info')}>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">{job.id}</span>
                  <div className="flex gap-1.5 flex-wrap justify-end">
                    {job.badges.includes('hot') && <span className="badge-hot">🔥 Hot</span>}
                    {job.badges.includes('new') && <span className="badge-new">New</span>}
                    {job.badges.includes('urgent') && <span className="badge-urgent">Urgent</span>}
                  </div>
                </div>
                <div>
                  <h3 className="font-extrabold text-zinc-900 text-sm leading-snug">{job.subject}</h3>
                  <span className="text-[10px] text-zinc-500">{job.grade}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span className="badge-zone"><MapPin className="w-2.5 h-2.5 inline mr-1"/>{job.zone}</span>
                  {job.institution && <span className="badge-zone"><Building2 className="w-2.5 h-2.5 inline mr-1"/>{job.institution}</span>}
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-zinc-100">
                  <div>
                    <span className="text-[9px] text-zinc-400 font-bold uppercase block">Budget</span>
                    <span className="text-sm font-extrabold text-indigo-700">{job.budget}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] text-zinc-400 font-bold uppercase block">Mode</span>
                    <span className="text-xs font-bold text-zinc-700">{job.mode}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          COACHING CENTRE REDIRECT CHANNEL — Saffron Section
      ══════════════════════════════════════════════════════════════ */}
      <section className="section-saffron relative overflow-hidden py-16 md:py-24">
        <div className="orb w-72 h-72 bg-amber-300 top-[-50px] right-[10%] animate-float-a opacity-50" />
        <div className="orb w-56 h-56 bg-orange-300 bottom-[-40px] left-[5%] animate-float-b opacity-40" />

        <div className="relative max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5 text-left">
            <span className="text-[10px] text-amber-700 font-extrabold uppercase tracking-widest">Budget-Triggered Redirect Channel</span>
            <h2 className="text-3xl md:text-4xl font-black text-zinc-900 display-font">
              Budget Too Low for <br/>Home Tuition?
            </h2>
            <p className="text-sm text-zinc-700 leading-relaxed">
              If a guardian's budget is below <strong>₹3,500/month</strong>, our system automatically surfaces nearby <strong>coaching centre options</strong> — so no family is left behind.
            </p>
            <div className="space-y-3">
              {[
                {l:'Auto-detected on form submit', d:'Budget field triggers smart redirect logic'},
                {l:'Area-based centre suggestions', d:'Top-rated coaching centres in your zone'},
                {l:'Transparent fee display', d:'Batch fees, timings, subjects visible upfront'},
                {l:'Seamless warm handoff', d:'Centre contacted by our team on your behalf'},
              ].map(i => (
                <div key={i.l} className="flex items-start gap-3 p-3 rounded-xl border border-amber-200/60 bg-white/60">
                  <div className="w-5 h-5 rounded-full bg-amber-500 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-zinc-800 block">{i.l}</span>
                    <span className="text-[10px] text-zinc-500">{i.d}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-amber-200 p-6 shadow-xl space-y-5">
              <h3 className="font-extrabold text-zinc-900 text-base">Budget Advisor — Quick Check</h3>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-extrabold text-zinc-500 uppercase tracking-wider block">Your Monthly Budget</label>
                  <input type="number" min="500" max="20000" defaultValue="3000" placeholder="₹ per month"
                    className="w-full px-4 py-3 rounded-xl border border-zinc-200 text-sm font-bold text-zinc-800 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-extrabold text-zinc-500 uppercase tracking-wider block">Your Zone</label>
                  <select className="w-full px-4 py-3 rounded-xl border border-zinc-200 text-sm font-bold text-zinc-800 bg-white outline-none focus:border-amber-400 transition-all">
                    {['Sector 62, Noida','Sector 50, Noida','Indirapuram','Vaishali','Rajnagar Extension','Greater Noida'].map(z => <option key={z}>{z}</option>)}
                  </select>
                </div>
              </div>
              <button onClick={() => showToast("3 coaching centres found near you! Check your messages for details and fee structures.", "success")}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-extrabold text-sm transition-all shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 cursor-pointer">
                <Building2 className="w-4 h-4"/>
                Find Coaching Centres Near Me
              </button>
              <p className="text-[10px] text-zinc-500 text-center">Budgets ≥₹4,000/month automatically redirect to home tuition matching.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          PHILOSOPHY — Core Principles — Light Warm
      ══════════════════════════════════════════════════════════════ */}
      <section id="values" className="bg-gradient-to-b from-amber-50/20 via-white to-zinc-50/40 border-t border-zinc-100 py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          <div className="lg:col-span-5 flex justify-center lg:order-last">
            <div className="relative">
              <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-3xl bg-amber-100" />
              <div className="relative p-2 rounded-3xl border border-amber-200 bg-amber-50 shadow-xl max-w-xs w-full">
                <img src="/tagline_illustration.png" alt="Philosophy Illustration" className="rounded-2xl w-full h-auto object-cover border border-amber-100" />
              </div>
            </div>
          </div>
          <div className="lg:col-span-7 space-y-8 text-left">
            <div className="space-y-2">
              <span className="text-[10px] text-amber-600 font-extrabold uppercase tracking-widest">Our Principles</span>
              <h2 className="text-3xl md:text-4xl font-black text-zinc-900 leading-tight display-font">
                Our Core Philosophy
              </h2>
              <p className="text-sm text-zinc-500">Beyond syllabus scores — we build complete human beings.</p>
            </div>
            <div className="space-y-5">
              {[
                {icon:<BookOpen className="w-5 h-5"/>, title:'Academic Excellence', color:'bg-indigo-50 border-indigo-100 text-indigo-700', desc:'Mastery of concepts, exam preparation, and critical thinking — delivered by subject specialists verified at every tier.'},
                {icon:<ShieldCheck className="w-5 h-5"/>, title:'Character Development', color:'bg-emerald-50 border-emerald-100 text-emerald-700', desc:'Respectfulness, discipline, and constructive habits. Our tutors model decorum in every interaction.'},
                {icon:<Award className="w-5 h-5"/>, title:'Professional Integrity', color:'bg-amber-50 border-amber-100 text-amber-700', desc:'Gratitude, integrity, and professional responsibility form the bedrock of how we select and train every educator on the platform.'},
              ].map(p => (
                <div key={p.title} className="flex gap-4 items-start">
                  <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center font-black shrink-0 ${p.color}`}>{p.icon}</div>
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-sm text-zinc-800">{p.title}</h3>
                    <p className="text-xs text-zinc-500 leading-relaxed">{p.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          CONTACT US — Dark Warm Charcoal Section
      ══════════════════════════════════════════════════════════════ */}
      <section id="contact" className="section-warm relative overflow-hidden py-20 md:py-28">
        <div className="orb w-72 h-72 bg-amber-700 bottom-[-60px] left-[5%] animate-float-b opacity-20" />
        <div className="orb w-60 h-60 bg-indigo-700 top-[-40px] right-[10%] animate-float-a opacity-20" />

        <div className="relative max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Info */}
          <div className="lg:col-span-5 space-y-6 text-left">
            <div className="space-y-2">
              <span className="text-[10px] text-amber-400 font-extrabold uppercase tracking-widest">Admissions & Support</span>
              <h2 className="text-3xl md:text-4xl font-black text-white leading-tight display-font">Get in Touch</h2>
              <p className="text-sm text-zinc-400">Whether you're a parent seeking tuition or an educator ready to teach — we're here.</p>
            </div>
            <div className="space-y-4">
              {[
                {icon:<Phone className="w-4 h-4 text-amber-400"/>, l:'Admissions Helpline', v:'+91 800-TUITION (884-8466)'},
                {icon:<Mail className="w-4 h-4 text-indigo-400"/>, l:'Official Email', v:'admissions@' + BRAND_CONFIG.domain},
                {icon:<MapPin className="w-4 h-4 text-emerald-400"/>, l:'Headquarters', v:'Level 4, Tech Plaza, Sector 62, Noida, UP'},
              ].map(c => (
                <div key={c.l} className="flex items-center gap-3.5 p-3.5 rounded-xl bg-zinc-800/50 border border-zinc-700/50">
                  <div className="w-9 h-9 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0">{c.icon}</div>
                  <div>
                    <span className="text-[9px] text-zinc-500 font-bold uppercase block">{c.l}</span>
                    <span className="text-xs font-bold text-zinc-200 block mt-0.5">{c.v}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-7">
            <div className="glass-card-dark rounded-3xl p-6 md:p-8">
              {formSubmitted ? (
                <div className="py-14 flex flex-col items-center text-center space-y-4 animate-fade-in-scale">
                  <div className="w-16 h-16 rounded-full bg-emerald-900/50 border border-emerald-500/30 flex items-center justify-center">
                    <Check className="w-8 h-8 text-emerald-400"/>
                  </div>
                  <div className="space-y-4 w-full">
                    <div className="space-y-1">
                      <h3 className="text-base font-black text-white">Enquiry Logged Successfully!</h3>
                      <p className="text-xs text-zinc-400 max-w-sm mx-auto">Our counselor will contact you within 15 minutes. Welcome to {BRAND_CONFIG.appName}.</p>
                    </div>
                    <div className="pt-2 flex flex-wrap justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          const msg = `*New Tuition Enquiry* 📚\n\n*Name:* ${contactForm.name}\n*Role:* ${contactForm.role}\n*Phone:* ${contactForm.phone}\n*Subject:* ${contactForm.subject || 'N/A'}\n*Message:* ${contactForm.message}`;
                          navigator.clipboard.writeText(msg);
                          showToast("Copied details to clipboard!", "success");
                        }}
                        className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold transition-all border border-zinc-700/60 flex items-center justify-center gap-1.5 cursor-pointer w-full max-w-xs"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Copy Details
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      {l:"Full Name", ph:"Rahul Gupta", type:"text", key:"name", req:true},
                      {l:"Contact Number", ph:"+91 98765 43210", type:"tel", key:"phone", req:true},
                      {l:"Email Address", ph:"rahul@mail.com", type:"email", key:"email"},
                      {l:"Subject / Course", ph:"Class 12 Physics, JEE", type:"text", key:"subject"},
                    ].map(f => (
                      <div key={f.key} className="space-y-1">
                        <label className="text-[9px] text-zinc-400 font-extrabold uppercase tracking-wider block">{f.l}{f.req && <span className="text-rose-400 ml-0.5">*</span>}</label>
                        <input type={f.type} required={f.req} placeholder={f.ph} value={contactForm[f.key]}
                          onChange={e => setContactForm({...contactForm, [f.key]: e.target.value})}
                          className="w-full px-3 py-2.5 rounded-xl border border-zinc-600/60 bg-zinc-800/60 text-white placeholder-zinc-500 text-xs outline-none focus:border-indigo-500 transition-colors" />
                      </div>
                    ))}
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] text-zinc-400 font-extrabold uppercase tracking-wider block">Role</label>
                    <select value={contactForm.role} onChange={e => setContactForm({...contactForm, role: e.target.value})}
                      className="w-full px-3 py-2.5 rounded-xl border border-zinc-600/60 bg-zinc-800/60 text-white text-xs outline-none focus:border-indigo-500 transition-colors">
                      <option value="Parent">Parent / Student</option>
                      <option value="Tutor">Educator / Tutor</option>
                      <option value="School">Institutional Partner</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] text-zinc-400 font-extrabold uppercase tracking-wider block">Message / Detailed Requirement<span className="text-rose-400 ml-0.5">*</span></label>
                    <textarea required rows={3} placeholder="Class level, frequency, specific topics, or your teaching background..." value={contactForm.message}
                      onChange={e => setContactForm({...contactForm, message: e.target.value})}
                      className="w-full px-3 py-2.5 rounded-xl border border-zinc-600/60 bg-zinc-800/60 text-white placeholder-zinc-500 text-xs outline-none focus:border-indigo-500 transition-colors resize-none" />
                  </div>
                  <button type="submit"
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer">
                    <Send className="w-4 h-4"/>
                    Submit Admissions Inquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          FOOTER
      ══════════════════════════════════════════════════════════════ */}
      <footer className="bg-zinc-950 border-t border-zinc-800 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-400 to-indigo-600 flex items-center justify-center text-white font-black text-xs">{BRAND_CONFIG.appShortName}</div>
            <span className="text-zinc-400 font-bold text-xs">{BRAND_CONFIG.appName} Technologies Inc.</span>
          </div>
          <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest text-center">
            {BRAND_CONFIG.copyright}
          </p>
          <div className="flex gap-4">
            {['Privacy','Terms','Support'].map(l => <a key={l} href="#" className="text-[10px] text-zinc-600 hover:text-zinc-400 font-bold transition-colors">{l}</a>)}
          </div>
        </div>
      </footer>
    </div>
  );
}
function LoginPage() {
  const { role, setRole, isLoggedIn, setIsLoggedIn, showToast } = useContext(AppContext);
  const navigate = useNavigate();
  
  const [email, setEmail] = useState(role === 'Teacher' ? 'aarav.sharma@' + BRAND_CONFIG.domain : 'admin@' + BRAND_CONFIG.domain);
  const [password, setPassword] = useState('••••••••');

  useEffect(() => {
    if (isLoggedIn) {
      if (role === 'Teacher') {
        navigate('/marketplace', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [isLoggedIn, role, navigate]);

  useEffect(() => {
    if (role === 'Teacher') {
      setEmail('aarav.sharma@' + BRAND_CONFIG.domain);
    } else {
      setEmail('admin@' + BRAND_CONFIG.domain);
    }
  }, [role]);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setIsLoggedIn(true);
    localStorage.setItem(`${STORAGE_PREFIX}_logged_in`, 'true');
    showToast("Session booted successfully!", "success");
    if (role === 'Teacher') {
      navigate('/marketplace');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col justify-center items-center font-sans bg-dots select-none">
      {/* Brand */}
      <div className="flex items-center gap-2 mb-6 text-left">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-emerald-500 to-indigo-600 flex items-center justify-center text-white font-extrabold text-sm">
          {BRAND_CONFIG.appShortName}
        </div>
        <span className="text-white font-extrabold text-base tracking-tight">{BRAND_CONFIG.appName}</span>
      </div>

      {/* Form Container */}
      <div className="w-full max-w-sm p-6 rounded-2xl bg-zinc-900/50 border border-zinc-900 shadow-2xl space-y-5 backdrop-blur-md">
        <div className="space-y-1 text-left">
          <h2 className="font-black text-white text-base tracking-tight">Access Secure Dashboard</h2>
          <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">{BRAND_CONFIG.appName} Single Sign-on</p>
        </div>

        <form onSubmit={handleLoginSubmit} className="space-y-4 text-left">
          <div className="space-y-1">
            <label className="text-[9px] font-extrabold text-zinc-400 uppercase tracking-wider block">Identity Email</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-zinc-800 rounded-lg bg-zinc-950 text-white outline-none focus:border-indigo-500" 
            />
          </div>
          
          <div className="space-y-1">
            <label className="text-[9px] font-extrabold text-zinc-400 uppercase tracking-wider block">Security Token</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-zinc-800 rounded-lg bg-zinc-950 text-white outline-none focus:border-indigo-500" 
            />
          </div>

          {/* Quick role feedback */}
          <div className="p-3 bg-zinc-950 border border-zinc-850 rounded-lg text-[10px] text-zinc-500 space-y-1">
            <span className="font-bold text-zinc-400 uppercase tracking-wide block">Authentication Context</span>
            <div>Selected Role Profile: <span className="font-bold text-emerald-400">{role}</span></div>
            <div>Scopes: Full CRUD access, Matching engine, LEDGER access.</div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all shadow"
          >
            Sign In and Boot Session
          </button>
        </form>

        <button 
          onClick={() => navigate('/')}
          className="text-[10px] font-bold text-zinc-500 hover:text-zinc-300 transition-colors mx-auto block"
        >
          ← Back to Landing Page
        </button>
      </div>
    </div>
  );
}

function AppLayout({ 
  commandCenterOpen, 
  setCommandCenterOpen, 
  showCreateModal, 
  setShowCreateModal, 
  showDemoModal, 
  setShowDemoModal, 
  selectedDemoEnquiry, 
  setSelectedDemoEnquiry 
}) {
  const { isLoggedIn, toasts, removeToast, showToast } = useContext(AppContext);
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-50 dark:bg-zinc-950 font-sans transition-colors duration-200">
      {/* Premium Sidebar */}
      <Sidebar />

      {/* Main Work Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-white dark:bg-zinc-950">
        {/* Header toolbar */}
        <Header onOpenCommandCenter={() => setCommandCenterOpen(true)} />

        {/* Dynamic page viewport */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-50/40 dark:bg-zinc-900/10">
          <div className="max-w-7xl mx-auto space-y-6">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Overlay Command Center */}
      <CommandCenter 
        isOpen={commandCenterOpen} 
        onClose={() => setCommandCenterOpen(false)} 
        onAddEnquiryClick={() => setShowCreateModal(true)}
        onScheduleDemoClick={() => {
          showToast("To schedule a demo, search for an enquiry in the 'Enquiries CRM' and select a matching tutor.", "info");
        }}
      />

      {/* Global Toast Notifications (Bottom Right) */}
      <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
        {toasts.map(toast => (
          <div 
            key={toast.id}
            className={`pointer-events-auto p-4 rounded-xl border shadow-xl flex items-start gap-3 animate-slide-in-right text-left backdrop-blur-md transition-all duration-300 ${
              toast.type === 'error' 
                ? 'bg-rose-500/10 border-rose-500/25 text-rose-600 dark:text-rose-400 dark:bg-rose-950/70' 
                : toast.type === 'warning'
                ? 'bg-amber-500/10 border-amber-500/25 text-amber-600 dark:text-amber-400 dark:bg-amber-950/60'
                : toast.type === 'info'
                ? 'bg-indigo-500/10 border-indigo-500/25 text-indigo-650 dark:text-indigo-400 dark:bg-indigo-950/60'
                : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-600 dark:text-emerald-400 dark:bg-emerald-950/70'
            }`}
          >
            <div className="shrink-0 mt-0.5">
              {toast.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-500" />
              ) : toast.type === 'warning' ? (
                <AlertCircle className="w-4 h-4 text-amber-500" />
              ) : toast.type === 'info' ? (
                <Sparkles className="w-4 h-4 text-indigo-500" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              )}
            </div>
            <div className="flex-1 text-xs font-semibold leading-normal whitespace-pre-line text-zinc-900 dark:text-zinc-100">
              {toast.message}
            </div>
            <button 
              onClick={() => removeToast(toast.id)}
              className="text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-200 transition-colors shrink-0 cursor-pointer p-0.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function MainApp() {
  const [commandCenterOpen, setCommandCenterOpen] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [selectedDemoEnquiry, setSelectedDemoEnquiry] = useState(null);

  // Toggle Command Center on Cmd/Ctrl + K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandCenterOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        
        <Route element={
          <AppLayout 
            commandCenterOpen={commandCenterOpen}
            setCommandCenterOpen={setCommandCenterOpen}
            showCreateModal={showCreateModal}
            setShowCreateModal={setShowCreateModal}
            showDemoModal={showDemoModal}
            setShowDemoModal={setShowDemoModal}
            selectedDemoEnquiry={selectedDemoEnquiry}
            setSelectedDemoEnquiry={setSelectedDemoEnquiry}
          />
        }>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/analytics" element={<Dashboard />} />
          <Route path="/enquiries" element={
            <EnquiryManager 
              showCreateModal={showCreateModal} 
              setShowCreateModal={setShowCreateModal}
              showDemoModal={showDemoModal}
              setShowDemoModal={setShowDemoModal}
              selectedDemoEnquiry={selectedDemoEnquiry}
              setSelectedDemoEnquiry={setSelectedDemoEnquiry}
            />
          } />
          <Route path="/enquiries/:id" element={<EnquiryDetailView />} />
          <Route path="/teachers" element={<TeacherManager />} />
          <Route path="/teachers/:id" element={<TeacherProfileView />} />
          <Route path="/marketplace" element={<TeacherManager />} />
          <Route path="/demos" element={<DemoManager />} />
          <Route path="/students" element={<StudentManager />} />
          <Route path="/students/:id" element={<StudentProfileView />} />
          <Route path="/revenue" element={<RevenueManager />} />
          <Route path="/comms" element={<CommunicationCenter />} />
          <Route path="/documents" element={<TeacherManager />} />
          <Route path="/activities" element={<ActivityHistory />} />
          <Route path="/permissions" element={<RolePermissions />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}
