import React, { useState } from 'react';
import { CompleteApplicationInput } from '@istm-bukavu/validation';
import { ApplicationFilesState } from '../../hooks/useMultiStepForm';
import { useFilieres, useNiveaux } from '../../features/referentials/referentials.hooks';
import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  User,
  BookOpen,
  Users,
  Mail,
  FileCheck,
  ShieldCheck,
  AlertCircle,
  Loader2,
} from 'lucide-react';

interface Step6SummaryProps {
  formData: Partial<CompleteApplicationInput>;
  files: ApplicationFilesState;
  onBack: () => void;
  onGoToStep: (step: number) => void;
  onSubmit: (declaration: boolean) => Promise<void>;
  isSubmitting: boolean;
  submitError: string | null;
}

export const Step6Summary: React.FC<Step6SummaryProps> = ({
  formData,
  files,
  onBack,
  onGoToStep,
  onSubmit,
  isSubmitting,
  submitError,
}) => {
  const [declaration, setDeclaration] = useState(false);
  const { data: filieres = [] } = useFilieres();
  const { data: niveaux = [] } = useNiveaux();

  const filiere1 = filieres.find((f) => f.id === formData.filiereChoix1Id);
  const niveau1 = niveaux.find((n) => n.id === formData.niveauChoix1Id);
  const filiere2 = filieres.find((f) => f.id === formData.filiereChoix2Id);
  const niveau2 = niveaux.find((n) => n.id === formData.niveauChoix2Id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!declaration || isSubmitting) return;
    await onSubmit(declaration);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-8 bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-md"
    >
      <div className="border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-700">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Étape 6 : Récapitulatif & Déclaration
            </h2>
            <p className="text-xs text-slate-500">
              Vérifiez attentivement vos informations avant la soumission définitive.
            </p>
          </div>
        </div>
      </div>

      {submitError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-500 mt-0.5" />
          <div>
            <p className="font-bold">Erreur lors de la soumission du dossier</p>
            <p className="text-xs mt-0.5">{submitError}</p>
          </div>
        </div>
      )}

      {/* Bloc 1 : Identité */}
      <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-xs uppercase tracking-wider">
            <User className="w-4 h-4 text-blue-600" />
            <span>1. État Civil & Résidence</span>
          </div>
          <button
            type="button"
            onClick={() => onGoToStep(1)}
            className="text-blue-600 hover:text-blue-800 text-xs font-semibold flex items-center gap-1"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Modifier</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block font-medium">Nom complet :</span>
            <span className="font-bold text-slate-800 uppercase">
              {formData.nom} {formData.postnom} {formData.prenom}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Sexe :</span>
            <span className="font-semibold text-slate-700">
              {formData.sexe === 'M' ? 'Masculin' : 'Féminin'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Date & Lieu de Naissance :</span>
            <span className="font-semibold text-slate-700">
              {formData.dateNaissance
                ? new Date(formData.dateNaissance).toLocaleDateString('fr-FR')
                : '—'}{' '}
              à {formData.lieuNaissance}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Nationalité & Origine :</span>
            <span className="font-semibold text-slate-700">
              {formData.nationalite} — {formData.provinceOrigine}
            </span>
          </div>
          <div className="col-span-2 sm:col-span-4">
            <span className="text-slate-400 block font-medium">Adresse de résidence :</span>
            <span className="font-semibold text-slate-700">
              {formData.avenueRue} {formData.numeroMaison ? `N° ${formData.numeroMaison}, ` : ''}Q/{' '}
              {formData.quartier}, C/ {formData.commune}, {formData.villeTerritoire}
            </span>
          </div>
        </div>
      </div>

      {/* Bloc 2 : Parcours & Choix */}
      <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-xs uppercase tracking-wider">
            <BookOpen className="w-4 h-4 text-blue-600" />
            <span>2. Parcours Scolaire & Choix Académiques</span>
          </div>
          <button
            type="button"
            onClick={() => onGoToStep(2)}
            className="text-blue-600 hover:text-blue-800 text-xs font-semibold flex items-center gap-1"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Modifier</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block font-medium">École de provenance :</span>
            <span className="font-bold text-slate-800">{formData.ecoleProvenance}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Option secondaire :</span>
            <span className="font-semibold text-slate-700">{formData.optionSecondaire}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Exetat (% et Année) :</span>
            <span className="font-bold text-blue-700">
              {formData.pourcentageExetat}% en {formData.anneeObtentionExetat}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Type d'inscription :</span>
            <span className="font-semibold text-slate-700">{formData.typeInscription}</span>
          </div>
          <div className="col-span-2">
            <span className="text-slate-400 block font-medium">1er Choix (Principal) :</span>
            <span className="font-extrabold text-blue-900">
              {filiere1 ? `${filiere1.nom} (${filiere1.code})` : '—'} — {niveau1?.libelle || '—'}
            </span>
          </div>
          <div className="col-span-2">
            <span className="text-slate-400 block font-medium">2nd Choix (Optionnel) :</span>
            <span className="font-semibold text-slate-700">
              {filiere2
                ? `${filiere2.nom} (${filiere2.code}) — ${niveau2?.libelle || ''}`
                : 'Aucun'}
            </span>
          </div>
        </div>
      </div>

      {/* Bloc 3 : Filiation & Contacts */}
      <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-xs uppercase tracking-wider">
            <Users className="w-4 h-4 text-blue-600" />
            <span>3. Filiation & Contacts d'Urgence</span>
          </div>
          <button
            type="button"
            onClick={() => onGoToStep(3)}
            className="text-blue-600 hover:text-blue-800 text-xs font-semibold flex items-center gap-1"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Modifier</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block font-medium">Père :</span>
            <span className="font-semibold text-slate-700">
              {formData.nomPere} {formData.professionPere ? `(${formData.professionPere})` : ''}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Mère :</span>
            <span className="font-semibold text-slate-700">
              {formData.nomMere} {formData.professionMere ? `(${formData.professionMere})` : ''}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Personne de référence :</span>
            <span className="font-bold text-slate-800">
              {formData.nomTuteur} ({formData.relationTuteur})
            </span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Téléphone Référent :</span>
            <span className="font-bold text-slate-800">{formData.telephoneTuteur}</span>
          </div>
        </div>
      </div>

      {/* Bloc 4 : Coordonnées personnelles */}
      <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-xs uppercase tracking-wider">
            <Mail className="w-4 h-4 text-blue-600" />
            <span>4. Coordonnées de Contact</span>
          </div>
          <button
            type="button"
            onClick={() => onGoToStep(4)}
            className="text-blue-600 hover:text-blue-800 text-xs font-semibold flex items-center gap-1"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Modifier</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block font-medium">Email personnel :</span>
            <span className="font-bold text-slate-800">{formData.email}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Téléphone :</span>
            <span className="font-bold text-slate-800">{formData.telephone}</span>
          </div>
        </div>
      </div>

      {/* Bloc 5 : Pièces jointes */}
      <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-xs uppercase tracking-wider">
            <FileCheck className="w-4 h-4 text-blue-600" />
            <span>5. Pièces Justificatives Fournies</span>
          </div>
          <button
            type="button"
            onClick={() => onGoToStep(5)}
            className="text-blue-600 hover:text-blue-800 text-xs font-semibold flex items-center gap-1"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Modifier</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold text-slate-700">Diplôme d’État :</span>
            <span className="text-slate-500 truncate">{files.diplome?.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold text-slate-700">Pièce d’identité :</span>
            <span className="text-slate-500 truncate">{files.identite?.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold text-slate-700">Photo passeport :</span>
            <span className="text-slate-500 truncate">{files.photo?.name}</span>
          </div>
          {files.documentOptionnel && (
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="font-semibold text-slate-700">Document optionnel :</span>
              <span className="text-slate-500 truncate">{files.documentOptionnel.name}</span>
            </div>
          )}
        </div>
      </div>

      {/* Déclaration sur l'honneur */}
      <div className="p-6 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-3">
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="declaration-honneur"
            checked={declaration}
            onChange={(e) => setDeclaration(e.target.checked)}
            className="mt-1 w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
          />
          <label
            htmlFor="declaration-honneur"
            className="text-xs text-slate-800 cursor-pointer leading-relaxed"
          >
            <strong className="block text-slate-900 mb-1">
              Déclaration sur l'honneur et engagement du candidat *
            </strong>
            Je certifie sur l’honneur l’exactitude de toutes les informations et pièces fournies. Je
            reconnais que toute falsification ou déclaration inexacte entraînera l'annulation
            immédiate de ma candidature et des poursuites disciplinaires ou légales conformément aux
            règlements de l'ISTM-Bukavu.
          </label>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="w-full sm:w-auto justify-center text-slate-600 hover:text-slate-900 font-bold px-6 py-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all flex items-center gap-2 text-sm disabled:opacity-50 min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour aux pièces</span>
        </button>

        <button
          type="submit"
          disabled={!declaration || isSubmitting}
          className="w-full sm:w-auto justify-center bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold px-8 py-3.5 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2 text-sm min-h-[44px]"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Traitement et transmission...</span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4" />
              <span>Soumettre définitivement ma candidature</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
