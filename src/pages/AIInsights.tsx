import React from 'react';
import { TrendingUp, PiggyBank, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { AIInsight } from '../types';

export const AIInsights: React.FC = () => {
  const { aiInsights } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-primary-text tracking-tight">
          AI Financial Insights
        </h1>
        <p className="text-xs sm:text-sm text-secondary-text mt-0.5">
          AI-generated spending anomalies, savings opportunities, and risk alerts powered by NVIDIA Nemotron-3.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-4">
          <div className="flex items-center space-x-2 text-accent">
            <TrendingUp className="w-5 h-5" />
            <h2 className="text-base font-bold text-primary-text">Spending Insights</h2>
          </div>

          <div className="space-y-3">
            {aiInsights.filter((i: AIInsight) => i.type === 'spending').map((item: AIInsight) => (
              <div key={item.id} className="glass-card rounded-xl p-4 border border-border space-y-2">
                <span className="text-[10px] font-bold text-accent bg-accent/15 px-2 py-0.5 rounded border border-accent/20">
                  Spending Trend
                </span>
                <h3 className="text-sm font-bold text-primary-text">{item.title}</h3>
                <p className="text-xs text-secondary-text leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center space-x-2 text-success">
            <PiggyBank className="w-5 h-5" />
            <h2 className="text-base font-bold text-primary-text">Savings Opportunities</h2>
          </div>

          <div className="space-y-3">
            {aiInsights.filter((i: AIInsight) => i.type === 'opportunity').map((item: AIInsight) => (
              <div key={item.id} className="glass-card rounded-xl p-4 border border-success/30 space-y-2">
                <span className="text-[10px] font-bold text-success bg-success/15 px-2 py-0.5 rounded border border-success/20">
                  Potential Savings
                </span>
                <h3 className="text-sm font-bold text-primary-text">{item.title}</h3>
                <p className="text-xs text-secondary-text leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center space-x-2 text-warning">
            <ShieldAlert className="w-5 h-5" />
            <h2 className="text-base font-bold text-primary-text">Risk Alerts</h2>
          </div>

          <div className="space-y-3">
            {aiInsights.filter((i: AIInsight) => i.type === 'risk').map((item: AIInsight) => (
              <div key={item.id} className="glass-card rounded-xl p-4 border border-warning/30 space-y-2">
                <span className="text-[10px] font-bold text-warning bg-warning/15 px-2 py-0.5 rounded border border-warning/20">
                  Attention Required
                </span>
                <h3 className="text-sm font-bold text-primary-text">{item.title}</h3>
                <p className="text-xs text-secondary-text leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
