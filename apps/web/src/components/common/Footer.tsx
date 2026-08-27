import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Col 1 : Branding */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <img
                src="/logo-istm.png"
                alt="Armoiries ISTM-Bukavu"
                className="w-10 h-10 object-contain rounded-lg bg-white p-0.5 shadow-sm"
              />
              <span className="text-lg font-bold text-white">ISTM-Bukavu</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Institut Supérieur des Techniques Médicales de Bukavu. Établissement d'enseignement
              supérieur public formant les cadres de la santé en RDC.
            </p>
          </div>

          {/* Col 2 : Liens Rapides */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Plateforme Web
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/inscription" className="hover:text-white transition-colors">
                  Formulaire d'Inscription
                </Link>
              </li>
              <li>
                <Link to="/filieres" className="hover:text-white transition-colors">
                  Filières et Offre de Formation
                </Link>
              </li>
              <li>
                <Link to="/admission" className="hover:text-white transition-colors">
                  Conditions d'Admission
                </Link>
              </li>
              <li>
                <Link to="/suivi" className="hover:text-white transition-colors">
                  Vérifier le statut d'un dossier
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3 : Contact & Localisation */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Contact & Secrétariat
            </h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>Karhale, Avenue de la Montagne, Ville de Bukavu, Sud-Kivu, RDC</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-blue-400 shrink-0" />
                <span>+243 970 000 000 / +243 810 000 000</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                <span>contact@istm-bukavu.ac.cd</span>
              </li>
            </ul>
          </div>

          {/* Col 4 : Sécurité & Administration */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Administration
            </h4>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Espace réservé aux agents académiques et administrateurs autorisés pour le traitement
              des candidatures.
            </p>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              Accès Secrétariat Académique
            </Link>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} ISTM-Bukavu. Tous droits réservés.</p>
          <p className="flex items-center gap-1">
            <span>Plateforme conforme aux standards LMD et sécurité REST</span>
          </p>
        </div>
      </div>
    </footer>
  );
};
