import React from 'react';

export function StatsOverview({ stats, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="card animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-3"></div>
            <div className="h-8 bg-gray-200 rounded w-3/4"></div>
          </div>
        ))}
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Accounts',
      value: stats?.accounts?.reduce((acc, a) => acc + a.count, 0) || 0,
      subtitle: 'In database',
      icon: '📊',
      color: 'bg-blue-50 text-blue-600'
    },
    {
      title: 'Active Accounts',
      value: stats?.accounts?.find(a => a._id === 'active')?.count || 0,
      subtitle: 'Ready for automation',
      icon: '✅',
      color: 'bg-green-50 text-green-600'
    },
    {
      title: 'Actions Today',
      value: stats?.accounts?.reduce((acc, a) => acc + (a.totalActions || 0), 0) || 0,
      subtitle: 'Follows/Unfollows',
      icon: '⚡',
      color: 'bg-yellow-50 text-yellow-600'
    },
    {
      title: 'Queue Jobs',
      value: stats?.queue?.waiting || 0,
      subtitle: 'Pending tasks',
      icon: '⏳',
      color: 'bg-purple-50 text-purple-600'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      {statCards.map((stat, index) => (
        <div key={index} className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{stat.title}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
              <p className="text-xs text-gray-500 mt-1">{stat.subtitle}</p>
            </div>
            <div className={`p-3 rounded-lg ${stat.color}`}>
              <span className="text-2xl">{stat.icon}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
