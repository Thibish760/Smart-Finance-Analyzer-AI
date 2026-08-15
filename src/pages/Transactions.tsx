import React, { useState } from 'react';
import { Search, Filter, Plus, Edit2, Trash2, ArrowUpDown, Download } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { Transaction } from '../types';
import { TransactionModal } from '../components/transactions/TransactionModal';

export const Transactions: React.FC = () => {
  const { transactions, updateTransaction, deleteTransaction, addTransactions, currencySymbol, allCategories } = useAuth();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [sortAsc, setSortAsc] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const filtered = transactions.filter((tx) => {
    const matchesSearch =
      tx.description.toLowerCase().includes(search.toLowerCase()) ||
      (tx.merchant && tx.merchant.toLowerCase().includes(search.toLowerCase())) ||
      tx.category.toLowerCase().includes(search.toLowerCase());

    const matchesCategory = categoryFilter === 'All' || tx.category === categoryFilter;
    const matchesType = typeFilter === 'all' || tx.type === typeFilter;

    return matchesSearch && matchesCategory && matchesType;
  });

  const sorted = [...filtered].sort((a, b) => {
    return sortAsc
      ? a.date.localeCompare(b.date)
      : b.date.localeCompare(a.date);
  });

  const categoryOptions = ['All', ...allCategories];

  const handleEditClick = (tx: Transaction) => {
    setEditingTx(tx);
    setIsModalOpen(true);
  };

  const handleSaveTx = (txData: Partial<Transaction>) => {
    if (editingTx) {
      updateTransaction(editingTx.id, txData);
    } else {
      const newTx: Transaction = {
        id: `tx-${Date.now()}`,
        date: txData.date || new Date().toISOString().slice(0, 10),
        description: txData.description || 'Manual Entry',
        amount: Number(txData.amount || 0),
        type: txData.type || 'expense',
        category: txData.category || 'Other',
        merchant: txData.merchant || txData.description || 'Manual Entry',
        status: 'completed',
        account: 'Primary Account'
      };
      addTransactions([newTx]);
    }
    setEditingTx(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-primary-text tracking-tight">
            Transactions
          </h1>
          <p className="text-xs sm:text-sm text-secondary-text mt-0.5">
            View, search, edit, and filter all normalized transaction entries.
          </p>
        </div>

        <button
          onClick={() => { setEditingTx(null); setIsModalOpen(true); }}
          className="px-4 py-2.5 bg-accent hover:bg-accent-hover text-white font-bold rounded-xl text-xs flex items-center space-x-2 shadow-lg shadow-accent/20 transition-all self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Transaction</span>
        </button>
      </div>

      <div className="glass-card rounded-xl p-4 border border-border grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-muted-text absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search merchant or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-card-elevated border border-border rounded-lg text-xs text-primary-text focus:outline-none focus:border-accent"
          />
        </div>

        <div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 bg-card-elevated border border-border rounded-lg text-xs text-primary-text focus:outline-none focus:border-accent"
          >
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>Category: {cat}</option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as any)}
            className="w-full px-3 py-2 bg-card-elevated border border-border rounded-lg text-xs text-primary-text focus:outline-none focus:border-accent"
          >
            <option value="all">Type: All</option>
            <option value="expense">Expenses Only (-)</option>
            <option value="income">Income Only (+)</option>
          </select>
        </div>

        <button
          onClick={() => setSortAsc(!sortAsc)}
          className="px-3 py-2 bg-card-elevated border border-border rounded-lg text-xs font-semibold text-secondary-text hover:text-primary-text flex items-center justify-center space-x-2 cursor-pointer"
        >
          <ArrowUpDown className="w-3.5 h-3.5" />
          <span>Sort Date: {sortAsc ? 'Oldest First' : 'Newest First'}</span>
        </button>
      </div>

      <div className="hidden md:block glass-card rounded-xl border border-border overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-card-elevated/80 border-b border-border text-muted-text font-semibold uppercase tracking-wider">
            <tr>
              <th className="p-4">Date</th>
              <th className="p-4">Description</th>
              <th className="p-4">Merchant</th>
              <th className="p-4">Category</th>
              <th className="p-4">Payment Method</th>
              <th className="p-4 text-right">Amount ({currencySymbol})</th>
              <th className="p-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {sorted.map((tx) => {
              const isIncome = tx.type === 'income';
              return (
                <tr key={tx.id} className="hover:bg-card-elevated/40 transition-colors">
                  <td className="p-4 text-secondary-text font-mono">{tx.date}</td>
                  <td className="p-4 font-semibold text-primary-text">{tx.description}</td>
                  <td className="p-4 text-secondary-text">{tx.merchant || tx.description}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-accent/15 text-accent border border-accent/20">
                      {tx.category}
                    </span>
                  </td>
                  <td className="p-4 text-muted-text">{tx.payment_method || 'UPI'}</td>
                  <td className={`p-4 text-right font-bold text-sm ${isIncome ? 'text-success' : 'text-primary-text'}`}>
                    {isIncome ? '+' : '-'} {currencySymbol}{Number(tx.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center space-x-2">
                      <button
                        onClick={() => handleEditClick(tx)}
                        className="p-1.5 text-muted-text hover:text-accent rounded-lg hover:bg-accent/10 transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteTransaction(tx.id)}
                        className="p-1.5 text-muted-text hover:text-danger rounded-lg hover:bg-danger/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="md:hidden space-y-3">
        {sorted.map((tx) => {
          const isIncome = tx.type === 'income';
          return (
            <div key={tx.id} className="glass-card p-4 rounded-xl border border-border space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-primary-text">{tx.merchant || tx.description}</span>
                <span className={`text-sm font-bold ${isIncome ? 'text-success' : 'text-primary-text'}`}>
                  {isIncome ? '+' : '-'} {currencySymbol}{Number(tx.amount || 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-text">
                <span className="bg-accent/10 text-accent px-2 py-0.5 rounded text-[10px] font-semibold">{tx.category}</span>
                <span>{tx.date}</span>
              </div>
            </div>
          );
        })}
      </div>

      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTx}
        initialData={editingTx}
      />
    </div>
  );
};
