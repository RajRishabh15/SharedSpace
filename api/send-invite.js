export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ sent: false, error: 'Method not allowed' })
  }

  const { toEmail, roomTitle, inviterName, inviteUrl, role } = req.body || {}
  if (!toEmail || !inviteUrl) {
    return res.status(400).json({ sent: false, error: 'Missing required fields' })
  }

  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    return res.status(200).json({ sent: false, reason: 'no_email_provider' })
  }

  const from = process.env.RESEND_FROM_EMAIL || 'Memory Rooms <onboarding@resend.dev>'
  const safeTitle = String(roomTitle || 'Memory Room').replace(/[<>]/g, '')
  const safeInviter = String(inviterName || 'A friend').replace(/[<>]/g, '')
  const safeRole = role === 'viewer' ? 'Viewer' : 'Member'

  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [toEmail],
        subject: `${safeInviter} invited you to "${safeTitle}" on Memory Rooms`,
        html: `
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
        `,
      }),
    })

    if (!resp.ok) {
      const detail = await resp.text()
      return res.status(200).json({ sent: false, reason: 'provider_error', detail })
    }

    return res.status(200).json({ sent: true })
  } catch (err) {
    return res.status(200).json({ sent: false, reason: 'network_error', detail: err?.message })
  }
}
