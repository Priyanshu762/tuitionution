import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { LineChart, BarChart, FunnelChart, GaugeChart, HeatmapChart } from '../components/VisualCharts';
import { Badge } from '../components/Common';
import { 
  Users2, UserCheck, PhoneCall, TrendingUp, Activity, CheckSquare, Sparkles, BookOpen, 
  DollarSign
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { enquiries, teachers, students, demos, revenueRecords, activities } = useContext(AppContext);
  const navigate = useNavigate();

  // Compute Core Metrics
  const totalEnquiries = enquiries.length;
  const activeStudents = students.length;
  const activeTeachers = teachers.filter(t => t.status === 'Approved').length;
  
  // Calculate Revenue Metrics
  const totalRevenueCollected = revenueRecords.reduce((acc, curr) => acc + curr.commissionCollected, 0);
  const monthlyRevenueAvg = Math.round(totalRevenueCollected / 3); // Seeded for ~3 months
  const pendingDemos = demos.filter(d => d.status === 'Scheduled').length;
  
  // Ratios
  const acceptedEnqs = enquiries.filter(e => e.status === 'Accepted').length;
  const completedDemos = demos.filter(d => d.status === 'Completed').length;
  const conversionRate = totalEnquiries > 0 ? Math.round((acceptedEnqs / totalEnquiries) * 100) : 0;
  const avgDemoSuccessRate = completedDemos > 0 
    ? Math.round((demos.filter(d => d.status === 'Completed' && d.notes.includes('Accepted')).length / completedDemos) * 100)
    : 82; // default realistic baseline

  // Recent enquiries list (top 5)
  const recentEnquiries = enquiries.slice(0, 5);

  // Recent activity audit feed (top 6)
  const recentActivityLogs = activities.slice(0, 6);

  // 1. Line Chart Data (Commission Revenue Monthly trends)
  const revenueTrendData = [
    { label: "March 2026", value: Math.round(totalRevenueCollected * 0.25) },
    { label: "April 2026", value: Math.round(totalRevenueCollected * 0.32) },
    { label: "May 2026", value: Math.round(totalRevenueCollected * 0.43) },
    { label: "June 2026 (MTD)", value: Math.round(totalRevenueCollected * 0.52) }
  ];

  // 2. Bar Chart Data (Subject Demands)
  const subjectDemandCounts = {};
  enquiries.forEach(e => {
    subjectDemandCounts[e.subject] = (subjectDemandCounts[e.subject] || 0) + 1;
  });
  const subjectDemandData = Object.entries(subjectDemandCounts)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  // 3. Funnel Chart Data (Lead Funnel)
  const contactedCount = enquiries.filter(e => e.status !== 'New').length;
  const demoScheduledCount = enquiries.filter(e => ['Demo Scheduled', 'Demo Completed', 'Accepted', 'Rejected'].includes(e.status)).length;
  const demoCompletedCount = enquiries.filter(e => ['Demo Completed', 'Accepted', 'Rejected'].includes(e.status)).length;
  const leadFunnelData = [
    { label: "Total Leads / Enquiries", value: totalEnquiries },
    { label: "Contacted & Screened", value: contactedCount },
    { label: "Demo Classes Scheduled", value: demoScheduledCount },
    { label: "Demos Completed", value: demoCompletedCount },
    { label: "Accepted Placements", value: acceptedEnqs }
  ];

  // 4. Heatmap Location Hotspots
  const locationHotspots = [
    { label: "Koramangala", value: enquiries.filter(e => e.location === 'Koramangala').length },
    { label: "HSR Layout", value: enquiries.filter(e => e.location === 'HSR Layout').length },
    { label: "Indiranagar", value: enquiries.filter(e => e.location === 'Indiranagar').length },
    { label: "Whitefield", value: enquiries.filter(e => e.location === 'Whitefield').length },
    { label: "Jayanagar", value: enquiries.filter(e => e.location === 'Jayanagar').length },
    { label: "Online Placements", value: enquiries.filter(e => e.location === 'Online').length }
  ];

  // Top Teachers list (highest rated)
  const topTeachersList = [...teachers]
    .sort((a, b) => b.rating - a.rating || b.performance.revenueGenerated - a.performance.revenueGenerated)
    .slice(0, 5);

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      
      {/* Page Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
            Super Admin Dashboard
          </h1>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">Real-time operational CRM stats and performance analytics.</p>
        </div>
        
        {/* Quick Date Indicator */}
        <div className="px-3.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 text-[10px] text-zinc-500 font-bold uppercase tracking-wider flex items-center gap-2">
          <Activity className="h-3.5 w-3.5 text-emerald-500 animate-pulse-slow" />
          <span>System Status: Fully Operational</span>
        </div>
      </div>

      {/* 4x2 Metric Counter Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1 */}
        <div className="p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 flex flex-col justify-between hover:shadow-sm transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block">Total Enquiries</span>
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-500">
              <PhoneCall className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white block">{totalEnquiries}</span>
            <span className="text-[10px] text-zinc-400 font-medium flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3 text-emerald-500" />
              <span className="text-emerald-500 font-bold">+18%</span> from last month
            </span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 flex flex-col justify-between hover:shadow-sm transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block">Active Students</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500">
              <Users2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white block">{activeStudents}</span>
            <span className="text-[10px] text-zinc-400 font-medium flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3 text-emerald-500" />
              <span className="text-emerald-500 font-bold">+24</span> new enrollments
            </span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 flex flex-col justify-between hover:shadow-sm transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block">Approved Tutors</span>
            <div className="p-1.5 rounded-lg bg-teal-500/10 text-teal-500">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white block">{activeTeachers}</span>
            <span className="text-[10px] text-zinc-400 font-medium flex items-center gap-1 mt-1">
              <span className="text-emerald-500 font-bold">12</span> pending credentials check
            </span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 flex flex-col justify-between hover:shadow-sm transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block">Commission Revenue</span>
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white block">₹{totalRevenueCollected.toLocaleString()}</span>
            <span className="text-[10px] text-zinc-400 font-medium flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3 text-emerald-500" />
              <span className="text-emerald-500 font-bold">50% cut</span> from first month fee
            </span>
          </div>
        </div>

      </div>

      {/* 2-Column Analytics Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Revenue Chart & Subject Bar Chart */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Revenue Chart Box */}
          <div className="p-5 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block">Revenue Analytics</span>
                <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mt-0.5">Monthly Commission Inflow</h3>
              </div>
              <span className="text-xs font-bold text-emerald-500">₹{monthlyRevenueAvg.toLocaleString()}/mo avg</span>
            </div>
            <div className="mt-4">
              <LineChart data={revenueTrendData} height={200} color="#10b981" />
            </div>
          </div>

          {/* Subject Demand & Heatmap Grids */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Subject Demands Bar Chart */}
            <div className="p-5 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950">
              <span className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block mb-1">Subject Demands</span>
              <h3 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-4">Top Requested Subject Categories</h3>
              <BarChart data={subjectDemandData} height={180} color="#6366f1" />
            </div>

            {/* Location Hotspots */}
            <div className="p-5 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950">
              <span className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block mb-1">Geographic Density</span>
              <h3 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-4">Placements by Location Hotspots</h3>
              <HeatmapChart data={locationHotspots} />
            </div>

          </div>

        </div>

        {/* Right Side: Funnel Chart, Gauge Success, and Activity log */}
        <div className="space-y-6">
          
          {/* Conversion Metrics Box */}
          <div className="p-5 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 flex flex-col md:flex-row lg:flex-col justify-between items-center gap-4">
            {/* Conversion Funnel */}
            <div className="w-full">
              <span className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block mb-1">Lead Funnel</span>
              <h3 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-3">Enquiry Stage Conversion</h3>
              <FunnelChart data={leadFunnelData} />
            </div>
            
            {/* Gauge */}
            <div className="border-t lg:border-t border-zinc-200/40 dark:border-zinc-900 w-full pt-4 flex flex-col items-center">
              <span className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block self-start mb-1">Demo Success</span>
              <h3 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 self-start">Tutor Acceptance Percentage</h3>
              <GaugeChart value={avgDemoSuccessRate} />
            </div>
          </div>

          {/* Audit Logs Sidebar */}
          <div className="p-5 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950">
            <span className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block mb-1">Today's Audits</span>
            <h3 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-4 flex items-center justify-between">
              <span>Operational Feed</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-slow"></span>
            </h3>
            <div className="space-y-4">
              {recentActivityLogs.map(log => (
                <div key={log.id} className="text-xs flex items-start gap-2.5 pb-3 border-b border-zinc-100 dark:border-zinc-900/60 last:border-b-0 last:pb-0">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0"></div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">
                      {log.type} • {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <p className="text-zinc-600 dark:text-zinc-400 text-[11px] leading-snug mt-0.5">{log.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Top Performing Tutors & Latest Enquiries List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Top Tutors Table */}
        <div className="lg:col-span-2 p-5 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 overflow-hidden">
          <span className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block mb-1">Top Performers</span>
          <h3 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-4">Highly Rated Approved Tutors</h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs text-left">
              <thead>
                <tr className="border-b border-zinc-250 dark:border-zinc-900 text-zinc-400 font-extrabold uppercase text-[9px] tracking-wider">
                  <th className="pb-3 pr-2">Tutor Name</th>
                  <th className="pb-3 px-2">Subjects</th>
                  <th className="pb-3 px-2">Rating</th>
                  <th className="pb-3 px-2">Demo Success</th>
                  <th className="pb-3 pl-2 text-right">Commission Generated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900 text-zinc-700 dark:text-zinc-300">
                {topTeachersList.map(t => (
                  <tr key={t.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20 transition-colors">
                    <td className="py-2.5 pr-2 font-bold">
                      <span 
                        onClick={() => navigate('/teachers/' + t.id)}
                        className="text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        {t.name}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 text-zinc-500 dark:text-zinc-450">{t.subjects.join(', ')}</td>
                    <td className="py-2.5 px-2">
                      <span className="inline-flex items-center text-amber-500 font-extrabold gap-0.5">
                        ★ <span className="text-zinc-800 dark:text-zinc-200 font-semibold">{t.rating}</span>
                      </span>
                    </td>
                    <td className="py-2.5 px-2 font-semibold text-emerald-500">{t.performance.acceptanceRate}%</td>
                    <td className="py-2.5 pl-2 text-right font-extrabold text-zinc-900 dark:text-white">₹{t.performance.revenueGenerated.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Latest Incoming Enquiries */}
        <div className="p-5 rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950">
          <span className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block mb-1">Inflow Logs</span>
          <h3 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-4">Latest Registered Enquiries</h3>
          <div className="space-y-3">
            {recentEnquiries.map(enq => (
              <div key={enq.id} className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-100 dark:border-zinc-900">
                <div className="truncate max-w-[65%]">
                  <span className="font-bold text-zinc-900 dark:text-white block truncate text-[11px] leading-tight">{enq.studentName}</span>
                  <span className="text-[9px] text-zinc-400 dark:text-zinc-500 block truncate mt-0.5">{enq.subject} • {enq.classLevel}</span>
                </div>
                <Badge status={enq.status} />
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
