import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function CampaignControl({ accounts, onCampaignStart }) {
  const [targetUrl, setTargetUrl] = useState('');
  const [selectedAccounts, setSelectedAccounts] = useState([]);
  const [action, setAction] = useState('follow');
  const [running, setRunning] = useState(false);
  const [campaignStatus, setCampaignStatus] = useState(null);

  const handleStartCampaign = async () => {
    if (!targetUrl) {
      toast.error('Please enter target URL');
      return;
    }

    if (selectedAccounts.length === 0) {
      toast.error('Select at least one account');
      return;
    }

    setRunning(true);
    try {
      const response = await axios.post('/api/automation/campaign/start', {
        targetUrl,
        accounts: selectedAccounts,
        action
      });

      toast.success(`Campaign started with ${response.data.queued} accounts`);
      setCampaignStatus(response.data.campaign);
      onCampaignStart();
    } catch (error) {
      toast.error('Failed to start campaign: ' + (error.response?.data?.error || error.message));
    } finally {
      setRunning(false);
    }
  };

  const handleStopCampaign = async () => {
    try {
      await axios.post('/api/automation/campaign/stop');
      toast.success('Campaign stopped');
      setCampaignStatus(null);
    } catch (error) {
      toast.error('Failed to stop campaign');
    }
  };

  const activeAccounts = accounts.filter(a => a.status === 'active');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Automation Campaign</h2>
        <p className="mt-1 text-sm text-gray-500">
          Configure and launch Instagram automation campaigns
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Campaign Settings */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Campaign Settings</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Target Profile URL *
              </label>
              <input
                type="url"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://instagram.com/username"
                className="input-field"
              />
              <p className="text-xs text-gray-500 mt-1">
                Instagram profile to follow/unfollow
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Action Type
              </label>
              <select
                value={action}
                onChange={(e) => setAction(e.target.value)}
                className="input-field"
              >
                <option value="follow">Follow</option>
                <option value="unfollow">Unfollow</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Accounts ({activeAccounts.length} available)
              </label>

              {activeAccounts.length > 0 ? (
                <div className="border border-gray-200 rounded-lg p-3 max-h-64 overflow-y-auto">
                  {activeAccounts.map(account => (
                    <label key={account._id} className="flex items-center py-2 hover:bg-gray-50">
                      <input
                        type="checkbox"
                        checked={selectedAccounts.includes(account._id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedAccounts([...selectedAccounts, account._id]);
                          } else {
                            setSelectedAccounts(selectedAccounts.filter(id => id !== account._id));
                          }
                        }}
                        className="rounded border-gray-300"
                      />
                      <span className="ml-3 text-sm text-gray-900">{account.username}</span>
                      {account.proxy && (
                        <span className="ml-auto text-xs text-gray-500">
                          {account.proxy.ip}
                        </span>
                      )}
                    </label>
                  ))}
                </div>
              ) : (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-700">
                    No active accounts. Add accounts first.
                  </p>
                </div>
              )}
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleStartCampaign}
                disabled={running || selectedAccounts.length === 0 || !targetUrl}
                className="btn-primary flex-1"
              >
                {running ? 'Starting...' : `Start Campaign (${selectedAccounts.length})`}
              </button>

              {campaignStatus && (
                <button
                  onClick={handleStopCampaign}
                  disabled={running}
                  className="btn-danger"
                >
                  Stop
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Campaign Info */}
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">How It Works</h3>
            <div className="space-y-3">
              <div className="flex items-start">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-bold">1</span>
                </div>
                <div className="ml-3">
                  <h4 className="font-medium text-gray-900">Queue Accounts</h4>
                  <p className="text-sm text-gray-500">
                    Selected accounts are added to the job queue with 1-hour delays
                  </p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-bold">2</span>
                </div>
                <div className="ml-3">
                  <h4 className="font-medium text-gray-900">Python Worker Processes</h4>
                  <p className="text-sm text-gray-500">
                    Each account runs in isolation with its own proxy/user-agent
                  </p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-bold">3</span>
                </div>
                <div className="ml-3">
                  <h4 className="font-medium text-gray-900">Human-like Interaction</h4>
                  <p className="text-sm text-gray-500">
                    Random delays, mouse movements, and realistic browsing patterns
                  </p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-bold">4</span>
                </div>
                <div className="ml-3">
                  <h4 className="font-medium text-gray-900">Automatic Rate Limiting</h4>
                  <p className="text-sm text-gray-500">
                    Accounts are rate-limited to 1 action per hour to avoid bans
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Campaign Status */}
          {campaignStatus && (
            <div className="card bg-green-50 border-green-200">
              <h3 className="text-lg font-semibold text-green-800 mb-2">
                Campaign Active 🚀
              </h3>
              <div className="space-y-2 text-sm">
                <p><strong>Campaign ID:</strong> {campaignStatus.id}</p>
                <p><strong>Target:</strong> @{campaignStatus.targetUsername}</p>
                <p><strong>Action:</strong> {campaignStatus.action}</p>
                <p><strong>Queued:</strong> {campaignStatus.queued} accounts</p>
                <p><strong>Started:</strong> {new Date(campaignStatus.createdAt).toLocaleString()}</p>
              </div>
            </div>
          )}

          {/* Security Warning */}
          <div className="card bg-yellow-50 border-yellow-200">
            <h3 className="text-lg font-semibold text-yellow-800 mb-2">
              ⚠️ Safety Guidelines
            </h3>
            <ul className="text-sm text-yellow-700 space-y-1">
              <li>• Use unique proxies for each account</li>
              <li>• Set daily limits (recommended: 10-20/day)</li>
              <li>• Monitor for bans and rotate IPs regularly</li>
              <li>• Use realistic delays (30-90 seconds between actions)</li>
              <li>• Never exceed Instagram's rate limits</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
