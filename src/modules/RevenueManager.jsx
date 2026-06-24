import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { BRAND_CONFIG } from '../config/branding';
import { 
  DollarSign, FileText, ArrowUpRight, TrendingUp, Download, PieChart, Info 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function RevenueManager() {
  const { 
    revenueRecords, 
    showToast
  } = useContext(AppContext);

  const navigate = useNavigate();

  // Financial Metrics
  const totalCommission = revenueRecords.reduce((acc, curr) => acc + curr.commissionCollected, 0);
  const totalBillingVolume = revenueRecords.reduce((acc, curr) => acc + curr.monthlyFee, 0);
  
  // Pending billing simulations
  const pendingRevenue = Math.round(totalCommission * 0.12);
  const averagePlacementFee = revenueRecords.length > 0 
    ? Math.round(totalBillingVolume / revenueRecords.length) 
    : 6500;

  const handleExport = (format) => {
    showToast(`Successfully generated and exported ${format} file: ${BRAND_CONFIG.appName.toLowerCase()}_revenue_report.${format.toLowerCase()}`, 'success');
  };

  return (
    <div className="space-y-5 pb-12 animate-fade-in text-left">
      
      {/* Module Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-zinc-900 dark:text-white tracking-tight">Commission & Revenue Ledger</h1>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">Verify matching commissions, generate invoices, and audit transactional records.</p>
        </div>

        {/* Export Buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => handleExport('CSV')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-150 dark:hover:bg-zinc-900 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 text-xs font-semibold cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => handleExport('Excel')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-150 dark:hover:bg-zinc-900 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 text-xs font-semibold cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Excel</span>
          </button>
        </div>
      </div>

      {/* Stats Counter Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1 */}
        <div className="p-4 rounded-xl border border-zinc-250 dark:border-zinc-900 bg-white dark:bg-zinc-950">
          <span className="text-[9px] text-zinc-400 uppercase tracking-wider font-extrabold block">Commission Collected</span>
          <span className="text-xl font-black text-emerald-500 mt-1 block">₹{totalCommission.toLocaleString()}</span>
          <span className="text-[10px] text-zinc-400 font-medium flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3 text-emerald-500" />
            <span className="text-emerald-500 font-bold">+12%</span> m-o-m growth
          </span>
        </div>

        {/* Metric 2 */}
        <div className="p-4 rounded-xl border border-zinc-250 dark:border-zinc-900 bg-white dark:bg-zinc-950">
          <span className="text-[9px] text-zinc-400 uppercase tracking-wider font-extrabold block">Pending Commissions</span>
          <span className="text-xl font-black text-amber-500 mt-1 block">₹{pendingRevenue.toLocaleString()}</span>
          <span className="text-[10px] text-zinc-450 mt-1 block">Outbox bank verifications</span>
        </div>

        {/* Metric 3 */}
        <div className="p-4 rounded-xl border border-zinc-250 dark:border-zinc-900 bg-white dark:bg-zinc-950">
          <span className="text-[9px] text-zinc-400 uppercase tracking-wider font-extrabold block">Overall Contract Billing</span>
          <span className="text-xl font-black text-zinc-850 dark:text-zinc-200 mt-1 block">₹{totalBillingVolume.toLocaleString()}</span>
          <span className="text-[10px] text-zinc-450 mt-1 block">Total student budget volume</span>
        </div>

        {/* Metric 4 */}
        <div className="p-4 rounded-xl border border-zinc-250 dark:border-zinc-900 bg-white dark:bg-zinc-950">
          <span className="text-[9px] text-zinc-400 uppercase tracking-wider font-extrabold block">Avg Tuition Budget</span>
          <span className="text-xl font-black text-indigo-500 mt-1 block">₹{averagePlacementFee.toLocaleString()}/mo</span>
          <span className="text-[10px] text-zinc-450 mt-1 block">Average ticket placement size</span>
        </div>

      </div>

      {/* Commission Structure Explanation Card */}
      <div className="p-4 rounded-xl border border-indigo-500/20 bg-indigo-500/5 text-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex gap-3">
          <div className="p-2 bg-indigo-500/10 text-indigo-500 rounded-lg shrink-0">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-extrabold text-indigo-700 dark:text-indigo-400">Commission Rule: 50% of First Month Fee</h4>
            <p className="text-zinc-550 dark:text-zinc-400 mt-0.5 leading-snug">
              When a demo trial completes and the parent accepts the tutor, {BRAND_CONFIG.appName} deducts 50% of the student's first month budget as placement service commission. All subsequent monthly tuition tuition billing cycles are paid in full to the tutor.
            </p>
          </div>
        </div>
        
        {/* Visual calculation box */}
        <div className="px-4 py-2.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-900 font-semibold shrink-0 text-center text-[10px] space-y-1">
          <div className="text-zinc-400">Example Placement: ₹4,000 monthly fee</div>
          <div className="flex gap-4 pt-1 font-bold">
            <span className="text-indigo-500">Platform Comm: ₹2,000 (50%)</span>
            <span className="text-emerald-500">Tutor Receives: ₹2,000 (50%)</span>
          </div>
        </div>
      </div>

      {/* Invoice Ledger Table */}
      <div className="border border-zinc-200/60 dark:border-zinc-900 rounded-xl bg-white dark:bg-zinc-950 overflow-hidden">
        <div className="px-4.5 py-4 border-b border-zinc-200 dark:border-zinc-900 bg-zinc-50/30 dark:bg-zinc-900/10 flex justify-between items-center">
          <h3 className="font-extrabold text-xs text-zinc-900 dark:text-white">Commission Transaction Ledger</h3>
          <span className="text-[10px] text-zinc-400 font-bold bg-zinc-100 dark:bg-zinc-900 px-2 py-0.5 rounded">All Placements</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-150 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/10 text-zinc-400 font-extrabold uppercase text-[9px] tracking-wider">
                <th className="py-3 px-4">Invoice ID</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Student Profile</th>
                <th className="py-3 px-4">Assigned Tutor</th>
                <th className="py-3 px-4">Tuition Budget</th>
                <th className="py-3 px-4">Commission Collected (50%)</th>
                <th className="py-3 px-4 text-right">Payment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900 text-zinc-700 dark:text-zinc-300">
              {revenueRecords.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-zinc-450 italic">No commission collections logged yet.</td>
                </tr>
              ) : (
                revenueRecords.map(rev => (
                  <tr key={rev.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-indigo-500 dark:text-indigo-400">{rev.id}</td>
                    <td className="py-3.5 px-4 font-medium text-zinc-500">
                      {new Date(rev.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="py-3.5 px-4">
                      <div>
                        <span 
                          onClick={() => navigate('/students/' + rev.studentId)}
                          className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer block"
                        >
                          {rev.studentName}
                        </span>
                        <span className="text-[10px] text-zinc-400 dark:text-zinc-500">Student ID: {rev.studentId}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div>
                        <span 
                          onClick={() => navigate('/teachers/' + rev.teacherId)}
                          className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer block"
                        >
                          {rev.teacherName}
                        </span>
                        <span className="text-[10px] text-zinc-450 dark:text-zinc-500">Tutor ID: {rev.teacherId}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-zinc-900 dark:text-zinc-200">
                      ₹{rev.monthlyFee.toLocaleString()}/mo
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-emerald-500">
                      ₹{rev.commissionCollected.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-500/20">
                        <span className="w-1 h-1 rounded-full bg-emerald-500"></span>
                        {rev.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
