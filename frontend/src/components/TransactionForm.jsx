import React, { useState, useEffect } from 'react';
import { PlusCircle, Save, X, DollarSign, Calendar, Tag, FileText } from 'lucide-react';

const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investments', 'Gifts', 'Other'];
const EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Utilities',
  'Rent & Housing',
  'Entertainment',
  'Transportation',
  'Shopping',
  'Healthcare',
  'Education',
  'Other',
];

export const TransactionForm = ({ onSubmit, editTransaction, onCancel }) => {
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  // If in edit mode, pre-fill form
  useEffect(() => {
    if (editTransaction) {
      setType(editTransaction.type);
      setAmount(editTransaction.amount.toString());
      setCategory(editTransaction.category);
      if (editTransaction.date) {
        setDate(new Date(editTransaction.date).toISOString().split('T')[0]);
      }
      setDescription(editTransaction.description || '');
    } else {
      resetForm();
    }
  }, [editTransaction]);

  // If type changes, reset category to first item in category list
  useEffect(() => {
    if (!editTransaction || editTransaction.type !== type) {
      const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
      setCategory(list[0]);
    }
  }, [type, editTransaction]);

  const resetForm = () => {
    setType('expense');
    setAmount('');
    const list = EXPENSE_CATEGORIES;
    setCategory(list[0]);
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!amount || Number(amount) <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }

    if (!category) {
      setError('Please select a category.');
      return;
    }

    const payload = {
      type,
      amount: Number(amount),
      category,
      date,
      description: description.trim(),
    };

    onSubmit(payload);
    resetForm();
  };

  const categoryOptions = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div className="card">
      <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {editTransaction ? <Save size={20} style={{ color: '#6366f1' }} /> : <PlusCircle size={20} style={{ color: '#6366f1' }} />}
        {editTransaction ? 'Edit Transaction' : 'Add Transaction'}
      </h3>

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.12)',
          border: '1px solid rgba(239, 68, 68, 0.25)',
          color: '#f87171',
          padding: '0.75rem',
          borderRadius: '10px',
          fontSize: '0.85rem',
          marginBottom: '1.25rem'
        }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Toggle Type */}
        <div className="form-group">
          <label className="form-label">Transaction Type</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <button
              type="button"
              className="btn"
              onClick={() => setType('expense')}
              style={{
                backgroundColor: type === 'expense' ? '#ef4444' : 'rgba(255, 255, 255, 0.04)',
                color: type === 'expense' ? 'white' : 'var(--text-secondary)',
                border: type === 'expense' ? 'none' : '1px solid var(--border-color)',
                height: '42px',
                fontWeight: '600'
              }}
            >
              Expense
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setType('income')}
              style={{
                backgroundColor: type === 'income' ? '#10b981' : 'rgba(255, 255, 255, 0.04)',
                color: type === 'income' ? 'white' : 'var(--text-secondary)',
                border: type === 'income' ? 'none' : '1px solid var(--border-color)',
                height: '42px',
                fontWeight: '600'
              }}
            >
              Income
            </button>
          </div>
        </div>

        {/* Amount */}
        <div className="form-group">
          <label className="form-label">Amount ($)</label>
          <div style={{ position: 'relative' }}>
            <DollarSign
              size={18}
              style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }}
            />
            <input
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              className="form-input"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              style={{ paddingLeft: '2.5rem' }}
              required
            />
          </div>
        </div>

        {/* Category */}
        <div className="form-group">
          <label className="form-label">Category</label>
          <div style={{ position: 'relative' }}>
            <Tag
              size={18}
              style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }}
            />
            <select
              className="form-input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{ paddingLeft: '2.5rem' }}
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat} style={{ backgroundColor: '#1f2937' }}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Date */}
        <div className="form-group">
          <label className="form-label">Date</label>
          <div style={{ position: 'relative' }}>
            <Calendar
              size={18}
              style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }}
            />
            <input
              type="date"
              className="form-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              style={{ paddingLeft: '2.5rem' }}
              required
            />
          </div>
        </div>

        {/* Description */}
        <div className="form-group" style={{ marginBottom: '1.75rem' }}>
          <label className="form-label">Description (Optional)</label>
          <div style={{ position: 'relative' }}>
            <FileText
              size={18}
              style={{ position: 'absolute', left: '1rem', top: '0.75rem', color: '#9ca3af' }}
            />
            <textarea
              className="form-input"
              placeholder="e.g. Weekly groceries"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={150}
              rows={2}
              style={{ paddingLeft: '2.5rem', resize: 'none' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {editTransaction && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
              style={{ flex: 1, height: '44px' }}
            >
              <X size={16} /> Cancel
            </button>
          )}
          <button
            type="submit"
            className="btn btn-primary"
            style={{ flex: 2, height: '44px' }}
          >
            {editTransaction ? 'Update' : 'Add Entry'}
          </button>
        </div>
      </form>
    </div>
  );
};
