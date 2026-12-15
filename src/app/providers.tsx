'use client'

import { useState } from 'react'
import { WagmiProvider } from 'wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { config } from '@/config/wagmi'
import { ConnectWalletModal } from './components/ConnectWallet'

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient())

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        {/* Mounted globally so "Change wallet" can open the connect
            modal while a wallet is already connected. */}
        <ConnectWalletModal />
        {children}
      </QueryClientProvider>
    </WagmiProvider>
  )
}