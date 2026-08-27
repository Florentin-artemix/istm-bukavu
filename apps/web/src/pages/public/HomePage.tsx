import React from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  ShieldCheck,
  Award,
  CheckCircle2,
  ArrowRight,
  BookOpen,
  Users,
  Stethoscope,
  HeartPulse,
  Microscope,
  Pill,
  Building2,
  Sparkles,
} from 'lucide-react';
import { useFilieres } from '../../features/referentials/referentials.hooks';

export const HomePage: React.FC = () => {
  const { data: filieres, isLoading } = useFilieres();

  const getFiliereIcon = (code: string) => {
    switch (code) {
      case 'INF_GEN':
        return <Stethoscope className="w-6 h-6 text-blue-600" />;
      case 'SAGE_FEMME':
        return <HeartPulse className="w-6 h-6 text-rose-500" />;
      case 'LABO':
        return <Microscope className="w-6 h-6 text-emerald-600" />;
      case 'PHARMA':
        return <Pill className="w-6 h-6 text-purple-600" />;
      case 'NUT_DIET':
        return <Award className="w-6 h-6 text-amber-500" />;
      case 'GEST_INST':
        return <Building2 className="w-6 h-6 text-indigo-600" />;
      default:
        return <BookOpen className="w-6 h-6 text-blue-600" />;
    }
  };

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-900 via-blue-950 to-slate-900 text-white pt-16 pb-24 lg:pt-24 lg:pb-32">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-300 border border-blue-400/30 px-4 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Inscriptions Ouvertes pour l'Année Académique 2026-2027</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                Devenez un Acteur Majeur de la{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300">
                  Santé de Demain
                </span>
              </h1>
              <p className="text-lg text-slate-300 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
                L'Institut Supérieur des Techniques Médicales de Bukavu forme l'élite des
                professionnels de santé en République Démocratique du Congo. Soumettez votre
                candidature en 6 étapes simples.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
                <Link
                  to="/inscription"
                  className="w-full sm:w-auto bg-gradient-to-r from-blue-500 to-teal-400 hover:from-blue-600 hover:to-teal-500 text-white font-bold px-8 py-4 rounded-xl shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-3 text-base"
                >
                  <GraduationCap className="w-5 h-5" />
                  Déposer ma Candidature
                </Link>
                <Link
                  to="/filieres"
                  className="w-full sm:w-auto bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold px-6 py-4 rounded-xl transition-all flex items-center justify-center gap-2 text-sm"
                >
                  Découvrir les Filières
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Feature Card Preview */}
            <div className="lg:col-span-5">
              <div className="bg-white/10 backdrop-blur-xl border border-white/15 p-8 rounded-3xl shadow-2xl space-y-6">
                <div className="flex items-center gap-4 border-b border-white/10 pb-6">
                  <div className="w-14 h-14 bg-blue-500/20 border border-blue-400/30 rounded-2xl flex items-center justify-center text-blue-300">
                    <ShieldCheck className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Procédure Officielle</h3>
                    <p className="text-xs text-slate-300">
                      Système sécurisé et numérisé ISTM-Bukavu
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {[
                    'Formulaire réactif en 6 étapes guidées',
                    'Dépôt sécurisé des pièces justificatives',
                    'Code de suivi unique et instantané',
                    'Vérification en temps réel du statut',
                  ].map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-teal-400 shrink-0" />
                      <span className="text-sm text-slate-200 font-medium">{feature}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-white/10 text-center">
                  <Link
                    to="/suivi"
                    className="text-xs text-blue-300 hover:text-white font-semibold underline underline-offset-4"
                  >
                    Déjà inscrit ? Suivez l'avancement de votre dossier →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-20">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-3xl font-extrabold text-blue-700">6</div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">
              Filières Médicales
            </div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-blue-700">LMD</div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">
              Licence & Master
            </div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-blue-700">100%</div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">
              Diplômes Homologués
            </div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-blue-700">Bukavu</div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">
              Sud-Kivu, RDC
            </div>
          </div>
        </div>
      </section>

      {/* Filières Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl font-extrabold text-slate-900">Nos Filières d'Excellence</h2>
          <p className="text-slate-600 mt-2 text-base">
            Découvrez les cursus universitaires dispensés par le corps professoral qualifié de
            l'ISTM-Bukavu.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white h-48 rounded-2xl animate-pulse border border-slate-200"
              ></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filieres?.map((filiere) => (
              <div
                key={filiere.id}
                className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md border border-slate-200 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    {getFiliereIcon(filiere.code)}
                  </div>
                  <span className="inline-block px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-bold mb-2">
                    {filiere.parcours}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 leading-snug mb-1">
                    {filiere.nom}
                  </h3>
                  <p className="text-xs font-semibold text-slate-500 mb-3">{filiere.mention}</p>
                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {filiere.description}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-700">
                  <span>Mentions LMD</span>
                  <Link to="/filieres" className="hover:underline flex items-center gap-1">
                    En savoir plus →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Steps Section */}
      <section className="bg-slate-100/70 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold text-slate-900">
              Le Parcours d'Inscription en 6 Étapes
            </h2>
            <p className="text-slate-600 mt-2 text-sm">
              Un processus transparent et guidé pour garantir la validité de votre candidature.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { num: '1', title: 'Identité', desc: 'État civil & naissance' },
              { num: '2', title: 'Parcours', desc: 'Exetat & choix filières' },
              { num: '3', title: 'Filiation', desc: 'Parents & tuteur' },
              { num: '4', title: 'Contact', desc: 'Email, tél & motivation' },
              { num: '5', title: 'Documents', desc: 'Diplôme & pièce d’identité' },
              { num: '6', title: 'Validation', desc: 'Récapitulatif & suivi' },
            ].map((step) => (
              <div
                key={step.num}
                className="bg-white p-5 rounded-2xl border border-slate-200 text-center shadow-xs"
              >
                <div className="w-9 h-9 bg-blue-700 text-white font-bold rounded-full flex items-center justify-center mx-auto mb-3 text-sm">
                  {step.num}
                </div>
                <h4 className="text-sm font-bold text-slate-900 mb-1">{step.title}</h4>
                <p className="text-xs text-slate-500">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
