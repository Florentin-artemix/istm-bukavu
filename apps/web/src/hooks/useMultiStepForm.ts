import { useState, useCallback } from 'react';
import { CompleteApplicationInput } from '@istm-bukavu/validation';

export type ApplicationFilesState = {
  diplome: File | null;
  identite: File | null;
  photo: File | null;
  documentOptionnel: File | null;
};

const initialFormData: Partial<CompleteApplicationInput> = {
  nationalite: 'Congolaise',
  typeInscription: 'Nouvelle inscription',
  sexe: 'M',
};

const initialFiles: ApplicationFilesState = {
  diplome: null,
  identite: null,
  photo: null,
  documentOptionnel: null,
};

export function useMultiStepForm() {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [formData, setFormData] = useState<Partial<CompleteApplicationInput>>(initialFormData);
  const [files, setFiles] = useState<ApplicationFilesState>(initialFiles);

  const goToStep = useCallback((step: number) => {
    if (step >= 1 && step <= 6) {
      setCurrentStep(step);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const nextStep = useCallback(() => {
    setCurrentStep((prev) => {
      const next = Math.min(prev + 1, 6);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return next;
    });
  }, []);

  const prevStep = useCallback(() => {
    setCurrentStep((prev) => {
      const back = Math.max(prev - 1, 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return back;
    });
  }, []);

  const updateFormData = useCallback((partial: Partial<CompleteApplicationInput>) => {
    setFormData((prev) => ({ ...prev, ...partial }));
  }, []);

  const setFile = useCallback((key: keyof ApplicationFilesState, file: File | null) => {
    setFiles((prev) => ({ ...prev, [key]: file }));
  }, []);

  const resetForm = useCallback(() => {
    setCurrentStep(1);
    setFormData(initialFormData);
    setFiles(initialFiles);
  }, []);

  return {
    currentStep,
    formData,
    files,
    goToStep,
    nextStep,
    prevStep,
    updateFormData,
    setFile,
    resetForm,
  };
}
