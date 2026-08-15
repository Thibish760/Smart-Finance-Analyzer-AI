import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import type { AIInsight } from '../../types';

interface AIInsightBannerProps {
  insights: AIInsight[];
}

export const AIInsightBanner: React.FC<AIInsightBannerProps> = ({ insights }) => {
  const navigate = useNavigate();

  const topInsight = insights[0] || {
    title: 'Shopping expenses increased 18%',
    description: 'Shopping expenses increased compared with your previous month. At the current spending rate, you may exceed your shopping budget by approximately ₹1,200.',
    severity: 'warning'
  };

  return (
    <div className="glass-card-elevated rounded-xl p-5 border border-accent/30 relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start space-x-3.5">
        <div className="w-10 h-10 rounded-xl bg-accent/20 border border-accent/40 flex items-center justify-center text-accent shrink-0 mt-0.5">
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>

        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-accent uppercase tracking-wider">AI Financial Insight</span>
            <span className="text-[10px] bg-accent/15 text-accent border border-accent/30 px-2 py-0.5 rounded-full font-semibold">
              Nemotron-3 AI
            </span>
          </div>
          <h3 className="text-sm font-bold text-primary-text mt-1">{topInsight.title}</h3>
          <p className="text-xs text-secondary-text mt-1 max-w-2xl leading-relaxed">
            {topInsight.description}
          </p>
        </div>
      </div>

      <button
        onClick={() => navigate('/ai-insights')}
        className="px-4 py-2 bg-card-elevated hover:bg-border border border-accent/30 rounded-lg text-xs font-semibold text-accent hover:text-accent-light flex items-center space-x-1.5 shrink-0 self-start sm:self-center transition-all"
      >
        <span>View detailed insights</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
