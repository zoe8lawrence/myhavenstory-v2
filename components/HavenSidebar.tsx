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
    <aside className="hidden border-r border-[#E8DDD1] bg-[#F5EFE7] lg:flex lg:w-[236px] lg:shrink-0 lg:flex-col">
      <div className="sticky top-[132px] flex min-h-[calc(100vh-132px)] flex-col p-5">
        <div>
          <p className="eyebrow">Browse</p>
          <h2 className="mt-1 text-[18px] font-bold text-[#2C1E16]">Categories</h2>
          <div className="mt-4 space-y-1">
            {categories.map(({ label, icon: Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() => setCategory(label === 'All Books' ? 'All' : label)}
                className={`flex h-10 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold transition ${
                  category === (label === 'All Books' ? 'All' : label)
                    ? 'bg-[#F6E9EB] font-bold text-[#2C1E16]'
                    : 'text-[#6E5A4E] hover:bg-[#EFE5DA] hover:text-[#2C1E16]'
                }`}
              >
                <Icon
                  size={16}
                  strokeWidth={1.8}
                  className={category === (label === 'All Books' ? 'All' : label) ? 'text-[#C98992]' : 'text-[#8C7769]'}
                />
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 border-t border-[#E8DDD1] pt-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="eyebrow">Your shelves</p>
            <button
              type="button"
              onClick={onCreateShelf}
              className="rounded-lg p-1 text-[#6E5A4E] hover:bg-[#EFE5DA] hover:text-[#2C1E16]"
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
              className="mb-2 flex items-center gap-2 rounded-xl border border-dashed border-[#D8C9B8] bg-[#FFFDF9] px-3 py-2 text-xs font-semibold text-[#5A473C]"
            >
              <FolderPlus size={14} className="text-[#C98992]" />
              {shelf}
              <span className="ml-auto text-[10px] text-[#8C7769]">
                {droppedBook?.title && shelf === 'Read later' ? '1' : '0'}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-auto space-y-4 border-t border-[#E8DDD1] pt-5">
          <button
            type="button"
            onClick={onOpenStorage}
            className="block w-full rounded-xl p-1 text-left transition hover:bg-[#EFE5DA]"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold text-[#2C1E16]">Storage</span>
              <span className="text-xs font-semibold text-[#6E5A4E]">
                {storageUsedGb} / {storageLimitGb} GB
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[#E8DDD1]">
              <div
                className="h-full rounded-full bg-[#C98992] transition-all duration-300"
                style={{ width: `${storagePercent}%` }}
              />
            </div>
            <span className="mt-1.5 block text-[11px] font-bold text-[#2C1E16]">
              Upgrade storage →
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-2xl border border-[#E8DDD1] bg-[#FFFDF9] p-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#8C7769]">Streak</p>
              <p className="mt-1 text-sm font-bold text-[#2C1E16]">5 days</p>
            </div>
            <div className="rounded-2xl border border-[#E8DDD1] bg-[#FFFDF9] p-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#8C7769]">Goal</p>
              <p className="mt-1 text-sm font-bold text-[#2C1E16]">20 min/day</p>
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-[#5A473C]">
            Low Data Mode
            <input
              type="checkbox"
              checked={lowData}
              onChange={(event) => setLowData(event.target.checked)}
              className="h-4 w-4 accent-[#2C1E16]"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-[#5A473C]">
            <span className="flex items-center gap-1">
              <Settings2 size={14} />
              Age Filter 16+
            </span>
            <input
              type="checkbox"
              checked={ageFilter}
              onChange={(event) => setAgeFilter(event.target.checked)}
              className="h-4 w-4 accent-[#2C1E16]"
            />
          </label>
        </div>
      </div>
    </aside>
  )
}
