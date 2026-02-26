'use client';

import { useContext } from 'react';
import { WalletContext } from '@/lib/wallet-context';
import { formatValue } from '@/lib/format-utils';

export const WalletDisplay = () => {
  const wallet = useContext(WalletContext);

  if (!wallet) {
    return (
      <div className="w-full max-w-2xl mx-auto p-6 border rounded-lg bg-white shadow-lg">
        <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
          Error: Wallet context not available
        </div>
      </div>
    );
  }

  const {
    connected,
    connecting,
    error,
    walletName,
    connect,
    disconnect,
    shieldedCoinPublicKey,
    unshieldedAddress,
    dustBalance,
    indexerUri,
    substrateNodeUri,
    proverServerUri,
  } = wallet;

  return (
    <div className="w-full max-w-2xl mx-auto p-6 border rounded-lg bg-white shadow-lg">
      {/* Status Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Midnight Wallet</h2>
          <div className="flex gap-2">
            {!connected ? (
              <button
                onClick={connect}
                disabled={connecting}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {connecting ? 'Connecting...' : 'Connect Wallet'}
              </button>
            ) : (
              <button
                onClick={disconnect}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Disconnect
              </button>
            )}
          </div>
        </div>
        
        {/* Status Indicator */}
        <div className="mt-2">
          <span
            className={`inline-block px-3 py-1 rounded text-sm font-medium ${
              connected ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
            }`}
          >
            {connected ? '✓ Connected' : '○ Disconnected'}
          </span>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mt-3 p-3 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
            <strong>Error:</strong>
            <pre className="text-red-700 font-mono text-xs mt-2 bg-red-50 p-2 rounded overflow-auto max-h-40">
              {formatValue(error)}
            </pre>
          </div>
        )}
      </div>

      {/* Connected Information */}
      {connected && (
        <div className="space-y-4">
          {walletName && (
            <div className="p-3 bg-gray-50 rounded">
              <label className="text-sm font-semibold text-gray-700 block">Wallet Name</label>
              <p className="text-gray-900 text-sm mt-1">{formatValue(walletName)}</p>
            </div>
          )}

          {dustBalance && (
            <div className="p-3 bg-gray-50 rounded">
              <label className="text-sm font-semibold text-gray-700 block">Dust Balance</label>
              <pre className="text-gray-900 font-mono text-xs mt-1 bg-white p-2 rounded border overflow-auto max-h-40">
                {formatValue(dustBalance)}
              </pre>
            </div>
          )}

          {shieldedCoinPublicKey && (
            <div className="p-3 bg-gray-50 rounded">
              <label className="text-sm font-semibold text-gray-700 block">Shielded Coin Public Key</label>
              <pre className="text-gray-900 font-mono text-xs mt-1 bg-white p-2 rounded border overflow-auto max-h-40">
                {formatValue(shieldedCoinPublicKey)}
              </pre>
            </div>
          )}

          {unshieldedAddress && (
            <div className="p-3 bg-gray-50 rounded">
              <label className="text-sm font-semibold text-gray-700 block">Unshielded Address</label>
              <pre className="text-gray-900 font-mono text-xs mt-1 bg-white p-2 rounded border overflow-auto max-h-40">
                {formatValue(unshieldedAddress)}
              </pre>
            </div>
          )}

          {/* Service URIs Section */}
          <div className="border-t pt-4">
            <h3 className="font-semibold text-gray-700 mb-3">Service Configuration</h3>

            {indexerUri && (
              <div className="p-2 bg-gray-50 rounded mb-2">
                <label className="text-xs font-semibold text-gray-600 block">Indexer URI</label>
                <pre className="text-gray-800 font-mono text-xs mt-1 bg-white p-2 rounded border overflow-auto max-h-32">
                  {formatValue(indexerUri)}
                </pre>
              </div>
            )}

            {substrateNodeUri && (
              <div className="p-2 bg-gray-50 rounded mb-2">
                <label className="text-xs font-semibold text-gray-600 block">Substrate Node URI</label>
                <pre className="text-gray-800 font-mono text-xs mt-1 bg-white p-2 rounded border overflow-auto max-h-32">
                  {formatValue(substrateNodeUri)}
                </pre>
              </div>
            )}

            {proverServerUri && (
              <div className="p-2 bg-gray-50 rounded">
                <label className="text-xs font-semibold text-gray-600 block">Prover Server URI</label>
                <pre className="text-gray-800 font-mono text-xs mt-1 bg-white p-2 rounded border overflow-auto max-h-32">
                  {formatValue(proverServerUri)}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Debug Section */}
      {connected && (
        <div className="mt-6 border-t pt-4">
          <details className="p-4 bg-gray-100 rounded cursor-pointer">
            <summary className="font-semibold text-gray-700 hover:text-gray-900">
              🔧 Debug: All Objects & Properties
            </summary>
            
            <div className="mt-4 space-y-4">
              {/* Wallet Context */}
              {wallet && (
                <div>
                  <h3 className="font-semibold text-gray-700 mb-2">Wallet Context Keys</h3>
                  <pre className="text-gray-700 font-mono text-xs bg-white p-2 rounded border overflow-auto max-h-48">
                    {formatValue(Object.keys(wallet))}
                  </pre>
                </div>
              )}

              {/* Shielded Balances */}
              {wallet.shieldedBalances && (
                <div>
                  <h3 className="font-semibold text-gray-700 mb-2">Shielded Balances</h3>
                  <pre className="text-gray-700 font-mono text-xs bg-white p-2 rounded border overflow-auto max-h-48">
                    {formatValue(wallet.shieldedBalances)}
                  </pre>
                </div>
              )}

              {/* Unshielded Balances */}
              {wallet.unshieldedBalances && (
                <div>
                  <h3 className="font-semibold text-gray-700 mb-2">Unshielded Balances</h3>
                  <pre className="text-gray-700 font-mono text-xs bg-white p-2 rounded border overflow-auto max-h-48">
                    {formatValue(wallet.unshieldedBalances)}
                  </pre>
                </div>
              )}
            </div>
          </details>
        </div>
      )}

      {!connected && !error && (
        <div className="p-4 bg-blue-50 rounded text-center text-blue-700 text-sm">
          <p>Click "Connect Wallet" to get started</p>
        </div>
      )}
    </div>
  );
};
