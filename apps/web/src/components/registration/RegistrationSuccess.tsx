import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ApplicationSubmissionResult } from '@istm-bukavu/api-contracts';
import { CheckCircle, Copy, Check, Search, Printer, Home, ShieldCheck, Info } from 'lucide-react';

interface RegistrationSuccessProps {
  result: ApplicationSubmissionResult;
}

export const RegistrationSuccess: React.FC<RegistrationSuccessProps> = ({ result }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(result.codeSuivi);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Fallback
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-8 px-4 sm:px-0">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-xl text-center space-y-4">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 shadow-sm animate-bounce">
          <CheckCircle className="w-10 h-10 stroke-[2.5]" />
        </div>

        <div className="space-y-1">
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Dossier transmis avec succès
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 pt-2">
            Candidature Enregistrée !
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Félicitations{' '}
            <strong>
              {result.prenom} {result.nom}
            </strong>
            . Votre dossier a été réceptionné par le Secrétariat Général Académique de
            l'ISTM-Bukavu.
          </p>
        </div>

        {/* Code de suivi box */}
        <div className="mt-6 p-6 bg-slate-900 text-white rounded-2xl max-w-md mx-auto shadow-inner space-y-2">
          <span className="text-xs uppercase font-medium text-slate-400 tracking-wider">
            Votre Code de Suivi Unique
          </span>
          <div className="flex items-center justify-center gap-3">
            <span className="text-2xl sm:text-3xl font-mono font-extrabold tracking-widest text-emerald-400">
              {result.codeSuivi}
            </span>
            <button
              type="button"
              onClick={handleCopyCode}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition-colors"
              title="Copier le code de suivi"
            >
              {copied ? (
                <Check className="w-5 h-5 text-emerald-400" />
              ) : (
                <Copy className="w-5 h-5" />
              )}
            </button>
          </div>
          {copied && (
            <p className="text-[11px] text-emerald-400 font-semibold">
              Code copié dans le presse-papier !
            </p>
          )}
        </div>

        <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3 max-w-md mx-auto flex items-center justify-center gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>
            Notez précieusement ce code. Il est indispensable pour consulter l'état de votre
            admission.
          </span>
        </p>
      </div>

      {/* Recap details card */}
      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-md space-y-6">
        <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
          Récapitulatif de la Soumission
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block font-medium">Candidat :</span>
            <span className="font-bold text-slate-800 uppercase">
              {result.nom} {result.postnom} {result.prenom}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Email déclaré :</span>
            <span className="font-bold text-slate-800">{result.email}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Filière retenue :</span>
            <span className="font-extrabold text-blue-900">{result.filiereNom}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Niveau d'étude :</span>
            <span className="font-bold text-slate-800">{result.niveauLibelle}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Statut initial :</span>
            <span className="inline-block font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200 mt-0.5">
              En attente d'examen
            </span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Date & Heure :</span>
            <span className="font-semibold text-slate-700">
              {new Date(result.dateSoumission).toLocaleString('fr-FR')}
            </span>
          </div>
        </div>

        {/* Prochaines étapes */}
        <div className="bg-blue-50/50 rounded-2xl p-5 border border-blue-100 space-y-2.5">
          <div className="flex items-center gap-2 text-blue-900 font-bold text-xs uppercase">
            <Info className="w-4 h-4 text-blue-600" />
            <span>Que se passe-t-il ensuite ?</span>
          </div>
          <ol className="list-decimal list-inside text-xs text-slate-700 space-y-1.5 leading-relaxed">
            <li>
              Votre dossier est actuellement soumis à l'évaluation du Secrétariat Général
              Académique.
            </li>
            <li>
              Vous pouvez à tout moment vérifier la progression de l'examen via notre module de
              suivi en ligne.
            </li>
            <li>
              En cas de validation, une notification vous sera communiquée pour le dépôt physique de
              vos originaux au campus de Bukavu.
            </li>
          </ol>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={handlePrint}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-5 py-3 rounded-xl transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimer ce récapitulatif</span>
          </button>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Link
              to="/"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 px-5 py-3 rounded-xl transition-colors"
            >
              <Home className="w-4 h-4" />
              <span>Accueil</span>
            </Link>

            <Link
              to={`/suivi?code=${encodeURIComponent(result.codeSuivi)}`}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 px-6 py-3 rounded-xl shadow-md transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>Accéder au Suivi</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
