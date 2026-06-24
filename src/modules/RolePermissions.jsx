import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { ShieldCheck, Info, Check, X, Plus } from 'lucide-react';

export default function RolePermissions() {
  const { showToast } = useContext(AppContext);
  // Roles list
  const roles = ["Super Admin", "Admin", "Staff Manager", "Counsellor", "Operations", "Teacher"];

  // Permission items
  const permissions = [
    { key: "create", label: "Create Enquiries / Leads" },
    { key: "read", label: "Read Directory Records" },
    { key: "update", label: "Update Placement States" },
    { key: "delete", label: "Delete / Archive Records" },
    { key: "export", label: "Export Financial Reports" },
    { key: "assign", label: "Assign Tutors to Enquiries" },
    { key: "approve", label: "Approve Tutor Credentials" },
    { key: "messaging", label: "Send Outbound Notifications" },
    { key: "revenue", label: "Access Commission Ledgers" }
  ];

  // Map representation of active permissions
  const [matrix, setMatrix] = useState({
    "Super Admin": ["create", "read", "update", "delete", "export", "assign", "approve", "messaging", "revenue"],
    "Admin": ["create", "read", "update", "export", "assign", "approve", "messaging", "revenue"],
    "Staff Manager": ["create", "read", "update", "assign", "messaging"],
    "Counsellor": ["create", "read", "update", "assign", "messaging"],
    "Operations": ["read", "update", "assign", "approve", "messaging"],
    "Teacher": ["read", "messaging"]
  });

  const [customRoleName, setCustomRoleName] = useState('');
  const [showAddRole, setShowAddRole] = useState(false);

  const handleTogglePermission = (roleName, permissionKey) => {
    setMatrix(prev => {
      const activeList = prev[roleName] || [];
      const updatedList = activeList.includes(permissionKey)
        ? activeList.filter(k => k !== permissionKey)
        : [...activeList, permissionKey];
      return {
        ...prev,
        [roleName]: updatedList
      };
    });
  };

  const handleAddRoleSubmit = (e) => {
    e.preventDefault();
    if (!customRoleName.trim()) return;
    
    // Add new role to state with read permissions by default
    setMatrix(prev => ({
      ...prev,
      [customRoleName]: ["read"]
    }));
    setCustomRoleName('');
    setShowAddRole(false);
    showToast(`Custom Role "${customRoleName}" registered successfully.`, 'success');
  };

  return (
    <div className="space-y-5 pb-12 animate-fade-in text-left">
      
      {/* Module Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-zinc-900 dark:text-white tracking-tight">Access Control & Permissions</h1>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">Verify role scopes, define custom roles, and configure feature access matrices.</p>
        </div>

        <button
          onClick={() => setShowAddRole(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-200 rounded-lg text-xs font-semibold shadow-sm transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add Custom Role</span>
        </button>
      </div>

      {/* Info banner */}
      <div className="p-4 rounded-xl border border-indigo-500/25 bg-indigo-500/5 text-xs flex gap-3">
        <Info className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-extrabold text-indigo-700 dark:text-indigo-400">Role-Based Access Control (RBAC) Grid</h4>
          <p className="text-zinc-550 dark:text-zinc-400 mt-0.5 leading-snug">
            Configure access thresholds globally. Clicking the checkmarks or indicators below toggles specific permissions in real-time. Toggling permission changes will be audited in the global history.
          </p>
        </div>
      </div>

      {/* Matrix Table */}
      <div className="border border-zinc-200/60 dark:border-zinc-900 rounded-xl bg-white dark:bg-zinc-950 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-center border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-150 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/10 text-zinc-400 font-extrabold uppercase text-[9px] tracking-wider">
                <th className="py-3 px-4 text-left font-bold w-1/3">Permission Capabilities</th>
                {Object.keys(matrix).map(rName => (
                  <th key={rName} className="py-3 px-2 font-black">{rName}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900 text-zinc-700 dark:text-zinc-300">
              {permissions.map(perm => (
                <tr key={perm.key} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-zinc-900 dark:text-white text-left">
                    {perm.label}
                  </td>
                  {Object.keys(matrix).map(rName => {
                    const hasAccess = matrix[rName]?.includes(perm.key);
                    return (
                      <td key={rName} className="py-3.5 px-2">
                        <button
                          onClick={() => handleTogglePermission(rName, perm.key)}
                          className={`w-6 h-6 rounded-md flex items-center justify-center mx-auto transition-all ${
                            hasAccess 
                              ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/25' 
                              : 'bg-zinc-100 text-zinc-350 dark:bg-zinc-900 dark:text-zinc-700 border border-transparent'
                          }`}
                        >
                          {hasAccess ? <Check className="w-4 h-4" /> : <X className="w-3 h-3" />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Custom Role Modal */}
      {showAddRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm" onClick={() => setShowAddRole(false)} />
          <div className="relative w-full max-w-sm bg-white dark:bg-zinc-950 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden p-6 z-10">
            <h3 className="font-bold text-zinc-900 dark:text-white mb-4">Register Custom Role</h3>
            <form onSubmit={handleAddRoleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Role Identifier</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Regional Supervisor"
                  value={customRoleName}
                  onChange={(e) => setCustomRoleName(e.target.value)}
                  className="form-input" 
                />
              </div>
              <div className="flex justify-end gap-2">
                <button 
                  type="button" 
                  onClick={() => setShowAddRole(false)}
                  className="px-3.5 py-1.5 border border-zinc-250 dark:border-zinc-800 rounded-md text-xs font-semibold text-zinc-450 hover:text-zinc-650"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md text-xs font-semibold shadow"
                >
                  Save Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
