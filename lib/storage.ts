export type StorageTierId = '2gb' | '12gb'

export type StorageTier = {
  id: StorageTierId
  label: string
  capacityGb: number
  price: number
  priceLabel: string
  billingNote: string
  tagline: string
  isFree: boolean
  popular?: boolean
}

export const STORAGE_PLAN_KEY = 'haven-storage-plan'
export const DEFAULT_STORAGE_USED_GB = 1.2

export const STORAGE_TIERS: StorageTier[] = [
  {
    id: '2gb',
    label: '2GB',
    capacityGb: 2,
    price: 0,
    priceLabel: 'Included',
    billingNote: 'Images + Audio',
    tagline: '2GB is enough for ~20 novels + 500 boards + 1,000 images. Text is UNLIMITED.',
    isFree: true,
  },
  {
    id: '12gb',
    label: '+10GB',
    capacityGb: 12,
    price: 19,
    priceLabel: '$19 / £15 / R349',
    billingNote: 'one-time',
    tagline: 'Need more space for heavy images & audio? Pay once, keep forever.',
    isFree: false,
  },
]

export function getStorageTier(id: string | null | undefined): StorageTier {
  return STORAGE_TIERS.find((tier) => tier.id === id) ?? STORAGE_TIERS[0]
}
