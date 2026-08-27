import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Erreur de chargement',
  message = 'Impossible de communiquer avec le serveur. Veuillez réessayer.',
  onRetry,
}) => (
  <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center max-w-md mx-auto my-8">
    <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
      <AlertTriangle className="w-6 h-6" />
    </div>
    <h3 className="text-base font-bold text-red-900 mb-1">{title}</h3>
    <p className="text-sm text-red-700 mb-6">{message}</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors shadow-sm"
      >
        <RefreshCw className="w-4 h-4" />
        Réessayer
      </button>
    )}
  </div>
);
