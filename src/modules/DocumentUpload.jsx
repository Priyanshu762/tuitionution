import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { BRAND_CONFIG } from '../config/branding';
import { 
  FileText, Upload, ShieldAlert, CheckCircle2, Eye, Download, Search, AlertCircle 
} from 'lucide-react';

export default function DocumentUpload() {
  const { showToast } = useContext(AppContext);
  const [selectedDocId, setSelectedDocId] = useState('d-1');
  const [searchQuery, setSearchQuery] = useState('');

  // Mock Uploads database
  const [docs, setDocs] = useState([
    { id: 'd-1', name: 'Aadhaar Card - Aarav Sharma.pdf', type: 'Teacher Document', size: '1.2 MB', uploadedBy: 'Aarav Sharma', date: '2026-06-01', status: 'Verified', version: 'v1.0' },
    { id: 'd-2', name: 'PAN Card - Priya Patel.pdf', type: 'Teacher Document', size: '840 KB', uploadedBy: 'Priya Patel', date: '2026-05-28', status: 'Pending Verification', version: 'v1.0' },
    { id: 'd-3', name: 'Registration Contract - S20005.pdf', type: 'Enrollment Contract', size: '2.4 MB', uploadedBy: 'Staff Sameer', date: '2026-05-25', status: 'Verified', version: 'v2.1' },
    { id: 'd-4', name: 'Commission Receipt - REV50012.pdf', type: 'Receipt Invoice', size: '420 KB', uploadedBy: 'System Billing', date: '2026-05-24', status: 'Verified', version: 'v1.0' },
    { id: 'd-5', name: 'NEET Prep Degree - Vikram Singh.pdf', type: 'Teacher Certificate', size: '3.1 MB', uploadedBy: 'Vikram Singh', date: '2026-05-20', status: 'Pending Verification', version: 'v1.0' }
  ]);

  const handleSimulatedUpload = (e) => {
    e.preventDefault();
    const newDoc = {
      id: `d-${Date.now()}`,
      name: `Simulated_Upload_File_${Math.floor(Math.random() * 1000)}.pdf`,
      type: 'Tutor Certification',
      size: '1.8 MB',
      uploadedBy: 'Regional Admin',
      date: new Date().toISOString().split('T')[0],
      status: 'Pending Verification',
      version: 'v1.0'
    };
    setDocs(prev => [newDoc, ...prev]);
    setSelectedDocId(newDoc.id);
    showToast("Simulated file upload complete. Credentials queued for security vetting.", "info");
  };

  const activeDoc = docs.find(d => d.id === selectedDocId);

  const filteredDocs = docs.filter(d => 
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-[calc(100vh-6rem)] border border-zinc-200/60 dark:border-zinc-900 rounded-xl bg-white dark:bg-zinc-950 flex overflow-hidden animate-fade-in text-left">
      
      {/* Left Pane: Uploader and Files ledger */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Dropzone simulator */}
        <div className="p-4 border-b border-zinc-200 dark:border-zinc-900 bg-zinc-50/20 dark:bg-zinc-900/10">
          <div className="border border-dashed border-zinc-250 dark:border-zinc-800 rounded-xl p-6 text-center hover:border-indigo-500/50 transition-all cursor-pointer bg-white dark:bg-zinc-950 flex flex-col items-center justify-center">
            <Upload className="w-8 h-8 text-zinc-400 mb-2" />
            <span className="text-xs font-bold text-zinc-800 dark:text-zinc-350">Drag & Drop Upload Center</span>
            <span className="text-[10px] text-zinc-450 dark:text-zinc-500 mt-1">Accepts PDF, PNG, JPG (maximum 10MB)</span>
            <button
              onClick={handleSimulatedUpload}
              className="mt-3 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-850 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-800 text-zinc-250 hover:text-white rounded-lg text-[10px] font-bold transition-all shadow-sm"
            >
              Select Local File
            </button>
          </div>
        </div>

        {/* Search & Ledger list */}
        <div className="p-4 border-b border-zinc-200 dark:border-zinc-900 flex justify-between items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
            <input
              type="text"
              placeholder="Search uploaded files..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-900/60">
          {filteredDocs.map(doc => {
            const isActive = doc.id === selectedDocId;
            return (
              <div
                key={doc.id}
                onClick={() => setSelectedDocId(doc.id)}
                className={`p-3.5 flex items-center justify-between cursor-pointer transition-colors ${
                  isActive 
                    ? 'bg-zinc-50/80 dark:bg-zinc-900/50' 
                    : 'hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-500 shrink-0">
                    <FileText className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-bold text-zinc-900 dark:text-white truncate block text-xs leading-none">
                      {doc.name}
                    </span>
                    <span className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-1 block font-medium">
                      {doc.type} • {doc.size} • Version {doc.version}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className={`text-[10px] font-bold ${
                    doc.status === 'Verified' ? 'text-emerald-500' : 'text-amber-500'
                  }`}>
                    {doc.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Right Pane: Document Previewer panel */}
      <div className="w-80 border-l border-zinc-200 dark:border-zinc-900 flex flex-col overflow-y-auto bg-zinc-50/30 dark:bg-zinc-950/20 shrink-0">
        {activeDoc ? (
          <div className="p-5 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div>
                <span className="text-[9px] font-extrabold text-zinc-450 uppercase tracking-widest block">Document Vetting</span>
                <h3 className="font-extrabold text-xs text-zinc-900 dark:text-white mt-1 leading-snug">{activeDoc.name}</h3>
              </div>

              {/* Visual Simulated Preview */}
              <div className="aspect-[4/5] rounded-xl border border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950/60 shadow-lg flex flex-col justify-between p-4 font-bold relative overflow-hidden select-none">
                {/* Visual grid paper styling watermark */}
                <div className="absolute inset-0 bg-dots opacity-20"></div>

                <div className="flex justify-between items-center text-[10px] text-zinc-400">
                  <span>{BRAND_CONFIG.appName} Registry</span>
                  <span>{activeDoc.version}</span>
                </div>

                <div className="text-center py-6 z-10">
                  <FileText className="w-12 h-12 text-indigo-500/80 mx-auto mb-2 animate-pulse-slow" />
                  <span className="text-xs text-zinc-800 dark:text-zinc-200 block truncate max-w-[200px]">{activeDoc.name}</span>
                  <span className="text-[9px] text-zinc-400 font-medium block mt-1">{activeDoc.type}</span>
                </div>

                <div className="flex justify-between items-end text-[9px] text-zinc-450 z-10 border-t border-zinc-100 dark:border-zinc-900/60 pt-2">
                  <div>
                    <span className="block text-[8px] text-zinc-450 leading-none">Uploader</span>
                    <span className="font-bold text-zinc-700 dark:text-zinc-350 block mt-0.5">{activeDoc.uploadedBy}</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[8px] text-zinc-450 leading-none">Vetted Date</span>
                    <span className="font-bold text-zinc-700 dark:text-zinc-350 block mt-0.5">{activeDoc.date}</span>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-lg border border-zinc-150 dark:border-zinc-900 text-[11px] space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Vetting Status:</span>
                  <span className={`font-bold ${activeDoc.status === 'Verified' ? 'text-emerald-500' : 'text-amber-500'}`}>{activeDoc.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Security Check:</span>
                  <span className="text-emerald-500 font-bold flex items-center gap-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approved
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 flex gap-2">
              <button 
                onClick={() => showToast("Downloading document buffer...", "info")}
                className="flex-1 px-3 py-1.5 border border-zinc-200 dark:border-zinc-800 rounded-lg text-[10px] font-bold text-zinc-550 dark:text-zinc-300 hover:text-zinc-700 dark:hover:text-zinc-200 flex items-center justify-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
              {activeDoc.status !== 'Verified' && (
                <button 
                  onClick={() => {
                    activeDoc.status = 'Verified';
                    showToast('Document marked as Verified.', 'success');
                    setSelectedDocId(activeDoc.id);
                  }}
                  className="flex-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-bold shadow-sm transition-all"
                >
                  Verify
                </button>
              )}
            </div>

          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-zinc-500">
            <Eye className="w-12 h-12 text-zinc-400 mb-2" />
            <p className="text-xs">Select a document to run previews.</p>
          </div>
        )}
      </div>

    </div>
  );
}
