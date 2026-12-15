import React from 'react';
import { Link } from 'react-router-dom';
import { Coins, Gift } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { ROUTES_CREDITS, hasUnlimitedCredits } from '../../config/credits';

interface CreditBalanceBadgeProps {
  className?: string;
  showLabel?: boolean;
  showGift?: boolean;
}

const CreditBalanceBadge: React.FC<CreditBalanceBadgeProps> = ({
  className = '',
  showLabel = true,
  showGift = false,
}) => {
  const { user, isAuthenticated } = useAuthStore();
  if (!isAuthenticated) return null;

  const credits = user?.credits ?? 0;
  const unlimited = hasUnlimitedCredits(user);

  return (
    <Link
      to={ROUTES_CREDITS.packages}
      className={`inline-flex items-center gap-1.5 text-sm font-bold text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-3 py-1.5 rounded-3xl hover:bg-amber-100 dark:hover:bg-amber-950/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${className}`}
      title="Ver paquetes de créditos"
    >
      <Coins className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden />
      {showLabel ? (
        <span className="inline-flex items-center gap-1">
          Saldo: <strong>{unlimited ? 'Ilimitado' : credits}</strong>
          {showGift && (
            <Gift className="w-3.5 h-3.5 text-violet-600 dark:text-violet-300" aria-hidden />
          )}
          {unlimited ? '' : ' créditos'}
        </span>
      ) : (
        <span className="inline-flex items-center gap-1">
          <strong>{unlimited ? '∞' : credits}</strong>
          {showGift && (
            <Gift className="w-3.5 h-3.5 text-violet-600 dark:text-violet-300" aria-hidden />
          )}
        </span>
      )}
    </Link>
  );
};

export default CreditBalanceBadge;
