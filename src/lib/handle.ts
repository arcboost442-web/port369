// Deterministic display handle for a wallet address, Argus-style
// (e.g. "keenlynxe78a"). No backend or account system: the same address
// always produces the same handle, everywhere it is shown.
// Word lists are English only.

const ADJECTIVES = [
  'keen', 'swift', 'bold', 'calm', 'bright', 'vivid', 'lucky', 'royal',
  'silent', 'golden', 'crimson', 'violet', 'cosmic', 'rapid', 'noble', 'wild',
  'steady', 'clever', 'brave', 'mellow', 'electric', 'frosty', 'solar', 'lunar',
  'velvet', 'iron', 'crystal', 'shadow', 'amber', 'jade', 'onyx', 'scarlet',
  'misty', 'hollow', 'radiant', 'fierce', 'gentle', 'stormy', 'solemn', 'nimble',
  'russet', 'azure', 'ivory', 'obsidian', 'phantom', 'rogue', 'sable', 'tundra',
]

const NOUNS = [
  'lynx', 'falcon', 'otter', 'wolf', 'fox', 'hawk', 'tiger', 'raven',
  'cobra', 'orca', 'bison', 'marlin', 'viper', 'badger', 'heron', 'moose',
  'newt', 'osprey', 'puma', 'quail', 'rhino', 'shark', 'urchin', 'vole',
  'walrus', 'yak', 'bobcat', 'condor', 'dingo', 'ermine', 'ferret', 'gecko',
  'harrier', 'ibex', 'jackal', 'kestrel', 'lemming', 'marten', 'narwhal', 'ocelot',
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
