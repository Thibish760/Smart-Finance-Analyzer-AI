import type { Transaction, Budget, ForecastData, HealthScoreData, AIInsight } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export async function parseStatementFile(file: File): Promise<{ filename: string; transactions: Transaction[] }> {
  const formData = new FormData();
  formData.append('file', file);

  try {
    const res = await fetch(`${API_BASE_URL}/statements/parse`, {
      method: 'POST',
      body: formData,
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({ detail: 'Failed to process statement file' }));
      throw new Error(errorData.detail || 'Failed to process statement file');
    }

    return await res.json();
  } catch (err: any) {
    if (err.name === 'TypeError' || err.message?.includes('Failed to fetch') || err.message?.includes('NetworkError')) {
      // If client uploads CSV/txt, run client-side fallback parser
      if (file.name.match(/\.(csv|txt)$/i)) {
        const txs = await clientSideParseCSV(file);
        if (txs.length > 0) {
          return { filename: file.name, transactions: txs };
        }
      }
      throw new Error('Backend server unreachable. Ensure Python backend API is running at http://localhost:8000.');
    }
    throw err;
  }
}

async function clientSideParseCSV(file: File): Promise<Transaction[]> {
  try {
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter(l => l.trim());
    if (lines.length < 2) return [];

    const sample = lines.slice(0, 5).join('\n');
    const delimiter = sample.includes('\t') ? '\t' : (sample.includes(';') ? ';' : ',');
    const headers = lines[0].split(delimiter).map(h => h.replace(/^"|"$/g, '').trim().toLowerCase());

    const dateIdx = headers.findIndex(h => h.includes('date') || h.includes('time'));
    const actualDateIdx = dateIdx >= 0 ? dateIdx : 0;

    const descIdx = headers.findIndex(h => h.includes('desc') || h.includes('particular') || h.includes('payee') || h.includes('narrative'));
    const actualDescIdx = descIdx >= 0 ? descIdx : (actualDateIdx === 0 ? 1 : 0);

    const debitIdx = headers.findIndex(h => h.includes('debit') || h.includes('dr') || h.includes('withdrawal'));
    const creditIdx = headers.findIndex(h => h.includes('credit') || h.includes('cr') || h.includes('deposit'));
    const amountIdx = headers.findIndex(h => h.includes('amount') || h.includes('val') || h.includes('sum'));

    const transactions: Transaction[] = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(delimiter).map(c => c.replace(/^"|"$/g, '').trim());
      if (cols.length <= actualDateIdx || !cols[actualDateIdx]) continue;

      const rawDate = cols[actualDateIdx];
      const desc = cols[actualDescIdx] || 'Bank Transaction';
      let amount = 0;
      let type: 'income' | 'expense' = 'expense';

      const parseNum = (v: string) => {
        const num = parseFloat(v.replace(/,/g, '').replace(/[₹$Rs]/g, ''));
        return isNaN(num) ? 0 : Math.abs(num);
      };

      if (debitIdx >= 0 && cols[debitIdx] && parseNum(cols[debitIdx]) > 0) {
        amount = parseNum(cols[debitIdx]);
        type = 'expense';
      } else if (creditIdx >= 0 && cols[creditIdx] && parseNum(cols[creditIdx]) > 0) {
        amount = parseNum(cols[creditIdx]);
        type = 'income';
      } else if (amountIdx >= 0 && cols[amountIdx] && parseNum(cols[amountIdx]) > 0) {
        amount = parseNum(cols[amountIdx]);
        const rawVal = cols[amountIdx];
        type = (rawVal.includes('-') || rawVal.toLowerCase().includes('dr')) ? 'expense' : 'income';
      }

      if (amount > 0) {
        transactions.push({
          id: `tx-${Date.now()}-${i}`,
          date: rawDate,
          description: desc,
          amount,
          type,
          category: 'Other',
          merchant: desc.slice(0, 20),
          status: 'completed',
          account: 'Primary Account'
        });
      }
    }

    return transactions;
  } catch (e) {
    console.error('Client CSV parse error:', e);
    return [];
  }
}


export async function fetchExpenseForecast(transactions: Transaction[]): Promise<ForecastData> {
  const res = await fetch(`${API_BASE_URL}/analytics/forecast`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transactions }),
  });

  if (!res.ok) {
    throw new Error('Failed to fetch forecast');
  }

  return await res.json();
}

export async function fetchHealthScore(transactions: Transaction[], budgets: Budget[]): Promise<HealthScoreData> {
  const res = await fetch(`${API_BASE_URL}/analytics/health-score`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transactions, budgets }),
  });

  if (!res.ok) {
    throw new Error('Failed to fetch health score');
  }

  return await res.json();
}

export async function fetchAIInsights(summaryData: Record<string, any>): Promise<AIInsight[]> {
  const res = await fetch(`${API_BASE_URL}/ai/insights`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ summary_data: summaryData }),
  });

  if (!res.ok) {
    throw new Error('Failed to fetch AI insights');
  }

  const data = await res.json();
  return data.insights || [];
}

export async function fetchAIBudgetRecommendation(income: number, savingsGoal: number, historicalCategories: Record<string, number>) {
  const res = await fetch(`${API_BASE_URL}/ai/budget-recommendation`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      income,
      savings_goal: savingsGoal,
      historical_categories: historicalCategories,
    }),
  });

  if (!res.ok) {
    throw new Error('Failed to fetch budget recommendations');
  }

  return await res.json();
}

export async function sendAIChatMessage(message: string, financialContext: Record<string, any>): Promise<string> {
  const res = await fetch(`${API_BASE_URL}/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, financial_context: financialContext }),
  });

  if (!res.ok) {
    throw new Error('Failed to connect to AI assistant');
  }

  const data = await res.json();
  return data.reply || 'No response from assistant';
}
