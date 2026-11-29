'use client'

import { useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  IconMountain,
  IconAlertCircle,
  IconSpinner,
  IconEye,
  IconEyeOff,
} from '@/components/icons'

function ResetPasswordForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get('token') || ''

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!token) {
      setError('Token reset tidak ditemukan. Silakan minta link reset baru.')
      return
    }
    if (password.length < 6) {
      setError('Kata sandi baru minimal 6 karakter.')
      return
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Gagal mereset kata sandi.')
        setLoading(false)
        return
      }

      router.push('/login?reset=success')
    } catch {
      setError('Terjadi kesalahan jaringan. Silakan coba lagi.')
      setLoading(false)
    }
  }

  if (!token) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'center' }}>
        <div
          style={{
            padding: '0.95rem',
            borderRadius: 10,
            background: '#fee2e2',
            border: '1px solid #fca5a5',
            color: '#b91c1c',
            fontSize: '0.875rem',
            fontWeight: 600,
          }}
        >
          Link reset kata sandi tidak valid atau token kosong.
        </div>
        <Link
          href="/forgot-password"
          className="btn-primary"
          style={{ justifyContent: 'center', padding: '0.85rem', textDecoration: 'none' }}
        >
          Minta Link Reset Baru
        </Link>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
    >
      <div>
        <label className="input-label" htmlFor="password">
          Kata Sandi Baru
        </label>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            className="input-field"
            placeholder="Minimal 6 karakter"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ paddingRight: '2.75rem' }}
            minLength={6}
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
            style={{
              position: 'absolute',
              right: 12,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              padding: 4,
            }}
          >
            {showPassword ? (
              <IconEyeOff size={18} color="var(--text-secondary)" />
            ) : (
              <IconEye size={18} color="var(--text-secondary)" />
            )}
          </button>
        </div>
      </div>

      <div>
        <label className="input-label" htmlFor="confirmPassword">
          Konfirmasi Kata Sandi Baru
        </label>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type={showConfirm ? 'text' : 'password'}
            className="input-field"
            placeholder="Ulangi kata sandi baru"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            style={{ paddingRight: '2.75rem' }}
            minLength={6}
            required
          />
          <button
            type="button"
            onClick={() => setShowConfirm(!showConfirm)}
            aria-label={showConfirm ? 'Sembunyikan konfirmasi' : 'Lihat konfirmasi'}
            style={{
              position: 'absolute',
              right: 12,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              padding: 4,
            }}
          >
            {showConfirm ? (
              <IconEyeOff size={18} color="var(--text-secondary)" />
            ) : (
              <IconEye size={18} color="var(--text-secondary)" />
            )}
          </button>
        </div>
      </div>

      {error && (
        <div
          style={{
            padding: '0.85rem',
            borderRadius: 10,
            background: '#fee2e2',
            border: '1px solid #fca5a5',
            color: '#b91c1c',
            fontSize: '0.875rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <IconAlertCircle size={16} color="#b91c1c" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        className="btn-primary"
        disabled={loading}
        style={{
          justifyContent: 'center',
          padding: '0.85rem',
          opacity: loading ? 0.7 : 1,
          marginTop: '0.25rem',
        }}
      >
        {loading ? (
          <>
            <IconSpinner size={16} /> Menyimpan...
          </>
        ) : (
          'Simpan Kata Sandi Baru'
        )}
      </button>
    </form>
  )
}

export default function ResetPasswordPage() {
  return (
    <div
      className="hero-gradient"
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        position: 'relative',
      }}
    >
      <div style={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 14,
              margin: '0 auto 16px',
              background: 'linear-gradient(135deg, #4f46e5 0%, #0284c7 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(79, 70, 229, 0.3)',
            }}
          >
            <IconMountain size={28} color="#ffffff" />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.03em' }}>
            Open<span className="gradient-text">Trip</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: 6 }}>
            Buat Kata Sandi Baru
          </p>
        </div>

        <div className="glass-card" style={{ padding: '2.25rem' }}>
          <Suspense
            fallback={
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                <IconSpinner size={24} />
              </div>
            }
          >
            <ResetPasswordForm />
          </Suspense>

          <div style={{ textAlign: 'center', marginTop: '1.75rem' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Kembali ke halaman{' '}
              <Link
                href="/login"
                style={{ color: 'var(--accent-indigo)', fontWeight: 700, textDecoration: 'none' }}
              >
                Masuk
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
