import React from 'react';
import { StatsOverview } from './StatsOverview';

export default function Dashboard({ accounts, stats, loading }) {
  const recentAccounts = accounts.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
          <p className="mt-1 text-sm text-gray-500">
            Overview of your Instagram automation system
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <div className="flex space-x-3">
            <div className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white">
              Total Accounts: <span className="ml-2 font-bold">{accounts.length}</span>
            </div>
            <div className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white">
              Queue Status: <span className="ml-2 font-bold">{stats?.queue?.waiting || 0} waiting</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <StatsOverview stats={stats} loading={loading} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Accounts */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Accounts</h3>
            <a href="/accounts" className="text-blue-600 hover:text-blue-700 text-sm">
              View all →
            </a>
          </div>

          {recentAccounts.length > 0 ? (
            <div className="space-y-3">
              {recentAccounts.map(account => (
                <div key={account._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900">{account.username}</div>
                    <div className="text-sm text-gray-500">
                      Status: <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        account.status === 'active' ? 'bg-green-100 text-green-800' :
                        account.status === 'banned' ? 'bg-red-100 text-red-800' :
                        account.status === 'rate_limited' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {account.status}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">{account.actionsPerformed} actions</div>
                    <div className="text-xs text-gray-500">
                      {account.lastActionTime ? new Date(account.lastActionTime).toLocaleDateString() : 'Never'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No accounts added yet</p>
          )}
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <a
              href="/bulk"
              className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-blue-100 p-3 rounded-lg">
                  <span className="text-xl">📥</span>
                </div>
                <div className="ml-4">
                  <h4 className="text-lg font-medium text-gray-900">Bulk Import Accounts</h4>
                  <p className="text-sm text-gray-500">Upload CSV or paste credentials for 100+ accounts</p>
                </div>
              </div>
            </a>

            <a
              href="/campaign"
              className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-green-100 p-3 rounded-lg">
                  <span className="text-xl">🚀</span>
                </div>
                <div className="ml-4">
                  <h4 className="text-lg font-medium text-gray-900">Start Automation Campaign</h4>
                  <p className="text-sm text-gray-500">Configure and launch follow/unfollow campaigns</p>
                </div>
              </div>
            </a>

            <a
              href="/accounts"
              className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-purple-100 p-3 rounded-lg">
                  <span className="text-xl">⚙️</span>
                </div>
                <div className="ml-4">
                  <h4 className="text-lg font-medium text-gray-900">Manage Accounts</h4>
                  <p className="text-sm text-gray-500">View, edit, and monitor all Instagram accounts</p>
                </div>
              </div>
            </a>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">System Status</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex-shrink-0">
              <span className="text-2xl">✅</span>
            </div>
            <div className="ml-4">
              <h4 className="text-sm font-medium text-green-800">Database</h4>
              <p className="text-sm text-green-600">Connected</p>
            </div>
          </div>

          <div className="flex items-center p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex-shrink-0">
              <span className="text-2xl">✅</span>
            </div>
            <div className="ml-4">
              <h4 className="text-sm font-medium text-green-800">Automation Worker</h4>
              <p className="text-sm text-green-600">Running</p>
            </div>
          </div>

          <div className="flex items-center p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex-shrink-0">
              <span className="text-2xl">✅</span>
            </div>
            <div className="ml-4">
              <h4 className="text-sm font-medium text-green-800">Queue System</h4>
              <p className="text-sm text-green-600">Active</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
