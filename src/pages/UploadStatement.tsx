import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, CheckCircle2, Loader2, Trash2, Save, AlertCircle, ArrowRight } from 'lucide-react';
import { parseStatementFile } from '../lib/api';
import type { Transaction } from '../types';
import { useAuth } from '../context/AuthContext';

export const UploadStatement: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [step, setStep] = useState<number>(1);
  const [error, setError] = useState<string | null>(null);
  const [extractedTransactions, setExtractedTransactions] = useState<Transaction[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const navigate = useNavigate();
  const { addTransactions } = useAuth();

  const handleFileSelect = (selectedFile: File) => {
    if (!selectedFile.name.match(/\.(pdf|csv|txt)$/i)) {
      setError('Please upload a PDF or CSV bank statement file.');
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('Maximum file size limit is 10 MB.');
      return;
    }
    setError(null);
    setFile(selectedFile);
  };

  const handleStartParsing = async () => {
    if (!file) return;
    setStep(2);

    try {
      const res = await parseStatementFile(file);
      setExtractedTransactions(res.transactions);
      setSelectedIds(new Set(res.transactions.map((t, idx) => t.id || `tx-${idx}`)));
      setStep(3);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Unable to parse statement. Please check file format.');
      setStep(1);
    }
  };

  const handleToggleSelectAll = () => {
    if (selectedIds.size === extractedTransactions.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(extractedTransactions.map((t, idx) => t.id || `tx-${idx}`)));
    }
  };

  const handleToggleRow = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  };

  const handleDeleteRow = (id: string) => {
    setExtractedTransactions(prev => prev.filter((t, idx) => (t.id || `tx-${idx}`) !== id));
    const next = new Set(selectedIds);
    next.delete(id);
    setSelectedIds(next);
  };

  const handleFieldChange = (index: number, field: keyof Transaction, val: any) => {
    setExtractedTransactions(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: val };
      return copy;
    });
  };

  const handleConfirmTransactions = () => {
    const confirmed = extractedTransactions.filter((t, idx) => selectedIds.has(t.id || `tx-${idx}`));
    if (confirmed.length === 0) {
      setError('Please select at least one transaction to confirm.');
      return;
    }

    addTransactions(confirmed, file?.name || 'Bank Statement.pdf');
    setStep(4);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-primary-text tracking-tight">
          Upload Bank Statement
        </h1>
        <p className="text-xs sm:text-sm text-secondary-text mt-0.5">
          Extract, normalize, preview, and categorize transactions using NVIDIA Nemotron AI.
        </p>
      </div>

      <div className="glass-card rounded-xl p-4 border border-border">
        <div className="grid grid-cols-4 gap-2 text-center text-xs">
          <div className={`py-2 px-1 rounded-lg ${step >= 1 ? 'bg-accent/15 text-accent font-semibold' : 'text-muted-text'}`}>
            1. Select File
          </div>
          <div className={`py-2 px-1 rounded-lg ${step >= 2 ? 'bg-accent/15 text-accent font-semibold' : 'text-muted-text'}`}>
            2. Extracting Data
          </div>
          <div className={`py-2 px-1 rounded-lg ${step >= 3 ? 'bg-accent/15 text-accent font-semibold' : 'text-muted-text'}`}>
            3. Preview & Confirm
          </div>
          <div className={`py-2 px-1 rounded-lg ${step >= 4 ? 'bg-success/15 text-success font-semibold' : 'text-muted-text'}`}>
            4. Complete
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-danger/15 border border-danger/30 flex items-center space-x-3 text-danger text-xs font-medium">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {step === 1 && (
        <div className="glass-card-elevated rounded-xl p-8 border border-dashed border-border text-center space-y-6">
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                handleFileSelect(e.dataTransfer.files[0]);
              }
            }}
            className={`p-8 rounded-xl border-2 border-dashed transition-all ${
              isDragOver ? 'border-accent bg-accent/10' : 'border-border hover:border-accent/50'
            }`}
          >
            <div className="w-14 h-14 rounded-2xl bg-accent/15 text-accent flex items-center justify-center mx-auto mb-4">
              <Upload className="w-7 h-7" />
            </div>

            <h3 className="text-base font-bold text-primary-text">Drop your PDF or CSV bank statement here</h3>
            <p className="text-xs text-muted-text mt-1 max-w-sm mx-auto">
              Supported formats: PDF, CSV. Maximum file size: 10 MB.
            </p>

            <div className="mt-6">
              <label className="px-5 py-2.5 bg-accent hover:bg-accent-hover text-white font-bold rounded-xl text-xs cursor-pointer transition-all inline-block shadow-lg shadow-accent/20">
                Browse Files
                <input
                  type="file"
                  accept=".pdf,.csv,.txt"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                />
              </label>
            </div>
          </div>

          {file && (
            <div className="p-4 rounded-xl bg-card border border-border flex items-center justify-between text-left">
              <div className="flex items-center space-x-3">
                <FileText className="w-6 h-6 text-accent shrink-0" />
                <div>
                  <p className="text-xs font-bold text-primary-text">{file.name}</p>
                  <p className="text-[11px] text-muted-text">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
              <button
                onClick={handleStartParsing}
                className="px-4 py-2 bg-accent hover:bg-accent-hover text-white font-bold text-xs rounded-lg transition-all"
              >
                Start Processing
              </button>
            </div>
          )}
        </div>
      )}

      {step === 2 && (
        <div className="glass-card rounded-xl p-12 border border-border text-center space-y-6">
          <Loader2 className="w-10 h-10 text-accent animate-spin mx-auto" />
          <div>
            <h3 className="text-lg font-bold text-primary-text">Processing Bank Statement...</h3>
            <p className="text-xs text-muted-text mt-1">
              Extracting transaction records, normalizing amounts, and categorizing with merchant rules & Nemotron AI.
            </p>
          </div>

          <div className="max-w-xs mx-auto space-y-2 text-left text-xs font-medium text-secondary-text">
            <div className="flex items-center space-x-2 text-success">
              <CheckCircle2 className="w-4 h-4" />
              <span>File uploaded & validated</span>
            </div>
            <div className="flex items-center space-x-2 text-success">
              <CheckCircle2 className="w-4 h-4" />
              <span>Text & tabular records extracted</span>
            </div>
            <div className="flex items-center space-x-2 text-accent animate-pulse">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Normalizing credit & debit fields...</span>
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div className="glass-card rounded-xl p-4 border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-primary-text">
                Confirm Extracted Transactions ({selectedIds.size}/{extractedTransactions.length} Selected)
              </h3>
              <p className="text-xs text-muted-text">
                Review and edit parsed values before saving to your financial database.
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleToggleSelectAll}
                className="px-3 py-1.5 bg-card-elevated border border-border rounded-lg text-xs font-semibold text-secondary-text hover:text-primary-text"
              >
                {selectedIds.size === extractedTransactions.length ? 'Deselect All' : 'Select All'}
              </button>

              <button
                onClick={handleConfirmTransactions}
                className="px-4 py-2 bg-success hover:bg-emerald-600 text-white font-bold text-xs rounded-lg transition-all shadow-md shadow-success/20 flex items-center space-x-1.5"
              >
                <Save className="w-4 h-4" />
                <span>Confirm & Import</span>
              </button>
            </div>
          </div>

          <div className="glass-card rounded-xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-card-elevated/80 border-b border-border text-muted-text font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="p-3 w-10 text-center">Select</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Description</th>
                    <th className="p-3">Merchant</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Type</th>
                    <th className="p-3 text-right">Amount (₹)</th>
                    <th className="p-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {extractedTransactions.map((tx, idx) => {
                    const rowId = tx.id || `tx-${idx}`;
                    const isSelected = selectedIds.has(rowId);

                    return (
                      <tr key={rowId} className={`hover:bg-card-elevated/40 transition-colors ${isSelected ? 'bg-accent/5' : 'opacity-60'}`}>
                        <td className="p-3 text-center">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleRow(rowId)}
                            className="rounded border-border text-accent focus:ring-accent bg-card-elevated"
                          />
                        </td>
                        <td className="p-3">
                          <input
                            type="date"
                            value={tx.date}
                            onChange={(e) => handleFieldChange(idx, 'date', e.target.value)}
                            className="bg-card-elevated border border-border/80 rounded px-2 py-1 text-xs text-primary-text"
                          />
                        </td>
                        <td className="p-3">
                          <input
                            type="text"
                            value={tx.description}
                            onChange={(e) => handleFieldChange(idx, 'description', e.target.value)}
                            className="bg-card-elevated border border-border/80 rounded px-2 py-1 text-xs text-primary-text w-full"
                          />
                        </td>
                        <td className="p-3">
                          <input
                            type="text"
                            value={tx.merchant || ''}
                            onChange={(e) => handleFieldChange(idx, 'merchant', e.target.value)}
                            className="bg-card-elevated border border-border/80 rounded px-2 py-1 text-xs text-primary-text"
                          />
                        </td>
                        <td className="p-3">
                          <select
                            value={tx.category || 'Other'}
                            onChange={(e) => handleFieldChange(idx, 'category', e.target.value)}
                            className="bg-card-elevated border border-border/80 rounded px-2 py-1 text-xs text-primary-text"
                          >
                            {['Food', 'Transport', 'Shopping', 'Bills', 'Rent', 'Healthcare', 'Entertainment', 'Salary', 'Investment', 'Other'].map(c => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                        </td>
                        <td className="p-3">
                          <select
                            value={tx.type}
                            onChange={(e) => handleFieldChange(idx, 'type', e.target.value as any)}
                            className={`bg-card-elevated border border-border/80 rounded px-2 py-1 text-xs font-semibold ${
                              tx.type === 'income' ? 'text-success' : 'text-danger'
                            }`}
                          >
                            <option value="expense">Expense (-)</option>
                            <option value="income">Income (+)</option>
                          </select>
                        </td>
                        <td className="p-3 text-right">
                          <input
                            type="number"
                            step="0.01"
                            value={tx.amount}
                            onChange={(e) => handleFieldChange(idx, 'amount', parseFloat(e.target.value) || 0)}
                            className="bg-card-elevated border border-border/80 rounded px-2 py-1 text-xs text-primary-text font-mono text-right w-24"
                          />
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => handleDeleteRow(rowId)}
                            className="p-1 text-muted-text hover:text-danger rounded hover:bg-danger/10 transition-colors"
                            title="Delete Row"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="glass-card-elevated rounded-xl p-12 border border-success/30 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-success/20 text-success flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-primary-text">Statement Imported Successfully!</h3>
            <p className="text-xs text-secondary-text mt-1 max-w-sm mx-auto">
              Your financial transactions have been parsed, categorized, and saved to your database.
            </p>
          </div>

          <div className="pt-4 flex items-center justify-center space-x-3">
            <button
              onClick={() => navigate('/transactions')}
              className="px-5 py-2.5 bg-card-elevated hover:bg-border border border-border text-xs font-semibold text-primary-text rounded-xl"
            >
              View Transactions Table
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-5 py-2.5 bg-accent hover:bg-accent-hover text-white text-xs font-bold rounded-xl flex items-center space-x-1.5"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
