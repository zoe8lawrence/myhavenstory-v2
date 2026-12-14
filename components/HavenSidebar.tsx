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
    <aside className="hidden border-r border-[#e9e0f1] bg-[#ede6f7]/65 lg:flex lg:w-[230px] lg:shrink-0 lg:flex-col">
      <div className="sticky top-[126px] flex min-h-[calc(100vh-126px)] flex-col p-5">
        <div><p className="eyebrow">Browse</p><h2 className="mt-1 text-lg font-extrabold text-[#2a1a4a]">Categories</h2><div className="mt-4 space-y-1">{categories.map(({ label, icon: Icon }) => <button key={label} onClick={() => setCategory(label === 'All Books' ? 'All' : label)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition ${category === (label === 'All Books' ? 'All' : label) ? 'bg-[#dac7f5] text-[#5f42b5]' : 'text-[#5a5566] hover:bg-[#f4eefb]'}`}><Icon size={17} strokeWidth={1.8} />{label}</button>)}</div></div>
        <div className="mt-6 border-t border-[#d8cae6] pt-5"><div className="mb-3 flex items-center justify-between"><p className="eyebrow">Your shelves</p><button onClick={onCreateShelf} className="rounded-lg p-1 text-[#7c5cd6] hover:bg-[#f4eefb]" aria-label="Create a shelf"><Plus size={16} /></button></div>{shelves.map((shelf) => <div key={shelf} onDragOver={(event) => event.preventDefault()} onDrop={() => onDropBook(shelf)} className="mb-2 flex items-center gap-2 rounded-lg border border-dashed border-[#c9a7eb] px-3 py-2 text-xs font-bold text-[#6d5b7c]"><FolderPlus size={14} className="text-[#8f73d0]" />{shelf}<span className="ml-auto text-[10px] text-[#a39aaf]">{droppedBook?.title && shelf === 'Read later' ? '1' : '0'}</span></div>)}</div>
        <div className="mt-auto space-y-4 border-t border-[#d8cae6] pt-5"><button type="button" onClick={onOpenStorage} className="block w-full rounded-xl p-1 text-left transition hover:bg-[#f4eefb]"><div className="mb-2 flex items-center justify-between"><span className="text-xs font-extrabold text-[#5a5566]">Storage</span><span className="text-xs font-bold text-[#8f7fa5]">{storageUsedGb} / {storageLimitGb} GB</span></div><div className="h-2 overflow-hidden rounded-full bg-[#dcd1e8]"><div className="h-full rounded-full bg-[#a98ce3] transition-all duration-300" style={{ width: `${storagePercent}%` }} /></div><span className="mt-1.5 block text-[11px] font-extrabold text-[#7c5cd6]">Upgrade storage →</span></button><div className="grid grid-cols-2 gap-2"><div className="rounded-xl bg-[#f8f4fc] p-3"><p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#9b8bad]">Streak</p><p className="mt-1 text-sm font-extrabold text-[#2a1a4a]">5 days</p></div><div className="rounded-xl bg-[#f8f4fc] p-3"><p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#9b8bad]">Goal</p><p className="mt-1 text-sm font-extrabold text-[#2a1a4a]">20 min/day</p></div></div><label className="flex cursor-pointer items-center justify-between text-xs font-bold text-[#5a5566]">Low Data Mode<input type="checkbox" checked={lowData} onChange={(event) => setLowData(event.target.checked)} className="h-4 w-4 accent-[#7c5cd6]" /></label><label className="flex cursor-pointer items-center justify-between text-xs font-bold text-[#5a5566]"><span className="flex items-center gap-1"><Settings2 size={14} />Age Filter 16+</span><input type="checkbox" checked={ageFilter} onChange={(event) => setAgeFilter(event.target.checked)} className="h-4 w-4 accent-[#7c5cd6]" /></label></div>
      </div>
    </aside>
  )
}
