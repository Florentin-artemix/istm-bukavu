import React from 'react';
import { ApplicationStatus } from '../../features/admin/admin.types';
import { Clock, CheckCircle2, XCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: ApplicationStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const isSm = size === 'sm';

  switch (status) {
    case 'VALIDE':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 ${
            isSm ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs'
          }`}
        >
          <CheckCircle2 className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          <span>Validée</span>
        </span>
      );

    case 'REJETE':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-bold rounded-full bg-red-50 text-red-700 border border-red-200 ${
            isSm ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs'
          }`}
        >
          <XCircle className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          <span>Rejetée</span>
        </span>
      );

    case 'EN_ATTENTE':
    default:
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-bold rounded-full bg-amber-50 text-amber-700 border border-amber-200 ${
            isSm ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs'
          }`}
        >
          <Clock className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          <span>En attente</span>
        </span>
      );
  }
};
