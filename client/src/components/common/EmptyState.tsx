import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { Button } from './Button';
import { Link } from 'react-router-dom';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionText?: string;
  actionHref?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionText,
  actionHref,
  onAction,
  className = '',
}) => {
  return (
    <div className={`flex flex-col items-center justify-center text-center p-8 sm:p-12 rounded-2xl bg-white border border-slate-100 shadow-soft max-w-lg mx-auto ${className}`}>
      <div className="p-4 rounded-2xl bg-primary-50 text-primary-600 mb-4 shadow-sm">
        {icon || <ShoppingBag className="w-8 h-8" />}
      </div>
      <h3 className="text-lg font-bold text-slate-900 mb-1.5">{title}</h3>
      <p className="text-xs text-slate-500 max-w-sm mb-6 leading-relaxed">{description}</p>
      {actionText && (
        actionHref ? (
          <Link to={actionHref}>
            <Button size="md" variant="primary">
              {actionText}
            </Button>
          </Link>
        ) : (
          <Button size="md" variant="primary" onClick={onAction}>
            {actionText}
          </Button>
        )
      )}
    </div>
  );
};
