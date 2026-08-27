import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { apiClient } from '../../lib/api-client';

interface TrackingResult {
  codeSuivi: string;
  statut: 'EN_ATTENTE' | 'VALIDE' | 'REJETE';
  filiereNom: string;
  niveauLibelle: string;
  dateSoumission: string;
  motifRejet?: string;
}

export const TrackingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [codeSuivi, setCodeSuivi] = useState(searchParams.get('code') || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackingResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const executeSearch = useCallback(async (codeToSearch: string) => {
    if (!codeToSearch.trim()) return;

    setLoading(true);
    setErrorMsg(null);
    setResult(null);

    try {
      const data = await apiClient<TrackingResult>(
        `/applications/track/${encodeURIComponent(codeToSearch.trim())}`,
      );
      setResult(data);
    } catch {
      setErrorMsg('Aucune candidature trouvée avec ce code de suivi.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const paramCode = searchParams.get('code');
    if (paramCode) {
      setCodeSuivi(paramCode.toUpperCase());
      executeSearch(paramCode);
    }
  }, [searchParams, executeSearch]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeSearch(codeSuivi);
  };

  const getStatusBadge = (statut: string) => {
    switch (statut) {
      case 'VALIDE':
        return (
          <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full font-bold text-xs sm:text-sm border border-emerald-200 self-start sm:self-auto">
            <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 flex-shrink-0" />
            <span>Candidature Validée</span>
          </div>
        );
      case 'REJETE':
        return (
          <div className="inline-flex items-center gap-2 bg-red-50 text-red-700 px-4 py-2 rounded-full font-bold text-xs sm:text-sm border border-red-200 self-start sm:self-auto">
            <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-600 flex-shrink-0" />
            <span>Candidature Rejetée</span>
          </div>
        );
      default:
        return (
          <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-800 px-4 py-2 rounded-full font-bold text-xs sm:text-sm border border-amber-200 self-start sm:self-auto">
            <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 animate-pulse flex-shrink-0" />
            <span>En cours d'examen au Secrétariat</span>
          </div>
        );
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8 sm:space-y-10">
      <div className="text-center space-y-3">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Suivre mon Dossier d'Inscription
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
          Entrez votre code de suivi unique (fourni lors de la soumission) pour vérifier l'état de
          votre candidature.
        </p>
      </div>

      {/* Search Input */}
      <form
        onSubmit={handleSearch}
        className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-md flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Ex: ISTM-2026-X8F9A"
            value={codeSuivi}
            onChange={(e) => setCodeSuivi(e.target.value.toUpperCase())}
            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono tracking-wider focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all uppercase min-h-[44px]"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !codeSuivi.trim()}
          className="bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-sm font-bold px-6 py-3 rounded-xl shadow-xs transition-colors min-h-[44px] flex items-center justify-center"
        >
          {loading ? 'Recherche...' : 'Vérifier mon statut'}
        </button>
      </form>

      {/* Error Message */}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm p-4 rounded-2xl text-center">
          {errorMsg}
        </div>
      )}

      {/* Result Display */}
      {result && (
        <div className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200 shadow-lg space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-5 gap-3">
            <div>
              <span className="text-xs text-slate-400 font-medium">Code de Suivi Officiel :</span>
              <h3 className="text-xl sm:text-2xl font-mono font-extrabold text-blue-700">
                {result.codeSuivi}
              </h3>
            </div>
            {getStatusBadge(result.statut)}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 text-sm">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <span className="block text-xs text-slate-400 font-medium">Filière choisie :</span>
              <span className="font-bold text-slate-800 text-base">{result.filiereNom}</span>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <span className="block text-xs text-slate-400 font-medium">Niveau d'étude :</span>
              <span className="font-bold text-slate-800 text-base">{result.niveauLibelle}</span>
            </div>
            <div className="sm:col-span-2 bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <span className="block text-xs text-slate-400 font-medium">Date de soumission :</span>
              <span className="font-medium text-slate-700">
                {new Date(result.dateSoumission).toLocaleDateString('fr-FR', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </div>

          {result.statut === 'REJETE' && result.motifRejet && (
            <div className="bg-red-50 border border-red-200 p-4 sm:p-5 rounded-2xl text-xs sm:text-sm text-red-800 space-y-1">
              <span className="font-bold block text-red-900 uppercase tracking-wider text-xs">
                Motif institutionnel du rejet :
              </span>
              <p className="font-medium">{result.motifRejet}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
