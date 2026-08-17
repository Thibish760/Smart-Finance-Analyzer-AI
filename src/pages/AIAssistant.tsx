import React, { useState } from 'react';
import { Bot, Send, User, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { sendAIChatMessage } from '../lib/api';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export const AIAssistant: React.FC = () => {
  const { user, transactions, healthScore, forecast, currencySymbol } = useAuth();
  
  const userName = user && 'full_name' in user && user.full_name
    ? user.full_name
    : (user?.user_metadata?.full_name || 'User');

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm-1',
      sender: 'assistant',
      text: `Hello ${userName}! I am your AI Finance Assistant powered by NVIDIA Nemotron-3. Ask me any questions about your monthly spending, savings targets, or expense trends.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const quickQuestions = [
    "Where did I spend the most?",
    `Can I save ${currencySymbol}5,000 this month?`,
    "What category increased the most?",
    "How much did I spend on food?",
    "What is my projected expense next month?"
  ];

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || input;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!queryText) setInput('');
    setLoading(true);

    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const catTotals: Record<string, number> = {};
    const merchantTotals: Record<string, number> = {};

    transactions.forEach(t => {
      if (t.type === 'expense') {
        catTotals[t.category] = (catTotals[t.category] || 0) + Number(t.amount || 0);
        if (t.merchant) {
          merchantTotals[t.merchant] = (merchantTotals[t.merchant] || 0) + Number(t.amount || 0);
        }
      }
    });

    const recentTxList = transactions.slice(0, 15).map(t => ({
      date: t.date,
      description: t.description,
      merchant: t.merchant || 'General',
      category: t.category,
      type: t.type,
      amount: t.amount
    }));

    const financialContext = {
      user_name: userName,
      total_income: totalIncome,
      total_expenses: totalExpenses,
      net_balance: totalIncome - totalExpenses,
      category_spending: catTotals,
      top_merchants: merchantTotals,
      recent_transactions: recentTxList,
      total_transactions_count: transactions.length,
      health_score: healthScore?.score || 84,
      forecast_next_month: forecast?.predicted_expenses || 54800
    };

    try {
      const reply = await sendAIChatMessage(textToSend, financialContext);
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      console.warn('AI chat falling back to local statement analytics summary:', err);
      const topCat = Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0] || ['Expenses', totalExpenses];
      const errorMsg: ChatMessage = {
        id: `e-${Date.now()}`,
        sender: 'assistant',
        text: `Based on your records, your total monthly spending is ${currencySymbol}${totalExpenses.toLocaleString('en-IN')}, with ${topCat[0]} (${currencySymbol}${Number(topCat[1]).toLocaleString('en-IN')}) representing your major outflow category.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col glass-card rounded-xl border border-border overflow-hidden">
      <div className="p-4 border-b border-border bg-sidebar/80 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-accent/15 border border-accent/30 text-accent flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-primary-text">AI Finance Assistant</h2>
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-success inline-block animate-pulse" />
              <span className="text-[11px] text-accent font-semibold">NVIDIA Nemotron-3 Nano 30B Connected</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                isUser ? 'bg-accent text-white font-bold shadow-md shadow-accent/20' : 'bg-card-elevated text-accent border border-border'
              }`}>
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div className={`max-w-lg rounded-2xl p-4 text-xs leading-relaxed ${
                isUser
                  ? 'bg-accent text-white font-medium'
                  : 'bg-card-elevated border border-border text-primary-text'
              }`}>
                <p className="whitespace-pre-wrap">{msg.text}</p>
                <span className={`block text-[10px] mt-1.5 ${isUser ? 'text-blue-100' : 'text-muted-text'}`}>
                  {msg.timestamp}
                </span>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center space-x-2 text-xs text-accent p-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Nemotron AI is analyzing your financial records...</span>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-border bg-card/40 flex items-center space-x-2 overflow-x-auto">
        {quickQuestions.map((q) => (
          <button
            key={q}
            onClick={() => handleSend(q)}
            className="px-3 py-1 rounded-lg bg-card-elevated hover:bg-border border border-border text-xs text-secondary-text hover:text-primary-text whitespace-nowrap transition-all cursor-pointer shrink-0"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="p-3 border-t border-border bg-card">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex space-x-2"
        >
          <input
            type="text"
            placeholder="Ask AI anything about your bank statements or budget limits..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 px-3.5 py-2 bg-card-elevated border border-border rounded-lg text-xs text-primary-text focus:outline-none focus:border-accent"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="px-4 py-2 bg-accent hover:bg-accent-hover text-white font-bold text-xs rounded-lg flex items-center space-x-1.5 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
