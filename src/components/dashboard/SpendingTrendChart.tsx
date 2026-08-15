import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import type { Transaction } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface SpendingTrendChartProps {
  transactions: Transaction[];
}

export const SpendingTrendChart: React.FC<SpendingTrendChartProps> = ({ transactions }) => {
  const [timeframe, setTimeframe] = useState<'7D' | '30D' | '3M' | '6M' | '1Y'>('30D');
  const { currencySymbol } = useAuth();

  const chartDataMap: Record<string, { date: string; income: number; expense: number }> = {};

  transactions.forEach((tx) => {
    const d = tx.date;
    if (!chartDataMap[d]) {
      chartDataMap[d] = { date: d, income: 0, expense: 0 };
    }
    if (tx.type === 'income') {
      chartDataMap[d].income += Number(tx.amount || 0);
    } else {
      chartDataMap[d].expense += Number(tx.amount || 0);
    }
  });

  const sortedData = Object.values(chartDataMap).sort((a, b) => a.date.localeCompare(b.date));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card-elevated p-3 rounded-xl border border-border shadow-xl text-xs space-y-1">
          <p className="font-semibold text-primary-text mb-1">{label}</p>
          <div className="flex items-center space-x-2 text-success">
            <span className="w-2 h-2 rounded-full bg-success inline-block" />
            <span>Income: {currencySymbol}{payload[0]?.value?.toLocaleString('en-IN') || 0}</span>
          </div>
          <div className="flex items-center space-x-2 text-danger">
            <span className="w-2 h-2 rounded-full bg-danger inline-block" />
            <span>Expenses: {currencySymbol}{payload[1]?.value?.toLocaleString('en-IN') || 0}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-card rounded-2xl p-5 border border-border font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-base font-bold text-primary-text">Spending Overview</h2>
          <p className="text-xs text-muted-text mt-0.5">Income vs Expenses trend over time</p>
        </div>

        <div className="flex items-center space-x-1 p-1 bg-card-elevated rounded-xl border border-border self-start sm:self-auto">
          {(['7D', '30D', '3M', '6M', '1Y'] as const).map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                timeframe === tf
                  ? 'bg-indigo-600 text-white shadow-md font-bold'
                  : 'text-secondary-text hover:text-primary-text'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      <div className="h-64 w-full">
        {sortedData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sortedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#F43F5E" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
              <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `${currencySymbol}${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="income" stroke="#10B981" strokeWidth={2.5} fillOpacity={1} fill="url(#incomeGrad)" />
              <Area type="monotone" dataKey="expense" stroke="#F43F5E" strokeWidth={2.5} fillOpacity={1} fill="url(#expenseGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-muted-text text-xs">
            No transaction trend data available yet.
          </div>
        )}
      </div>
    </div>
  );
};
