import { createConfig, http } from 'wagmi'
import { injected, walletConnect } from 'wagmi/connectors'
import { defineChain } from 'viem'

export const pulsechain = defineChain({
  id: 369,
  name: 'PulseChain',
  nativeCurrency: { name: 'Pulse', symbol: 'PLS', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://rpc.pulsechain.com'] },
  },
  blockExplorers: {
    default: { name: 'PulseScan', url: 'https://scan.pulsechain.com' },
  },
})

// WalletConnect is optional: without a Project ID (free from
// cloud.reown.com) the app runs injected-wallet-only and never crashes.
// With one set, mobile users get the WalletConnect QR option.
const walletConnectProjectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID
export const walletConnectEnabled = Boolean(walletConnectProjectId)

export const config = createConfig({
  chains: [pulsechain],
  connectors: [
    injected(),
    ...(walletConnectProjectId
      ? [walletConnect({
          projectId: walletConnectProjectId,
          // QR is rendered inside our own Connect Wallet modal from the
          // provider's display_uri event. The provider's built-in QR
          // modal rendered underneath our overlay (z-index 10000), so
          // users only saw an endless spinner.
          showQrModal: false,
          metadata: {
            name: 'Port369',
            description: 'Fair-launch token launchpad on PulseChain',
            url: 'https://www.port369.com',
            icons: ['https://www.port369.com/favicon.svg'],
          },
        })]
      : []),
  ],
  transports: {
    [pulsechain.id]: http(),
  },
  ssr: true,
})
