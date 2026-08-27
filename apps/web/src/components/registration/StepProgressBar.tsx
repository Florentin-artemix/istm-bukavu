import React from 'react';
import { Check, User, BookOpen, Users, Mail, FileText, CheckCircle2 } from 'lucide-react';

interface StepProgressBarProps {
  currentStep: number;
  onStepClick?: (step: number) => void;
}

const steps = [
  { number: 1, title: 'Identité', icon: User },
  { number: 2, title: 'Parcours & Choix', icon: BookOpen },
  { number: 3, title: 'Filiation', icon: Users },
  { number: 4, title: 'Contact', icon: Mail },
  { number: 5, title: 'Pièces', icon: FileText },
  { number: 6, title: 'Récapitulatif', icon: CheckCircle2 },
];

export const StepProgressBar: React.FC<StepProgressBarProps> = ({ currentStep, onStepClick }) => {
  return (
    <div className="w-full py-6">
      {/* Desktop & Tablet View */}
      <div className="hidden sm:flex items-center justify-between relative">
        {/* Background Connecting Line */}
        <div className="absolute left-0 top-5 h-1 w-full bg-slate-200 -z-10" />

        {/* Active Filled Line */}
        <div
          className="absolute left-0 top-5 h-1 bg-blue-600 transition-all duration-300 -z-10"
          style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
        />

        {steps.map((step) => {
          const isCompleted = currentStep > step.number;
          const isActive = currentStep === step.number;
          const Icon = step.icon;

          return (
            <div
              key={step.number}
              className="flex flex-col items-center cursor-pointer group"
              onClick={() => isCompleted && onStepClick?.(step.number)}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-200 border-2 ${
                  isCompleted
                    ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                    : isActive
                      ? 'bg-white border-blue-600 text-blue-600 shadow-md ring-4 ring-blue-100 scale-110'
                      : 'bg-white border-slate-300 text-slate-400'
                }`}
              >
                {isCompleted ? (
                  <Check className="w-5 h-5 stroke-[2.5]" />
                ) : (
                  <Icon className="w-4 h-4" />
                )}
              </div>
              <span
                className={`mt-2 text-xs font-medium text-center transition-colors ${
                  isActive
                    ? 'text-blue-700 font-bold'
                    : isCompleted
                      ? 'text-slate-700'
                      : 'text-slate-400'
                }`}
              >
                {step.title}
              </span>
            </div>
          );
        })}
      </div>

      {/* Mobile View */}
      <div className="sm:hidden bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="font-semibold text-blue-700 uppercase tracking-wider">
            Étape {currentStep} sur 6
          </span>
          <span className="font-bold text-slate-900">{steps[currentStep - 1]?.title}</span>
        </div>
        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
          <div
            className="bg-blue-600 h-full transition-all duration-300 rounded-full"
            style={{ width: `${(currentStep / steps.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
};
