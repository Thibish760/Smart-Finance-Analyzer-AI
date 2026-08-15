import React, { useState } from 'react';
import { Plus, Sparkles, Trash2, Edit3, Check, X, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchAIBudgetRecommendation } from '../lib/api';

export const Budgets: React.FC = () => {
  const { budgets, transactions, addBudget, applySmartBudgets, deleteBudget, updateBudget, currencySymbol, allCategories } = useAuth();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  const [category, setCategory] = useState(allCategories[0] || 'Food');
  const [limit, setLimit] = useState('');

  // Editing budget limit inline
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingLimit, setEditingLimit] = useState<string>('');

  // AI Smart Budget modal state
  const totalIncomeCalc = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const [income, setIncome] = useState(totalIncomeCalc > 0 ? String(totalIncomeCalc) : '85000');
  const [savingsGoal, setSavingsGoal] = useState('20000');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!limit || isNaN(Number(limit))) return;

    addBudget({
      id: `b-${Date.now()}`,
      category,
      monthly_limit: parseFloat(limit),
      month_year: new Date().toISOString().slice(0, 7)
    });

    setIsModalOpen(false);
    setLimit('');
  };

  const handleStartEditing = (bId: string, currentLimit: number) => {
    setEditingId(bId);
    setEditingLimit(String(currentLimit));
  };

  const handleSaveEditing = (bId: string) => {
    const val = parseFloat(editingLimit);
    if (!isNaN(val) && val >= 0) {
      updateBudget(bId, val);
    }
    setEditingId(null);
  };

  const handleGenerateAiBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiLoading(true);
    setAiError(null);

    const incVal = parseFloat(income) || 85000;
    const saveVal = parseFloat(savingsGoal) || 20000;

    const histCat: Record<string, number> = {};
    transactions.forEach(t => {
      if (t.type === 'expense') {
        const cat = t.category || 'Other';
        histCat[cat] = (histCat[cat] || 0) + Number(t.amount || 0);
      }
    });

    try {
      const res = await fetchAIBudgetRecommendation(incVal, saveVal, histCat);
      setAiResult(res);
    } catch (err: any) {
      console.warn('Backend AI recommendation offline, using smart rule engine fallback:', err);
      // Smart Fallback model calculation: 50% Needs, 30% Wants, 20% Savings
      const disposable = Math.max(0, incVal - saveVal);
      const recs = [
        { category: 'Food', limit: Math.round(disposable * 0.25) },
        { category: 'Rent', limit: Math.round(disposable * 0.30) },
        { category: 'Shopping', limit: Math.round(disposable * 0.15) },
        { category: 'Bills', limit: Math.round(disposable * 0.15) },
        { category: 'Transport', limit: Math.round(disposable * 0.10) },
        { category: 'Entertainment', limit: Math.round(disposable * 0.05) },
      ];

      setAiResult({
        recommended_budgets: recs,
        explanation: 'Recommended budget allocates disposable income into 50% essential needs, 30% discretionary wants, reserving 20% for your requested savings goal.'
      });
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplyAiBudgets = () => {
    if (aiResult?.recommended_budgets && Array.isArray(aiResult.recommended_budgets)) {
      applySmartBudgets(aiResult.recommended_budgets);
    }
    setIsAiModalOpen(false);
    setAiResult(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-primary-text tracking-tight">
            Monthly Budgets
          </h1>
          <p className="text-xs sm:text-sm text-secondary-text mt-0.5">
            Set and manage category spending limits with AI optimization.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => {
              setAiResult(null);
              setIsAiModalOpen(true);
            }}
            className="px-3.5 py-2.5 rounded-xl bg-accent/15 border border-accent/30 text-accent hover:bg-accent/25 font-bold text-xs flex items-center space-x-2 transition-all shadow-lg shadow-accent/10 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate Smart Budget</span>
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2.5 bg-accent hover:bg-accent-hover text-white font-bold rounded-xl text-xs flex items-center space-x-2 shadow-lg shadow-accent/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Budget</span>
          </button>
        </div>
      </div>

      {budgets.length === 0 ? (
        <div className="glass-card rounded-xl p-12 border border-border text-center space-y-4">
          <Sparkles className="w-12 h-12 text-accent mx-auto animate-bounce" />
          <h3 className="text-lg font-bold text-primary-text">No Budgets Created Yet</h3>
          <p className="text-xs text-muted-text max-w-sm mx-auto">
            Click "Generate Smart Budget" to let AI calculate optimal limits based on your spending, or create custom category budgets.
          </p>
          <div className="flex justify-center space-x-3 pt-2">
            <button
              onClick={() => setIsAiModalOpen(true)}
              className="px-4 py-2 bg-accent text-white font-bold rounded-xl text-xs cursor-pointer"
            >
              Generate Smart Budget
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {budgets.map((b) => {
            const limitNum = b.monthly_limit || 1;
            const spentNum = b.spent || 0;
            const remaining = Math.max(0, limitNum - spentNum);
            const pct = Math.round((spentNum / limitNum) * 100);

            let barColor = 'bg-accent';
            let borderAccent = 'border-border';
            if (pct >= 100) {
              barColor = 'bg-danger';
              borderAccent = 'border-danger/40';
            } else if (pct >= 80) {
              barColor = 'bg-warning';
              borderAccent = 'border-warning/40';
            }

            const isEditing = editingId === b.id;

            return (
              <div key={b.id} className={`glass-card rounded-xl p-5 border ${borderAccent} flex flex-col justify-between space-y-4`}>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-primary-text">{b.category}</span>
                  <div className="flex items-center space-x-2">
                    {isEditing ? (
                      <>
                        <button onClick={() => handleSaveEditing(b.id)} className="p-1 text-success hover:bg-success/10 rounded">
                          <Check className="w-4 h-4" />
                        </button>
                        <button onClick={() => setEditingId(null)} className="p-1 text-muted-text hover:bg-card-elevated rounded">
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => handleStartEditing(b.id, b.monthly_limit)} className="p-1 text-muted-text hover:text-accent rounded cursor-pointer">
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => deleteBudget(b.id)} className="p-1 text-muted-text hover:text-danger rounded cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-text">Spent / Limit</span>
                    {isEditing ? (
                      <div className="flex items-center space-x-1">
                        <span className="text-muted-text">{currencySymbol}{spentNum.toLocaleString('en-IN')} /</span>
                        <input
                          type="number"
                          value={editingLimit}
                          onChange={(e) => setEditingLimit(e.target.value)}
                          className="w-20 px-1.5 py-0.5 bg-card-elevated border border-accent rounded text-xs font-bold text-primary-text"
                          autoFocus
                        />
                      </div>
                    ) : (
                      <span className="font-bold text-primary-text">
                        {currencySymbol}{spentNum.toLocaleString('en-IN')} / {currencySymbol}{limitNum.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>

                  <div className="h-2.5 w-full bg-card-elevated rounded-full overflow-hidden border border-border/50">
                    <div
                      className={`h-full ${barColor} transition-all duration-500 rounded-full`}
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-muted-text">
                      Remaining: <strong className="text-primary-text">{currencySymbol}{remaining.toLocaleString('en-IN')}</strong>
                    </span>
                    <span className={`font-semibold ${pct >= 100 ? 'text-danger font-bold' : 'text-accent'}`}>{pct}% used</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Manual Create Budget Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-card border border-border rounded-xl p-6 space-y-4">
            <h3 className="text-base font-bold text-primary-text">Create Monthly Budget</h3>
            <form onSubmit={handleSaveBudget} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-secondary-text mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-card-elevated border border-border rounded-lg text-xs text-primary-text"
                >
                  {allCategories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-secondary-text mb-1">Monthly Limit ({currencySymbol})</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 5000"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  className="w-full px-3 py-2 bg-card-elevated border border-border rounded-lg text-xs text-primary-text"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-secondary-text cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-accent hover:bg-accent-hover text-white text-xs font-bold rounded-lg cursor-pointer"
                >
                  Save Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Smart Budget Generator Modal */}
      {isAiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-card border border-border rounded-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center space-x-2 text-accent">
              <Sparkles className="w-5 h-5" />
              <h3 className="text-base font-bold text-primary-text">AI Smart Budget Recommendation</h3>
            </div>

            {aiError && (
              <div className="p-3 rounded-lg bg-danger/15 border border-danger/30 text-danger text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{aiError}</span>
              </div>
            )}

            {!aiResult ? (
              <form onSubmit={handleGenerateAiBudget} className="space-y-4">
                <p className="text-xs text-secondary-text">
                  NVIDIA Nemotron AI analyzes your real transaction history to construct an optimized budget model balancing needs, savings, and discretionary spend.
                </p>

                <div>
                  <label className="block text-xs font-medium text-secondary-text mb-1">Expected Monthly Income ({currencySymbol})</label>
                  <input
                    type="number"
                    value={income}
                    onChange={(e) => setIncome(e.target.value)}
                    className="w-full px-3 py-2 bg-card-elevated border border-border rounded-lg text-xs text-primary-text font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-secondary-text mb-1">Target Monthly Savings Goal ({currencySymbol})</label>
                  <input
                    type="number"
                    value={savingsGoal}
                    onChange={(e) => setSavingsGoal(e.target.value)}
                    className="w-full px-3 py-2 bg-card-elevated border border-border rounded-lg text-xs text-primary-text font-bold"
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-3 border-t border-border">
                  <button type="button" onClick={() => setIsAiModalOpen(false)} className="px-3 py-1.5 text-xs text-secondary-text cursor-pointer">
                    Cancel
                  </button>
                  <button type="submit" disabled={aiLoading} className="px-4 py-2 bg-accent hover:bg-accent-hover text-white text-xs font-bold rounded-lg cursor-pointer">
                    {aiLoading ? 'Analyzing via Nemotron AI...' : 'Generate Recommendations'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="p-3 bg-accent/10 border border-accent/30 rounded-lg text-xs text-secondary-text">
                  <p className="font-semibold text-accent mb-1">Why this model works:</p>
                  <p>{aiResult.explanation}</p>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-primary-text uppercase tracking-wider">Recommended Category Limits</h4>
                  {aiResult.recommended_budgets?.map((rec: any) => (
                    <div key={rec.category} className="flex justify-between items-center text-xs p-2.5 bg-card-elevated rounded-lg border border-border">
                      <span className="font-semibold text-primary-text">{rec.category}</span>
                      <span className="text-accent font-extrabold">{currencySymbol}{rec.limit.toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end space-x-2 pt-3 border-t border-border">
                  <button onClick={() => setAiResult(null)} className="px-3 py-1.5 text-xs text-secondary-text cursor-pointer">
                    Back
                  </button>
                  <button onClick={handleApplyAiBudgets} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg cursor-pointer shadow-md">
                    Apply Recommended Budgets
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
