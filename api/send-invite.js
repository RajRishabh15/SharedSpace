import nodemailer from 'nodemailer'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ sent: false, error: 'Method not allowed' })
  }

  const { toEmail, roomTitle, inviterName, inviteUrl, role } = req.body || {}
  if (!toEmail || !inviteUrl) {
    return res.status(400).json({ sent: false, error: 'Missing required fields' })
  }

  const safeTitle = String(roomTitle || 'Memory Room').replace(/[<>]/g, '')
  const safeInviter = String(inviterName || 'A friend').replace(/[<>]/g, '')
  const safeRole = role === 'viewer' ? 'Viewer' : 'Member'
  const subject = `${safeInviter} invited you to "${safeTitle}" on Memory Rooms`
  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:2px solid #0f172a;border-radius:20px;background:#fffdf8;color:#0f172a;">
      <p style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;color:#6d28d9;margin:0 0 8px;">Memory Rooms Invite</p>
      <h2 style="margin:0 0 12px;font-size:22px;">You&apos;re invited to &ldquo;${safeTitle}&rdquo;</h2>
      <p style="margin:0 0 20px;font-size:14px;line-height:1.5;color:#334155;">
        <strong>${safeInviter}</strong> added you as a <strong>${safeRole}</strong>. Open the room below to view photos, doodles, songs, and time capsules together.
      </p>
      <a href="${inviteUrl}" style="display:inline-block;padding:12px 22px;border-radius:999px;border:2px solid #0f172a;background:#c4b5fd;color:#0f172a;font-weight:700;font-size:14px;text-decoration:none;">
        Open Memory Room →
      </a>
    </div>
  `

  // 1. Gmail SMTP (free, delivers directly to any inbox using a Google App Password)
  const gmailUser = process.env.GMAIL_USER
  const gmailPass = process.env.GMAIL_APP_PASSWORD
  if (gmailUser && gmailPass) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: gmailUser,
          pass: gmailPass.replace(/\s+/g, ''),
        },
      })
      await transporter.sendMail({
        from: `Memory Rooms <${gmailUser}>`,
        to: toEmail,
        subject,
        html,
      })
      return res.status(200).json({ sent: true, provider: 'gmail' })
    } catch (err) {
      return res.status(200).json({ sent: false, reason: 'gmail_error', detail: err?.message })
    }
  }

  // 2. Resend API fallback (optional if RESEND_API_KEY is configured)
  const resendKey = process.env.RESEND_API_KEY
  if (resendKey) {
    const from = process.env.RESEND_FROM_EMAIL || 'Memory Rooms <onboarding@resend.dev>'
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ from, to: [toEmail], subject, html }),
      })
      if (!resp.ok) {
        const detail = await resp.text()
        return res.status(200).json({ sent: false, reason: 'provider_error', detail })
      }
      return res.status(200).json({ sent: true, provider: 'resend' })
    } catch (err) {
      return res.status(200).json({ sent: false, reason: 'network_error', detail: err?.message })
    }
  }

  return res.status(200).json({ sent: false, reason: 'no_email_provider' })
}
