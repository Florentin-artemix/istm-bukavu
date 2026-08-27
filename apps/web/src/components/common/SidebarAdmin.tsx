import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { LayoutDashboard, Users, GraduationCap, LogOut, ShieldCheck, X } from 'lucide-react';

interface SidebarAdminProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const SidebarAdmin: React.FC<SidebarAdminProps> = ({ isOpen = false, onClose }) => {
  const { admin, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      window.location.href = '/admin/login';
    }
  };

  const handleLinkClick = () => {
    if (onClose) {
      onClose();
    }
  };

  const navItems = [
    {
      to: '/admin',
      end: true,
      label: 'Tableau de bord',
      icon: LayoutDashboard,
    },
    {
      to: '/admin/candidatures',
      end: false,
      label: 'Candidatures',
      icon: Users,
    },
  ];

  return (
    <>
      {/* Backdrop overlay sur mobile lorsque le tiroir est ouvert */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-40 md:hidden animate-in fade-in duration-200"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container : statique sur desktop (md:), off-canvas sur mobile */}
      <aside
        className={`bg-slate-900 text-slate-300 flex flex-col flex-shrink-0 border-r border-slate-800 transition-all duration-300 ease-in-out ${
          isOpen
            ? 'fixed inset-y-0 left-0 z-50 w-72 shadow-2xl flex translate-x-0'
            : 'hidden md:flex md:w-64 md:min-h-screen md:relative md:z-0 md:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-extrabold text-white text-base tracking-tight">ISTM-Bukavu</h1>
              <p className="text-[11px] text-blue-400 font-medium tracking-wide uppercase">
                Espace Académique
              </p>
            </div>
          </div>

          {/* Bouton de fermeture mobile */}
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 md:hidden transition-colors"
              aria-label="Fermer le menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          <div className="text-[10px] font-bold text-slate-500 uppercase px-3 mb-2 tracking-wider">
            Menu Principal
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={handleLinkClick}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition-all min-h-[44px] ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60 active:bg-slate-800'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Profile & Logout */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-3 mb-3 px-2">
            <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-slate-300">
              <ShieldCheck className="w-5 h-5 text-blue-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white truncate">
                {admin?.prenom} {admin?.nom}
              </p>
              <p className="text-[10px] text-slate-400 truncate">
                {admin?.role === 'SUPER_ADMIN' ? 'Super Administrateur' : 'Agent Académique'}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-950/40 active:bg-red-950/60 rounded-xl transition-all border border-red-900/30 min-h-[44px]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>
    </>
  );
};
