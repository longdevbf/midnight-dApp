import { useContext } from 'react';
import { WalletContext, WalletContextType } from '@/lib/wallet-context';

export const useSimpleWallet = (): WalletContextType => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useSimpleWallet must be used within WalletProvider');
  }
  return context;
};
