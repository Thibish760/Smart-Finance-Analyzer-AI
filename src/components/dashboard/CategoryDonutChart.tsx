import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import type { Transaction } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface CategoryDonutChartProps {
  transactions: Transaction[];
}

const CATEGORY_COLORS: Record<string, string> = {
  Food: '#38BDF8',
  Rent: '#818CF8',
  Shopping: '#F472B6',
  Transport: '#FBBF24',
  Bills: '#34D399',
  Entertainment: '#A78BFA',
  Healthcare: '#F87171',
  Investment: '#22C55E',
  Salary: '#10B981',
  Other: '#94A3B8'
};

export const CategoryDonutChart: React.FC<CategoryDonutChartProps> = ({ transactions }) => {
  const { currencySymbol } = useAuth();
  const categoryTotals: Record<string, number> = {};
  let totalExpense = 0;

  transactions.forEach((tx) => {
    if (tx.type === 'expense') {
      const cat = tx.category || 'Other';
      const amt = Number(tx.amount || 0);
      categoryTotals[cat] = (categoryTotals[cat] || 0) + amt;
      totalExpense += amt;
    }
  });

  const chartData = Object.entries(categoryTotals)
    .map(([name, value]) => ({
      name,
      value,
      percentage: totalExpense > 0 ? Math.round((value / totalExpense) * 100) : 0,
      color: CATEGORY_COLORS[name] || '#94A3B8'
    }))
    .sort((a, b) => b.value - a.value);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-card-elevated p-2.5 rounded-xl border border-border shadow-xl text-xs space-y-1">
          <p className="font-semibold text-primary-text">{data.name}</p>
          <p className="text-secondary-text">{currencySymbol}{data.value.toLocaleString('en-IN')} ({data.percentage}%)</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-card rounded-2xl p-5 border border-border flex flex-col justify-between font-sans">
      <div>
        <h2 className="text-base font-bold text-primary-text">Where your money goes</h2>
        <p className="text-xs text-muted-text mt-0.5">Category spending breakdown</p>
      </div>

      <div className="my-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="h-44 w-44 relative shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={75}
                paddingAngle={3}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="#111D2E" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-[10px] text-muted-text font-medium uppercase">Total</span>
            <span className="text-sm font-bold text-primary-text">{currencySymbol}{(totalExpense / 1000).toFixed(1)}k</span>
          </div>
        </div>

        <div className="flex-1 w-full space-y-2 max-h-48 overflow-y-auto pr-1">
          {chartData.slice(0, 5).map((item) => (
            <div key={item.name} className="flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2 truncate">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-secondary-text truncate">{item.name}</span>
              </div>
              <div className="flex items-center space-x-2 font-medium">
                <span className="text-primary-text">{currencySymbol}{item.value.toLocaleString('en-IN')}</span>
                <span className="text-muted-text text-[11px]">({item.percentage}%)</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
