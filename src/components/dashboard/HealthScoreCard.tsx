import React from 'react';
import { ShieldCheck, TrendingUp, PiggyBank, Target } from 'lucide-react';
import type { HealthScoreData } from '../../types';

interface HealthScoreCardProps {
  healthScore: HealthScoreData | null;
}

export const HealthScoreCard: React.FC<HealthScoreCardProps> = ({ healthScore }) => {
  const score = healthScore?.score || 84;
  const breakdown = healthScore?.breakdown || {
    savings_rate_pct: 44.8,
    savings_score: 30,
    budget_adherence_score: 27,
    expense_trend_score: 16,
    emergency_buffer_score: 11,
    budgets_on_track: 5,
    total_budgets: 6
  };
  const explanation = healthScore?.ai_explanation || 'Strong financial health score driven by robust savings rate and consistent budget adherence across categories.';

  let scoreColor = 'text-success';
  let badgeBg = 'bg-success/15 border-success/30';
  if (score < 50) {
    scoreColor = 'text-danger';
    badgeBg = 'bg-danger/15 border-danger/30';
  } else if (score < 75) {
    scoreColor = 'text-warning';
    badgeBg = 'bg-warning/15 border-warning/30';
  }

  return (
    <div className="glass-card-elevated rounded-xl p-5 border border-accent/20 relative overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center space-x-5">
          <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-border"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className={`${scoreColor} transition-all duration-1000 ease-out`}
                strokeDasharray={`${score}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className={`text-2xl font-extrabold tracking-tight ${scoreColor}`}>{score}</span>
              <span className="text-[10px] text-muted-text uppercase font-semibold">/ 100</span>
            </div>
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-primary-text">Financial Health Score</h2>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${badgeBg} ${scoreColor}`}>
                {score >= 80 ? 'Excellent' : score >= 65 ? 'Good' : 'Needs Attention'}
              </span>
            </div>
            <p className="text-xs text-secondary-text mt-1 max-w-md leading-relaxed">
              {explanation}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:w-auto shrink-0">
          <div className="bg-card/60 p-3 rounded-lg border border-border/60 text-center">
            <div className="flex items-center justify-center text-accent mb-1">
              <PiggyBank className="w-3.5 h-3.5" />
            </div>
            <span className="block text-xs font-bold text-primary-text">{breakdown.savings_rate_pct}%</span>
            <span className="block text-[10px] text-muted-text font-medium mt-0.5">Savings Rate</span>
          </div>

          <div className="bg-card/60 p-3 rounded-lg border border-border/60 text-center">
            <div className="flex items-center justify-center text-success mb-1">
              <Target className="w-3.5 h-3.5" />
            </div>
            <span className="block text-xs font-bold text-primary-text">
              {breakdown.budgets_on_track}/{breakdown.total_budgets}
            </span>
            <span className="block text-[10px] text-muted-text font-medium mt-0.5">Budgets On Track</span>
          </div>

          <div className="bg-card/60 p-3 rounded-lg border border-border/60 text-center">
            <div className="flex items-center justify-center text-warning mb-1">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
            <span className="block text-xs font-bold text-primary-text">{breakdown.expense_trend_score}/20</span>
            <span className="block text-[10px] text-muted-text font-medium mt-0.5">Expense Stability</span>
          </div>

          <div className="bg-card/60 p-3 rounded-lg border border-border/60 text-center">
            <div className="flex items-center justify-center text-accent mb-1">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
            <span className="block text-xs font-bold text-primary-text">{breakdown.emergency_buffer_score}/20</span>
            <span className="block text-[10px] text-muted-text font-medium mt-0.5">Emergency Buffer</span>
          </div>
        </div>
      </div>
    </div>
  );
};
