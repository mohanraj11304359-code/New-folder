import React from 'react';

export function Navigation({ activeTab, setActiveTab, onLogout, stats }) {
  const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: '🏠' },
    { id: 'accounts', name: 'Accounts', icon: '👥' },
    { id: 'bulk', name: 'Bulk Import', icon: '📥' },
    { id: 'campaign', name: 'Campaign', icon: '🚀' }
  ];

  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <h1 className="text-xl font-bold text-gray-800">
                📸 Instagram Manager
              </h1>
            </div>

            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-gray-900'
                      : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {stats && (
              <div className="hidden md:flex items-center space-x-4 text-sm text-gray-500">
                <span>Active: {stats.accounts?.find(a => a._id === 'active')?.count || 0}</span>
                <span>Banned: {stats.accounts?.find(a => a._id === 'banned')?.count || 0}</span>
                <span>Actions Today: {stats.accounts?.reduce((acc, a) => acc + (a.totalActions || 0), 0)}</span>
              </div>
            )}
            <button
              onClick={onLogout}
              className="text-gray-500 hover:text-gray-700 px-3 py-2 text-sm font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Mobile navigation */}
      <div className="sm:hidden border-t border-gray-200">
        <div className="flex justify-around py-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center p-2 ${
                activeTab === tab.id ? 'text-blue-600' : 'text-gray-500'
              }`}
            >
              <span className="text-xl">{tab.icon}</span>
              <span className="text-xs">{tab.name}</span>
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
