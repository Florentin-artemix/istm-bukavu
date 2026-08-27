import React, { useState } from 'react';
import { SidebarAdmin } from '../common/SidebarAdmin';
import { Menu, GraduationCap } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const { admin } = useAuth();

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50">
      {/* Top Bar Mobile (Android & iOS) */}
      <div className="md:hidden bg-slate-900 text-white px-4 py-3.5 flex items-center justify-between border-b border-slate-800 sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMobileSidebarOpen(true)}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 active:bg-slate-700 transition-colors"
            aria-label="Ouvrir le menu de navigation"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-sm tracking-tight block leading-none">
                ISTM-Bukavu
              </span>
              <span className="text-[10px] text-blue-400 font-semibold tracking-wider uppercase">
                Admin
              </span>
            </div>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs font-bold text-slate-200 block leading-tight">
            {admin?.prenom}
          </span>
          <span className="text-[10px] text-slate-400">
            {admin?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Agent'}
          </span>
        </div>
      </div>

      {/* Sidebar (Desktop static & Mobile drawer) */}
      <SidebarAdmin isOpen={isMobileSidebarOpen} onClose={() => setIsMobileSidebarOpen(false)} />

      {/* Contenu Principal */}
      <div className="flex-1 min-w-0 flex flex-col">{children}</div>
    </div>
  );
};
