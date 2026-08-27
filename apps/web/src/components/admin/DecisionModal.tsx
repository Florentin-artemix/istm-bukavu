import React, { useState } from 'react';
import { ApplicationStatus, UpdateApplicationStatusDto } from '../../features/admin/admin.types';
import { CheckCircle2, XCircle, AlertCircle, Loader2, X } from 'lucide-react';

interface DecisionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentStatus: ApplicationStatus;
  candidatName: string;
  codeSuivi: string;
  onSubmit: (dto: UpdateApplicationStatusDto) => Promise<void>;
}

export const DecisionModal: React.FC<DecisionModalProps> = ({
  isOpen,
  onClose,
  currentStatus,
  candidatName,
  codeSuivi,
  onSubmit,
}) => {
  const [targetStatus, setTargetStatus] = useState<'VALIDE' | 'REJETE'>('VALIDE');
  const [motifRejet, setMotifRejet] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (targetStatus === 'REJETE' && motifRejet.trim().length < 5) {
      setErrorMessage('Un motif précis d’au moins 5 caractères est obligatoire en cas de rejet.');
      return;
    }

    try {
      setIsSubmitting(true);
      await onSubmit({
        statut: targetStatus,
        motifRejet: targetStatus === 'REJETE' ? motifRejet.trim() : undefined,
      });
      onClose();
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Une erreur est survenue lors de la décision.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Décision d’Admission</h3>
            <p className="text-xs text-slate-500">
              Dossier {codeSuivi} — <span className="font-semibold">{candidatName}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {errorMessage && (
            <div className="flex items-start gap-3 p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">
              Statut Actuel
            </label>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 font-medium">
              Statut en cours : <span className="font-bold text-slate-900">{currentStatus}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">
              Nouvelle Décision *
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label
                className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                  targetStatus === 'VALIDE'
                    ? 'border-emerald-500 bg-emerald-50/40 ring-2 ring-emerald-500/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="decision"
                  value="VALIDE"
                  checked={targetStatus === 'VALIDE'}
                  onChange={() => setTargetStatus('VALIDE')}
                  className="sr-only"
                />
                <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-emerald-900">Valider</p>
                  <p className="text-[11px] text-emerald-700">Dossier accepté</p>
                </div>
              </label>

              <label
                className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                  targetStatus === 'REJETE'
                    ? 'border-red-500 bg-red-50/40 ring-2 ring-red-500/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="decision"
                  value="REJETE"
                  checked={targetStatus === 'REJETE'}
                  onChange={() => setTargetStatus('REJETE')}
                  className="sr-only"
                />
                <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center text-red-700">
                  <XCircle className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-red-900">Rejeter</p>
                  <p className="text-[11px] text-red-700">Refus motivé</p>
                </div>
              </label>
            </div>
          </div>

          {targetStatus === 'REJETE' && (
            <div className="space-y-1.5 animate-in fade-in duration-150">
              <label className="block text-xs font-bold text-slate-700 uppercase">
                Motif explicite du rejet *
              </label>
              <textarea
                value={motifRejet}
                onChange={(e) => setMotifRejet(e.target.value)}
                placeholder="Indiquez clairement au candidat la raison du rejet (ex: Moyenne d'Exetat insuffisante, documents illisibles...)"
                rows={3}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-600 transition-all"
                required
              />
              <p className="text-[11px] text-slate-500">
                Ce motif sera consultable par le candidat sur son espace de suivi sécurisé.
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white rounded-xl shadow-md transition-all ${
                targetStatus === 'VALIDE'
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/30'
                  : 'bg-red-600 hover:bg-red-700 shadow-red-600/30'
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Enregistrement...</span>
                </>
              ) : (
                <span>Confirmer la décision</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
