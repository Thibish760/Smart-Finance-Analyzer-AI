import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, AlertTriangle } from 'lucide-react';
import type { Budget } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface BudgetProgressCardProps {
  budgets: Budget[];
}

export const BudgetProgressCard: React.FC<BudgetProgressCardProps> = ({ budgets }) => {
  const navigate = useNavigate();
  const { currencySymbol } = useAuth();

  return (
    <div className="glass-card rounded-xl p-5 border border-border flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-bold text-primary-text">Budget Status</h2>
          <p className="text-xs text-muted-text mt-0.5">Monthly allocation progress</p>
        </div>
        <button
          onClick={() => navigate('/budgets')}
          className="text-xs font-semibold text-accent hover:text-accent-light flex items-center space-x-1 cursor-pointer"
        >
          <span>Manage</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="space-y-4">
        {budgets.slice(0, 4).map((b) => {
          const limit = b.monthly_limit || 1;
          const spent = b.spent || 0;
          const pct = Math.round((spent / limit) * 100);

          let barColor = 'bg-accent';
          let textColor = 'text-accent';
          let statusBadge = null;

          if (pct >= 100) {
            barColor = 'bg-danger';
            textColor = 'text-danger';
            statusBadge = (
              <span className="flex items-center space-x-1 text-[10px] font-bold text-danger bg-danger/10 px-1.5 py-0.5 rounded border border-danger/20">
                <AlertTriangle className="w-3 h-3" />
                <span>Exceeded</span>
              </span>
            );
          } else if (pct >= 80) {
            barColor = 'bg-warning';
            textColor = 'text-warning';
            statusBadge = (
              <span className="text-[10px] font-bold text-warning bg-warning/10 px-1.5 py-0.5 rounded border border-warning/20">
                Near Limit
              </span>
            );
          }

          return (
            <div key={b.id || b.category} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2">
                  <span className="font-semibold text-primary-text">{b.category}</span>
                  {statusBadge}
                </div>
                <div className="text-secondary-text">
                  <span className="font-semibold text-primary-text">{currencySymbol}{spent.toLocaleString('en-IN')}</span>
                  <span className="text-muted-text font-normal"> / {currencySymbol}{limit.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="h-2 w-full bg-card-elevated rounded-full overflow-hidden border border-border/50">
                <div
                  className={`h-full ${barColor} transition-all duration-500 rounded-full`}
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>

              <div className="flex justify-end">
                <span className={`text-[10px] font-semibold ${textColor}`}>{pct}% used</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
