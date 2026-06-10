import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { TransactionForm } from './TransactionForm';
import { TransactionList } from './TransactionList';
import { DashboardCharts } from './DashboardCharts';
import { 
  TrendingUp, 
  LogOut, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownRight, 
  User, 
  Loader2, 
  AlertCircle 
} from 'lucide-react';

export const Dashboard = () => {
  const { user, logout } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [metrics, setMetrics] = useState({ balance: 0, income: 0, expense: 0 });
  const [editTransaction, setEditTransaction] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    category: 'All',
    startDate: '',
    endDate: '',
  });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch all transactions (unfiltered, to compute metrics correctly)
  const fetchAllAndMetrics = useCallback(async () => {
    try {
      // Get all transactions for metrics calculation
      const allTx = await api.transactions.getAll({});
      setTransactions(allTx);

      // Compute total metrics
      const computed = allTx.reduce(
        (acc, cur) => {
          if (cur.type === 'income') {
            acc.income += cur.amount;
          } else if (cur.type === 'expense') {
            acc.expense += cur.amount;
          }
          return acc;
        },
        { income: 0, expense: 0 }
      );

      setMetrics({
        income: computed.income,
        expense: computed.expense,
        balance: computed.income - computed.expense,
      });
    } catch (err) {
      console.error(err);
      setError('Could not fetch metrics database data.');
    }
  }, []);

  // Fetch filtered transactions based on query inputs
  const fetchFilteredTransactions = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const data = await api.transactions.getAll(activeFilters);
      setFilteredTransactions(data);
    } catch (err) {
      setError(err.message || 'Failed to retrieve transaction logs.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initialize and run fetches
  useEffect(() => {
    fetchAllAndMetrics();
  }, [fetchAllAndMetrics]);

  useEffect(() => {
    fetchFilteredTransactions(filters);
  }, [filters, fetchFilteredTransactions]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  // Add or edit submit action
  const handleFormSubmit = async (formData) => {
    setActionLoading(true);
    setError('');
    try {
      if (editTransaction) {
        // Edit transaction
        await api.transactions.update(editTransaction._id, formData);
        setEditTransaction(null);
      } else {
        // Create new
        await api.transactions.create(formData);
      }
      // Re-trigger global refresh
      await fetchAllAndMetrics();
      await fetchFilteredTransactions(filters);
    } catch (err) {
      setError(err.message || 'Operation failed. Try again.');
    } finally {
      setActionLoading(false);
    }
  };

  // Trigger Edit mode
  const handleEditClick = (transaction) => {
    setEditTransaction(transaction);
    // Scroll window smoothly to the top of the form layout on small devices
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Delete transaction
  const handleDeleteClick = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) return;
    
    setActionLoading(true);
    setError('');
    try {
      await api.transactions.delete(id);
      if (editTransaction && editTransaction._id === id) {
        setEditTransaction(null);
      }
      await fetchAllAndMetrics();
      await fetchFilteredTransactions(filters);
    } catch (err) {
      setError(err.message || 'Failed to delete transaction.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditTransaction(null);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Navigation */}
      <nav className="navbar">
        <div className="logo">
          <TrendingUp size={24} strokeWidth={2.5} style={{ color: '#6366f1' }} />
          <span>SpendWise</span>
        </div>
        <div className="nav-user">
          <div className="user-tag" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={14} />
            <span>{user?.name}</span>
          </div>
          <button 
            className="btn btn-secondary" 
            onClick={logout}
            style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', height: '36px', fontSize: '0.85rem' }}
          >
            <LogOut size={14} />
            <span>Logout</span>
          </button>
        </div>
      </nav>

      {/* Main Dashboard Layout */}
      <main className="container" style={{ flex: 1 }}>
        <header style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, tracking: '-0.02em', marginBottom: '0.25rem' }}>
            Dashboard Overview
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Hello, {user?.name}. Here is a summary of your financial activities.
          </p>
        </header>

        {error && (
          <div className="auth-error" style={{ marginBottom: '1.5rem' }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* Balance Metrics Cards */}
        <section className="metrics-row">
          {/* Balance card */}
          <div className="card metric-card balance">
            <span className="metric-label">Net Balance</span>
            <div className="metric-val" style={{ color: metrics.balance < 0 ? 'var(--color-danger)' : 'var(--text-primary)' }}>
              {metrics.balance < 0 ? '-' : ''}${Math.abs(metrics.balance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <Wallet className="metric-icon" style={{ color: '#6366f1' }} />
          </div>

          {/* Income card */}
          <div className="card metric-card income">
            <span className="metric-label">Total Income</span>
            <div className="metric-val" style={{ color: 'var(--color-success)' }}>
              +${metrics.income.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <ArrowUpRight className="metric-icon" style={{ color: '#10b981' }} />
          </div>

          {/* Expense card */}
          <div className="card metric-card expense">
            <span className="metric-label">Total Expenses</span>
            <div className="metric-val" style={{ color: 'var(--color-danger)' }}>
              -${metrics.expense.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <ArrowDownRight className="metric-icon" style={{ color: '#ef4444' }} />
          </div>
        </section>

        {/* Charts Section */}
        <section style={{ marginBottom: '2rem' }}>
          <DashboardCharts transactions={transactions} />
        </section>

        {/* Action / Grid Section */}
        <div className="dashboard-grid">
          {/* Left panel - History */}
          <section style={{ position: 'relative' }}>
            {loading && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(11, 15, 25, 0.6)',
                backdropFilter: 'blur(2px)',
                zIndex: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 'var(--radius-lg)'
              }}>
                <Loader2 size={36} className="animate-spin" style={{ color: '#6366f1', animation: 'spin 1s linear infinite' }} />
              </div>
            )}
            <TransactionList
              transactions={filteredTransactions}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
              filters={filters}
              onFilterChange={handleFilterChange}
            />
          </section>

          {/* Right panel - Form */}
          <section style={{ height: 'fit-content' }}>
            <TransactionForm
              onSubmit={handleFormSubmit}
              editTransaction={editTransaction}
              onCancel={handleCancelEdit}
            />
          </section>
        </div>
      </main>

      {/* Action Loader Overlay */}
      {actionLoading && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0,0,0,0.5)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Loader2 size={48} style={{ color: '#6366f1', animation: 'spin 1s linear infinite' }} />
        </div>
      )}
    </div>
  );
};

// Add standard inline spinning keyframes using custom CSS injection style if needed
const style = document.createElement('style');
style.innerHTML = `
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.animate-spin {
  animation: spin 1s linear infinite;
}
`;
document.head.appendChild(style);
