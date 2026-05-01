import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function BulkImport({ onImportComplete }) {
  const [accounts, setAccounts] = useState([]);
  const [preview, setPreview] = useState([]);
  const [importing, setImporting] = useState(false);
  const [format, setFormat] = useState('json'); // json or csv

  const handlePaste = (e) => {
    const text = e.target.value;
    const lines = text.split('\n').filter(line => line.trim());

    const parsedAccounts = lines.map(line => {
      if (format === 'csv') {
        // CSV format: username,password,proxy_ip,proxy_port
        const parts = line.split(',');
        return {
          username: parts[0]?.trim(),
          password: parts[1]?.trim(),
          proxy: parts[2] && parts[3] ? {
            ip: parts[2].trim(),
            port: parseInt(parts[3].trim()),
            type: 'http'
          } : null
        };
      } else {
        // JSON format: {"username":"user","password":"pass"}
        try {
          return JSON.parse(line);
        } catch {
          const parts = line.split(':');
          return {
            username: parts[0]?.trim(),
            password: parts[1]?.trim()
          };
        }
      }
    }).filter(acc => acc.username && acc.password);

    setAccounts(parsedAccounts);
    setPreview(parsedAccounts.slice(0, 5));
  };

  const handleSubmit = async () => {
    if (accounts.length === 0) {
      toast.error('No valid accounts found');
      return;
    }

    setImporting(true);
    try {
      const response = await axios.post('/api/accounts/bulk', { accounts });
      toast.success(`Imported ${response.data.imported} accounts`);
      onImportComplete();
      setAccounts([]);
      setPreview([]);
    } catch (error) {
      toast.error('Import failed: ' + (error.response?.data?.error || error.message));
    } finally {
      setImporting(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const text = await file.text();
    const lines = text.split('\n').filter(line => line.trim());

    const parsedAccounts = lines.map(line => {
      if (format === 'csv') {
        const parts = line.split(',');
        return {
          username: parts[0]?.trim(),
          password: parts[1]?.trim(),
          dailyLimit: parseInt(parts[2]) || 10,
          proxy: parts[3] && parts[4] ? {
            ip: parts[3].trim(),
            port: parseInt(parts[4].trim()),
            type: 'http'
          } : null
        };
      } else {
        try {
          return JSON.parse(line);
        } catch {
          return null;
        }
      }
    }).filter(acc => acc && acc.username && acc.password);

    setAccounts(parsedAccounts);
    setPreview(parsedAccounts.slice(0, 5));
  };

  const sampleCSV = `username1,password1,10,proxy1.com,8080
username2,password2,15,,`;

  const sampleJSON = `{"username":"account1","password":"pass1","dailyLimit":10}
{"username":"account2","password":"pass2","dailyLimit":15,"proxy":{"ip":"proxy.com","port":8080}}`;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Bulk Import Accounts</h2>
        <p className="mt-1 text-sm text-gray-500">
          Import multiple Instagram accounts at once
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Import Form */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Import Data</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Format
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="input-field"
              >
                <option value="json">JSON (one per line)</option>
                <option value="csv">CSV (comma separated)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Paste Accounts Below
              </label>
              <textarea
                rows={10}
                className="input-field font-mono text-sm"
                placeholder={`Enter accounts in ${format.toUpperCase()} format:`}
                onChange={handlePaste}
              ></textarea>
              <p className="text-xs text-gray-500 mt-1">
                {format === 'csv'
                  ? 'Format: username,password,daily_limit,proxy_ip,proxy_port'
                  : 'Format: {"username":"user","password":"pass"}'}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Or Upload File
              </label>
              <input
                type="file"
                accept=".txt,.csv,.json"
                onChange={handleFileUpload}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={importing || accounts.length === 0}
              className="btn-primary w-full"
            >
              {importing ? 'Importing...' : `Import ${accounts.length} Accounts`}
            </button>
          </div>
        </div>

        {/* Preview */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">
            Preview ({accounts.length} accounts)
          </h3>

          {preview.length > 0 ? (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {preview.map((account, i) => (
                <div key={i} className="p-3 bg-gray-50 rounded-lg font-mono text-sm">
                  <div>👤 {account.username}</div>
                  <div className="text-gray-600">
                    🔒 {'*'.repeat(account.password.length)}
                  </div>
                  {account.proxy && (
                    <div className="text-xs text-blue-600">
                      🌐 {account.proxy.ip}:{account.proxy.port}
                    </div>
                  )}
                </div>
              ))}
              {accounts.length > 5 && (
                <p className="text-sm text-gray-500">
                  ... and {accounts.length - 5} more
                </p>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <span className="text-4xl block mb-2">📋</span>
              <p>No accounts to preview</p>
              <p className="text-sm mt-2">
                Paste or upload accounts to see preview
              </p>
            </div>
          )}

          {/* Sample Data */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h4 className="text-sm font-medium text-gray-700 mb-2">
              Sample {format.toUpperCase()} Format
            </h4>
            <pre className="text-xs bg-gray-900 text-gray-100 p-3 rounded-lg overflow-x-auto">
              {format === 'csv' ? sampleCSV : sampleJSON}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
