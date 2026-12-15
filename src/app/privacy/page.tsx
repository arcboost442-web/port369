import type { Metadata } from 'next'
import DocShell from '../components/DocShell'

export const metadata: Metadata = {
  title: 'Privacy Policy — Port369',
  description: 'Privacy Policy for Port369, a fair-launch bonding curve token launchpad on PulseChain.',
}

export default function PrivacyPage() {
  return (
    <DocShell
      kicker="Port369 · Legal"
      title="Privacy Policy"
      sub="How Port369 handles data. In short: Port369 is non-custodial, has no accounts, and collects as little as possible."
      updated="Last updated: December 15, 2026"
      sections={[
        { id: 'overview', label: 'Overview' },
        { id: 'onchain', label: 'On-chain data is public' },
        { id: 'wallet', label: 'Your wallet' },
        { id: 'uploads', label: 'Token images & metadata' },
        { id: 'local', label: 'Local storage' },
        { id: 'third-party', label: 'Third-party services' },
        { id: 'analytics', label: 'Analytics & cookies' },
        { id: 'changes', label: 'Changes' },
        { id: 'contact', label: 'Contact' },
      ]}
    >
      <h2 id="overview">1. Overview</h2>
      <p>
        Port369 (port369.com) is a web interface to public smart contracts on PulseChain
        (Chain ID 369). There are no Port369 accounts, usernames, or passwords. We do not ask
        for your name, email address, or identity documents, and we never ask for your private
        keys or seed phrase — anyone who does is not Port369.
      </p>

      <h2 id="onchain">2. On-chain data is public</h2>
      <p>
        Everything you do through the Interface — launching a token, buying, selling — is a
        transaction on the PulseChain blockchain. Your wallet address, token balances, and
        transaction history are public by design and visible to anyone through a block explorer,
        whether or not you use Port369. We cannot edit or delete on-chain data.
      </p>

      <h2 id="wallet">3. Your wallet</h2>
      <p>
        When you connect a wallet, the Interface reads your public wallet address and balances
        from the blockchain to display them and to prepare transactions. Every transaction is
        signed inside your own wallet. Port369 never holds your funds, tokens, private keys, or
        seed phrase.
      </p>

      <h2 id="uploads">4. Token images and metadata</h2>
      <p>
        If you launch a token, the image, name, ticker, description, and social links you provide
        are uploaded to IPFS, a public peer-to-peer storage network, so wallets and explorers can
        display them. Treat anything you upload as public and permanent: IPFS content can be
        copied by anyone and cannot reliably be taken down. Do not upload personal information.
      </p>

      <h2 id="local">5. Local storage</h2>
      <p>
        The Interface stores small preferences in your own browser — for example your light/dark
        theme choice and cached token holder data — so pages load faster. This data stays on
        your device and is not sent to us.
      </p>

      <h2 id="third-party">6. Third-party services</h2>
      <p>
        To function, the Interface talks to third-party infrastructure, which may see your IP
        address and the requests your browser makes:
      </p>
      <ul>
        <li><strong>PulseChain RPC providers</strong> — to read chain data and broadcast transactions you sign.</li>
        <li><strong>IPFS / Pinata</strong> — to store and serve token images and metadata.</li>
        <li><strong>WalletConnect (Reown)</strong> — only if you choose to connect by QR code; the relay passes encrypted messages between this site and your wallet app.</li>
        <li><strong>Block explorers</strong> — when you follow a link to view an address or transaction.</li>
      </ul>
      <p>Each of these services has its own privacy policy, which governs its handling of that data.</p>

      <h2 id="analytics">7. Analytics and cookies</h2>
      <p>
        Port369 does not run advertising trackers and does not sell personal data. If analytics
        are added in the future, this policy will be updated first to say what is collected and why.
      </p>

      <h2 id="changes">8. Changes to this policy</h2>
      <p>
        We may update this Privacy Policy as the Interface evolves. The &quot;Last updated&quot;
        date above shows the current version. Continuing to use the Interface after a change
        means you accept the updated policy.
      </p>

      <h2 id="contact">9. Contact</h2>
      <p>
        Questions about privacy: reach us on X at{' '}
        <a href="https://x.com/PORT369PLS" target="_blank" rel="noreferrer">@PORT369PLS</a>.
      </p>
    </DocShell>
  )
}
