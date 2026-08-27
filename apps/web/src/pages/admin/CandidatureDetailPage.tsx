import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorState } from '../../components/common/ErrorState';
import { DecisionModal } from '../../components/admin/DecisionModal';
import { useApplicationDetail, useUpdateApplicationStatus } from '../../features/admin/admin.api';
import { UpdateApplicationStatusDto } from '../../features/admin/admin.types';
import {
  ChevronLeft,
  User,
  GraduationCap,
  Users as UsersIcon,
  Phone,
  FileCheck,
  Download,
  AlertCircle,
  CheckCircle,
  FileText,
} from 'lucide-react';

export const CandidatureDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [isDecisionOpen, setIsDecisionOpen] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const { data: c, isLoading, isError, error, refetch } = useApplicationDetail(id ?? '');
  const updateStatusMutation = useUpdateApplicationStatus();

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex-1 flex items-center justify-center py-20">
          <LoadingSpinner size="lg" message="Chargement du dossier candidat..." />
        </div>
      </AdminLayout>
    );
  }

  if (isError || !c) {
    return (
      <AdminLayout>
        <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
          <ErrorState
            title="Dossier introuvable"
            message={error instanceof Error ? error.message : 'Impossible de charger ce dossier.'}
            onRetry={() => refetch()}
          />
        </div>
      </AdminLayout>
    );
  }

  const handleDecisionSubmit = async (dto: UpdateApplicationStatusDto) => {
    if (!id) return;
    await updateStatusMutation.mutateAsync({ id, dto });
    setSuccessToast(`Statut mis à jour avec succès : ${dto.statut}`);
    setTimeout(() => setSuccessToast(null), 5000);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
  };

  return (
    <AdminLayout>
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-5 sticky top-0 z-10 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/admin/candidatures"
              className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-slate-300 flex items-center justify-center text-slate-600 transition-colors flex-shrink-0"
              aria-label="Retour à la liste"
            >
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-md border border-blue-200">
                  {c.codeSuivi}
                </span>
                <StatusBadge status={c.statut} size="sm" />
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight mt-1">
                {c.nom} {c.postnom} {c.prenom}
              </h1>
            </div>
          </div>

          <button
            onClick={() => setIsDecisionOpen(true)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-700 hover:bg-blue-800 active:bg-blue-900 text-white font-bold rounded-xl text-xs shadow-md transition-all min-h-[44px]"
          >
            <FileCheck className="w-4 h-4" />
            <span>Prendre une décision</span>
          </button>
        </div>
      </header>

      <div className="p-4 sm:p-8 space-y-6 sm:space-y-8 max-w-6xl mx-auto w-full">
        {/* Toast Notification */}
        {successToast && (
          <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-bold shadow-sm animate-in fade-in">
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{successToast}</span>
          </div>
        )}

        {/* Encart Décision & Motif si rejeté */}
        {c.statut === 'REJETE' && c.motifRejet && (
          <div className="bg-red-50 border border-red-200 rounded-3xl p-5 sm:p-6 space-y-2">
            <div className="flex items-center gap-2 text-red-800 font-bold text-xs uppercase tracking-wider">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <span>Motif institutionnel du rejet</span>
            </div>
            <p className="text-sm text-red-900 font-medium">{c.motifRejet}</p>
            {c.dateTraitement && c.adminTraitant && (
              <p className="text-[11px] text-red-700 pt-1">
                Décision rendue le {new Date(c.dateTraitement).toLocaleDateString('fr-FR')} par{' '}
                <span className="font-bold">
                  {c.adminTraitant.prenom} {c.adminTraitant.nom}
                </span>
              </p>
            )}
          </div>
        )}

        {c.statut === 'VALIDE' && c.dateTraitement && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-5 sm:p-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                Candidature Acceptée
              </p>
              <p className="text-sm font-bold text-emerald-950 mt-0.5">
                Dossier conforme et validé pour admission à l'ISTM-Bukavu.
              </p>
              {c.adminTraitant && (
                <p className="text-[11px] text-emerald-700 mt-1">
                  Validé le {new Date(c.dateTraitement).toLocaleDateString('fr-FR')} par{' '}
                  <span className="font-bold">
                    {c.adminTraitant.prenom} {c.adminTraitant.nom}
                  </span>
                </p>
              )}
            </div>
            <CheckCircle className="w-8 h-8 text-emerald-600 flex-shrink-0" />
          </div>
        )}

        {/* Cartes d'informations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {/* 1. Identité */}
          <div className="bg-white p-5 sm:p-7 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">État Civil & Résidence</h3>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 font-medium">Sexe</span>
                <p className="font-bold text-slate-800 mt-0.5">
                  {c.sexe === 'M' ? 'Masculin (M)' : 'Féminin (F)'}
                </p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Date de Naissance</span>
                <p className="font-bold text-slate-800 mt-0.5">
                  {new Date(c.dateNaissance).toLocaleDateString('fr-FR')}
                </p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Lieu de Naissance</span>
                <p className="font-bold text-slate-800 mt-0.5">{c.lieuNaissance}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Nationalité</span>
                <p className="font-bold text-slate-800 mt-0.5">{c.nationalite}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Province d'Origine</span>
                <p className="font-bold text-slate-800 mt-0.5">{c.provinceOrigine}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Ville / Territoire</span>
                <p className="font-bold text-slate-800 mt-0.5">{c.villeTerritoire}</p>
              </div>
              <div className="col-span-2 pt-2 border-t border-slate-50">
                <span className="text-slate-400 font-medium">Adresse de résidence</span>
                <p className="font-bold text-slate-800 mt-0.5">
                  {c.avenueRue} {c.numeroMaison ? `N° ${c.numeroMaison}` : ''}, Quartier{' '}
                  {c.quartier}, {c.commune}
                </p>
              </div>
            </div>
          </div>

          {/* 2. Parcours Scolaire & Choix */}
          <div className="bg-white p-5 sm:p-7 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Parcours Scolaire & Choix</h3>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 font-medium">École de provenance</span>
                <p className="font-bold text-slate-800 mt-0.5">{c.ecoleProvenance}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Option Secondaire</span>
                <p className="font-bold text-slate-800 mt-0.5">{c.optionSecondaire}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Pourcentage Exetat</span>
                <p className="font-extrabold text-blue-700 text-sm mt-0.5">
                  {c.pourcentageExetat}%
                </p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Année d'obtention</span>
                <p className="font-bold text-slate-800 mt-0.5">{c.anneeObtentionExetat}</p>
              </div>

              {/* Choix 1 */}
              <div className="col-span-2 pt-2 border-t border-slate-50">
                <span className="text-xs font-bold text-blue-700 uppercase">
                  Premier Choix (Prioritaire)
                </span>
                <p className="font-bold text-slate-900 text-sm mt-0.5">
                  {c.filiereChoix1.nom}{' '}
                  <span className="text-slate-400 font-normal">({c.filiereChoix1.code})</span>
                </p>
                <p className="text-[11px] text-slate-500">
                  Niveau : {c.niveauChoix1.libelle} • Mention : {c.filiereChoix1.mention}
                </p>
              </div>

              {/* Choix 2 */}
              {c.filiereChoix2 && c.niveauChoix2 && (
                <div className="col-span-2 pt-2 border-t border-slate-50">
                  <span className="text-xs font-bold text-slate-500 uppercase">Second Choix</span>
                  <p className="font-bold text-slate-800 text-sm mt-0.5">
                    {c.filiereChoix2.nom}{' '}
                    <span className="text-slate-400 font-normal">({c.filiereChoix2.code})</span>
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Niveau : {c.niveauChoix2.libelle} • Mention : {c.filiereChoix2.mention}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* 3. Filiation & Urgence */}
          <div className="bg-white p-5 sm:p-7 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
                <UsersIcon className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Filiation & Contact d'Urgence</h3>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 font-medium">Nom du Père</span>
                <p className="font-bold text-slate-800 mt-0.5">{c.nomPere}</p>
                {c.professionPere && (
                  <p className="text-[11px] text-slate-500">{c.professionPere}</p>
                )}
              </div>
              <div>
                <span className="text-slate-400 font-medium">Nom de la Mère</span>
                <p className="font-bold text-slate-800 mt-0.5">{c.nomMere}</p>
                {c.professionMere && (
                  <p className="text-[11px] text-slate-500">{c.professionMere}</p>
                )}
              </div>
              <div className="col-span-2 pt-2 border-t border-slate-50">
                <span className="text-slate-400 font-medium">Tuteur / Contact d'Urgence</span>
                <p className="font-bold text-slate-900 mt-0.5">
                  {c.nomTuteur}{' '}
                  <span className="text-slate-400 font-normal">({c.relationTuteur})</span>
                </p>
                <p className="text-xs font-mono font-bold text-purple-700 mt-0.5">
                  {c.telephoneTuteur}
                </p>
              </div>
            </div>
          </div>

          {/* 4. Coordonnées & Motivation */}
          <div className="bg-white p-5 sm:p-7 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Phone className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Coordonnées du Candidat</h3>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-400 font-medium">Adresse Email</span>
                <p className="font-bold text-slate-800 text-sm mt-0.5">{c.email}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Numéro de Téléphone</span>
                <p className="font-bold text-slate-800 text-sm mt-0.5">{c.telephone}</p>
              </div>
              {c.lettreMotivation && (
                <div className="pt-2 border-t border-slate-50">
                  <span className="text-slate-400 font-medium">Extrait lettre de motivation</span>
                  <p className="text-xs text-slate-600 italic mt-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    "{c.lettreMotivation}"
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 5. Pièces Justificatives Déposées */}
        <div className="bg-white p-5 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-4 gap-2">
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                Pièces Justificatives & Documents Requis
              </h3>
              <p className="text-xs text-slate-500">
                Fichiers stockés dans le coffre privé sécurisé. Téléchargement en flux contrôlé.
              </p>
            </div>
            <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-xl self-start sm:self-auto border border-blue-100">
              {c.documents.length} document{c.documents.length > 1 ? 's' : ''} joint
              {c.documents.length > 1 ? 's' : ''}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {c.documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-2xl transition-all gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">{doc.originalName}</p>
                    <p className="text-[11px] text-slate-400">
                      {doc.type} • {formatFileSize(doc.sizeBytes)}
                    </p>
                  </div>
                </div>

                <a
                  href={doc.downloadUrl}
                  download
                  className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-blue-700 text-slate-700 hover:text-white border border-slate-200 hover:border-blue-700 rounded-xl text-xs font-bold transition-all shadow-sm flex-shrink-0 min-h-[40px]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Télécharger</span>
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal de décision */}
      <DecisionModal
        isOpen={isDecisionOpen}
        onClose={() => setIsDecisionOpen(false)}
        currentStatus={c.statut}
        candidatName={`${c.nom} ${c.prenom}`}
        codeSuivi={c.codeSuivi}
        onSubmit={handleDecisionSubmit}
      />
    </AdminLayout>
  );
};
