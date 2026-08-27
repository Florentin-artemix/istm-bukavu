import React from 'react';
import { Link } from 'react-router-dom';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorState } from '../../components/common/ErrorState';
import { useDashboardStats } from '../../features/admin/admin.api';
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Users,
  TrendingUp,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const { data: stats, isLoading, isError, error, refetch, isFetching } = useDashboardStats();

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex-1 flex items-center justify-center py-20">
          <LoadingSpinner size="lg" message="Chargement des statistiques..." />
        </div>
      </AdminLayout>
    );
  }

  if (isError || !stats) {
    return (
      <AdminLayout>
        <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
          <ErrorState
            title="Erreur de chargement"
            message={
              error instanceof Error ? error.message : 'Impossible de récupérer les métriques.'
            }
            onRetry={() => refetch()}
          />
        </div>
      </AdminLayout>
    );
  }

  const total = stats.totalApplications;
  const enAttente = stats.statusCounts.EN_ATTENTE;
  const valide = stats.statusCounts.VALIDE;
  const rejete = stats.statusCounts.REJETE;

  const totalGender = stats.genderCounts.M + stats.genderCounts.F;
  const pctM = totalGender > 0 ? Math.round((stats.genderCounts.M / totalGender) * 100) : 50;
  const pctF = totalGender > 0 ? Math.round((stats.genderCounts.F / totalGender) * 100) : 50;

  return (
    <AdminLayout>
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-5 sm:py-6 sticky top-0 z-10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Tableau de Bord des Admissions
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Statistiques institutionnelles et pilotage des candidatures en temps réel.
          </p>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="self-start sm:self-auto flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all disabled:opacity-50 min-h-[40px]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
          <span>Actualiser</span>
        </button>
      </header>

      <div className="p-4 sm:p-8 space-y-6 sm:space-y-8 max-w-7xl mx-auto w-full">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {/* Total */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Total Dossiers
              </span>
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-700">
                <FileText className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-slate-900">{total}</p>
            <p className="text-xs text-slate-400 mt-1">Toutes filières confondues</p>
          </div>

          {/* En attente */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">
                En Attente
              </span>
              <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-700">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-amber-900">{enAttente}</p>
            <p className="text-xs text-slate-400 mt-1">À traiter par la commission</p>
          </div>

          {/* Validées */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
                Validées
              </span>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-emerald-900">{valide}</p>
            <p className="text-xs text-slate-400 mt-1">Admissions confirmées</p>
          </div>

          {/* Rejetées */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-red-600 uppercase tracking-wider">
                Rejetées
              </span>
              <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-700">
                <XCircle className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-red-900">{rejete}</p>
            <p className="text-xs text-slate-400 mt-1">Dossiers non retenus</p>
          </div>
        </div>

        {/* Grille : Filières & Parité */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Répartition par filière */}
          <div className="lg:col-span-2 bg-white p-5 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Demandes par Filière</h2>
                <p className="text-xs text-slate-500">
                  Volume de candidatures selon le premier choix exprimé.
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>

            <div className="space-y-4">
              {stats.filiereCounts.length === 0 ? (
                <p className="text-sm text-slate-500 italic py-4">
                  Aucune candidature enregistrée pour le moment.
                </p>
              ) : (
                stats.filiereCounts.map((f) => {
                  const pct = total > 0 ? Math.round((f.count / total) * 100) : 0;
                  return (
                    <div key={f.filiereId} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-slate-800">
                          {f.filiereNom}{' '}
                          <span className="text-slate-400 font-normal">({f.filiereCode})</span>
                        </span>
                        <span className="text-slate-600">
                          {f.count} dossier{f.count > 1 ? 's' : ''} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Parité de Genre */}
          <div className="bg-white p-5 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Parité de Genre</h2>
                <p className="text-xs text-slate-500">Distribution Masculin / Féminin</p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-pink-50 flex items-center justify-center text-pink-600">
                <Users className="w-4 h-4" />
              </div>
            </div>

            <div className="space-y-6 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 text-center">
                  <p className="text-2xl font-black text-blue-900">{stats.genderCounts.M}</p>
                  <p className="text-xs font-bold text-blue-700 mt-0.5">Hommes ({pctM}%)</p>
                </div>
                <div className="p-4 rounded-2xl bg-pink-50/60 border border-pink-100 text-center">
                  <p className="text-2xl font-black text-pink-900">{stats.genderCounts.F}</p>
                  <p className="text-xs font-bold text-pink-700 mt-0.5">Femmes ({pctF}%)</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="w-full h-3 rounded-full flex overflow-hidden">
                  <div className="bg-blue-600 h-full" style={{ width: `${pctM}%` }} />
                  <div className="bg-pink-500 h-full" style={{ width: `${pctF}%` }} />
                </div>
                <div className="flex justify-between text-[11px] text-slate-500 font-medium">
                  <span>M : {pctM}%</span>
                  <span>F : {pctF}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Candidatures récentes */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Soumissions Récentes</h2>
              <p className="text-xs text-slate-500">
                Les derniers dossiers arrivés sur la plateforme.
              </p>
            </div>
            <Link
              to="/admin/candidatures"
              className="flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-800 transition-colors"
            >
              <span>Voir toutes les candidatures</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700 min-w-[600px]">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3.5">Code</th>
                  <th className="px-5 py-3.5">Candidat</th>
                  <th className="px-5 py-3.5">Filière</th>
                  <th className="px-5 py-3.5">% Exetat</th>
                  <th className="px-5 py-3.5">Statut</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recentApplications.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-slate-400 text-sm">
                      Aucun dossier récent disponible.
                    </td>
                  </tr>
                ) : (
                  stats.recentApplications.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5 font-mono font-bold text-xs text-blue-700">
                        {c.codeSuivi}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-slate-900">
                          {c.nom} {c.postnom} {c.prenom}
                        </p>
                        <p className="text-xs text-slate-400">{c.email}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                        {c.filiereNom}
                      </td>
                      <td className="px-5 py-3.5 text-xs font-bold text-slate-900">
                        {c.pourcentageExetat}%
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={c.statut} size="sm" />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          to={`/admin/candidatures/${c.id}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-all min-h-[36px]"
                        >
                          <span>Examiner</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
