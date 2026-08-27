import React from 'react';

interface LoadingSpinnerProps {
  label?: string;
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ label, message, size = 'md' }) => {
  const displayText = message || label || 'Chargement en cours...';
  const sizeClasses = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-4',
    lg: 'w-14 h-14 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      <div
        className={`${sizeClasses[size]} border-blue-200 border-t-blue-700 rounded-full animate-spin mb-3`}
      />
      <span className="text-xs font-semibold text-slate-500">{displayText}</span>
    </div>
  );
};
