import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Step1IdentityInput } from '@istm-bukavu/validation';
import { ArrowRight, User } from 'lucide-react';

const Step1FormSchema = z.object({
  nom: z.string().trim().min(2, 'Nom obligatoire (min 2 caractères)'),
  postnom: z.string().trim().min(2, 'Postnom obligatoire (min 2 caractères)'),
  prenom: z.string().trim().min(2, 'Prénom obligatoire (min 2 caractères)'),
  sexe: z.enum(['M', 'F']),
  dateNaissance: z
    .string()
    .min(1, 'Date de naissance obligatoire')
    .refine((val) => {
      const d = new Date(val);
      if (isNaN(d.getTime())) return false;
      const age = (new Date().getTime() - d.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
      return age >= 14 && age <= 75;
    }, 'Âge invalide (doit avoir entre 14 et 75 ans)'),
  lieuNaissance: z.string().trim().min(2, 'Lieu de naissance obligatoire'),
  nationalite: z.string().trim().min(2, 'Nationalité obligatoire'),
  provinceOrigine: z.string().trim().min(2, 'Province d’origine obligatoire'),
  villeTerritoire: z.string().trim().min(2, 'Ville/Territoire obligatoire'),
  commune: z.string().trim().min(2, 'Commune obligatoire'),
  quartier: z.string().trim().min(2, 'Quartier obligatoire'),
  avenueRue: z.string().trim().min(2, 'Avenue/Rue obligatoire'),
  numeroMaison: z.string().trim().optional(),
  typeInscription: z.string().trim(),
});

type Step1FormData = z.infer<typeof Step1FormSchema>;

interface Step1IdentityProps {
  initialData?: Partial<Step1IdentityInput>;
  onNext: (data: Step1IdentityInput) => void;
}

export const Step1Identity: React.FC<Step1IdentityProps> = ({ initialData, onNext }) => {
  const dateStr = initialData?.dateNaissance
    ? (new Date(initialData.dateNaissance).toISOString().split('T')[0] ?? '')
    : '';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Step1FormData>({
    resolver: zodResolver(Step1FormSchema),
    defaultValues: {
      nom: initialData?.nom ?? '',
      postnom: initialData?.postnom ?? '',
      prenom: initialData?.prenom ?? '',
      sexe: initialData?.sexe ?? 'M',
      dateNaissance: dateStr,
      lieuNaissance: initialData?.lieuNaissance ?? '',
      nationalite: initialData?.nationalite ?? 'Congolaise',
      provinceOrigine: initialData?.provinceOrigine ?? 'Sud-Kivu',
      villeTerritoire: initialData?.villeTerritoire ?? 'Bukavu',
      commune: initialData?.commune ?? '',
      quartier: initialData?.quartier ?? '',
      avenueRue: initialData?.avenueRue ?? '',
      numeroMaison: initialData?.numeroMaison ?? '',
      typeInscription: initialData?.typeInscription ?? 'Nouvelle inscription',
    },
  });

  const onSubmit = (data: Step1FormData) => {
    onNext({
      ...data,
      dateNaissance: new Date(data.dateNaissance),
    });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-8 bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-md"
    >
      <div className="border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-700">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">Étape 1 : Identité & Origine</h2>
            <p className="text-xs text-slate-500">
              Renseignez fidèlement vos informations d'état civil.
            </p>
          </div>
        </div>
      </div>

      {/* Identité principale */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase">Nom *</label>
          <input
            type="text"
            placeholder="Ex: MUKAMBA"
            {...register('nom')}
            className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all uppercase ${
              errors.nom ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
            }`}
          />
          {errors.nom && <p className="text-xs text-red-600">{errors.nom.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase">Postnom *</label>
          <input
            type="text"
            placeholder="Ex: KASHALA"
            {...register('postnom')}
            className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all uppercase ${
              errors.postnom ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
            }`}
          />
          {errors.postnom && <p className="text-xs text-red-600">{errors.postnom.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase">Prénom *</label>
          <input
            type="text"
            placeholder="Ex: David"
            {...register('prenom')}
            className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all ${
              errors.prenom ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
            }`}
          />
          {errors.prenom && <p className="text-xs text-red-600">{errors.prenom.message}</p>}
        </div>
      </div>

      {/* Sexe, Date et Lieu de Naissance */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase">Sexe *</label>
          <div className="flex gap-4 pt-2">
            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="radio"
                value="M"
                {...register('sexe')}
                className="text-blue-600 focus:ring-blue-500"
              />
              <span>Masculin (M)</span>
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="radio"
                value="F"
                {...register('sexe')}
                className="text-blue-600 focus:ring-blue-500"
              />
              <span>Féminin (F)</span>
            </label>
          </div>
          {errors.sexe && <p className="text-xs text-red-600">{errors.sexe.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase">
            Date de Naissance *
          </label>
          <input
            type="date"
            {...register('dateNaissance')}
            className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all ${
              errors.dateNaissance ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
            }`}
          />
          {errors.dateNaissance && (
            <p className="text-xs text-red-600">{errors.dateNaissance.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase">
            Lieu de Naissance *
          </label>
          <input
            type="text"
            placeholder="Ex: Bukavu"
            {...register('lieuNaissance')}
            className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all ${
              errors.lieuNaissance ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
            }`}
          />
          {errors.lieuNaissance && (
            <p className="text-xs text-red-600">{errors.lieuNaissance.message}</p>
          )}
        </div>
      </div>

      {/* Nationalité, Province, Ville/Territoire */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase">Nationalité *</label>
          <input
            type="text"
            placeholder="Ex: Congolaise"
            {...register('nationalite')}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase">
            Province d’Origine *
          </label>
          <input
            type="text"
            placeholder="Ex: Sud-Kivu"
            {...register('provinceOrigine')}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          {errors.provinceOrigine && (
            <p className="text-xs text-red-600">{errors.provinceOrigine.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase">
            Ville / Territoire *
          </label>
          <input
            type="text"
            placeholder="Ex: Bukavu"
            {...register('villeTerritoire')}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          {errors.villeTerritoire && (
            <p className="text-xs text-red-600">{errors.villeTerritoire.message}</p>
          )}
        </div>
      </div>

      {/* Adresse de résidence */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase">Commune *</label>
          <input
            type="text"
            placeholder="Ex: Ibanda"
            {...register('commune')}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          {errors.commune && <p className="text-xs text-red-600">{errors.commune.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase">Quartier *</label>
          <input
            type="text"
            placeholder="Ex: Ndendere"
            {...register('quartier')}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          {errors.quartier && <p className="text-xs text-red-600">{errors.quartier.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase">Avenue / Rue *</label>
          <input
            type="text"
            placeholder="Ex: Avenue Maniema"
            {...register('avenueRue')}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          {errors.avenueRue && <p className="text-xs text-red-600">{errors.avenueRue.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase">N° (Optionnel)</label>
          <input
            type="text"
            placeholder="Ex: 14 B"
            {...register('numeroMaison')}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* Type d'inscription */}
      <div className="space-y-1.5 max-w-sm">
        <label className="block text-xs font-bold text-slate-700 uppercase">
          Type d'inscription
        </label>
        <select
          {...register('typeInscription')}
          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option value="Nouvelle inscription">Nouvelle inscription (L1 / G1)</option>
          <option value="Transfert">Transfert académique</option>
          <option value="Réinscription">Réinscription / Passerelle</option>
        </select>
      </div>

      {/* Submit button */}
      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="submit"
          className="w-full sm:w-auto justify-center bg-blue-700 hover:bg-blue-800 text-white font-bold px-8 py-3.5 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 text-sm min-h-[44px]"
        >
          <span>Continuer vers le parcours scolaire</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
};
