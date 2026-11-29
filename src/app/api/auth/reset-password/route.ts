import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { supabaseAdmin } from '@/lib/supabase'
import { verifyPasswordResetToken } from '@/lib/reset-token'

const resetSchema = z.object({
  token: z.string().min(1, 'Token tidak valid'),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter'),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = resetSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Input tidak valid' },
        { status: 400 }
      )
    }

    const { token, password } = parsed.data
    const payload = verifyPasswordResetToken(token)

    if (!payload) {
      return NextResponse.json(
        { error: 'Link reset kata sandi tidak valid atau sudah kedaluwarsa.' },
        { status: 400 }
      )
    }

    const { data: user, error: fetchError } = await supabaseAdmin
      .from('users')
      .select('id, password')
      .eq('id', payload.uid)
      .single()

    if (fetchError || !user) {
      return NextResponse.json(
        { error: 'Akun tidak ditemukan.' },
        { status: 404 }
      )
    }

    // Ensure token hasn't already been used (fingerprint matches current password hash)
    if (user.password.slice(0, 12) !== payload.pfp) {
      return NextResponse.json(
        { error: 'Link reset kata sandi sudah pernah digunakan. Silakan minta link baru.' },
        { status: 400 }
      )
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const { error: updateError } = await supabaseAdmin
      .from('users')
      .update({ password: hashedPassword })
      .eq('id', user.id)

    if (updateError) {
      console.error('[reset-password] Update error:', updateError.message)
      return NextResponse.json(
        { error: 'Gagal memperbarui kata sandi.' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Kata sandi berhasil diperbarui.',
    })
  } catch (err) {
    console.error('[reset-password] Unexpected error:', err)
    return NextResponse.json(
      { error: 'Terjadi kesalahan pada server.' },
      { status: 500 }
    )
  }
}
