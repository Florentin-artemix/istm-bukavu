import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorState } from '../../components/common/ErrorState';
import { useApplications } from '../../features/admin/admin.api';
import { useFilieres } from '../../features/referentials/referentials.hooks';
import { ApplicationStatus } from '../../features/admin/admin.types';
import {
  Search,
  Filter,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Users,
} from 'lucide-react';

export const CandidaturesListPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [statut, setStatut] = useState<ApplicationStatus | ''>('');
  const [filiereId, setFiliereId] = useState('');
  const [page, setPage] = useState(1);

  const { data: filieres } = useFilieres();

  const { data, isLoading, isError, error, refetch, isPlaceholderData } = useApplications({
    page,
    limit: 15,
    search: search.trim() || undefined,
    statut: statut || undefined,
    filiereId: filiereId || undefined,
  });

  const handleResetFilters = () => {
    setSearch('');
    setStatut('');
    setFiliereId('');
    setPage(1);
  };

  const pagination = data?.pagination;

  return (
    <AdminLayout>
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-5 sm:py-6 sticky top-0 z-10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Gestion des Candidatures
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Consultez, filtrez et traitez les dossiers d'inscription des candidats.
          </p>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
            {pagination?.total ?? 0} dossier{pagination && pagination.total > 1 ? 's' : ''} au total
          </span>
        </div>
      </header>

      <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto w-full">
        {/* Barre de filtres */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4">
            {/* Recherche textuelle */}
            <div className="sm:col-span-6 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Rechercher par nom, code ou email..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all min-h-[44px]"
              />
            </div>

            {/* Filtre Statut */}
            <div className="sm:col-span-3">
              <select
                value={statut}
                onChange={(e) => {
                  setStatut(e.target.value as ApplicationStatus | '');
                  setPage(1);
                }}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[44px]"
              >
                <option value="">Tous les statuts</option>
                <option value="EN_ATTENTE">En attente</option>
                <option value="VALIDE">Validée</option>
                <option value="REJETE">Rejetée</option>
              </select>
            </div>

            {/* Filtre Filière */}
            <div className="sm:col-span-3">
              <select
                value={filiereId}
                onChange={(e) => {
                  setFiliereId(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[44px]"
              >
                <option value="">Toutes les filières</option>
                {filieres?.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.nom} ({f.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {(search || statut || filiereId) && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-blue-600" />
                Filtres actifs appliqués
              </span>
              <button
                onClick={handleResetFilters}
                className="flex items-center gap-1 text-slate-600 hover:text-red-600 active:text-red-700 font-bold transition-colors min-h-[36px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Réinitialiser les filtres</span>
              </button>
            </div>
          )}
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="py-16 flex items-center justify-center">
              <LoadingSpinner size="md" message="Chargement des candidatures..." />
            </div>
          ) : isError ? (
            <div className="p-6 sm:p-8">
              <ErrorState
                title="Erreur lors de la récupération"
                message={error instanceof Error ? error.message : 'Erreur inconnue'}
                onRetry={() => refetch()}
              />
            </div>
          ) : !data || data.items.length === 0 ? (
            <div className="py-16 px-4 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-700">Aucun dossier trouvé</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Aucune candidature ne correspond aux critères de recherche sélectionnés.
              </p>
              {(search || statut || filiereId) && (
                <button
                  onClick={handleResetFilters}
                  className="inline-block text-xs font-bold text-blue-700 hover:underline pt-2"
                >
                  Effacer les filtres
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-700 min-w-[700px]">
                  <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold border-b border-slate-100">
                    <tr>
                      <th className="px-5 py-4">Code</th>
                      <th className="px-5 py-4">Candidat</th>
                      <th className="px-5 py-4">Filière / Niveau</th>
                      <th className="px-5 py-4">% Exetat</th>
                      <th className="px-5 py-4">Statut</th>
                      <th className="px-5 py-4">Date de Dépôt</th>
                      <th className="px-5 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.items.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-5 py-4 font-mono font-bold text-xs text-blue-700">
                          {c.codeSuivi}
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-bold text-slate-900">
                            {c.nom} {c.postnom} {c.prenom}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                            <span>{c.email}</span>
                            <span>•</span>
                            <span>{c.telephone}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-bold text-xs text-slate-900">{c.filiereNom}</p>
                          <p className="text-[11px] text-slate-500">{c.niveauLibelle}</p>
                        </td>
                        <td className="px-5 py-4 font-mono font-bold text-xs text-slate-900">
                          {c.pourcentageExetat}%
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={c.statut} size="sm" />
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-500 font-medium">
                          {new Date(c.createdAt).toLocaleDateString('fr-FR', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <Link
                            to={`/admin/candidatures/${c.id}`}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-white bg-blue-50 hover:bg-blue-600 px-3.5 py-2 rounded-xl transition-all shadow-sm min-h-[38px]"
                          >
                            <span>Dossier</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              {pagination && pagination.totalPages > 1 && (
                <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
                  <p className="text-xs text-slate-500 font-medium text-center sm:text-left">
                    Page <span className="font-bold text-slate-900">{pagination.page}</span> sur{' '}
                    <span className="font-bold text-slate-900">{pagination.totalPages}</span>
                  </p>

                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1 || isPlaceholderData}
                      className="flex items-center gap-1 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 active:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all min-h-[40px]"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Précédent</span>
                    </button>

                    <button
                      onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                      disabled={page >= pagination.totalPages || isPlaceholderData}
                      className="flex items-center gap-1 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 active:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all min-h-[40px]"
                    >
                      <span>Suivant</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};
