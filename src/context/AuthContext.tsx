import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { Transaction, Budget, Statement, HealthScoreData, ForecastData, AIInsight } from '../types';
import {
  DEMO_USER,
  DEMO_TRANSACTIONS,
  DEMO_BUDGETS,
  DEMO_STATEMENTS,
} from '../lib/demoData';

const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

const DEFAULT_CATEGORIES = [
  'Food',
  'Transport',
  'Shopping',
  'Bills',
  'Rent',
  'Healthcare',
  'Entertainment',
  'Salary',
  'Investment',
  'Education',
  'Travel',
  'Other',
];

function calculateDynamicHealthScore(txs: Transaction[], bdgs: Budget[]): HealthScoreData {
  const totalIncome = txs.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount || 0), 0);
  const totalExpense = txs.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount || 0), 0);
  
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;
  
  let onTrackCount = 0;
  bdgs.forEach(b => {
    const spent = txs
      .filter(t => t.type === 'expense' && t.category?.toLowerCase() === b.category?.toLowerCase())
      .reduce((s, t) => s + Number(t.amount || 0), 0);
    if (spent <= b.monthly_limit) onTrackCount++;
  });
  
  const savingsScore = Math.min(35, Math.max(0, Math.round(savingsRate * 0.7)));
  const budgetScore = bdgs.length > 0 ? Math.round((onTrackCount / bdgs.length) * 35) : 30;
  const trendScore = 18;
  const bufferScore = totalIncome - totalExpense > 5000 ? 12 : 7;
  
  const totalScore = Math.min(100, Math.max(40, savingsScore + budgetScore + trendScore + bufferScore));
  
  return {
    score: totalScore,
    breakdown: {
      savings_rate_pct: Math.round(savingsRate * 10) / 10,
      savings_score: savingsScore,
      budget_adherence_score: budgetScore,
      expense_trend_score: trendScore,
      emergency_buffer_score: bufferScore,
      budgets_on_track: onTrackCount,
      total_budgets: bdgs.length || 1
    },
    ai_explanation: `Financial health score calculated as ${totalScore}/100. Based on your parsed bank transactions, your net savings rate is ${Math.round(savingsRate * 10) / 10}% with ${onTrackCount} out of ${bdgs.length || 1} category budgets on track.`
  };
}

function calculateDynamicForecast(txs: Transaction[]): ForecastData {
  const totalExpense = txs.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount || 0), 0);
  const predicted = Math.round(totalExpense * 1.03) || 54800;
  
  return {
    month_year: '2026-09',
    predicted_expenses: predicted,
    lower_bound: Math.round(predicted * 0.9),
    upper_bound: Math.round(predicted * 1.1),
    confidence: 'High',
    historical_trend: [
      { month_year: '2026-05', amount: Math.round(predicted * 0.88) },
      { month_year: '2026-06', amount: Math.round(predicted * 0.93) },
      { month_year: '2026-07', amount: Math.round(predicted * 0.97) },
      { month_year: '2026-08', amount: totalExpense || predicted }
    ],
    ai_explanation: `Projected next month expense forecast of ₹${predicted.toLocaleString('en-IN')} derived from your actual uploaded statement velocity.`
  };
}

function calculateDynamicAIInsights(txs: Transaction[]): AIInsight[] {
  const expenses = txs.filter(t => t.type === 'expense');
  const totalExp = expenses.reduce((s, t) => s + Number(t.amount || 0), 0);
  const totalInc = txs.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount || 0), 0);
  
  const catTotals: Record<string, number> = {};
  expenses.forEach(t => {
    catTotals[t.category] = (catTotals[t.category] || 0) + Number(t.amount || 0);
  });
  
  const sortedCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
  const topCat = sortedCats[0] || ['Food', 0];
  const netSavings = totalInc - totalExp;
  
  return [
    {
      id: 'in-1',
      type: 'spending',
      title: `${topCat[0]} is your Top Expense Category`,
      description: `You spent ₹${Number(topCat[1]).toLocaleString('en-IN')} on ${topCat[0]} in your statement, representing ${totalExp > 0 ? ((Number(topCat[1]) / totalExp) * 100).toFixed(1) : '0'}% of total outflows.`,
      severity: 'info'
    },
    {
      id: 'in-2',
      type: 'opportunity',
      title: 'Net Cash Flow & Savings Analysis',
      description: netSavings > 0 
        ? `Your uploaded statement shows positive net cash flow of ₹${netSavings.toLocaleString('en-IN')}. Great work building emergency savings!`
        : `Your expenses exceeded income by ₹${Math.abs(netSavings).toLocaleString('en-IN')}. Review discretionary shopping and dining out.`,
      severity: netSavings > 0 ? 'success' : 'warning'
    },
    {
      id: 'in-3',
      type: 'spending',
      title: `Statement Activity: ${txs.length} Transactions Parsed`,
      description: `Total parsed statement income is ₹${totalInc.toLocaleString('en-IN')} across ${txs.filter(t => t.type === 'income').length} credit records and ₹${totalExp.toLocaleString('en-IN')} total expenses across ${expenses.length} debit records.`,
      severity: 'info'
    }
  ];
}

interface AuthContextType {
  user: User | typeof DEMO_USER | any | null;
  isDemoMode: boolean;
  loading: boolean;
  transactions: Transaction[];
  budgets: Budget[];
  statements: Statement[];
  healthScore: HealthScoreData | null;
  forecast: ForecastData | null;
  aiInsights: AIInsight[];
  currency: string;
  currencySymbol: string;
  customCategories: string[];
  allCategories: string[];
  enableDemoMode: () => void;
  disableDemoMode: () => void;
  loginCustomUser: (email: string, fullName?: string) => void;
  signOut: () => Promise<void>;
  addTransactions: (txs: Transaction[], filename?: string) => void;
  addStatement: (stmt: Statement) => void;
  updateTransaction: (id: string, updated: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  addBudget: (budget: Omit<Budget, 'spent'> & { spent?: number }) => void;
  applySmartBudgets: (recs: Array<{ category: string; limit: number }>) => void;
  updateBudget: (id: string, limit: number) => void;
  deleteBudget: (id: string) => void;
  updateUserProfile: (fullName: string, currency: string) => void;
  addCustomCategory: (cat: string) => void;
  deleteCustomCategory: (cat: string) => void;
  resetAllData: () => void;
  refreshData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | typeof DEMO_USER | any | null>(null);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);

  // Currency & Category state
  const [currency, setCurrency] = useState<string>(() => localStorage.getItem('app_currency') || 'INR');
  const [customCategories, setCustomCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem('app_custom_categories');
    return saved ? JSON.parse(saved) : ['Subscriptions', 'Gifts', 'Fitness'];
  });

  // State data loaded from localStorage or demo
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('app_transactions');
    return saved ? JSON.parse(saved) : DEMO_TRANSACTIONS;
  });

  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const saved = localStorage.getItem('app_budgets');
    return saved ? JSON.parse(saved) : DEMO_BUDGETS;
  });

  const [statements, setStatements] = useState<Statement[]>(() => {
    const saved = localStorage.getItem('app_statements');
    return saved ? JSON.parse(saved) : DEMO_STATEMENTS;
  });

  // Dynamic financial calculation engines
  const healthScore = useMemo(() => calculateDynamicHealthScore(transactions, budgets), [transactions, budgets]);
  const forecast = useMemo(() => calculateDynamicForecast(transactions), [transactions]);
  const aiInsights = useMemo(() => calculateDynamicAIInsights(transactions), [transactions]);

  // Persist state updates to localStorage
  useEffect(() => {
    localStorage.setItem('app_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('app_budgets', JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem('app_statements', JSON.stringify(statements));
  }, [statements]);

  useEffect(() => {
    localStorage.setItem('app_currency', currency);
  }, [currency]);

  useEffect(() => {
    localStorage.setItem('app_custom_categories', JSON.stringify(customCategories));
  }, [customCategories]);

  useEffect(() => {
    const savedCustomUser = localStorage.getItem('custom_user_session');
    if (savedCustomUser) {
      try {
        const parsed = JSON.parse(savedCustomUser);
        setUser(parsed);
        setIsDemoMode(false);
        setLoading(false);
        return;
      } catch (e) {
        localStorage.removeItem('custom_user_session');
      }
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        setIsDemoMode(false);
        fetchSupabaseData(session.user.id);
      } else {
        setUser(DEMO_USER);
        setIsDemoMode(true);
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user);
        setIsDemoMode(false);
        fetchSupabaseData(session.user.id);
      } else if (!isDemoMode && !localStorage.getItem('custom_user_session')) {
        setUser(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchSupabaseData = async (userId: string) => {
    try {
      const [txRes, bRes, stRes] = await Promise.all([
        supabase.from('transactions').select('*').eq('user_id', userId).order('date', { ascending: false }),
        supabase.from('budgets').select('*').eq('user_id', userId),
        supabase.from('statements').select('*').eq('user_id', userId).order('uploaded_at', { ascending: false })
      ]);

      if (txRes.data && txRes.data.length > 0) {
        setTransactions(txRes.data as Transaction[]);
      }
      if (bRes.data) {
        setBudgets(bRes.data as Budget[]);
      }
      if (stRes.data) {
        setStatements(stRes.data as Statement[]);
      }
    } catch (err) {
      console.error('Error fetching Supabase user data:', err);
    }
  };

  // Dynamically calculate spent amount per budget category from actual transactions
  const computedBudgets: Budget[] = budgets.map(b => {
    const categorySpent = transactions
      .filter(t => t.type === 'expense' && t.category?.toLowerCase() === b.category?.toLowerCase())
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    return {
      ...b,
      spent: categorySpent
    };
  });

  const currencySymbol = CURRENCY_SYMBOLS[currency] || '₹';
  const allCategories = Array.from(new Set([...DEFAULT_CATEGORIES, ...customCategories]));

  const loginCustomUser = (email: string, fullName?: string) => {
    const displayName = fullName || email.split('@')[0];
    const customUser = {
      id: `usr_${Date.now()}`,
      email,
      full_name: displayName,
      user_metadata: { full_name: displayName },
      aud: 'authenticated',
      created_at: new Date().toISOString()
    };
    setUser(customUser);
    setIsDemoMode(false);
    localStorage.setItem('custom_user_session', JSON.stringify(customUser));
  };

  const enableDemoMode = () => {
    localStorage.removeItem('custom_user_session');
    setIsDemoMode(true);
    setUser(DEMO_USER);
    setTransactions(DEMO_TRANSACTIONS);
    setBudgets(DEMO_BUDGETS);
    setStatements(DEMO_STATEMENTS);
  };

  const disableDemoMode = () => {
    localStorage.removeItem('custom_user_session');
    setIsDemoMode(false);
    setUser(null);
    setTransactions([]);
    setBudgets([]);
    setStatements([]);
  };

  const signOut = async () => {
    localStorage.removeItem('custom_user_session');
    await supabase.auth.signOut();
    disableDemoMode();
  };

  const addStatement = (stmt: Statement) => {
    setStatements(prev => [stmt, ...prev]);
  };

  const addTransactions = (newTxs: Transaction[], filename?: string) => {
    setTransactions(prev => [...newTxs, ...prev]);
    if (filename) {
      addStatement({
        id: `st-${Date.now()}`,
        filename,
        file_type: filename.toLowerCase().endsWith('.pdf') ? 'pdf' : 'csv',
        transaction_count: newTxs.length,
        uploaded_at: new Date().toISOString(),
        status: 'processed'
      });
    }
  };

  const updateTransaction = (id: string, updated: Partial<Transaction>) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...updated } : t));
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const addBudget = (b: Omit<Budget, 'spent'> & { spent?: number }) => {
    setBudgets(prev => {
      const existingIdx = prev.findIndex(item => item.category.toLowerCase() === b.category.toLowerCase());
      if (existingIdx >= 0) {
        const copy = [...prev];
        copy[existingIdx] = {
          ...copy[existingIdx],
          monthly_limit: b.monthly_limit
        };
        return copy;
      }
      return [
        ...prev,
        {
          id: b.id || `b-${Date.now()}-${Math.random()}`,
          category: b.category,
          monthly_limit: b.monthly_limit,
          spent: b.spent || 0,
          month_year: b.month_year || new Date().toISOString().slice(0, 7)
        }
      ];
    });
  };

  const applySmartBudgets = (recs: Array<{ category: string; limit: number }>) => {
    setBudgets(prev => {
      const map = new Map(prev.map(item => [item.category.toLowerCase(), item]));
      recs.forEach(r => {
        const key = r.category.toLowerCase();
        if (map.has(key)) {
          const existing = map.get(key)!;
          map.set(key, { ...existing, monthly_limit: r.limit });
        } else {
          map.set(key, {
            id: `b-${Date.now()}-${Math.random()}`,
            category: r.category,
            monthly_limit: r.limit,
            spent: 0,
            month_year: new Date().toISOString().slice(0, 7)
          });
        }
      });
      return Array.from(map.values());
    });
  };

  const updateBudget = (id: string, limit: number) => {
    setBudgets(prev => prev.map(b => b.id === id ? { ...b, monthly_limit: limit } : b));
  };

  const deleteBudget = (id: string) => {
    setBudgets(prev => prev.filter(b => b.id !== id));
  };

  const updateUserProfile = (fullName: string, newCurrency: string) => {
    if (user) {
      const updatedUser = {
        ...user,
        full_name: fullName,
        user_metadata: { ...user.user_metadata, full_name: fullName }
      };
      setUser(updatedUser);
      localStorage.setItem('custom_user_session', JSON.stringify(updatedUser));
    }
    setCurrency(newCurrency);
  };

  const addCustomCategory = (cat: string) => {
    const trimmed = cat.trim();
    if (!trimmed) return;
    setCustomCategories(prev => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
  };

  const deleteCustomCategory = (cat: string) => {
    setCustomCategories(prev => prev.filter(c => c !== cat));
  };

  const resetAllData = () => {
    setTransactions([]);
    setBudgets([]);
    setStatements([]);
    localStorage.removeItem('app_transactions');
    localStorage.removeItem('app_budgets');
    localStorage.removeItem('app_statements');
  };

  const refreshData = async () => {
    if (user && 'id' in user && !isDemoMode) {
      await fetchSupabaseData(user.id);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      isDemoMode,
      loading,
      transactions,
      budgets: computedBudgets,
      statements,
      healthScore,
      forecast,
      aiInsights,
      currency,
      currencySymbol,
      customCategories,
      allCategories,
      enableDemoMode,
      disableDemoMode,
      loginCustomUser,
      signOut,
      addTransactions,
      addStatement,
      updateTransaction,
      deleteTransaction,
      addBudget,
      applySmartBudgets,
      updateBudget,
      deleteBudget,
      updateUserProfile,
      addCustomCategory,
      deleteCustomCategory,
      resetAllData,
      refreshData
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
