'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { IconSearch, IconX } from '@/components/icons'

interface CatalogSearchBarProps {
  initialSearch?: string
  totalResults: number
}

export default function CatalogSearchBar({
  initialSearch = '',
  totalResults,
}: CatalogSearchBarProps) {
  const router = useRouter()
  const [query, setQuery] = useState(initialSearch)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = query.trim()
    const targetUrl = trimmed
      ? `/?search=${encodeURIComponent(trimmed)}#catalog-section`
      : '/#catalog-section'
    router.push(targetUrl)
  }

  const handleClear = () => {
    setQuery('')
    if (initialSearch) {
      router.push('/#catalog-section')
    }
  }

  return (
    <div className="w-full mb-10">
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Pencarian Katalog Open Trip"
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 p-2 rounded-2xl bg-slate-900/90 border border-white/15 shadow-[0_10px_35px_rgba(0,0,0,0.45)] backdrop-blur-xl focus-within:border-amber-400/70 focus-within:ring-2 focus-within:ring-amber-400/20 transition-all"
      >
        <div className="relative flex-1 flex items-center">
          <span className="absolute left-3.5 text-amber-400 pointer-events-none flex items-center">
            <IconSearch size={19} />
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari gunung, destinasi, atau paket trip (misal: Rinjani, Bromo, Prau)..."
            aria-label="Kata kunci pencarian trip"
            className="w-full h-12 pl-11 pr-11 bg-transparent text-white placeholder:text-slate-400 text-sm md:text-base font-medium focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Hapus kata kunci"
              className="absolute right-2.5 w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <IconX size={16} />
            </button>
          )}
        </div>

        <button
          type="submit"
          className="h-12 px-7 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 active:scale-[0.98] text-slate-950 font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-amber-500/20 transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0"
        >
          <IconSearch size={16} />
          <span>Cari Trip</span>
        </button>
      </form>

      {initialSearch && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <p className="text-xs sm:text-sm text-slate-300">
            Menampilkan <span className="font-bold text-white">{totalResults}</span> hasil untuk{' '}
            <span className="font-bold text-amber-400">&quot;{initialSearch}&quot;</span>
          </p>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-amber-300 text-xs font-bold transition-colors cursor-pointer"
          >
            <IconX size={13} />
            <span>Reset Pencarian</span>
          </button>
        </div>
      )}
    </div>
  )
}
