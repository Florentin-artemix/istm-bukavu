import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Search, CheckCircle, Sparkles, Filter } from 'lucide-react';
import { useFilieres } from '../../features/referentials/referentials.hooks';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorState } from '../../components/common/ErrorState';

export const FilieresPage: React.FC = () => {
  const { data: filieres, isLoading, isError, refetch } = useFilieres();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredFilieres = filieres?.filter(
    (f) =>
      f.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.mention.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.code.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 rounded-3xl p-8 sm:p-12 text-white shadow-xl">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-300 border border-blue-400/30 px-3.5 py-1.5 rounded-full text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Offre Académique LMD — ISTM-Bukavu</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Offre de Formation & Filières Médicales
          </h1>
          <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
            Consultez le catalogue complet des départements et filières organisés à l'ISTM-Bukavu.
            Toutes nos formations sont conformes au système LMD et reconnues par le Ministère de
            l'ESU.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative w-full sm:w-96">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Rechercher une filière ou mention..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
          />
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <Filter className="w-4 h-4 text-slate-400" />
          <span>{filteredFilieres?.length || 0} filière(s) disponible(s)</span>
        </div>
      </div>

      {/* Content Grid */}
      {isLoading && <LoadingSpinner label="Chargement des filières officielles..." />}

      {isError && (
        <ErrorState
          title="Erreur de connexion"
          message="Impossible de récupérer la liste des filières."
          onRetry={refetch}
        />
      )}

      {filteredFilieres && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredFilieres.map((filiere) => (
            <div
              key={filiere.id}
              className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3.5 py-1 bg-blue-50 text-blue-700 font-bold text-xs rounded-full border border-blue-100">
                    Code : {filiere.code}
                  </span>
                  <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" />
                    Diplôme d’État Requis
                  </span>
                </div>

                <div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-1">{filiere.nom}</h3>
                  <p className="text-sm font-semibold text-blue-700">{filiere.mention}</p>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{filiere.description}</p>

                <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="block text-slate-400 font-medium">Système :</span>
                    <span className="font-semibold text-slate-800">{filiere.parcours}</span>
                  </div>
                  <div>
                    <span className="block text-slate-400 font-medium">Niveaux ouverts :</span>
                    <span className="font-semibold text-slate-800">L1, L2, L3, Master</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">Inscriptions 2026-2027</span>
                <Link
                  to="/inscription"
                  className="bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <GraduationCap className="w-4 h-4" />
                  S'inscrire dans cette Filière
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
