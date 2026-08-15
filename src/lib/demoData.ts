import type { Transaction, Budget, Statement, AIInsight, HealthScoreData, ForecastData } from '../types';

export const DEMO_USER = {
  id: 'demo-user-123',
  full_name: 'Smart User',
  email: 'user@gmail.com',
  currency: 'INR'
};

export const DEMO_STATEMENTS: Statement[] = [
  {
    id: 'stmt-001',
    filename: 'HDFC_Bank_Statement_Aug2026.pdf',
    file_type: 'pdf',
    status: 'completed',
    transaction_count: 14,
    uploaded_at: '2026-08-01T10:15:00Z'
  },
  {
    id: 'stmt-002',
    filename: 'ICICI_Salary_Statement_Jul2026.csv',
    file_type: 'csv',
    status: 'completed',
    transaction_count: 12,
    uploaded_at: '2026-07-01T09:30:00Z'
  }
];

export const DEMO_TRANSACTIONS: Transaction[] = [
  { id: 'tx-1', date: '2026-08-01', description: 'Monthly Tech Salary Credit', merchant: 'Employer Corp', category: 'Salary', type: 'income', amount: 85000.00, payment_method: 'NEFT' },
  { id: 'tx-2', date: '2026-08-02', description: 'Apartment Housing Rent Payment', merchant: 'Landlord', category: 'Rent', type: 'expense', amount: 22000.00, payment_method: 'UPI' },
  { id: 'tx-3', date: '2026-08-03', description: 'Swiggy Gourmet Dinner Order', merchant: 'Swiggy', category: 'Food', type: 'expense', amount: 850.00, payment_method: 'Credit Card' },
  { id: 'tx-4', date: '2026-08-04', description: 'Amazon Shopping Electronics', merchant: 'Amazon', category: 'Shopping', type: 'expense', amount: 3499.00, payment_method: 'Credit Card' },
  { id: 'tx-5', date: '2026-08-05', description: 'Uber Trip Office Commute', merchant: 'Uber', category: 'Transport', type: 'expense', amount: 420.00, payment_method: 'UPI' },
  { id: 'tx-6', date: '2026-08-06', description: 'Electricity Utility Bill Payment', merchant: 'BESCOM', category: 'Bills', type: 'expense', amount: 1850.00, payment_method: 'Net Banking' },
  { id: 'tx-7', date: '2026-08-07', description: 'Netflix Premium 4K Subscription', merchant: 'Netflix', category: 'Entertainment', type: 'expense', amount: 649.00, payment_method: 'Auto Debit' },
  { id: 'tx-8', date: '2026-08-08', description: 'SIP Investment Growth Fund', merchant: 'Zerodha', category: 'Investment', type: 'expense', amount: 15000.00, payment_method: 'Auto Debit' },
  { id: 'tx-9', date: '2026-08-09', description: 'Zomato Food Delivery Weekend', merchant: 'Zomato', category: 'Food', type: 'expense', amount: 1250.00, payment_method: 'UPI' },
  { id: 'tx-10', date: '2026-08-10', description: 'Airtel Broadband High Speed Bill', merchant: 'Airtel', category: 'Bills', type: 'expense', amount: 1179.00, payment_method: 'UPI' },
  { id: 'tx-11', date: '2026-08-11', description: 'Apollo Pharmacy Medicines', merchant: 'Apollo', category: 'Healthcare', type: 'expense', amount: 980.00, payment_method: 'Debit Card' },
  { id: 'tx-12', date: '2026-08-12', description: 'HPCL Fuel Petrol Tank Refill', merchant: 'HPCL Fuel', category: 'Transport', type: 'expense', amount: 2200.00, payment_method: 'Credit Card' },
  { id: 'tx-13', date: '2026-08-13', description: 'Freelance Design Consulting Payment', merchant: 'Upwork Client', category: 'Income', type: 'income', amount: 12500.00, payment_method: 'Wire' },
  { id: 'tx-14', date: '2026-08-13', description: 'Supermarket Weekly Grocery DMart', merchant: 'D-Mart', category: 'Food', type: 'expense', amount: 4120.00, payment_method: 'UPI' }
];

export const DEMO_BUDGETS: Budget[] = [
  { id: 'b-1', category: 'Rent', monthly_limit: 22000, spent: 22000, month_year: '2026-08' },
  { id: 'b-2', category: 'Food', monthly_limit: 8000, spent: 6220, month_year: '2026-08' },
  { id: 'b-3', category: 'Shopping', monthly_limit: 5000, spent: 3499, month_year: '2026-08' },
  { id: 'b-4', category: 'Transport', monthly_limit: 3500, spent: 2620, month_year: '2026-08' },
  { id: 'b-5', category: 'Bills', monthly_limit: 3500, spent: 3029, month_year: '2026-08' },
  { id: 'b-6', category: 'Entertainment', monthly_limit: 1500, spent: 649, month_year: '2026-08' }
];

export const DEMO_HEALTH_SCORE: HealthScoreData = {
  score: 84,
  breakdown: {
    savings_rate_pct: 44.8,
    savings_score: 30,
    budget_adherence_score: 27,
    expense_trend_score: 16,
    emergency_buffer_score: 11,
    budgets_on_track: 5,
    total_budgets: 6
  },
  ai_explanation: 'Strong financial health score driven by a robust 44.8% net savings rate and consistent budget adherence across 5 out of 6 main expense categories.'
};

export const DEMO_FORECAST: ForecastData = {
  month_year: '2026-09',
  predicted_expenses: 54800,
  lower_bound: 49500,
  upper_bound: 59200,
  confidence: 'High',
  historical_trend: [
    { month_year: '2026-05', amount: 48200 },
    { month_year: '2026-06', amount: 51000 },
    { month_year: '2026-07', amount: 52900 },
    { month_year: '2026-08', amount: 53967 }
  ],
  ai_explanation: 'Your monthly spending is trending upwards gradually at ~3.5% per month, primarily driven by seasonal utility bills and retail shopping purchases.'
};

export const DEMO_INSIGHTS: AIInsight[] = [
  {
    id: 'in-1',
    type: 'spending',
    title: 'Food & Groceries Spend Stable',
    description: 'Your Food & Dining expenses are currently at ₹6,220 of your ₹8,000 monthly budget (77.7% utilized).',
    severity: 'info'
  },
  {
    id: 'in-2',
    type: 'opportunity',
    title: 'High Net Savings Rate',
    description: 'You saved ₹43,533 this month (44.8% savings rate). Consider moving ₹10,000 to liquid mutual fund emergency reserves.',
    severity: 'success'
  },
  {
    id: 'in-3',
    type: 'risk',
    title: 'Rent Takes 25.8% of Total Income',
    description: 'Fixed housing expenses account for ₹22,000. Ensure non-essential wants remain under ₹10,000 to preserve positive cash flow.',
    severity: 'warning'
  }
];
