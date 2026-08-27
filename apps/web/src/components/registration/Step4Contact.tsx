import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Step4ContactSchema, Step4ContactInput } from '@istm-bukavu/validation';
import { ArrowLeft, ArrowRight, Mail } from 'lucide-react';

interface Step4ContactProps {
  initialData?: Partial<Step4ContactInput>;
  onNext: (data: Step4ContactInput) => void;
  onBack: () => void;
}

export const Step4Contact: React.FC<Step4ContactProps> = ({ initialData, onNext, onBack }) => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<Step4ContactInput>({
    resolver: zodResolver(Step4ContactSchema),
    defaultValues: {
      email: initialData?.email || '',
      telephone: initialData?.telephone || '',
      adresseResidence: initialData?.adresseResidence || '',
      lettreMotivation: initialData?.lettreMotivation || '',
    },
  });

  const lettreValue = watch('lettreMotivation') || '';

  return (
    <form
      onSubmit={handleSubmit(onNext)}
      className="space-y-8 bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-md"
    >
      <div className="border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-700">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Étape 4 : Coordonnées & Motivation
            </h2>
            <p className="text-xs text-slate-500">
              Ces coordonnées seront utilisées pour vous transmettre les notifications officielles.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase">
            Adresse Email Personnelle *
          </label>
          <input
            type="email"
            placeholder="votre.nom@gmail.com"
            {...register('email')}
            className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all ${
              errors.email ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
            }`}
          />
          <p className="text-xs text-slate-400">
            Assurez-vous d'avoir accès à cette adresse email.
          </p>
          {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase">
            Numéro de Téléphone (WhatsApp recommandé) *
          </label>
          <input
            type="tel"
            placeholder="Ex: +243 999 123 456"
            {...register('telephone')}
            className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all ${
              errors.telephone ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
            }`}
          />
          {errors.telephone && <p className="text-xs text-red-600">{errors.telephone.message}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-slate-700 uppercase">
          Adresse de Résidence Actuelle *
        </label>
        <input
          type="text"
          placeholder="Ex: N° 12, Avenue Patrice Lumumba, Commune d'Ibanda, Bukavu"
          {...register('adresseResidence')}
          className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all ${
            errors.adresseResidence ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
          }`}
        />
        {errors.adresseResidence && (
          <p className="text-xs text-red-600">{errors.adresseResidence.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold text-slate-700 uppercase">
            Lettre de Motivation / Projet Professionnel (Optionnel)
          </label>
          <span className="text-xs text-slate-400">{lettreValue.length} / 3000 car.</span>
        </div>
        <textarea
          rows={5}
          placeholder="Présentez brièvement vos motivations pour intégrer la filière médicale choisie à l'ISTM-Bukavu..."
          {...register('lettreMotivation')}
          className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all ${
            errors.lettreMotivation ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
          }`}
        />
        {errors.lettreMotivation && (
          <p className="text-xs text-red-600">{errors.lettreMotivation.message}</p>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto justify-center text-slate-600 hover:text-slate-900 font-bold px-6 py-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all flex items-center gap-2 text-sm min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour à la filiation</span>
        </button>

        <button
          type="submit"
          className="w-full sm:w-auto justify-center bg-blue-700 hover:bg-blue-800 text-white font-bold px-8 py-3.5 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 text-sm min-h-[44px]"
        >
          <span>Continuer vers les pièces justificatives</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
};
