import React, { useState } from 'react';
import { User, Tag, Save, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Settings: React.FC = () => {
  const { user, currency, customCategories, updateUserProfile, addCustomCategory, deleteCustomCategory, resetAllData } = useAuth();
  
  const [fullName, setFullName] = useState(
    user && 'full_name' in user && user.full_name
      ? user.full_name
      : (user?.user_metadata?.full_name || 'Thibish')
  );
  const [selectedCurrency, setSelectedCurrency] = useState(currency || 'INR');
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [savedSuccessMsg, setSavedSuccessMsg] = useState<string | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile(fullName, selectedCurrency);
    setSavedSuccessMsg('Profile information and preferred currency saved successfully!');
    setTimeout(() => setSavedSuccessMsg(null), 4000);
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customCategoryInput.trim()) return;
    addCustomCategory(customCategoryInput.trim());
    setCustomCategoryInput('');
  };

  const handleResetData = () => {
    resetAllData();
    setShowConfirmReset(false);
    setSavedSuccessMsg('All transaction history, statements, and budgets have been reset.');
    setTimeout(() => setSavedSuccessMsg(null), 4000);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-primary-text tracking-tight">
          Settings & Preferences
        </h1>
        <p className="text-xs sm:text-sm text-secondary-text mt-0.5">
          Manage your account profile, custom categories, currency settings, and data retention.
        </p>
      </div>

      {savedSuccessMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center space-x-3 text-emerald-400 text-xs font-semibold">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{savedSuccessMsg}</span>
        </div>
      )}

      {/* Profile Form */}
      <form onSubmit={handleSaveProfile} className="glass-card rounded-xl p-6 border border-border space-y-4">
        <div className="flex items-center space-x-2 text-accent">
          <User className="w-5 h-5" />
          <h2 className="text-base font-bold text-primary-text">Profile Information</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-secondary-text mb-1">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2 bg-card-elevated border border-border rounded-lg text-xs font-semibold text-primary-text"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-secondary-text mb-1">Email Address</label>
            <input
              type="email"
              disabled
              value={user?.email || 'thibish760@gmail.com'}
              className="w-full px-3.5 py-2 bg-card-elevated/50 border border-border rounded-lg text-xs text-muted-text cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-secondary-text mb-1">Preferred Currency</label>
            <select
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value)}
              className="w-full px-3.5 py-2 bg-card-elevated border border-border rounded-lg text-xs font-semibold text-primary-text"
            >
              <option value="INR">Indian Rupee (₹ INR)</option>
              <option value="USD">US Dollar ($ USD)</option>
              <option value="EUR">Euro (€ EUR)</option>
              <option value="GBP">British Pound (£ GBP)</option>
            </select>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 bg-accent hover:bg-accent-hover text-white font-bold rounded-lg text-xs flex items-center space-x-1.5 cursor-pointer shadow-lg shadow-accent/20"
          >
            <Save className="w-4 h-4" />
            <span>Save Profile</span>
          </button>
        </div>
      </form>

      {/* Custom Categories */}
      <div className="glass-card rounded-xl p-6 border border-border space-y-4">
        <div className="flex items-center space-x-2 text-accent">
          <Tag className="w-5 h-5" />
          <h2 className="text-base font-bold text-primary-text">Custom Categories</h2>
        </div>

        <form onSubmit={handleAddCategory} className="flex space-x-2">
          <input
            type="text"
            placeholder="Add new custom category (e.g. Subscriptions, Gifts, Fitness)..."
            value={customCategoryInput}
            onChange={(e) => setCustomCategoryInput(e.target.value)}
            className="flex-1 px-3.5 py-2 bg-card-elevated border border-border rounded-lg text-xs text-primary-text"
          />
          <button type="submit" className="px-4 py-2 bg-accent hover:bg-accent-hover text-white font-bold text-xs rounded-lg cursor-pointer">
            Add Category
          </button>
        </form>

        <div className="flex flex-wrap gap-2 pt-2">
          {customCategories.map((cat) => (
            <span key={cat} className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-card-elevated border border-border text-xs font-medium text-primary-text">
              <span>{cat}</span>
              <button
                onClick={() => deleteCustomCategory(cat)}
                className="text-muted-text hover:text-danger font-bold cursor-pointer"
                title="Remove category"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="glass-card rounded-xl p-6 border border-danger/30 space-y-4">
        <div className="flex items-center space-x-2 text-danger">
          <AlertTriangle className="w-5 h-5" />
          <h2 className="text-base font-bold text-primary-text">Danger Zone</h2>
        </div>

        <p className="text-xs text-secondary-text">
          Permanently clear transaction history, statements, and budget data from your account.
        </p>

        <button
          onClick={() => setShowConfirmReset(true)}
          className="px-4 py-2 bg-danger/20 hover:bg-danger/30 text-danger border border-danger/40 font-bold text-xs rounded-lg transition-colors cursor-pointer"
        >
          Reset All Transaction History
        </button>
      </div>

      {showConfirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-card border border-danger/40 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-bold text-danger">Are you sure?</h3>
            <p className="text-xs text-secondary-text">
              This action will permanently delete all uploaded statements, transactions, and budgets from your local session.
            </p>
            <div className="flex justify-end space-x-2 pt-3">
              <button onClick={() => setShowConfirmReset(false)} className="px-3 py-1.5 text-xs text-secondary-text cursor-pointer">
                Cancel
              </button>
              <button onClick={handleResetData} className="px-4 py-1.5 bg-danger text-white text-xs font-bold rounded-lg cursor-pointer">
                Yes, Delete Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
