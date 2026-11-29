import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { supabaseAdmin } from '@/lib/supabase'
import { createPasswordResetToken } from '@/lib/reset-token'

const forgotSchema = z.object({
  email: z.string().email('Format email tidak valid'),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = forgotSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Format email tidak valid' },
        { status: 400 }
      )
    }

    const email = parsed.data.email.trim()
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('id, email, password')
      .ilike('email', email)
      .single()

    if (error || !user) {
      if (process.env.NODE_ENV !== 'production') {
        return NextResponse.json(
          { error: 'Email belum terdaftar di sistem.' },
          { status: 404 }
        )
      }
      return NextResponse.json({
        message: 'Jika email terdaftar, instruksi reset kata sandi telah dikirim.',
      })
    }

    const token = createPasswordResetToken(user.id, user.password)
    const resetPath = `/reset-password?token=${encodeURIComponent(token)}`
    const fullUrl = new URL(resetPath, request.nextUrl.origin).toString()

    console.info(`[forgot-password] Reset link for ${user.email}: ${fullUrl}`)

    return NextResponse.json({
      message: 'Link reset kata sandi berhasil dibuat (berlaku 15 menit).',
      ...(process.env.NODE_ENV !== 'production' ? { devResetUrl: resetPath } : {}),
    })
  } catch (err) {
    console.error('[forgot-password] Unexpected error:', err)
    return NextResponse.json(
      { error: 'Terjadi kesalahan pada server.' },
      { status: 500 }
    )
  }
}
