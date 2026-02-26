'use client';

import { createContext, useCallback, useState, ReactNode } from 'react';

declare global {
  interface Window {
    midnight?: Record<string, any>;
  }
}

export interface WalletContextType {
  // Connection state
  connected: boolean;
  connecting: boolean;
  error: string | null;
  
  // Wallet info
  walletName: string | null;
  shieldedCoinPublicKey: string | null;
  shieldedEncryptionPublicKey: string | null;
  unshieldedAddress: string | null;
  
  // Balances
  dustBalance: any | null;
  shieldedBalances: any | null;
  unshieldedBalances: any | null;
  
  // Service config
  indexerUri: string | null;
  substrateNodeUri: string | null;
  proverServerUri: string | null;
  
  // Actions
  connect: () => Promise<void>;
  disconnect: () => void;
}

export const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider = ({ children }: { children: ReactNode }) => {
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Wallet info
  const [walletName, setWalletName] = useState<string | null>(null);
  const [shieldedCoinPublicKey, setShieldedCoinPublicKey] = useState<string | null>(null);
  const [shieldedEncryptionPublicKey, setShieldedEncryptionPublicKey] = useState<string | null>(null);
  const [unshieldedAddress, setUnshieldedAddress] = useState<string | null>(null);
  
  // Balances
  const [dustBalance, setDustBalance] = useState<any | null>(null);
  const [shieldedBalances, setShieldedBalances] = useState<any | null>(null);
  const [unshieldedBalances, setUnshieldedBalances] = useState<any | null>(null);
  
  // Service config
  const [indexerUri, setIndexerUri] = useState<string | null>(null);
  const [substrateNodeUri, setSubstrateNodeUri] = useState<string | null>(null);
  const [proverServerUri, setProverServerUri] = useState<string | null>(null);

  const connect = useCallback(async () => {
    setConnecting(true);
    setError(null);

    try {
      if (typeof window === 'undefined') {
        throw new Error('Window object not available');
      }

      if (!window.midnight) {
        throw new Error('Midnight wallet not found. Install Midnight Lace extension.');
      }

      // Find available wallets and log them
      const walletNames = Object.keys(window.midnight || {});
      console.log('[Wallet] Available wallets:', walletNames);

      // Find mnLace wallet or any available Midnight wallet
      let walletApi = window.midnight.mnLace;
      let walletRdns = 'mnLace';
      
      // If mnLace not found, try to find any Midnight wallet
      if (!walletApi) {
        for (const name of walletNames) {
          const wallet = window.midnight[name];
          if (wallet && wallet.name && wallet.connect) {
            walletApi = wallet;
            walletRdns = wallet.rdns || name;
            console.log('[Wallet] Found wallet:', name, '-', wallet.name, 'rdns:', walletRdns);
            break;
          }
        }
      }
      
      if (!walletApi) {
        throw new Error('No Midnight wallet found');
      }

      setWalletName(walletApi.name || 'Unknown Wallet');
      console.log('[Wallet] Using wallet:', walletApi.name || 'Unknown');
      console.log('[Wallet] RDNS:', walletRdns);
      console.log('[Wallet] Wallet API properties:', Object.keys(walletApi));
      console.log('[Wallet] Wallet rdns property:', walletApi.rdns);
      console.log('[Wallet] Has enable method:', typeof walletApi.enable === 'function');
      console.log('[Wallet] Has connect method:', typeof walletApi.connect === 'function');

      // Enable wallet first (request permission from user)
      console.log('[Wallet] Enabling wallet access...');
      try {
        await walletApi.enable();
        console.log('[Wallet] Wallet enabled successfully');
      } catch (enableError) {
        const errorMsg = enableError instanceof Error ? enableError.message : String(enableError);
        console.log(`[Wallet] Enable warning (may not be required): ${errorMsg}`);
      }

      // Try different networks
      const networksToTry = ['preprod'];
      let connectedApi;
      let connectedNetwork = '';
      let lastError = '';
      
      for (const network of networksToTry) {
        try {
          console.log(`[Wallet] Attempting to connect to ${network}...`);
          connectedApi = await walletApi.connect(network);
          connectedNetwork = network;
          console.log(`[Wallet] Successfully connected to ${network}`);
          break;
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : String(error);
          console.log(`[Wallet] ${network} failed: ${errorMsg}`);
          lastError = errorMsg;
          continue;
        }
      }
      
      if (!connectedApi) {
        throw new Error(
          `Failed to connect to any network (tried: ${networksToTry.join(', ')}). Last error: ${lastError}`
        );
      }

      console.log('[Wallet] Connected API properties:', Object.keys(connectedApi));
      console.log('[Wallet] Has enable on connectedApi:', typeof (connectedApi as any).enable === 'function');

      // Check connection status to ensure wallet is authorized
      console.log('[Wallet] Checking connection status...');
      let connectionStatus;
      try {
        connectionStatus = await connectedApi.getConnectionStatus();
        console.log('[Wallet] Connection status:', connectionStatus);
      } catch (statusError) {
        const statusMsg = statusError instanceof Error ? statusError.message : String(statusError);
        console.log('[Wallet] Status check error:', statusMsg);
        
        // Handle authorization error - user needs to approve in wallet popup
        if (statusMsg.includes('Unauthorized') || statusMsg.includes('enable')) {   
          throw new Error(`Authorization required. Please approve the connection request in your Midnight wallet popup, then try connecting again.`);
        }
        throw statusError;
      }

      // Get configuration
      const config = await connectedApi.getConfiguration();
      setIndexerUri(config.indexerUri);
      setSubstrateNodeUri(config.substrateNodeUri);
      setProverServerUri(config.proverServerUri);

      // Get addresses
      const shieldedAddrs = await connectedApi.getShieldedAddresses();
      if (shieldedAddrs) {
        setShieldedCoinPublicKey(shieldedAddrs.shieldedCoinPublicKey);
        setShieldedEncryptionPublicKey(shieldedAddrs.shieldedEncryptionPublicKey);
      }

      const unshieldedAddr = await connectedApi.getUnshieldedAddress();
      setUnshieldedAddress(unshieldedAddr);

      // Get balances
      const dustBal = await connectedApi.getDustBalance();
      setDustBalance(dustBal);  // Keep as object, don't convert to string

      const shieldedBal = await connectedApi.getShieldedBalances();
      setShieldedBalances(shieldedBal);

      const unshieldedBal = await connectedApi.getUnshieldedBalances();
      setUnshieldedBalances(unshieldedBal);

      setConnected(true);
      console.log('[Wallet] Connected successfully');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Connection failed';
      setError(message);
      console.error('[Wallet] Connection error:', err);
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setConnected(false);
    setWalletName(null);
    setShieldedCoinPublicKey(null);
    setShieldedEncryptionPublicKey(null);
    setUnshieldedAddress(null);
    setDustBalance(null);
    setShieldedBalances(null);
    setUnshieldedBalances(null);
    setError(null);
  }, []);

  return (
    <WalletContext.Provider
      value={{
        connected,
        connecting,
        error,
        walletName,
        shieldedCoinPublicKey,
        shieldedEncryptionPublicKey,
        unshieldedAddress,
        dustBalance,
        shieldedBalances,
        unshieldedBalances,
        indexerUri,
        substrateNodeUri,
        proverServerUri,
        connect,
        disconnect,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};
