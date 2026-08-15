import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Utensils, Car, Zap, DollarSign, Film } from 'lucide-react';
import type { Transaction } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface RecentTransactionsCardProps {
  transactions: Transaction[];
}

const getCategoryIcon = (category: string) => {
  switch (category.toLowerCase()) {
    case 'food': return Utensils;
    case 'shopping': return ShoppingBag;
    case 'transport': return Car;
    case 'bills': return Zap;
    case 'entertainment': return Film;
    default: return DollarSign;
  }
};

export const RecentTransactionsCard: React.FC<RecentTransactionsCardProps> = ({ transactions }) => {
  const navigate = useNavigate();
  const { currencySymbol } = useAuth();

  return (
    <div className="glass-card rounded-xl p-5 border border-border flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-bold text-primary-text">Recent Transactions</h2>
          <p className="text-xs text-muted-text mt-0.5">Latest statement activity</p>
        </div>
        <button
          onClick={() => navigate('/transactions')}
          className="text-xs font-semibold text-accent hover:text-accent-light flex items-center space-x-1 cursor-pointer"
        >
          <span>View all</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="space-y-3">
        {transactions.slice(0, 4).map((tx) => {
          const Icon = getCategoryIcon(tx.category);
          const isIncome = tx.type === 'income';

          return (
            <div
              key={tx.id}
              className="flex items-center justify-between p-2.5 rounded-lg bg-card-elevated/50 hover:bg-card-elevated border border-border/40 transition-all"
            >
              <div className="flex items-center space-x-3 truncate">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  isIncome ? 'bg-success/15 text-success' : 'bg-accent/15 text-accent'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <p className="text-xs font-semibold text-primary-text truncate">{tx.merchant || tx.description}</p>
                  <div className="flex items-center space-x-2 text-[11px] text-muted-text">
                    <span>{tx.category}</span>
                    <span>•</span>
                    <span>{tx.date}</span>
                  </div>
                </div>
              </div>

              <div className={`text-xs font-bold shrink-0 ${isIncome ? 'text-success' : 'text-primary-text'}`}>
                {isIncome ? '+' : '-'} {currencySymbol}{tx.amount.toLocaleString('en-IN')}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
