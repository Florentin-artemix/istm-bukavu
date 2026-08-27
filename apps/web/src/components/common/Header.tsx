import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, GraduationCap, FileText, Search, UserCheck } from 'lucide-react';

export const Header: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const navigation = [
    { name: 'Accueil', href: '/' },
    { name: 'Filières & Offre', href: '/filieres' },
    { name: 'Conditions d’Admission', href: '/admission' },
    { name: 'Suivre mon Dossier', href: '/suivi' },
    { name: 'À Propos', href: '/a-propos' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Titre */}
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="/logo-istm.png"
              alt="Armoiries Officielles ISTM-Bukavu"
              className="w-12 h-12 object-contain rounded-xl shadow-xs group-hover:scale-105 transition-transform bg-white p-0.5 border border-slate-100"
            />
            <div>
              <span className="block text-lg font-bold text-slate-900 leading-tight">
                ISTM-Bukavu
              </span>
              <span className="block text-xs font-medium text-slate-500">
                Institut Supérieur des Techniques Médicales
              </span>
            </div>
          </Link>

          {/* Navigation Desktop */}
          <nav className="hidden md:flex items-center gap-1">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive(item.href)
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/admin/login"
              className="text-xs font-semibold text-slate-600 hover:text-blue-700 px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <UserCheck className="w-4 h-4" />
              Espace Admin
            </Link>
            <Link
              to="/inscription"
              className="bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2"
            >
              <GraduationCap className="w-4 h-4" />
              S’inscrire en Ligne
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 focus:outline-none"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-6 space-y-2 shadow-lg">
          {navigation.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              onClick={() => setIsOpen(false)}
              className={`block px-4 py-2.5 rounded-lg text-base font-medium ${
                isActive(item.href)
                  ? 'bg-blue-50 text-blue-700 font-semibold'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {item.name}
            </Link>
          ))}
          <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
            <Link
              to="/inscription"
              onClick={() => setIsOpen(false)}
              className="w-full bg-blue-700 text-white text-center font-semibold py-3 rounded-xl shadow-md"
            >
              S’inscrire en Ligne
            </Link>
            <Link
              to="/admin/login"
              onClick={() => setIsOpen(false)}
              className="w-full text-center text-slate-600 font-medium py-2 text-sm"
            >
              Connexion Administration
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
