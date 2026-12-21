export function formatMoneyInr(value: string | number): string {
  const text = typeof value === 'number' ? value.toString() : value
  const normalized = text.trim()
  if (!normalized) return '₹0.00'

  const negative = normalized.startsWith('-')
  const unsigned = negative ? normalized.slice(1) : normalized
  const [wholePart = '0', decimalPart = ''] = unsigned.split('.')
  const safeWhole = /^\d+$/.test(wholePart) ? wholePart : '0'
  const paise = (decimalPart + '00').slice(0, 2)
  const rupees = BigInt(safeWhole).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return `${negative ? '-' : ''}₹${rupees}.${paise}`
}

export function decimalToChartValue(value: string): number {
  const [wholePart = '0', decimalPart = ''] = value.replace('-', '').split('.')
  const cents = (decimalPart + '00').slice(0, 2)
  if (!/^\d+$/.test(wholePart) || !/^\d{2}$/.test(cents)) return 0

  const combined = BigInt(wholePart) * 100n + BigInt(cents)
  const number = Number(combined) / 100
  return value.trim().startsWith('-') ? -number : number
}

export function parseDecimalPaise(value: string): bigint | null {
  const normalized = value.trim()
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) return null
  const [whole = '0', decimal = ''] = normalized.split('.')
  return BigInt(whole) * 100n + BigInt((decimal + '00').slice(0, 2))
}

export function paiseToDecimal(paise: bigint): string {
  const negative = paise < 0n
  const absolute = negative ? -paise : paise
  const whole = absolute / 100n
  const fraction = (absolute % 100n).toString().padStart(2, '0')
  return `${negative ? '-' : ''}${whole}.${fraction}`
}

export function normalizePercentage(value: string): bigint | null {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value.trim())) return null
  const [whole = '0', decimal = ''] = value.trim().split('.')
  const hundredths = BigInt((decimal + '00').slice(0, 2))
  return BigInt(whole) * 100n + hundredths
}
