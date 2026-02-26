'use client';

import { WalletDisplay } from '@/components/WalletDisplay';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 py-12 px-4">
      <div className="container mx-auto">
        <h1 className="text-4xl font-bold text-white text-center mb-12">Midnight Wallet Connection</h1>
        <WalletDisplay />
      </div>
    </main>
  );
}
