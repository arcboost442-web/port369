// Deterministic display handle for a wallet address, Argus-style
// (e.g. "keenlynxe78a"). No backend or account system: the same address
// always produces the same handle, everywhere it is shown.

const ADJECTIVES = [
  'keen', 'swift', 'bold', 'calm', 'bright', 'vivid', 'lucky', 'royal',
  'silent', 'golden', 'crimson', 'violet', 'cosmic', 'rapid', 'noble', 'wild',
  'steady', 'clever', 'brave', 'mellow', 'electric', 'frosty', 'solar', 'lunar',
  'velvet', 'iron', 'crystal', 'shadow', 'amber', 'jade', 'onyx', 'scarlet',
]

const NOUNS = [
  'lynx', 'falcon', 'otter', 'wolf', 'fox', 'hawk', 'tiger', 'panda',
  'raven', 'cobra', 'orca', 'bison', 'zebra', 'marlin', 'viper', 'badger',
  'heron', 'jaguar', 'koala', 'lemur', 'moose', 'newt', 'osprey', 'puma',
  'quail', 'rhino', 'shark', 'tapir', 'urchin', 'vole', 'walrus', 'yak',
]

function hashAddress(address: string): number {
  const a = address.toLowerCase()
  let h = 0x811c9dc5
  for (let i = 0; i < a.length; i++) {
    h ^= a.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

export function walletHandle(address: string): string {
  if (!address || address.length < 6) return 'sailor'
  const h = hashAddress(address)
  const adjective = ADJECTIVES[h % ADJECTIVES.length]
  const noun = NOUNS[Math.floor(h / ADJECTIVES.length) % NOUNS.length]
  const suffix = address.slice(-4).toLowerCase()
  return `${adjective}${noun}${suffix}`
}
