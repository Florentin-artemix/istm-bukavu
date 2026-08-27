import React from 'react';
import { Building, Award, Users, Globe } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <span className="px-3.5 py-1 bg-blue-50 text-blue-700 font-bold text-xs rounded-full">
          Institution Publique RDC
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          À Propos de l'ISTM-Bukavu
        </h1>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          L'Institut Supérieur des Techniques Médicales de Bukavu est un établissement
          d'enseignement supérieur public formant des professionnels hautement qualifiés dans les
          disciplines infirmières, médicales et de gestion sanitaire.
        </p>
      </div>

      {/* Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center font-bold">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">Excellence Académique</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Programmes d'études rigoureux alignés sur les standards LMD et adaptés aux besoins du
            système de santé en RDC.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-12 h-12 bg-teal-50 text-teal-700 rounded-xl flex items-center justify-center font-bold">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">Pratique & Stagiaires</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Partenariats cliniques avec les grands hôpitaux généraux de référence de Bukavu et du
            Sud-Kivu.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-12 h-12 bg-purple-50 text-purple-700 rounded-xl flex items-center justify-center font-bold">
            <Globe className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">Recherche & Santé Publique</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Projets de recherche appliquée axés sur la santé communautaire, l'obstétrique et la
            nutrition.
          </p>
        </div>
      </div>
    </div>
  );
};
