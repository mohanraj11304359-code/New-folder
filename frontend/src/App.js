import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import AccountList from './components/AccountList';
import BulkImport from './components/BulkImport';
import CampaignControl from './components/CampaignControl';
import StatsOverview from './components/StatsOverview';
import { Navigation } from './components/Navigation';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [accounts, setAccounts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [authToken, setAuthToken] = useState(localStorage.getItem('token'));

  // Fetch accounts and stats
  const fetchData = async () => {
    setLoading(true);
    try {
      const headers = authToken ? { Authorization: `Bearer ${authToken}` } : {};

      const [accountsRes, statsRes] = await Promise.all([
        fetch('/api/accounts', { headers }),
        fetch('/api/automation/stats', { headers })
      ]);

      if (accountsRes.ok) {
        const data = await accountsRes.json();
        setAccounts(data.accounts || []);
      }

      if (statsRes.ok) {
        const data = await statsRes.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Refresh every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [authToken]);

  const handleLogin = (token) => {
    setAuthToken(token);
    localStorage.setItem('token', token);
  };

  const handleLogout = () => {
    setAuthToken(null);
    localStorage.removeItem('token');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard accounts={accounts} stats={stats} loading={loading} />;
      case 'accounts':
        return <AccountList accounts={accounts} onRefresh={fetchData} />;
      case 'bulk':
        return <BulkImport onImportComplete={fetchData} />;
      case 'campaign':
        return <CampaignControl accounts={accounts} onCampaignStart={fetchData} />;
      default:
        return <Dashboard accounts={accounts} stats={stats} loading={loading} />;
    }
  };

  if (!authToken) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full space-y-8 p-8">
          <div className="text-center">
            <h2 className="mt-6 text-3xl font-bold text-gray-900">
              Instagram Manager
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Sign in to manage your accounts
            </p>
          </div>
          {/* Add LoginForm component here */}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
        stats={stats}
      />

      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;
