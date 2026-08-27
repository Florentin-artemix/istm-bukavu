import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Step2AcademicSchema, Step2AcademicInput } from '@istm-bukavu/validation';
import { useFilieres, useNiveaux } from '../../features/referentials/referentials.hooks';
import { ArrowLeft, ArrowRight, BookOpen, Loader2 } from 'lucide-react';

interface Step2AcademicProps {
  initialData?: Partial<Step2AcademicInput>;
  onNext: (data: Step2AcademicInput) => void;
  onBack: () => void;
}

export const Step2Academic: React.FC<Step2AcademicProps> = ({ initialData, onNext, onBack }) => {
  const { data: filieres = [], isLoading: loadingFilieres } = useFilieres();
  const { data: niveaux = [], isLoading: loadingNiveaux } = useNiveaux();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Step2AcademicInput>({
    resolver: zodResolver(Step2AcademicSchema),
    defaultValues: {
      ecoleProvenance: initialData?.ecoleProvenance || '',
      optionSecondaire: initialData?.optionSecondaire || '',
      pourcentageExetat: initialData?.pourcentageExetat || 50,
      anneeObtentionExetat:
        initialData?.anneeObtentionExetat || new Date().getFullYear().toString(),
      filiereChoix1Id: initialData?.filiereChoix1Id || '',
      niveauChoix1Id: initialData?.niveauChoix1Id || '',
      filiereChoix2Id: initialData?.filiereChoix2Id || '',
      niveauChoix2Id: initialData?.niveauChoix2Id || '',
    },
  });

  const isLoadingReferentials = loadingFilieres || loadingNiveaux;

  return (
    <form
      onSubmit={handleSubmit(onNext)}
      className="space-y-8 bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-md"
    >
      <div className="border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-700">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Étape 2 : Parcours Scolaire & Choix
            </h2>
            <p className="text-xs text-slate-500">
              Renseignez vos résultats à l'Examen d'État et vos choix de filières.
            </p>
          </div>
        </div>
      </div>

      {/* Parcours secondaire */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase">
            École de Provenance *
          </label>
          <input
            type="text"
            placeholder="Ex: Institut Bwindi / Collège Alfajiri"
            {...register('ecoleProvenance')}
            className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all ${
              errors.ecoleProvenance ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
            }`}
          />
          {errors.ecoleProvenance && (
            <p className="text-xs text-red-600">{errors.ecoleProvenance.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase">
            Option Secondaire Suivie *
          </label>
          <input
            type="text"
            placeholder="Ex: Biologie-Chimie / Pédagogie Générale / Commerciale"
            {...register('optionSecondaire')}
            className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all ${
              errors.optionSecondaire ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
            }`}
          />
          {errors.optionSecondaire && (
            <p className="text-xs text-red-600">{errors.optionSecondaire.message}</p>
          )}
        </div>
      </div>

      {/* Résultats Exetat */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase">
            Pourcentage Obtenu à l'Exetat (%) *
          </label>
          <input
            type="number"
            step="0.1"
            min="50"
            max="100"
            placeholder="Ex: 62.5"
            {...register('pourcentageExetat')}
            className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all ${
              errors.pourcentageExetat ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
            }`}
          />
          <p className="text-xs text-slate-400">
            Le seuil minimal réglementaire d'admission est de 50%.
          </p>
          {errors.pourcentageExetat && (
            <p className="text-xs text-red-600">{errors.pourcentageExetat.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase">
            Année d'Obtention de l'Exetat *
          </label>
          <input
            type="text"
            placeholder="Ex: 2024"
            maxLength={4}
            {...register('anneeObtentionExetat')}
            className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all ${
              errors.anneeObtentionExetat ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
            }`}
          />
          {errors.anneeObtentionExetat && (
            <p className="text-xs text-red-600">{errors.anneeObtentionExetat.message}</p>
          )}
        </div>
      </div>

      {/* Premier Choix Académique */}
      <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100 space-y-4">
        <h3 className="text-sm font-extrabold text-blue-900 uppercase tracking-wider flex items-center gap-2">
          <span>1. Choix Principal (Obligatoire)</span>
        </h3>

        {isLoadingReferentials ? (
          <div className="flex items-center gap-2 py-4 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
            <span>Chargement des filières officielles...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase">
                Filière d'Étude *
              </label>
              <select
                {...register('filiereChoix1Id')}
                className={`w-full px-4 py-3 bg-white border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all ${
                  errors.filiereChoix1Id ? 'border-red-400' : 'border-slate-200'
                }`}
              >
                <option value="">Sélectionnez votre filière principale...</option>
                {filieres.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.nom} ({f.code}) — {f.parcours}
                  </option>
                ))}
              </select>
              {errors.filiereChoix1Id && (
                <p className="text-xs text-red-600">{errors.filiereChoix1Id.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase">
                Niveau d'Étude *
              </label>
              <select
                {...register('niveauChoix1Id')}
                className={`w-full px-4 py-3 bg-white border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all ${
                  errors.niveauChoix1Id ? 'border-red-400' : 'border-slate-200'
                }`}
              >
                <option value="">Sélectionnez le niveau...</option>
                {niveaux.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.libelle}
                  </option>
                ))}
              </select>
              {errors.niveauChoix1Id && (
                <p className="text-xs text-red-600">{errors.niveauChoix1Id.message}</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Second Choix Facultatif */}
      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
        <h3 className="text-sm font-extrabold text-slate-700 uppercase tracking-wider">
          2. Second Choix (Facultatif)
        </h3>
        <p className="text-xs text-slate-500">
          En cas de capacité d'accueil atteinte dans votre premier choix, la commission d'admission
          examinera votre second choix.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase">
              Filière alternative
            </label>
            <select
              {...register('filiereChoix2Id')}
              className={`w-full px-4 py-3 bg-white border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all ${
                errors.filiereChoix2Id ? 'border-red-400' : 'border-slate-200'
              }`}
            >
              <option value="">Aucun second choix</option>
              {filieres.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.nom} ({f.code}) — {f.parcours}
                </option>
              ))}
            </select>
            {errors.filiereChoix2Id && (
              <p className="text-xs text-red-600">{errors.filiereChoix2Id.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase">
              Niveau alternatif
            </label>
            <select
              {...register('niveauChoix2Id')}
              className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all"
            >
              <option value="">Sélectionnez le niveau...</option>
              {niveaux.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.libelle}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto justify-center text-slate-600 hover:text-slate-900 font-bold px-6 py-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all flex items-center gap-2 text-sm min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour à l'identité</span>
        </button>

        <button
          type="submit"
          className="w-full sm:w-auto justify-center bg-blue-700 hover:bg-blue-800 text-white font-bold px-8 py-3.5 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 text-sm min-h-[44px]"
        >
          <span>Continuer vers la filiation</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
};
