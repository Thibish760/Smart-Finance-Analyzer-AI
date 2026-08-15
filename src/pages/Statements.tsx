import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Upload, Trash2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Statements: React.FC = () => {
  const { statements } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-primary-text tracking-tight">
            Bank Statements
          </h1>
          <p className="text-xs sm:text-sm text-secondary-text mt-0.5">
            View uploaded PDF and CSV bank statements and extraction history.
          </p>
        </div>

        <button
          onClick={() => navigate('/statements/upload')}
          className="px-4 py-2.5 bg-accent hover:bg-accent-hover text-white font-bold rounded-xl text-xs flex items-center space-x-2 shadow-lg shadow-accent/20 transition-all self-start sm:self-auto cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Statement</span>
        </button>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block glass-card rounded-2xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-card-elevated/80 border-b border-border text-muted-text font-semibold uppercase tracking-wider">
              <tr>
                <th className="p-4">Statement Name</th>
                <th className="p-4">Format</th>
                <th className="p-4">Transactions</th>
                <th className="p-4">Uploaded At</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {statements.map((stmt) => (
                <tr key={stmt.id} className="hover:bg-card-elevated/40 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 rounded-xl bg-accent/15 text-accent flex items-center justify-center shrink-0 border border-accent/20">
                        <FileText className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-primary-text">{stmt.filename}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-lg font-mono uppercase bg-card-elevated border border-border text-[10px] text-accent font-bold">
                      {stmt.file_type}
                    </span>
                  </td>
                  <td className="p-4 font-semibold text-primary-text">
                    {stmt.transaction_count} records
                  </td>
                  <td className="p-4 text-secondary-text">
                    {new Date(stmt.uploaded_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="p-4">
                    <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-success/15 text-success border border-success/30">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{stmt.status}</span>
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <button className="p-1.5 text-muted-text hover:text-danger rounded-lg hover:bg-danger/10 transition-colors cursor-pointer" title="Delete statement">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card List View */}
      <div className="md:hidden space-y-3">
        {statements.map((stmt) => (
          <div key={stmt.id} className="glass-card p-4 rounded-2xl border border-border space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3 truncate">
                <div className="w-9 h-9 rounded-xl bg-accent/15 text-accent flex items-center justify-center shrink-0 border border-accent/20">
                  <FileText className="w-4 h-4" />
                </div>
                <span className="font-bold text-xs text-primary-text truncate">{stmt.filename}</span>
              </div>
              <span className="px-2 py-0.5 rounded font-mono uppercase bg-card-elevated border border-border text-[10px] text-accent font-bold">
                {stmt.file_type}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs pt-1 border-t border-border/50">
              <span className="text-secondary-text">{stmt.transaction_count} records</span>
              <span className="inline-flex items-center space-x-1 text-[11px] font-semibold text-success">
                <CheckCircle2 className="w-3 h-3" />
                <span>{stmt.status}</span>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
