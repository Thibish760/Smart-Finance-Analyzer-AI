import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet, TrendingUp, TrendingDown, PiggyBank, Upload } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { HealthScoreCard } from '../components/dashboard/HealthScoreCard';
import { SpendingTrendChart } from '../components/dashboard/SpendingTrendChart';
import { CategoryDonutChart } from '../components/dashboard/CategoryDonutChart';
import { BudgetProgressCard } from '../components/dashboard/BudgetProgressCard';
import { RecentTransactionsCard } from '../components/dashboard/RecentTransactionsCard';

export const Dashboard: React.FC = () => {
  const { user, transactions, budgets, healthScore, currencySymbol } = useAuth();
  const navigate = useNavigate();

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const totalBalance = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? Math.max(0, ((totalIncome - totalExpenses) / totalIncome) * 100) : 0;

  const userName = user && 'full_name' in user && user.full_name
    ? user.full_name
    : (user?.user_metadata?.full_name || 'User');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-primary-text tracking-tight">
            Good day, {userName}
          </h1>
          <p className="text-xs sm:text-sm text-secondary-text mt-0.5">
            Here's your real-time financial overview and analytics.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => navigate('/statements/upload')}
            className="px-3.5 py-2 rounded-xl bg-card-elevated hover:bg-border text-xs font-semibold text-secondary-text border border-border flex items-center space-x-2 transition-all cursor-pointer"
          >
            <Upload className="w-4 h-4 text-accent" />
            <span>Upload Statement</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-xl p-5 border border-border flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-text uppercase tracking-wider">Total Balance</span>
            <div className="w-8 h-8 rounded-lg bg-accent/15 text-accent flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-extrabold text-primary-text tracking-tight">
              {currencySymbol}{totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </h3>
            <p className="text-[11px] text-success font-semibold mt-1 flex items-center space-x-1">
              <TrendingUp className="w-3 h-3 inline" />
              <span>Real-time calculated</span>
            </p>
          </div>
        </div>

        <div className="glass-card rounded-xl p-5 border border-border flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-text uppercase tracking-wider">Total Income</span>
            <div className="w-8 h-8 rounded-lg bg-success/15 text-success flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-extrabold text-success tracking-tight">
              {currencySymbol}{totalIncome.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </h3>
            <p className="text-[11px] text-muted-text mt-1">Total credited</p>
          </div>
        </div>

        <div className="glass-card rounded-xl p-5 border border-border flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-text uppercase tracking-wider">Total Expenses</span>
            <div className="w-8 h-8 rounded-lg bg-danger/15 text-danger flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-extrabold text-danger tracking-tight">
              {currencySymbol}{totalExpenses.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </h3>
            <p className="text-[11px] text-muted-text mt-1">Total debited</p>
          </div>
        </div>

        <div className="glass-card rounded-xl p-5 border border-border flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-text uppercase tracking-wider">Savings Rate</span>
            <div className="w-8 h-8 rounded-lg bg-accent/15 text-accent flex items-center justify-center">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-extrabold text-primary-text tracking-tight">
              {savingsRate.toFixed(1)}%
            </h3>
            <p className="text-[11px] text-accent font-semibold mt-1">
              Target goal: 30.0%
            </p>
          </div>
        </div>
      </div>

      <HealthScoreCard healthScore={healthScore} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SpendingTrendChart transactions={transactions} />
        </div>
        <div>
          <CategoryDonutChart transactions={transactions} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <BudgetProgressCard budgets={budgets} />
        <RecentTransactionsCard transactions={transactions} />
      </div>
    </div>
  );
};
