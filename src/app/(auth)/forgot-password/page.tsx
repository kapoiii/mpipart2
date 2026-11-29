'use client'

import { useState } from 'react'
import Link from 'next/link'
import { IconMountain, IconAlertCircle, IconSpinner, IconCheck } from '@/components/icons'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [devResetUrl, setDevResetUrl] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccessMessage('')
    setDevResetUrl('')

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Gagal memproses permintaan reset kata sandi.')
      } else {
        setSuccessMessage(
          data.message || 'Instruksi reset kata sandi telah dikirim.'
        )
        if (data.devResetUrl) {
          setDevResetUrl(data.devResetUrl)
        }
      }
    } catch {
      setError('Terjadi kesalahan jaringan. Silakan coba lagi.')
    } finally {
      setLoading(false)
    }
  }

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
            Reset Kata Sandi Akun Anda
          </p>
        </div>

        <div className="glass-card" style={{ padding: '2.25rem' }}>
          <form
            onSubmit={handleSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
          >
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
              Masukkan alamat email yang terdaftar. Kami akan membuatkan link untuk mengatur ulang kata sandi Anda.
            </p>

            <div>
              <label className="input-label" htmlFor="email">
                Alamat Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                className="input-field"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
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

            {successMessage && (
              <div
                style={{
                  padding: '0.95rem',
                  borderRadius: 10,
                  background: '#dcfce7',
                  border: '1px solid #86efac',
                  color: '#15803d',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <IconCheck size={16} color="#15803d" />
                  <span>{successMessage}</span>
                </div>
                {devResetUrl && (
                  <Link
                    href={devResetUrl}
                    className="btn-primary"
                    style={{
                      justifyContent: 'center',
                      padding: '0.7rem 1rem',
                      fontSize: '0.85rem',
                      textDecoration: 'none',
                    }}
                  >
                    Lanjut Reset Kata Sandi →
                  </Link>
                )}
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
                  <IconSpinner size={16} /> Memproses...
                </>
              ) : (
                'Kirim Link Reset'
              )}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.75rem' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Ingat kata sandi Anda?{' '}
              <Link
                href="/login"
                style={{ color: 'var(--accent-indigo)', fontWeight: 700, textDecoration: 'none' }}
              >
                Kembali ke Masuk
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
