'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { useState, useEffect, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import {
  IconCompass,
  IconSettings,
  IconLogout,
  IconSearch,
  IconBookmark,
  IconX,
} from '@/components/icons'

export default function Navbar() {
  const { data: session } = useSession()
  const pathname = usePathname()
  const router = useRouter()
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchModalOpen, setSearchModalOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('BERANDA')
  const searchInputRef = useRef<HTMLInputElement>(null)
  const isAdmin = (session?.user as { role?: string })?.role === 'ADMIN'

  const isHomePage = pathname === '/'

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 30) {
        setIsScrolled(true)
      } else {
        setIsScrolled(false)
      }
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Keyboard shortcuts: Ctrl/Cmd+K to toggle search modal, Escape to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchModalOpen((prev) => !prev)
      } else if (e.key === 'Escape') {
        setSearchModalOpen(false)
        setMobileMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    if (searchModalOpen) {
      const timer = setTimeout(() => searchInputRef.current?.focus(), 20)
      return () => clearTimeout(timer)
    }
  }, [searchModalOpen])

  const executeSearch = (rawQuery: string) => {
    const trimmed = rawQuery.trim()
    setSearchModalOpen(false)
    setMobileMenuOpen(false)

    const targetUrl = trimmed
      ? `/?search=${encodeURIComponent(trimmed)}#catalog-section`
      : '/#catalog-section'

    router.push(targetUrl)

    if (pathname === '/') {
      setTimeout(() => {
        document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' })
      }, 80)
    }
  }

  const navItems = [
    { label: 'BERANDA', href: '/' },
    { label: 'KATALOG TRIP', href: '/#catalog-section' },
    { label: 'TENTANG KAMI', href: '/#about-section' },
    { label: 'KONTAK', href: '/#contact-section' },
  ]

  const handleNavClick = (label: string, href: string) => {
    setActiveTab(label)
    setMobileMenuOpen(false)
    if (href.startsWith('/#')) {
      const id = href.replace('/#', '')
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled || !isHomePage
            ? 'bg-slate-950/85 backdrop-blur-xl border-b border-white/10 shadow-2xl py-3 text-white'
            : 'bg-gradient-to-b from-slate-950/70 via-slate-950/30 to-transparent py-4 text-white'
        }`}
      >
        <div className="max-w-[1700px] mx-auto px-6 md:px-12 lg:px-16 flex items-center justify-between gap-4">
          {/* Brand Logo (Globe Express / OpenTrip) */}
          <Link
            href="/"
            className="flex items-center gap-3 group text-decoration-none focus:outline-none shrink-0"
          >
            <div className="relative w-10 h-10 rounded-full border border-amber-400/50 bg-black/40 backdrop-blur-md flex items-center justify-center text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.25)] group-hover:scale-105 group-hover:border-amber-400 transition-all duration-300">
              <IconCompass size={22} color="#f59e0b" />
              <div className="absolute inset-0 rounded-full border border-amber-400/30 animate-pulse pointer-events-none" />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-extrabold tracking-widest text-lg md:text-xl text-white uppercase leading-tight group-hover:text-amber-300 transition-colors">
                OPEN<span className="text-amber-400">TRIP</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-white/50 -mt-0.5">
                Mountain Expedition
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-8 xl:gap-10">
            {navItems.map((item) => {
              const isActive = activeTab === item.label
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => handleNavClick(item.label, item.href)}
                  className="relative py-2 text-xs xl:text-sm font-bold tracking-[0.15em] text-white/80 hover:text-white uppercase transition-colors"
                >
                  {/* Active highlight top bar as seen in the video */}
                  {isActive && (
                    <span className="absolute -top-3 left-0 right-0 h-[3px] bg-gradient-to-r from-amber-400 to-amber-200 rounded-full shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
                  )}
                  <span className={isActive ? 'text-white' : 'text-slate-300'}>
                    {item.label}
                  </span>
                </Link>
              )
            })}
          </div>

          {/* Desktop Right Utilities (Search, Bookmark, Auth) */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Quick Search Pill Trigger */}
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              className="group flex items-center gap-2.5 min-h-[42px] px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 hover:border-amber-400/60 text-white/85 hover:text-white transition-all cursor-pointer backdrop-blur-md shadow-sm"
              aria-label="Cari Destinasi"
            >
              <IconSearch
                size={16}
                color="#fbbf24"
                className="shrink-0 group-hover:scale-110 transition-transform"
              />
              <span className="text-xs font-medium text-white/80 group-hover:text-white whitespace-nowrap">
                Cari destinasi...
              </span>
              <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold text-white/60 bg-white/10 border border-white/15 rounded-md">
                ⌘K
              </kbd>
            </button>

            {/* Saved Bookmarks */}
            <Link
              href="/my-bookings"
              className="w-[42px] h-[42px] flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white/90 hover:text-white transition-all cursor-pointer backdrop-blur-md"
              title="Pesanan / Bookmark Saya"
              aria-label="Pesanan Saya"
            >
              <IconBookmark size={17} color="#ffffff" />
            </Link>

            {/* Session States */}
            {session ? (
              <div className="flex items-center gap-3 pl-2 border-l border-white/15">
                {isAdmin && (
                  <Link
                    href="/admin/dashboard"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-300 text-xs font-bold uppercase tracking-wider transition-all"
                  >
                    <IconSettings size={13} color="#f59e0b" />
                    <span>Admin</span>
                  </Link>
                )}

                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-amber-500 to-amber-300 text-slate-900 font-black text-xs flex items-center justify-center">
                    {session.user?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="text-xs font-semibold text-white max-w-[100px] truncate">
                    {session.user?.name}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="p-2 rounded-full hover:bg-rose-500/20 text-white/70 hover:text-rose-300 border border-transparent hover:border-rose-400/30 transition-all cursor-pointer"
                  title="Keluar"
                  aria-label="Keluar"
                >
                  <IconLogout size={16} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 pl-2 border-l border-white/15">
                <Link
                  href="/login"
                  className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:text-amber-300 transition-colors"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-full bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 text-xs font-extrabold uppercase tracking-wider shadow-lg hover:shadow-amber-500/25 transition-all"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 sm:hidden">
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              aria-label="Cari Destinasi"
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-amber-300 transition-colors cursor-pointer"
            >
              <IconSearch size={18} />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 border border-white/15 text-white focus:outline-none cursor-pointer"
              aria-label="Toggle Mobile Menu"
            >
              {mobileMenuOpen ? (
                <IconX size={20} color="#ffffff" />
              ) : (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="sm:hidden bg-slate-950/95 backdrop-blur-2xl border-b border-white/15 px-6 py-6 mt-3 flex flex-col gap-4 animate-fade-in text-white shadow-2xl">
            {/* Mobile Inline Search */}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                executeSearch(searchQuery)
              }}
              className="flex items-center gap-2"
            >
              <div className="relative flex-1 flex items-center">
                <span className="absolute left-3 text-amber-400 pointer-events-none flex items-center">
                  <IconSearch size={16} />
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari destinasi..."
                  aria-label="Cari destinasi"
                  className="w-full h-11 pl-9 pr-3 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-amber-400"
                />
              </div>
              <button
                type="submit"
                className="h-11 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs uppercase tracking-wider cursor-pointer shrink-0"
              >
                Cari
              </button>
            </form>

            <div className="flex flex-col gap-3">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => handleNavClick(item.label, item.href)}
                  className="text-sm font-bold tracking-widest text-white/90 hover:text-amber-400 py-1 uppercase"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
              {session ? (
                <>
                  <div className="flex items-center justify-between text-xs text-white/80">
                    <span className="font-semibold">{session.user?.name}</span>
                    <button
                      type="button"
                      onClick={() => signOut({ callbackUrl: '/' })}
                      className="text-rose-400 hover:text-rose-300 font-bold"
                    >
                      Keluar
                    </button>
                  </div>
                  {isAdmin && (
                    <Link
                      href="/admin/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-amber-300 text-xs font-bold uppercase tracking-wider py-1"
                    >
                      Dashboard Admin →
                    </Link>
                  )}
                  <Link
                    href="/my-bookings"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-white text-xs font-semibold py-1"
                  >
                    Pesanan Saya →
                  </Link>
                </>
              ) : (
                <div className="flex gap-2 pt-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 py-2.5 text-center rounded-xl bg-white/10 border border-white/20 text-xs font-bold text-white uppercase"
                  >
                    Masuk
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 py-2.5 text-center rounded-xl bg-amber-400 text-slate-950 text-xs font-extrabold uppercase"
                  >
                    Daftar
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Global Quick Search Modal */}
      {searchModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cari Petualangan dan Destinasi"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSearchModalOpen(false)
          }}
          className="fixed inset-0 z-50 flex items-start sm:items-center justify-center pt-20 sm:pt-4 p-4 bg-black/80 backdrop-blur-md animate-fade-in"
        >
          <div className="w-full max-w-xl bg-slate-900/95 rounded-2xl border border-white/20 shadow-[0_24px_80px_rgba(0,0,0,0.75)] p-5 sm:p-6 text-white">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm tracking-wider uppercase">
                <IconSearch size={18} />
                <span>Cari Petualangan &amp; Destinasi</span>
              </div>
              <button
                type="button"
                onClick={() => setSearchModalOpen(false)}
                aria-label="Tutup pencarian"
                className="w-9 h-9 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/15 text-white/70 hover:text-white transition-colors cursor-pointer"
              >
                <IconX size={18} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                executeSearch(searchQuery)
              }}
              className="mt-4 flex flex-col sm:flex-row gap-2.5"
            >
              <div className="relative flex-1 flex items-center">
                <span className="absolute left-3.5 text-amber-400 pointer-events-none flex items-center">
                  <IconSearch size={18} />
                </span>
                <input
                  ref={searchInputRef}
                  type="text"
                  name="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Misal: Rinjani, Bromo, Prau, Semeru..."
                  aria-label="Kata kunci pencarian destinasi"
                  className="w-full h-12 bg-white/10 border border-white/20 rounded-xl pl-11 pr-10 text-white placeholder:text-white/40 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 text-sm sm:text-base"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('')
                      searchInputRef.current?.focus()
                    }}
                    aria-label="Bersihkan pencarian"
                    className="absolute right-2.5 w-7 h-7 flex items-center justify-center rounded-full text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <IconX size={15} />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="h-12 px-6 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 active:scale-[0.98] text-slate-950 font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-amber-500/20 transition-all cursor-pointer shrink-0"
              >
                Cari Trip
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/60">
              <span className="font-medium text-white/50">Populer:</span>
              {['Rinjani', 'Bromo', 'Prau', 'Semeru', 'Merbabu'].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setSearchQuery(k)
                    executeSearch(k)
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-amber-400/20 text-amber-300 border border-white/10 hover:border-amber-400/40 font-medium transition-colors cursor-pointer"
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
