import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function AccountList({ accounts, onRefresh }) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [editModal, setEditModal] = useState(null);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(accounts.map(a => a._id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelect = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Delete ${selectedIds.length} accounts?`)) return;

    try {
      await Promise.all(
        selectedIds.map(id => axios.delete(`/api/accounts/${id}`))
      );
      toast.success('Accounts deleted');
      setSelectedIds([]);
      onRefresh();
    } catch (error) {
      toast.error('Failed to delete accounts');
    }
  };

  const handleBulkStatusChange = async (status) => {
    try {
      await Promise.all(
        selectedIds.map(id => axios.patch(`/api/accounts/${id}/status`, { status }))
      );
      toast.success(`Marked ${selectedIds.length} accounts as ${status}`);
      setSelectedIds([]);
      onRefresh();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusBadge = (status) => {
    const styles = {
      active: 'bg-green-100 text-green-800',
      banned: 'bg-red-100 text-red-800',
      rate_limited: 'bg-yellow-100 text-yellow-800',
      inactive: 'bg-gray-100 text-gray-800'
    };
    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${styles[status]}`}>
        {status.replace('_', ' ')}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Instagram Accounts</h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage your {accounts.length} Instagram accounts
          </p>
        </div>

        {selectedIds.length > 0 && (
          <div className="mt-4 md:mt-0 flex space-x-3">
            <button
              onClick={() => handleBulkStatusChange('active')}
              className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
            >
              Mark Active
            </button>
            <button
              onClick={() => handleBulkStatusChange('inactive')}
              className="px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-sm"
            >
              Mark Inactive
            </button>
            <button
              onClick={handleBulkDelete}
              className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
            >
              Delete ({selectedIds.length})
            </button>
          </div>
        )}
      </div>

      {/* Accounts Table */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={selectedIds.length === accounts.length && accounts.length > 0}
                    className="rounded border-gray-300"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Username
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions Performed
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Action
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Next Action
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Proxy
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {accounts.map(account => (
                <tr key={account._id} className="table-row-hover">
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(account._id)}
                      onChange={() => handleSelect(account._id)}
                      className="rounded border-gray-300"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{account.username}</div>
                    <div className="text-sm text-gray-500">
                      Created: {formatDate(account.createdAt)}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {getStatusBadge(account.status)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {account.actionsPerformed} / {account.dailyLimit}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {formatDate(account.lastActionTime)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {account.nextActionTime && new Date(account.nextActionTime) > new Date() ? (
                      <span className="text-blue-600">
                        {new Date(account.nextActionTime).toLocaleTimeString()}
                      </span>
                    ) : (
                      <span className="text-green-600">Ready</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {account.proxy?.ip ? (
                      <span>{account.proxy.ip}:{account.proxy.port}</span>
                    ) : (
                      <span className="text-gray-400">None</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <button
                      onClick={() => setEditModal(account)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {accounts.length === 0 && (
          <div className="text-center py-12">
            <span className="text-4xl">📭</span>
            <h3 className="mt-2 text-lg font-medium text-gray-900">No accounts</h3>
            <p className="mt-1 text-gray-500">Get started by adding your first Instagram account.</p>
          </div>
        )}
      </div>
    </div>
  );
}
