import type { Metadata } from 'next'
import DocShell from '../components/DocShell'

export const metadata: Metadata = {
  title: 'Terms of Use — Port369',
  description: 'Terms of Use for Port369, a fair-launch bonding curve token launchpad on PulseChain.',
}

export default function TermsPage() {
  return (
    <DocShell
      kicker="Port369 · Legal"
      title="Terms of Use"
      sub="These terms govern your use of port369.com and the Port369 interface. Please read them before launching or trading any token."
      updated="Last updated: December 15, 2026"
      sections={[
        { id: 'acceptance', label: 'Acceptance' },
        { id: 'service', label: 'Nature of the service' },
        { id: 'risk', label: 'Risk' },
        { id: 'responsibilities', label: 'Your responsibilities' },
        { id: 'prohibited', label: 'Prohibited use' },
        { id: 'fees', label: 'Fees' },
        { id: 'third-party', label: 'Third-party services' },
        { id: 'liability', label: 'Limitation of liability' },
        { id: 'changes', label: 'Changes' },
        { id: 'contact', label: 'Contact' },
      ]}
    >
      <h2 id="acceptance">1. Acceptance of terms</h2>
      <p>
        By accessing or using port369.com (the &quot;Interface&quot;), you agree to these Terms of
        Use. If you do not agree, do not use the Interface. You must be of legal age in your
        jurisdiction and legally permitted to use cryptocurrency services there.
      </p>

      <h2 id="service">2. Nature of the service</h2>
      <p>
        Port369 is a web interface to public smart contracts on PulseChain (Chain ID 369). The
        Interface helps you prepare and sign transactions — such as launching a token or trading
        on a bonding curve — with your own wallet.
      </p>
      <ul>
        <li>
          <strong>Non-custodial:</strong> Port369 never holds your funds, tokens, private keys, or
          seed phrase. You control your wallet and sign every transaction yourself.
        </li>
        <li>
          <strong>On-chain and irreversible:</strong> transactions confirmed on PulseChain cannot
          be reversed, refunded, or edited by Port369.
        </li>
        <li>
          <strong>User-created tokens:</strong> tokens launched through the Interface are created
          by their creators, not by Port369. Port369 does not endorse, verify, or guarantee any
          token, creator, or claim made about a token.
        </li>
      </ul>

      <h2 id="risk">3. Risk — no financial advice</h2>
      <p>
        Nothing on the Interface is financial, investment, legal, or tax advice. Meme tokens are
        extremely volatile, illiquid, and speculative; most lose all value, and you may lose the
        entire amount you spend.
      </p>
      <ul>
        <li>There is <strong>no guarantee</strong> that any token will graduate, gain DEX liquidity, hold its price, or produce any profit.</li>
        <li>Prices on a bonding curve move with every trade and can fall to near zero quickly, including from large sells by other holders.</li>
        <li>Smart contracts may contain bugs or behave unexpectedly despite testing. Interacting with them is at your own risk.</li>
        <li>Do your own research and never trade more than you can afford to lose.</li>
      </ul>

      <h2 id="responsibilities">4. Your responsibilities</h2>
      <ul>
        <li>Verify you are on the only official site, <strong>port369.com</strong>, and verify contract addresses before signing. Beware of lookalike sites and impersonator accounts.</li>
        <li>Never share your seed phrase or private keys with anyone. Port369 will never ask for them and never DMs first.</li>
        <li>Review every transaction in your wallet — amounts, fees, and contract — before confirming.</li>
        <li>Keep your wallet, devices, and credentials secure. You are responsible for all activity from your wallet.</li>
        <li>Comply with the laws that apply to you, including tax obligations on your gains.</li>
      </ul>

      <h2 id="prohibited">5. Prohibited use</h2>
      <p>You agree not to use the Interface to:</p>
      <ul>
        <li>Commit fraud, deception, or market manipulation, including misleading token names, images, or descriptions.</li>
        <li>Impersonate any person, project, or brand, or infringe intellectual property rights.</li>
        <li>Engage in illegal activity, including money laundering or sanctions evasion.</li>
        <li>Attack, overload, scrape abusively, or attempt to disrupt the Interface, its contracts, or other users.</li>
      </ul>
      <p>
        Token metadata is stored on IPFS and referenced on-chain; Port369 cannot edit or delete
        on-chain records, but may hide tokens or content from the Interface at its discretion.
      </p>

      <h2 id="fees">6. Fees</h2>
      <p>
        Launching a token costs a <strong>500 PLS deploy fee</strong>, and trades on the bonding
        curve carry a <strong>1% platform fee</strong>. PulseChain network gas is separate and
        paid in PLS. Fees are shown in the Interface before you sign; by confirming a transaction
        you accept the fees it includes. Fees already paid on-chain are non-refundable.
      </p>

      <h2 id="third-party">7. Third-party services</h2>
      <p>
        The Interface relies on third-party services it does not control, including PulseChain RPC
        providers, IPFS pinning (Pinata) for token metadata and images, block explorers, and your
        wallet software. Their availability and accuracy are not guaranteed, and market data shown
        in the Interface may be delayed or incomplete. Your use of those services is subject to
        their own terms.
      </p>

      <h2 id="liability">8. Limitation of liability</h2>
      <p>
        The Interface is provided &quot;as is&quot; and &quot;as available&quot;, without warranties
        of any kind. To the maximum extent permitted by law, Port369 and its operators are not
        liable for any loss or damage arising from your use of the Interface or the smart
        contracts, including lost funds, lost profits, failed or delayed transactions, contract
        bugs, third-party failures, or actions of token creators and other users.
      </p>

      <h2 id="changes">9. Changes to these terms</h2>
      <p>
        These terms may be updated from time to time. The &quot;Last updated&quot; date above shows
        the current version. Continuing to use the Interface after a change means you accept the
        updated terms.
      </p>

      <h2 id="contact">10. Contact</h2>
      <p>
        Questions about these terms: reach us on X at{' '}
        <a href="https://x.com/PORT369PLS" target="_blank" rel="noreferrer">@PORT369PLS</a>.
        We never DM first and never ask for your seed phrase or private keys.
      </p>
    </DocShell>
  )
}
