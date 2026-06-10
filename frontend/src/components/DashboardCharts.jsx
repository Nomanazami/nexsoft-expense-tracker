import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6', '#06b6d4'];

export const DashboardCharts = ({ transactions }) => {
  if (!transactions || transactions.length === 0) {
    return null;
  }

  // 1. Process data for Income vs Expense Bar Chart
  // We'll aggregate income & expense sums
  const totals = transactions.reduce(
    (acc, cur) => {
      if (cur.type === 'income') acc.income += cur.amount;
      if (cur.type === 'expense') acc.expense += cur.amount;
      return acc;
    },
    { income: 0, expense: 0 }
  );

  const barData = [
    {
      name: 'Summary',
      Income: totals.income,
      Expense: totals.expense,
    },
  ];

  // Let's also group by date for a trend line or bar chart if we have multiple days
  // Group by date (YYYY-MM-DD)
  const dailyGroups = {};
  // Take last 7 entries or group chronologically
  transactions.slice().reverse().forEach((tx) => {
    const dateStr = new Date(tx.date).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
    if (!dailyGroups[dateStr]) {
      dailyGroups[dateStr] = { name: dateStr, Income: 0, Expense: 0 };
    }
    if (tx.type === 'income') dailyGroups[dateStr].Income += tx.amount;
    if (tx.type === 'expense') dailyGroups[dateStr].Expense += tx.amount;
  });

  const trendData = Object.values(dailyGroups).slice(-6); // Last 6 active days

  // 2. Process data for Expense Category Pie Chart
  const expenseTransactions = transactions.filter((tx) => tx.type === 'expense');
  const categoryGroups = expenseTransactions.reduce((acc, cur) => {
    const cat = cur.category;
    acc[cat] = (acc[cat] || 0) + cur.amount;
    return acc;
  }, {});

  const pieData = Object.keys(categoryGroups).map((cat) => ({
    name: cat,
    value: Math.round(categoryGroups[cat] * 100) / 100,
  }));

  // Custom tooltips for premium feel
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div
          style={{
            background: '#1f2937',
            border: '1px solid rgba(255,255,255,0.1)',
            padding: '10px 14px',
            borderRadius: '8px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.5)',
          }}
        >
          <p style={{ margin: 0, fontSize: '12px', color: '#9ca3af', fontWeight: '500' }}>{label}</p>
          {payload.map((p, idx) => (
            <p key={idx} style={{ margin: '4px 0 0', fontWeight: '600', color: p.color || p.fill }}>
              {p.name}: ${p.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="chart-card-grid">
      {/* Bar Chart card */}
      <div className="card">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Activity Trend</h3>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trendData.length > 0 ? trendData : barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} tickLine={false} />
              <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={45} />
              <Bar dataKey="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={45} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pie Chart card */}
      <div className="card">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Expenses by Category</h3>
        {pieData.length === 0 ? (
          <div
            style={{
              height: '250px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#9ca3af',
              fontSize: '0.9rem',
            }}
          >
            No expenses to display breakdown
          </div>
        ) : (
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) =>
                    `$${value.toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                  }
                  contentStyle={{
                    background: '#1f2937',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={45}
                  wrapperStyle={{ fontSize: '10px', bottom: 0 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};
