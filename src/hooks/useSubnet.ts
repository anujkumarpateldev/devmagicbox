/* ─── IPv4 helpers ─────────────────────────────────────────────────────────── */

function parseIPv4(ip: string): number {
  const parts = ip.split('.').map(Number)
  if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255)) return NaN
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0
}

function toIPv4(n: number): string {
  n = n >>> 0
  return [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff].join('.')
}

function prefixToMask(prefix: number): number {
  return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0
}

function maskToPrefix(mask: number): number {
  // Validate contiguous mask and count leading 1s
  const m = mask >>> 0
  let count = 0
  let foundZero = false
  for (let i = 31; i >= 0; i--) {
    const bit = (m >>> i) & 1
    if (bit === 1) {
      if (foundZero) return -1 // non-contiguous
      count++
    } else {
      foundZero = true
    }
  }
  return count
}

function dottedMaskToPrefix(mask: string): number {
  const n = parseIPv4(mask)
  if (isNaN(n)) return -1
  return maskToPrefix(n)
}

function toBinary32(n: number): string {
  return (n >>> 0).toString(2).padStart(32, '0')
}

function toHex(n: number): string {
  return '0x' + (n >>> 0).toString(16).toUpperCase().padStart(8, '0')
}

function classifyIPv4(n: number): { ipClass: string; ipType: string } {
  const b1 = (n >>> 24) & 0xff
  const b2 = (n >>> 16) & 0xff

  if (b1 === 0)                              return { ipClass: 'A', ipType: 'This network' }
  if (b1 === 10)                             return { ipClass: 'A', ipType: 'Private (RFC 1918)' }
  if (b1 === 100 && b2 >= 64 && b2 <= 127)  return { ipClass: 'A', ipType: 'Shared (RFC 6598)' }
  if (b1 === 127)                            return { ipClass: 'A', ipType: 'Loopback' }
  if (b1 === 169 && b2 === 254)              return { ipClass: 'B', ipType: 'Link-local / APIPA' }
  if (b1 === 172 && b2 >= 16 && b2 <= 31)   return { ipClass: 'B', ipType: 'Private (RFC 1918)' }
  if (b1 === 192 && b2 === 0 && ((n >>> 8) & 0xff) === 0) return { ipClass: 'C', ipType: 'IETF Protocol' }
  if (b1 === 192 && b2 === 168)              return { ipClass: 'C', ipType: 'Private (RFC 1918)' }
  if (b1 === 198 && (b2 === 18 || b2 === 19)) return { ipClass: 'C', ipType: 'Benchmarking (RFC 2544)' }
  if (b1 === 255)                            return { ipClass: 'E', ipType: 'Broadcast' }
  if (b1 >= 240)                             return { ipClass: 'E', ipType: 'Reserved' }
  if (b1 >= 224)                             return { ipClass: 'D', ipType: 'Multicast' }
  if (b1 < 128)                              return { ipClass: 'A', ipType: 'Public' }
  if (b1 < 192)                              return { ipClass: 'B', ipType: 'Public' }
  return                                            { ipClass: 'C', ipType: 'Public' }
}

/* ─── IPv4 result ──────────────────────────────────────────────────────────── */

export interface IPv4Result {
  version: 4
  inputIp: string
  prefix: number
  networkAddress: string
  broadcastAddress: string
  subnetMask: string
  wildcardMask: string
  firstHost: string
  lastHost: string
  usableHosts: number
  totalAddresses: number
  ipClass: string
  ipType: string
  ipBinary: string
  maskBinary: string
  networkBinary: string
  broadcastBinary: string
  ipHex: string
  networkHex: string
  networkInt: number      // raw uint32, used for subnet split
}

function computeIPv4(inputIp: string, prefix: number): IPv4Result {
  const ipInt  = parseIPv4(inputIp)
  const mask   = prefixToMask(prefix)
  const wild   = (~mask) >>> 0
  const netInt = (ipInt & mask) >>> 0
  const bcast  = (netInt | wild) >>> 0
  const total  = 1 << Math.max(0, 32 - prefix)
  const usable = prefix >= 31 ? (prefix === 32 ? 1 : 2) : Math.max(0, total - 2)
  const first  = prefix >= 31 ? netInt : (netInt + 1) >>> 0
  const last   = prefix >= 31 ? bcast  : (bcast  - 1) >>> 0

  const { ipClass, ipType } = classifyIPv4(ipInt)

  return {
    version: 4,
    inputIp,
    prefix,
    networkAddress: toIPv4(netInt),
    broadcastAddress: toIPv4(bcast),
    subnetMask: toIPv4(mask),
    wildcardMask: toIPv4(wild),
    firstHost: toIPv4(first),
    lastHost:  toIPv4(last),
    usableHosts: usable,
    totalAddresses: total,
    ipClass,
    ipType,
    ipBinary:        toBinary32(ipInt),
    maskBinary:      toBinary32(mask),
    networkBinary:   toBinary32(netInt),
    broadcastBinary: toBinary32(bcast),
    ipHex:      toHex(ipInt),
    networkHex: toHex(netInt),
    networkInt: netInt,
  }
}

/* ─── IPv6 helpers ─────────────────────────────────────────────────────────── */

function expandIPv6(addr: string): string {
  // Strip zone ID
  const zoneIdx = addr.indexOf('%')
  if (zoneIdx !== -1) addr = addr.slice(0, zoneIdx)

  if (addr.includes('::')) {
    const [left, right] = addr.split('::')
    const lg = left  ? left.split(':')  : []
    const rg = right ? right.split(':') : []
    const missing = 8 - lg.length - rg.length
    const mid = Array<string>(missing).fill('0')
    return [...lg, ...mid, ...rg].map(g => g.padStart(4, '0')).join(':')
  }
  return addr.split(':').map(g => g.padStart(4, '0')).join(':')
}

function compressIPv6(expanded: string): string {
  const groups = expanded.split(':')
  const trimmed = groups.map(g => g.replace(/^0+/, '') || '0')

  // Find the longest run of zero groups
  let bestStart = -1, bestLen = 0, curStart = -1, curLen = 0
  for (let i = 0; i < trimmed.length; i++) {
    if (trimmed[i] === '0') {
      if (curStart === -1) { curStart = i; curLen = 0 }
      curLen++
      if (curLen > bestLen) { bestStart = curStart; bestLen = curLen }
    } else { curStart = -1 }
  }

  if (bestStart === -1 || bestLen < 2) return trimmed.join(':')
  const left  = trimmed.slice(0, bestStart).join(':')
  const right = trimmed.slice(bestStart + bestLen).join(':')
  return left + '::' + right
}

function ipv6ToBigInt(expanded: string): bigint {
  return BigInt('0x' + expanded.replace(/:/g, ''))
}

function bigIntToIPv6(n: bigint): string {
  const hex = n.toString(16).padStart(32, '0')
  const groups: string[] = []
  for (let i = 0; i < 8; i++) groups.push(hex.slice(i * 4, i * 4 + 4))
  return compressIPv6(groups.join(':'))
}

function classifyIPv6(expanded: string): string {
  const b = expanded.replace(/:/g, '')
  const first = parseInt(b.slice(0, 4), 16)
  if (b === '0'.repeat(31) + '1')         return 'Loopback (::1)'
  if (b === '0'.repeat(32))               return 'Unspecified (::)'
  if ((first & 0xffc0) === 0xfe80)         return 'Link-local'
  if ((first & 0xffc0) === 0xfec0)         return 'Site-local (deprecated)'
  if ((first & 0xff00) === 0xff00)         return 'Multicast'
  if ((first & 0xe000) === 0x2000)         return 'Global unicast'
  if (first === 0x0064 && parseInt(b.slice(4, 8), 16) === 0xff9b) return 'IPv4-mapped'
  return 'Unknown'
}

/* ─── IPv6 result ──────────────────────────────────────────────────────────── */

export interface IPv6Result {
  version: 6
  inputIp: string
  prefix: number
  fullAddress: string
  compressed: string
  networkAddress: string
  lastAddress: string
  totalAddresses: string   // BigInt as string (too large for number)
  addressType: string
}

function computeIPv6(inputIp: string, prefix: number): IPv6Result {
  const expanded = expandIPv6(inputIp)
  const addrInt  = ipv6ToBigInt(expanded)

  const maskBig  = prefix === 0 ? 0n : ((1n << 128n) - 1n) ^ ((1n << BigInt(128 - prefix)) - 1n)
  const netInt   = addrInt & maskBig
  const lastInt  = netInt | ((1n << BigInt(128 - prefix)) - 1n)

  const total    = 1n << BigInt(128 - prefix)
  const totalStr = total > BigInt(Number.MAX_SAFE_INTEGER)
    ? total.toLocaleString()
    : Number(total).toLocaleString()

  return {
    version: 6,
    inputIp,
    prefix,
    fullAddress:    expanded,
    compressed:     compressIPv6(expanded),
    networkAddress: bigIntToIPv6(netInt) + `/${prefix}`,
    lastAddress:    bigIntToIPv6(lastInt),
    totalAddresses: totalStr,
    addressType:    classifyIPv6(expanded),
  }
}

/* ─── Parse input ──────────────────────────────────────────────────────────── */

export type SubnetResult =
  | IPv4Result
  | IPv6Result
  | { version: 0; error: string }

export function parseSubnet(raw: string): SubnetResult {
  const input = raw.trim()
  if (!input) return { version: 0, error: 'Enter an IP address' }

  // IPv6 detection
  if (input.includes(':')) {
    const [addr, prefStr] = input.includes('/') ? input.split('/') : [input, '128']
    const prefix = parseInt(prefStr)
    if (isNaN(prefix) || prefix < 0 || prefix > 128) return { version: 0, error: 'Invalid IPv6 prefix (0–128)' }
    try {
      const expanded = expandIPv6(addr)
      const groups = expanded.split(':')
      if (groups.length !== 8 || groups.some(g => !/^[0-9a-fA-F]{1,4}$/.test(g))) {
        return { version: 0, error: 'Invalid IPv6 address' }
      }
      return computeIPv6(addr, prefix)
    } catch {
      return { version: 0, error: 'Invalid IPv6 address' }
    }
  }

  // IPv4: "1.2.3.4/24", "1.2.3.4 255.255.255.0", or just "1.2.3.4"
  let ipStr = input
  let prefix = 32

  if (input.includes('/')) {
    const [ip, prefStr] = input.split('/')
    ipStr = ip.trim()
    // Could be prefix number or dotted mask
    if (prefStr.includes('.')) {
      prefix = dottedMaskToPrefix(prefStr.trim())
      if (prefix === -1) return { version: 0, error: 'Invalid subnet mask' }
    } else {
      prefix = parseInt(prefStr)
      if (isNaN(prefix) || prefix < 0 || prefix > 32) return { version: 0, error: 'Invalid prefix length (0–32)' }
    }
  } else if (input.includes(' ')) {
    const parts = input.split(/\s+/)
    ipStr = parts[0]
    prefix = dottedMaskToPrefix(parts[1])
    if (prefix === -1) return { version: 0, error: 'Invalid subnet mask' }
  }

  const ipInt = parseIPv4(ipStr)
  if (isNaN(ipInt)) return { version: 0, error: 'Invalid IPv4 address' }

  return computeIPv4(ipStr, prefix)
}

/* ─── Subnet split ─────────────────────────────────────────────────────────── */

export interface SubnetEntry {
  cidr: string
  network: string
  firstHost: string
  lastHost: string
  broadcast: string
  hosts: number
}

export function splitSubnet(result: IPv4Result, targetPrefix: number): SubnetEntry[] | null {
  if (targetPrefix <= result.prefix || targetPrefix > 30) return null
  const count = 1 << (targetPrefix - result.prefix)
  if (count > 512) return null

  const subnetSize = 1 << (32 - targetPrefix)
  const entries: SubnetEntry[] = []

  for (let i = 0; i < count; i++) {
    const net   = (result.networkInt + i * subnetSize) >>> 0
    const bcast = (net + subnetSize - 1) >>> 0
    const first = (net + 1) >>> 0
    const last  = (bcast - 1) >>> 0
    const hosts = Math.max(0, subnetSize - 2)
    entries.push({
      cidr:      `${toIPv4(net)}/${targetPrefix}`,
      network:   toIPv4(net),
      firstHost: toIPv4(first),
      lastHost:  toIPv4(last),
      broadcast: toIPv4(bcast),
      hosts,
    })
  }
  return entries
}
