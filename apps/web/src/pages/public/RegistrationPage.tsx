import React, { useState } from 'react';
import { useMultiStepForm } from '../../hooks/useMultiStepForm';
import { StepProgressBar } from '../../components/registration/StepProgressBar';
import { Step1Identity } from '../../components/registration/Step1Identity';
import { Step2Academic } from '../../components/registration/Step2Academic';
import { Step3Family } from '../../components/registration/Step3Family';
import { Step4Contact } from '../../components/registration/Step4Contact';
import { Step5Documents } from '../../components/registration/Step5Documents';
import { Step6Summary } from '../../components/registration/Step6Summary';
import { RegistrationSuccess } from '../../components/registration/RegistrationSuccess';
import { submitApplication } from '../../features/applications/applications.api';
import { ApplicationSubmissionResult } from '@istm-bukavu/api-contracts';
import { GraduationCap, ShieldCheck } from 'lucide-react';

export const RegistrationPage: React.FC = () => {
  const { currentStep, formData, files, goToStep, nextStep, prevStep, updateFormData, setFile } =
    useMultiStepForm();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<ApplicationSubmissionResult | null>(
    null,
  );

  const handleFinalSubmit = async (declaration: boolean) => {
    if (!declaration) return;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const payloadData = {
        ...formData,
        declarationHonneur: true,
      };

      const multipartData = new FormData();
      multipartData.append('data', JSON.stringify(payloadData));

      if (files.diplome) {
        multipartData.append('diplome', files.diplome);
      }
      if (files.identite) {
        multipartData.append('identite', files.identite);
      }
      if (files.photo) {
        multipartData.append('photo', files.photo);
      }
      if (files.documentOptionnel) {
        multipartData.append('documentOptionnel', files.documentOptionnel);
      }

      const result = await submitApplication(multipartData);
      setSubmissionResult(result);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Une erreur imprévue est survenue lors de la soumission de votre dossier. Veuillez réessayer.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submissionResult) {
    return <RegistrationSuccess result={submissionResult} />;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Title & Introduction */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-xs font-bold">
          <GraduationCap className="w-4 h-4 text-blue-700" />
          <span>Portail Officiel des Inscriptions — Année Académique 2026-2027</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900">
          Formulaire de Candidature en Ligne
        </h1>
        <p className="text-sm text-slate-600 max-w-xl mx-auto">
          Complétez les 6 étapes ci-dessous pour soumettre votre dossier d'admission auprès du
          Secrétariat Général Académique.
        </p>
      </div>

      {/* Progress Bar */}
      <StepProgressBar currentStep={currentStep} onStepClick={goToStep} />

      {/* Step Components */}
      <div className="transition-all duration-300">
        {currentStep === 1 && (
          <Step1Identity
            initialData={formData}
            onNext={(data) => {
              updateFormData(data);
              nextStep();
            }}
          />
        )}

        {currentStep === 2 && (
          <Step2Academic
            initialData={formData}
            onNext={(data) => {
              updateFormData(data);
              nextStep();
            }}
            onBack={prevStep}
          />
        )}

        {currentStep === 3 && (
          <Step3Family
            initialData={formData}
            onNext={(data) => {
              updateFormData(data);
              nextStep();
            }}
            onBack={prevStep}
          />
        )}

        {currentStep === 4 && (
          <Step4Contact
            initialData={formData}
            onNext={(data) => {
              updateFormData(data);
              nextStep();
            }}
            onBack={prevStep}
          />
        )}

        {currentStep === 5 && (
          <Step5Documents files={files} onSetFile={setFile} onNext={nextStep} onBack={prevStep} />
        )}

        {currentStep === 6 && (
          <Step6Summary
            formData={formData}
            files={files}
            onBack={prevStep}
            onGoToStep={goToStep}
            onSubmit={handleFinalSubmit}
            isSubmitting={isSubmitting}
            submitError={submitError}
          />
        )}
      </div>

      {/* Confidentiality & Security Notice */}
      <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
        <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0" />
        <span>
          Vos données personnelles et documents sont protégés et traités de manière confidentielle
          par l'ISTM-Bukavu conformément aux directives académiques.
        </span>
      </div>
    </div>
  );
};
