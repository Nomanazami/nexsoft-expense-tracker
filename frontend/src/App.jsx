import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthPages } from './components/AuthPages';
import { Dashboard } from './components/Dashboard';
import { Loader2 } from 'lucide-react';

const AppContent = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem',
        backgroundColor: '#0b0f19',
        color: '#f3f4f6'
      }}>
        <Loader2 
          size={48} 
          style={{ color: '#6366f1', animation: 'spin 1s linear infinite' }} 
        />
        <p style={{ fontSize: '0.95rem', color: '#9ca3af', fontWeight: '500' }}>
          Loading SpendWise Session...
        </p>
      </div>
    );
  }

  return user ? <Dashboard /> : <AuthPages />;
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
