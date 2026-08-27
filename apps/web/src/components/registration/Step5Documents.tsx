import React, { useState } from 'react';
import { ApplicationFilesState } from '../../hooks/useMultiStepForm';
import {
  ArrowLeft,
  ArrowRight,
  UploadCloud,
  FileCheck,
  Trash2,
  AlertCircle,
  FileText,
} from 'lucide-react';

interface Step5DocumentsProps {
  files: ApplicationFilesState;
  onSetFile: (key: keyof ApplicationFilesState, file: File | null) => void;
  onNext: () => void;
  onBack: () => void;
}

interface DocConfig {
  key: keyof ApplicationFilesState;
  title: string;
  description: string;
  required: boolean;
  maxSizeBytes: number;
  accept: string;
  acceptLabel: string;
}

const docConfigs: DocConfig[] = [
  {
    key: 'diplome',
    title: 'Diplôme d’État ou Attestation de Réussite',
    description: 'Copie lisible du diplôme d’État ou de l’attestation officielle de réussite.',
    required: true,
    maxSizeBytes: 5 * 1024 * 1024,
    accept: '.pdf,image/jpeg,image/png',
    acceptLabel: 'PDF, JPG ou PNG (Max 5 Mo)',
  },
  {
    key: 'identite',
    title: 'Pièce d’Identité Officielle',
    description: 'Carte d’électeur, passeport valide ou attestation de naissance officielle.',
    required: true,
    maxSizeBytes: 5 * 1024 * 1024,
    accept: '.pdf,image/jpeg,image/png',
    acceptLabel: 'PDF, JPG ou PNG (Max 5 Mo)',
  },
  {
    key: 'photo',
    title: 'Photo Passeport Récente',
    description: 'Photo d’identité récente en couleur sur fond neutre/clair.',
    required: true,
    maxSizeBytes: 2 * 1024 * 1024,
    accept: 'image/jpeg,image/png',
    acceptLabel: 'JPG ou PNG (Max 2 Mo)',
  },
  {
    key: 'documentOptionnel',
    title: 'Document Complémentaire (Optionnel)',
    description: 'Relevé de notes, lettre de recommandation ou attestation de stage si applicable.',
    required: false,
    maxSizeBytes: 5 * 1024 * 1024,
    accept: '.pdf,image/jpeg,image/png',
    acceptLabel: 'PDF, JPG ou PNG (Max 5 Mo)',
  },
];

export const Step5Documents: React.FC<Step5DocumentsProps> = ({
  files,
  onSetFile,
  onNext,
  onBack,
}) => {
  const [errorMap, setErrorMap] = useState<Record<string, string>>({});

  const handleFileChange = (config: DocConfig, e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // Validation de taille
    if (selectedFile.size > config.maxSizeBytes) {
      const maxMb = Math.round(config.maxSizeBytes / (1024 * 1024));
      setErrorMap((prev) => ({
        ...prev,
        [config.key]: `Le fichier dépasse la limite autorisée de ${maxMb} Mo (${(selectedFile.size / (1024 * 1024)).toFixed(1)} Mo détectés).`,
      }));
      e.target.value = '';
      return;
    }

    // Validation basique de type
    const validExtensions = config.accept.split(',').map((s) => s.trim().toLowerCase());
    const fileExt = '.' + selectedFile.name.split('.').pop()?.toLowerCase();
    const isMimeValid = validExtensions.some((ext) => ext === fileExt || ext === selectedFile.type);

    if (!isMimeValid) {
      setErrorMap((prev) => ({
        ...prev,
        [config.key]: `Format non accepté. Formats autorisés : ${config.acceptLabel}.`,
      }));
      e.target.value = '';
      return;
    }

    // Fichier valide
    setErrorMap((prev) => {
      const next = { ...prev };
      delete next[config.key];
      return next;
    });
    onSetFile(config.key, selectedFile);
  };

  const handleRemove = (key: keyof ApplicationFilesState) => {
    onSetFile(key, null);
    setErrorMap((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(0)} Ko`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
  };

  // Vérification de la présence des 3 documents obligatoires
  const hasRequiredDocs = files.diplome !== null && files.identite !== null && files.photo !== null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasRequiredDocs) {
      const missing: string[] = [];
      if (!files.diplome) missing.push('Diplôme d’État');
      if (!files.identite) missing.push('Pièce d’identité');
      if (!files.photo) missing.push('Photo passeport');
      alert(`Veuillez fournir les pièces obligatoires manquantes : ${missing.join(', ')}.`);
      return;
    }
    onNext();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-8 bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-md"
    >
      <div className="border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-700">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Étape 5 : Pièces Justificatives
            </h2>
            <p className="text-xs text-slate-500">
              Téléversez les documents requis sous forme de scans ou photos nets et lisibles.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {docConfigs.map((config) => {
          const currentFile = files[config.key];
          const hasError = !!errorMap[config.key];

          return (
            <div
              key={config.key}
              className={`p-5 rounded-2xl border transition-all ${
                currentFile
                  ? 'bg-emerald-50/40 border-emerald-200'
                  : hasError
                    ? 'bg-red-50/30 border-red-200'
                    : 'bg-slate-50/50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">{config.title}</h3>
                    {config.required ? (
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-700">
                        Obligatoire
                      </span>
                    ) : (
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-200 text-slate-600">
                        Optionnel
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">{config.description}</p>
                  <p className="text-[11px] text-slate-400 font-mono">{config.acceptLabel}</p>
                </div>

                <div className="shrink-0">
                  {currentFile ? (
                    <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-xl border border-emerald-200 shadow-xs">
                      <FileCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                      <div className="text-left max-w-[180px] truncate">
                        <p className="text-xs font-semibold text-slate-800 truncate">
                          {currentFile.name}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {formatFileSize(currentFile.size)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemove(config.key)}
                        className="text-slate-400 hover:text-red-600 transition-colors p-1"
                        title="Supprimer ce fichier"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 font-semibold px-4 py-2.5 rounded-xl border border-slate-300 shadow-xs cursor-pointer text-xs transition-colors">
                      <UploadCloud className="w-4 h-4 text-blue-600" />
                      <span>Sélectionner le fichier</span>
                      <input
                        type="file"
                        accept={config.accept}
                        onChange={(e) => handleFileChange(config, e)}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              {hasError && (
                <div className="mt-3 flex items-center gap-1.5 text-xs text-red-600">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMap[config.key]}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!hasRequiredDocs && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
          <span>
            Les trois documents marqués <strong>Obligatoire</strong> (Diplôme, Pièce d'identité,
            Photo) doivent être fournis pour pouvoir passer au récapitulatif.
          </span>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto justify-center text-slate-600 hover:text-slate-900 font-bold px-6 py-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all flex items-center gap-2 text-sm min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour aux coordonnées</span>
        </button>

        <button
          type="submit"
          disabled={!hasRequiredDocs}
          className="w-full sm:w-auto justify-center bg-blue-700 hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold px-8 py-3.5 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 text-sm min-h-[44px]"
        >
          <span>Continuer vers le récapitulatif</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
};
