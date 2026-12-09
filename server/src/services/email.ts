import { Resend } from 'resend'

interface SendContactEmailParams {
  name: string
  email: string
  message: string
}

const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

function escapeHtml(input: string): string {
  return input.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char] ?? char)
}

export async function sendContactEmail({
  name,
  email,
  message,
}: SendContactEmailParams): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.RESEND_FROM
  const to = process.env.CONTACT_TO_EMAIL

  if (!apiKey || !from || !to) {
    throw new Error('Missing email configuration')
  }

  const resend = new Resend(apiKey)

  const safeName = escapeHtml(name)
  const safeEmail = escapeHtml(email)
  const safeMessageHtml = escapeHtml(message).replace(/\r?\n/g, '<br />')

  const textBody = [
    `New portfolio message from ${name}`,
    `Reply-To: ${email}`,
    '',
    message,
  ].join('\n')

  const htmlBody = `
    <div style="font-family: system-ui, -apple-system, sans-serif; line-height: 1.5; color: #111827;">
      <h2 style="margin: 0 0 12px;">New portfolio message from ${safeName}</h2>
      <p style="margin: 0 0 16px;"><strong>Reply-To:</strong> ${safeEmail}</p>
      <div style="padding: 12px 16px; border-radius: 8px; background: #f3f4f6;">
        ${safeMessageHtml}
      </div>
    </div>
  `.trim()

  const { error } = await resend.emails.send({
    from,
    to,
    replyTo: email,
    subject: `New portfolio message from ${name}`,
    text: textBody,
    html: htmlBody,
  })

  if (error) {
    throw new Error(error.message)
  }
}
