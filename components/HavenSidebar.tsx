'use client'

import { BookOpen, BriefcaseBusiness, Clock3, FolderPlus, GraduationCap, HeartHandshake, LibraryBig, Plus, Settings2, Sparkles } from 'lucide-react'
import type { Book } from '@/lib/haven'

type HavenSidebarProps = {
  category: string
  setCategory: (category: string) => void
  lowData: boolean
  setLowData: (value: boolean) => void
  ageFilter: boolean
  setAgeFilter: (value: boolean) => void
  shelves: string[]
  onCreateShelf: () => void
  onDropBook: (shelf: string) => void
  droppedBook: Book | null
  storageUsedGb: number
  storageLimitGb: number
  onOpenStorage: () => void
}

const categories = [
  { label: 'All Books', icon: LibraryBig },
  { label: 'Fiction', icon: BookOpen },
  { label: 'Non-Fiction', icon: Sparkles },
  { label: 'School', icon: GraduationCap },
  { label: 'Business', icon: BriefcaseBusiness },
  { label: 'History', icon: Clock3 },
  { label: 'Christian', icon: HeartHandshake },
]

export function HavenSidebar({ category, setCategory, lowData, setLowData, ageFilter, setAgeFilter, shelves, onCreateShelf, onDropBook, droppedBook, storageUsedGb, storageLimitGb, onOpenStorage }: HavenSidebarProps) {
  const storagePercent = Math.min(100, Math.max(4, Math.round((storageUsedGb / storageLimitGb) * 100)))
  return (
    <aside className="hidden border-r border-[#DDD5F7] bg-[#ECE7FF]/70 lg:flex lg:w-[236px] lg:shrink-0 lg:flex-col">
      <div className="sticky top-[132px] flex min-h-[calc(100vh-132px)] flex-col p-5">
        <div>
          <p className="eyebrow">Browse</p>
          <h2 className="mt-1 text-[18px] font-bold text-[#4A3B7A]">Categories</h2>
          <div className="mt-4 space-y-1">
            {categories.map(({ label, icon: Icon }) => {
              const active = category === (label === 'All Books' ? 'All' : label)
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setCategory(label === 'All Books' ? 'All' : label)}
                  className={`flex h-10 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold transition ${
                    active
                      ? 'bg-[#E6E0FF] font-bold text-[#4A3B7A]'
                      : 'text-[#6B5B9A] hover:bg-[#E6E0FF]/60 hover:text-[#4A3B7A]'
                  }`}
                >
                  <Icon
                    size={16}
                    strokeWidth={1.8}
                    className={active ? 'text-[#4A3B7A]' : 'text-[#7E6DB0]'}
                  />
                  {label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-6 border-t border-[#DDD5F7] pt-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="eyebrow">Your shelves</p>
            <button
              type="button"
              onClick={onCreateShelf}
              className="rounded-lg p-1 text-[#6B5B9A] hover:bg-[#E6E0FF] hover:text-[#4A3B7A]"
              aria-label="Create a shelf"
            >
              <Plus size={16} />
            </button>
          </div>
          {shelves.map((shelf) => (
            <div
              key={shelf}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => onDropBook(shelf)}
              className="mb-2 flex items-center gap-2 rounded-xl border border-dashed border-[#B8A9E6] bg-white px-3 py-2 text-xs font-semibold text-[#4A3B7A]"
            >
              <FolderPlus size={14} className="text-[#B8A9E6]" />
              {shelf}
              <span className="ml-auto text-[10px] text-[#7E6DB0]">
                {droppedBook?.title && shelf === 'Read later' ? '1' : '0'}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-auto space-y-4 border-t border-[#DDD5F7] pt-5">
          <button
            type="button"
            onClick={onOpenStorage}
            className="block w-full rounded-xl p-1 text-left transition hover:bg-[#E6E0FF]"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold text-[#4A3B7A]">Storage</span>
              <span className="text-xs font-semibold text-[#6B5B9A]">
                {storageUsedGb} / {storageLimitGb} GB
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[#DDD5F7]">
              <div
                className="h-full rounded-full bg-[#B8A9E6] transition-all duration-300"
                style={{ width: `${storagePercent}%` }}
              />
            </div>
            <span className="mt-1.5 block text-[11px] font-bold text-[#4A3B7A]">
              Upgrade storage →
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-2xl border border-[#DDD5F7] bg-white p-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#7E6DB0]">Streak</p>
              <p className="mt-1 text-sm font-bold text-[#4A3B7A]">5 days</p>
            </div>
            <div className="rounded-2xl border border-[#DDD5F7] bg-white p-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#7E6DB0]">Goal</p>
              <p className="mt-1 text-sm font-bold text-[#4A3B7A]">20 min/day</p>
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-[#4A3B7A]">
            Low Data Mode
            <input
              type="checkbox"
              checked={lowData}
              onChange={(event) => setLowData(event.target.checked)}
              className="h-4 w-4 accent-[#4A3B7A]"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-[#4A3B7A]">
            <span className="flex items-center gap-1">
              <Settings2 size={14} />
              Age Filter 16+
            </span>
            <input
              type="checkbox"
              checked={ageFilter}
              onChange={(event) => setAgeFilter(event.target.checked)}
              className="h-4 w-4 accent-[#4A3B7A]"
            />
          </label>
        </div>
      </div>
    </aside>
  )
}
