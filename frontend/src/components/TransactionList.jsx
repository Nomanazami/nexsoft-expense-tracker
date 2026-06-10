import React, { useState, useEffect } from 'react';
import { Trash2, Edit2, Search, Filter, Calendar, ListFilter } from 'lucide-react';

const CATEGORY_MAP = {
  'Food & Dining': { emoji: '🍔', color: '#f59e0b' },
  'Utilities': { emoji: '⚡', color: '#06b6d4' },
  'Rent & Housing': { emoji: '🏠', color: '#3b82f6' },
  'Entertainment': { emoji: '🎬', color: '#ec4899' },
  'Transportation': { emoji: '🚗', color: '#14b8a6' },
  'Shopping': { emoji: '🛍️', color: '#a855f7' },
  'Healthcare': { emoji: '🏥', color: '#f43f5e' },
  'Education': { emoji: '🎓', color: '#3b82f6' },
  'Salary': { emoji: '💰', color: '#10b981' },
  'Freelance': { emoji: '💻', color: '#6366f1' },
  'Investments': { emoji: '📈', color: '#06b6d4' },
  'Gifts': { emoji: '🎁', color: '#ec4899' },
  'Other': { emoji: '⚙️', color: '#6b7280' },
};

const ALL_CATEGORIES = [
  'All',
  'Salary',
  'Freelance',
  'Investments',
  'Gifts',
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

export const TransactionList = ({ transactions, onEdit, onDelete, filters, onFilterChange }) => {
  const [search, setSearch] = useState(filters.search || '');
  const [type, setType] = useState(filters.type || '');
  const [category, setCategory] = useState(filters.category || 'All');
  const [startDate, setStartDate] = useState(filters.startDate || '');
  const [endDate, setEndDate] = useState(filters.endDate || '');

  // Handle debouncing or immediate filters updates
  useEffect(() => {
    onFilterChange({
      search,
      type,
      category,
      startDate,
      endDate,
    });
  }, [search, type, category, startDate, endDate]);

  const handleClearFilters = () => {
    setSearch('');
    setType('');
    setCategory('All');
    setStartDate('');
    setEndDate('');
  };

  const getCategoryDetails = (catName) => {
    return CATEGORY_MAP[catName] || { emoji: '📝', color: '#6b7280' };
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ListFilter size={20} style={{ color: '#6366f1' }} />
          Transaction History
        </h3>
        {(search || type || category !== 'All' || startDate || endDate) && (
          <button 
            onClick={handleClearFilters}
            style={{
              background: 'none',
              border: 'none',
              color: '#818cf8',
              fontSize: '0.85rem',
              fontWeight: '600',
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Dynamic Filter Controls */}
      <div className="filter-bar">
        {/* Search */}
        <div className="filter-input-group" style={{ position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#6b7280' }} />
          <input
            type="text"
            className="form-input"
            placeholder="Search description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '2.25rem', height: '38px', fontSize: '0.85rem' }}
          />
        </div>

        {/* Type Filter */}
        <div className="filter-input-group">
          <select
            className="form-input"
            value={type}
            onChange={(e) => setType(e.target.value)}
            style={{ height: '38px', fontSize: '0.85rem', paddingRight: '2rem' }}
          >
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>

        {/* Category Filter */}
        <div className="filter-input-group">
          <select
            className="form-input"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{ height: '38px', fontSize: '0.85rem', paddingRight: '2rem' }}
          >
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>

        {/* Date Ranges */}
        <div className="filter-input-group" style={{ display: 'flex', gap: '0.5rem', minWidth: '240px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <input
              type="date"
              className="form-input"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              style={{ height: '38px', fontSize: '0.8rem', paddingLeft: '0.5rem', paddingRight: '0.5rem' }}
              placeholder="From"
            />
          </div>
          <div style={{ position: 'relative', flex: 1 }}>
            <input
              type="date"
              className="form-input"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              style={{ height: '38px', fontSize: '0.8rem', paddingLeft: '0.5rem', paddingRight: '0.5rem' }}
              placeholder="To"
            />
          </div>
        </div>
      </div>

      {/* Transaction Records */}
      <div className="transaction-list">
        {transactions.length === 0 ? (
          <div className="empty-state">
            <Filter className="empty-icon" size={48} style={{ margin: '0 auto 1rem auto' }} />
            <p style={{ fontWeight: '500' }}>No transactions found</p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Try adjusting your search query, filters, or record some entries first.
            </p>
          </div>
        ) : (
          transactions.map((tx) => {
            const catDetails = getCategoryDetails(tx.category);
            const isIncome = tx.type === 'income';
            const dateFormatted = new Date(tx.date).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });

            return (
              <div className="transaction-item" key={tx._id}>
                <div className="transaction-info">
                  <div 
                    className={`category-icon-box ${tx.type}`}
                    style={{ border: `1px solid rgba(${isIncome ? '16, 185, 129' : '239, 68, 68'}, 0.25)` }}
                  >
                    {catDetails.emoji}
                  </div>
                  <div className="tx-details">
                    <span className="tx-desc">{tx.description || tx.category}</span>
                    <div className="tx-meta">
                      <span className="badge" style={{
                        backgroundColor: `rgba(${isIncome ? '16, 185, 129' : '239, 68, 68'}, 0.12)`,
                        color: isIncome ? 'var(--color-success)' : 'var(--color-danger)',
                        border: `1px solid rgba(${isIncome ? '16, 185, 129' : '239, 68, 68'}, 0.25)`
                      }}>
                        {tx.category}
                      </span>
                      <span>•</span>
                      <span>{dateFormatted}</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span className={`tx-amount ${tx.type}`}>
                    {isIncome ? '+' : '-'}${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>

                  <div className="tx-actions">
                    <button 
                      className="btn-icon" 
                      onClick={() => onEdit(tx)}
                      title="Edit Transaction"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button 
                      className="btn-icon delete" 
                      onClick={() => onDelete(tx._id)}
                      title="Delete Transaction"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
