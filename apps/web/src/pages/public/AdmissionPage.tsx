import React from 'react';
import { Link } from 'react-router-dom';
import { FileCheck, GraduationCap, CheckCircle2, AlertCircle, Calendar } from 'lucide-react';

export const AdmissionPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          Conditions d’Admission & Pièces à Fournir
        </h1>
        <p className="text-slate-600 text-sm sm:text-base">
          Toutes les informations officielles relatives aux diplômes requis, critères de sélection
          et documents justificatifs pour valider votre dossier à l'ISTM-Bukavu.
        </p>
      </div>

      {/* Critères d'éligibilité */}
      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xs space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-10 h-10 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center font-bold">
            1
          </div>
          <h2 className="text-xl font-bold text-slate-900">Conditions Générales d'Éligibilité</h2>
        </div>

        <ul className="space-y-3 text-sm text-slate-700">
          <li className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              Être titulaire d'un Diplôme d'État ou attestation de réussite homologuée par le
              Ministère de l'Éducation Nationale.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              Avoir obtenu un pourcentage égal ou supérieur à 50% aux épreuves de l'Examen d'État.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              Répondre aux critères d'aptitude physique et médicale requises pour les professions de
              santé.
            </span>
          </li>
        </ul>
      </div>

      {/* Pièces à numériser */}
      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xs space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-10 h-10 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center font-bold">
            2
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Pièces Justificatives à Déposer en Ligne
          </h2>
        </div>

        <p className="text-xs text-slate-500">
          Les fichiers doivent être au format <strong>PDF, JPEG ou PNG</strong> et ne pas dépasser
          la taille maximale de <strong>5 Mo</strong> par document.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2">
            <FileCheck className="w-6 h-6 text-blue-700" />
            <h4 className="font-bold text-slate-900 text-sm">1. Diplôme / Exetat</h4>
            <p className="text-xs text-slate-600">
              Copie lisible du Diplôme d'État ou attestation de réussite officielle.
            </p>
          </div>
          <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2">
            <FileCheck className="w-6 h-6 text-blue-700" />
            <h4 className="font-bold text-slate-900 text-sm">2. Pièce d'Identité</h4>
            <p className="text-xs text-slate-600">
              Carte d'électeur, Passeport ou Attestation d'identité en cours de validité.
            </p>
          </div>
          <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2">
            <FileCheck className="w-6 h-6 text-blue-700" />
            <h4 className="font-bold text-slate-900 text-sm">3. Photo Passeport</h4>
            <p className="text-xs text-slate-600">
              Photo d'identité récente sur fond neutre (format d'image clair).
            </p>
          </div>
        </div>
      </div>

      {/* Notice & CTA */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-950 text-white rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-lg">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-lg font-bold">Prêt à soumettre votre dossier ?</h3>
          <p className="text-xs text-slate-300">
            Le processus prend moins de 10 minutes. Préparez vos pièces numérisées.
          </p>
        </div>
        <Link
          to="/inscription"
          className="bg-white text-blue-900 hover:bg-slate-100 font-bold px-6 py-3 rounded-xl shadow-md transition-colors flex items-center gap-2 text-sm shrink-0"
        >
          <GraduationCap className="w-5 h-5" />
          Commencer mon Inscription
        </Link>
      </div>
    </div>
  );
};
