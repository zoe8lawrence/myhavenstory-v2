export type CurrencyCode = 'USD' | 'GBP' | 'ZAR'

export const FOUNDER_COUNT_KEY = 'haven-founder-count'
export const IS_WRITER_KEY = 'haven-is-writer'
export const FOUNDER_NUMBER_KEY = 'haven-founder-number'
export const WAITLIST_KEY = 'haven-waitlist'
export const CURRENCY_KEY = 'haven-currency'

export const FOUNDER_SPOT_LIMIT = 100
export const FREE_BOARD_LIMIT = 3

export type CurrencyPricing = {
  code: CurrencyCode
  symbol: string
  toggleLabel: string
  free: string
  founder: string
  regular: string
  extraStorage: string
}

export const PRICING_BY_CURRENCY: Record<CurrencyCode, CurrencyPricing> = {
  USD: {
    code: 'USD',
    symbol: '$',
    toggleLabel: '$ USD',
    free: '$0',
    founder: '$39',
    regular: '$89',
    extraStorage: '$19',
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    toggleLabel: '£ GBP',
    free: '£0',
    founder: '£29',
    regular: '£69',
    extraStorage: '£15',
  },
  ZAR: {
    code: 'ZAR',
    symbol: 'R',
    toggleLabel: 'R ZAR',
    free: 'R0',
    founder: 'R699',
    regular: 'R1,599',
    extraStorage: 'R349',
  },
}

export const CURRENCY_ORDER: CurrencyCode[] = ['USD', 'GBP', 'ZAR']

export const STORAGE_INCLUDED_GB = 2
export const STORAGE_DEFAULT_USED_GB = 1.2
export const STORAGE_ADDON_GB = 10
export const STORAGE_COPY = '2GB is enough for ~20 novels + 500 boards + 1,000 images.'
export const STORAGE_OVER_LIMIT_COPY = 'Need more? +10GB — $19 / £15 / R349 one-time'
export const WRITER_SPLIT_COPY = 'Writers keep 85%. HaVen keeps 15% for hosting & payments.'
export const PRICING_TAGLINE =
  'Pay once. Yours forever. No subscription. No monthly fees. Future books & packs sold separately.'

export type WaitlistEntry = {
  email: string
  plan: string
  currency: CurrencyCode
  founderNumber: number
  createdAt: string
}

export type WriterEntitlementState = {
  isWriter: boolean
  founderCount: number
  founderNumber: number | null
  spotsLeft: number
  isFounderAvailable: boolean
}

export function getFounderCount(): number {
  if (typeof window === 'undefined') return 0
  try {
    const raw = window.localStorage.getItem(FOUNDER_COUNT_KEY)
    const parsed = raw ? parseInt(raw, 10) : 0
    if (Number.isNaN(parsed) || parsed < 0) return 0
    return parsed
  } catch {
    return 0
  }
}

export function getIsWriter(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(IS_WRITER_KEY) === 'true'
  } catch {
    return false
  }
}

export function getFounderNumber(): number | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(FOUNDER_NUMBER_KEY)
    if (!raw) return null
    const parsed = parseInt(raw, 10)
    return Number.isNaN(parsed) || parsed <= 0 ? null : parsed
  } catch {
    return null
  }
}

export function getWriterEntitlement(): WriterEntitlementState {
  const isWriter = getIsWriter()
  const founderCount = getFounderCount()
  const founderNumber = getFounderNumber()
  const spotsLeft = Math.max(0, FOUNDER_SPOT_LIMIT - founderCount)
  return {
    isWriter,
    founderCount,
    founderNumber,
    spotsLeft,
    isFounderAvailable: founderCount < FOUNDER_SPOT_LIMIT,
  }
}

export function getActiveWriterPrice(currency: CurrencyCode, founderCount: number): {
  price: string
  isFounder: boolean
  label: string
} {
  const c = PRICING_BY_CURRENCY[currency]
  if (founderCount < FOUNDER_SPOT_LIMIT) {
    return {
      price: c.founder,
      isFounder: true,
      label: `${c.founder} Founder`,
    }
  }
  return {
    price: c.regular,
    isFounder: false,
    label: `${c.regular} Writer Studio`,
  }
}

export function loadSavedCurrency(): CurrencyCode {
  if (typeof window === 'undefined') return 'USD'
  try {
    const raw = window.localStorage.getItem(CURRENCY_KEY)
    if (raw === 'USD' || raw === 'GBP' || raw === 'ZAR') return raw
  } catch {
    // ignore
  }
  return 'USD'
}

export function saveCurrency(currency: CurrencyCode): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(CURRENCY_KEY, currency)
  } catch {
    // ignore
  }
}

export function unlockWriterDemo(): WriterEntitlementState {
  if (typeof window === 'undefined') return getWriterEntitlement()
  try {
    const currentCount = getFounderCount()
    const alreadyWriter = getIsWriter()
    const nextCount = alreadyWriter ? currentCount : currentCount + 1
    const existingNumber = getFounderNumber()
    const assignedNumber =
      existingNumber ?? (nextCount <= FOUNDER_SPOT_LIMIT ? nextCount : null)

    window.localStorage.setItem(IS_WRITER_KEY, 'true')
    window.localStorage.setItem(FOUNDER_COUNT_KEY, String(nextCount))
    if (assignedNumber !== null) {
      window.localStorage.setItem(FOUNDER_NUMBER_KEY, String(assignedNumber))
    }
    window.dispatchEvent(new Event('haven-entitlement-change'))
  } catch {
    // ignore
  }
  return getWriterEntitlement()
}

export function resetWriterDemo(): WriterEntitlementState {
  if (typeof window === 'undefined') return getWriterEntitlement()
  try {
    window.localStorage.setItem(IS_WRITER_KEY, 'false')
    window.dispatchEvent(new Event('haven-entitlement-change'))
  } catch {
    // ignore
  }
  return getWriterEntitlement()
}

export function joinFoundersWaitlist(
  email: string,
  plan: string,
  currency: CurrencyCode
): { entry: WaitlistEntry; list: WaitlistEntry[] } {
  const cleanEmail = email.trim().toLowerCase()
  const nowIso = new Date().toISOString()

  if (typeof window === 'undefined') {
    const entry: WaitlistEntry = {
      email: cleanEmail,
      plan,
      currency,
      founderNumber: 1,
      createdAt: nowIso,
    }
    return { entry, list: [entry] }
  }

  try {
    const raw = window.localStorage.getItem(WAITLIST_KEY)
    const parsed = raw ? (JSON.parse(raw) as Partial<WaitlistEntry>[]) : []
    const existingList = Array.isArray(parsed) ? parsed : []

    // Normalize any legacy entries that didn't store founderNumber yet
    const normalized: WaitlistEntry[] = existingList
      .filter((item): item is Partial<WaitlistEntry> & { email: string } =>
        Boolean(item && typeof item.email === 'string' && item.email.trim().length > 0)
      )
      .map((item, idx) => ({
        email: item.email.trim().toLowerCase(),
        plan: item.plan ?? plan,
        currency: item.currency ?? currency,
        founderNumber:
          typeof item.founderNumber === 'number' && item.founderNumber > 0
            ? item.founderNumber
            : idx + 1,
        createdAt: item.createdAt ?? nowIso,
      }))

    const already = normalized.find((item) => item.email === cleanEmail)
    if (already) {
      const updatedEntry: WaitlistEntry = {
        ...already,
        plan,
        currency,
      }
      const updatedList = normalized.map((item) =>
        item.email === cleanEmail ? updatedEntry : item
      )
      window.localStorage.setItem(WAITLIST_KEY, JSON.stringify(updatedList))
      return { entry: updatedEntry, list: updatedList }
    }

    const highestNumber = normalized.reduce(
      (max, item) => (item.founderNumber > max ? item.founderNumber : max),
      0
    )
    const nextNumber = highestNumber + 1
    const entry: WaitlistEntry = {
      email: cleanEmail,
      plan,
      currency,
      founderNumber: nextNumber,
      createdAt: nowIso,
    }
    const updatedList = [...normalized, entry]
    window.localStorage.setItem(WAITLIST_KEY, JSON.stringify(updatedList))
    return { entry, list: updatedList }
  } catch {
    const entry: WaitlistEntry = {
      email: cleanEmail,
      plan,
      currency,
      founderNumber: 1,
      createdAt: nowIso,
    }
    return { entry, list: [entry] }
  }
}

export function saveWaitlistEmail(
  email: string,
  plan: string,
  currency: CurrencyCode
): WaitlistEntry[] {
  return joinFoundersWaitlist(email, plan, currency).list
}
