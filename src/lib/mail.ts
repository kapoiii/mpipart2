import nodemailer from 'nodemailer'

const DEFAULT_SENDER = 'jawiropentrip@gmail.com'

export function isMailConfigured(): boolean {
  const user = process.env.SMTP_USER || DEFAULT_SENDER
  const pass = process.env.SMTP_PASS?.replace(/\s+/g, '')
  return Boolean(user && pass)
}

function createTransporter() {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com'
  const port = Number(process.env.SMTP_PORT || 465)
  const user = process.env.SMTP_USER || DEFAULT_SENDER
  const pass = process.env.SMTP_PASS?.replace(/\s+/g, '') || ''

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  })
}

export async function sendPasswordResetEmail({
  to,
  name,
  resetUrl,
}: {
  to: string
  name?: string | null
  resetUrl: string
}) {
  const fromEmail = process.env.SMTP_USER || DEFAULT_SENDER
  const fromName = process.env.SMTP_FROM_NAME || 'OpenTrip'
  const displayName = name || 'Pendaki'

  const transporter = createTransporter()

  await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to,
    subject: 'Reset Kata Sandi Akun OpenTrip',
    text: [
      `Halo ${displayName},`,
      '',
      'Kami menerima permintaan untuk mereset kata sandi akun OpenTrip Anda.',
      'Klik link berikut untuk membuat kata sandi baru (berlaku 15 menit):',
      resetUrl,
      '',
      'Jika Anda tidak merasa meminta reset kata sandi, abaikan email ini.',
    ].join('\n'),
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background: #f8fafc; color: #0f172a;">
        <div style="background: #ffffff; border-radius: 16px; padding: 32px; border: 1px solid #e2e8f0;">
          <h2 style="margin: 0 0 12px; font-size: 20px; color: #0f172a;">Reset Kata Sandi OpenTrip</h2>
          <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #475569;">
            Halo <strong>${displayName}</strong>, kami menerima permintaan untuk mengatur ulang kata sandi akun Anda.
          </p>
          <div style="margin: 24px 0; text-align: center;">
            <a href="${resetUrl}" style="display: inline-block; background: #4f46e5; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 14px; padding: 12px 24px; border-radius: 10px;">
              Reset Kata Sandi Sekarang
            </a>
          </div>
          <p style="margin: 0 0 8px; font-size: 12px; color: #64748b; line-height: 1.5;">
            Link ini berlaku selama <strong>15 menit</strong> dan hanya dapat digunakan satu kali.
          </p>
          <p style="margin: 0; font-size: 12px; color: #94a3b8; word-break: break-all;">
            Jika tombol tidak berfungsi, salin link ini ke browser: ${resetUrl}
          </p>
        </div>
      </div>
    `,
  })
}
