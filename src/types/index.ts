export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  user_id?: string;
  statement_id?: string;
  date: string;
  description: string;
  merchant: string;
  category: string;
  type: TransactionType;
  amount: number;
  payment_method?: string;
  created_at?: string;
  status?: string;
  account?: string;
}

export interface Statement {
  id: string;
  filename: string;
  file_type: string;
  status: 'processing' | 'completed' | 'failed';
  transaction_count: number;
  uploaded_at: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  is_custom: boolean;
}

export interface Budget {
  id: string;
  category: string;
  monthly_limit: number;
  spent: number;
  month_year: string;
}

export interface ForecastData {
  month_year: string;
  predicted_expenses: number;
  lower_bound: number;
  upper_bound: number;
  confidence: 'High' | 'Moderate' | 'Low';
  historical_trend: { month_year: string; amount: number }[];
  ai_explanation: string;
}

export interface HealthScoreBreakdown {
  savings_rate_pct: number;
  savings_score: number;
  budget_adherence_score: number;
  expense_trend_score: number;
  emergency_buffer_score: number;
  budgets_on_track: number;
  total_budgets: number;
}

export interface HealthScoreData {
  score: number;
  breakdown: HealthScoreBreakdown;
  ai_explanation: string;
}

export interface AIInsight {
  id: string;
  type: 'spending' | 'opportunity' | 'risk';
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'danger' | 'success';
  created_at?: string;
}

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  currency: string;
  avatar_url?: string;
}
