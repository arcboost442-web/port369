import type { Metadata } from 'next'
import DocShell from '../components/DocShell'

export const metadata: Metadata = {
  title: 'Docs — Port369',
  description: 'How Port369 works: fair-launch bonding curve tokens on PulseChain, fees, anti-snipe, max wallet cap, and graduation.',
}

const BONDING_CURVE = '0x8ec4Eb0554Ccc608B63FC70D95D0a082435Dddb8'

export default function DocsPage() {
  return (
    <DocShell
      kicker="Port369 · Documentation"
      title="How Port369 works"
      sub="Port369 is a fair-launch token launchpad on PulseChain. Every token starts on a bonding curve — no presale, no team allocation, everyone buys from the same curve."
      sections={[
        { id: 'what', label: 'What is Port369' },
        { id: 'launching', label: 'Launching a token' },
        { id: 'trading', label: 'Bonding curve trading' },
        { id: 'protection', label: 'Launch protection' },
        { id: 'graduation', label: 'Graduation to PulseX' },
        { id: 'fees', label: 'Fees' },
        { id: 'contract', label: 'Contract' },
        { id: 'faq', label: 'FAQ' },
      ]}
    >
      <h2 id="what">What is Port369</h2>
      <p>
        Port369 lets anyone launch a token on <strong>PulseChain (Chain ID 369)</strong> in one
        transaction. There is no presale and no team allocation: the full supply is created by the
        bonding curve contract and sold to the public from the same starting price. The creator
        buys on the same terms as everyone else.
      </p>
      <p>
        You only need a PulseChain wallet with some PLS for gas and trading. Port369 is
        non-custodial — your wallet and keys stay under your control at all times.
      </p>

      <h2 id="launching">Launching a token</h2>
      <ol>
        <li>Connect your wallet on PulseChain and open <a href="/create">Create</a>.</li>
        <li>
          Fill in the token details: <strong>name</strong>, <strong>ticker</strong>, an{' '}
          <strong>image</strong>, an optional <strong>description</strong>, and optional social
          links (website, X, Telegram).
        </li>
        <li>
          Choose your launch options: an optional <strong>initial buy</strong> in the same
          transaction, <strong>anti-snipe protection</strong>, and a{' '}
          <strong>max wallet cap</strong> (see below).
        </li>
        <li>Review the live preview and fee summary, then sign the deploy transaction.</li>
      </ol>
      <p>
        Deploying costs a <strong>500 PLS deploy fee</strong> plus network gas, and your initial
        buy amount if you set one. Token metadata (image, description, socials) is stored on{' '}
        <strong>IPFS</strong> and referenced from the contract. Once deployed, token details
        cannot be changed, so check everything before signing.
      </p>

      <h2 id="trading">Bonding curve trading</h2>
      <p>
        Every token has a fixed total supply of <strong>1,000,000,000</strong> and trades against
        its bonding curve in PLS. Buying pushes the price up along the curve; selling pushes it
        down. There is no order book — the contract quotes every trade, and the token page shows
        the quote, price impact, and fee before you confirm.
      </p>
      <ul>
        <li><strong>Platform fee:</strong> 1% on every buy and sell.</li>
        <li><strong>Slippage tolerance:</strong> 2% — your trade reverts if the price moves further than that before it lands.</li>
        <li><strong>Market cap</strong> is shown in PLS (price × total supply).</li>
      </ul>

      <h2 id="protection">Launch protection</h2>
      <h3>Anti-snipe protection</h3>
      <p>
        Optional at launch. When enabled, <strong>all buys are blocked for the first 30 seconds</strong>{' '}
        after deploy, so sniper bots cannot front-run the launch in the first blocks. The
        creator&apos;s initial buy still goes through in the deploy transaction.
      </p>
      <h3>Max wallet cap</h3>
      <p>
        Optional at launch. When enabled, <strong>no single wallet can hold more than 2% of the
        supply</strong> early on, which limits how much one buyer can accumulate at the start.
      </p>
      <p>
        Tokens launched with these options show <strong>Anti-snipe</strong> and{' '}
        <strong>Cap 2%</strong> badges on their cards and token page.
      </p>

      <h2 id="graduation">Graduation to PulseX</h2>
      <p>
        Each token shows its bonding curve progress as a percentage. When the PLS reserve reaches
        the <strong>graduation target</strong>, the token graduates: trading on the bonding curve
        closes, the liquidity is migrated to <strong>PulseX</strong> and a trading pool is
        created there, and the <strong>LP tokens are burned</strong>. Burned LP tokens can never
        be withdrawn by anyone — not the creator, and not the Port369 team — so the liquidity
        stays in the PulseX pool permanently. Trading then continues on PulseX.
      </p>
      <div className="doc-note">
        Graduation is never guaranteed. Most meme tokens never reach the target, and a token that
        does not graduate keeps trading on its curve — or goes to zero if demand disappears. Even
        after graduation the price can fall: burned LP locks the liquidity in place, it does not
        protect the price.
      </div>

      <h2 id="fees">Fees</h2>
      <table className="doc-table">
        <thead>
          <tr><th>Fee</th><th>Amount</th><th>When</th></tr>
        </thead>
        <tbody>
          <tr><td>Deploy fee</td><td>500 PLS</td><td>Once, when a token is created</td></tr>
          <tr><td>Platform fee</td><td>1%</td><td>Every buy and sell on the curve</td></tr>
          <tr><td>Network gas</td><td>Paid in PLS</td><td>Every transaction, set by PulseChain</td></tr>
        </tbody>
      </table>
      <p>There are no listing fees, no presale, and no team allocation taken from supply.</p>

      <h2 id="contract">Contract</h2>
      <p>
        All launches and curve trades go through one bonding curve contract. Verify the address
        before interacting with any site claiming to be Port369 — the only official site is{' '}
        <strong>port369.com</strong>.
      </p>
      <p>
        Bonding curve:{' '}
        <a href={`https://scan.pulsechain.com/address/${BONDING_CURVE}`} target="_blank" rel="noreferrer">
          <code>{BONDING_CURVE}</code>
        </a>
      </p>

      <h2 id="faq">FAQ</h2>
      <h3>Do I need PLS to launch or trade?</h3>
      <p>
        Yes. Launching costs the 500 PLS deploy fee plus gas, and curve trades are quoted and
        settled in PLS.
      </p>
      <h3>Can the creator change the token after launch?</h3>
      <p>
        No. Name, ticker, image, description, and launch options are fixed at deploy. Metadata
        lives on IPFS and is referenced by the contract.
      </p>
      <h3>What does the % bonded number mean?</h3>
      <p>
        It is the token&apos;s progress toward the graduation target: the PLS reserve in the curve
        divided by the target. At 100% the token graduates — the curve closes, liquidity migrates
        to PulseX, and the LP tokens are burned.
      </p>
      <h3>What happens when a token graduates?</h3>
      <p>
        Trading on the bonding curve stops and the liquidity is migrated to a new PulseX pool. The
        LP tokens for that pool are burned, so nobody — including the creator and the Port369
        team — can ever pull the liquidity out. Trading continues on PulseX from there. Graduation
        locks the liquidity in place; it does not guarantee the price will hold or rise.
      </p>
      <h3>Is there a presale or team allocation?</h3>
      <p>
        No. The full 1B supply starts in the bonding curve and anyone — including the creator —
        buys from the same curve.
      </p>
      <h3>Where do I follow Port369?</h3>
      <p>
        On X at{' '}
        <a href="https://x.com/PORT369PLS" target="_blank" rel="noreferrer">@PORT369PLS</a>.
        We never DM first and never ask for your seed phrase.
      </p>

      <div className="doc-warn">
        <strong>Risk note:</strong> meme tokens are extremely volatile and most lose all value.
        Nothing on Port369 is financial advice. Never trade more than you can afford to lose, and
        always verify the contract address before signing.
      </div>
    </DocShell>
  )
}
