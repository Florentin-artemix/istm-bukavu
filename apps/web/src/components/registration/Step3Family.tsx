import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Step3FamilySchema, Step3FamilyInput } from '@istm-bukavu/validation';
import { ArrowLeft, ArrowRight, Users, ShieldAlert } from 'lucide-react';

interface Step3FamilyProps {
  initialData?: Partial<Step3FamilyInput>;
  onNext: (data: Step3FamilyInput) => void;
  onBack: () => void;
}

export const Step3Family: React.FC<Step3FamilyProps> = ({ initialData, onNext, onBack }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Step3FamilyInput>({
    resolver: zodResolver(Step3FamilySchema),
    defaultValues: {
      nomPere: initialData?.nomPere || '',
      professionPere: initialData?.professionPere || '',
      nomMere: initialData?.nomMere || '',
      professionMere: initialData?.professionMere || '',
      nomTuteur: initialData?.nomTuteur || '',
      telephoneTuteur: initialData?.telephoneTuteur || '',
      relationTuteur: initialData?.relationTuteur || 'Père',
    },
  });

  return (
    <form
      onSubmit={handleSubmit(onNext)}
      className="space-y-8 bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-md"
    >
      <div className="border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-700">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Étape 3 : Filiation & Personne de Référence
            </h2>
            <p className="text-xs text-slate-500">
              Renseignez les coordonnées de vos parents et d'un contact en cas d'urgence.
            </p>
          </div>
        </div>
      </div>

      {/* Renseignements parentaux */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          Parents du candidat
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase">
              Nom complet du Père *
            </label>
            <input
              type="text"
              placeholder="Ex: MUKAMBA KASHALA Pierre"
              {...register('nomPere')}
              className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all ${
                errors.nomPere ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
              }`}
            />
            {errors.nomPere && <p className="text-xs text-red-600">{errors.nomPere.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase">
              Profession du Père (Optionnel)
            </label>
            <input
              type="text"
              placeholder="Ex: Enseignant / Commerçant / Fonctionnaire"
              {...register('professionPere')}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase">
              Nom complet de la Mère *
            </label>
            <input
              type="text"
              placeholder="Ex: NABINTU CIRUBA Marie"
              {...register('nomMere')}
              className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all ${
                errors.nomMere ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
              }`}
            />
            {errors.nomMere && <p className="text-xs text-red-600">{errors.nomMere.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase">
              Profession de la Mère (Optionnel)
            </label>
            <input
              type="text"
              placeholder="Ex: Infirmière / Ménagère / Commerçante"
              {...register('professionMere')}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>
      </div>

      {/* Personne de référence / contact d'urgence */}
      <div className="bg-amber-50/50 p-6 rounded-2xl border border-amber-100 space-y-4">
        <div className="flex items-center gap-2 text-amber-900">
          <ShieldAlert className="w-5 h-5 text-amber-700" />
          <h3 className="text-xs font-extrabold uppercase tracking-wider">
            Personne de référence / Contact d'urgence (Obligatoire)
          </h3>
        </div>
        <p className="text-xs text-slate-500">
          Personne à joindre impérativement par le Secrétariat Académique en cas d'urgence médicale
          ou administrative.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase">
              Nom du Référent / Tuteur *
            </label>
            <input
              type="text"
              placeholder="Ex: MUKAMBA Pierre"
              {...register('nomTuteur')}
              className={`w-full px-4 py-3 bg-white border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all ${
                errors.nomTuteur ? 'border-red-400' : 'border-slate-200'
              }`}
            />
            {errors.nomTuteur && <p className="text-xs text-red-600">{errors.nomTuteur.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase">
              Téléphone du Référent *
            </label>
            <input
              type="tel"
              placeholder="Ex: +243 970 000 000"
              {...register('telephoneTuteur')}
              className={`w-full px-4 py-3 bg-white border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all ${
                errors.telephoneTuteur ? 'border-red-400' : 'border-slate-200'
              }`}
            />
            {errors.telephoneTuteur && (
              <p className="text-xs text-red-600">{errors.telephoneTuteur.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase">
              Lien de parenté / Relation *
            </label>
            <select
              {...register('relationTuteur')}
              className={`w-full px-4 py-3 bg-white border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all ${
                errors.relationTuteur ? 'border-red-400' : 'border-slate-200'
              }`}
            >
              <option value="Père">Père</option>
              <option value="Mère">Mère</option>
              <option value="Oncle">Oncle</option>
              <option value="Tante">Tante</option>
              <option value="Frère / Sœur">Frère / Sœur</option>
              <option value="Tuteur légal">Tuteur légal</option>
              <option value="Conjoint(e)">Conjoint(e)</option>
              <option value="Autre">Autre</option>
            </select>
            {errors.relationTuteur && (
              <p className="text-xs text-red-600">{errors.relationTuteur.message}</p>
            )}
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
          <span>Retour au parcours</span>
        </button>

        <button
          type="submit"
          className="w-full sm:w-auto justify-center bg-blue-700 hover:bg-blue-800 text-white font-bold px-8 py-3.5 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 text-sm min-h-[44px]"
        >
          <span>Continuer vers les coordonnées</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
};
