import { Router } from 'express'
import { contactSchema } from '../schemas/contact.js'
import { sendContactEmail } from '../services/email.js'

export const contactRouter = Router()

function logContactRequest(status: number, senderName: string): void {
  const timestamp = new Date().toISOString()
  console.info(
    JSON.stringify({
      timestamp,
      route: '/api/contact',
      status,
      name: senderName,
    }),
  )
}

function sanitizeLogName(rawName: unknown): string {
  if (typeof rawName !== 'string') {
    return 'unknown'
  }
  const trimmed = rawName.trim().slice(0, 80)
  return trimmed || 'unknown'
}

contactRouter.post('/api/contact', async (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>
  const logName = sanitizeLogName(body.name)

  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    logContactRequest(200, logName)
    res.status(200).json({ ok: true })
    return
  }

  const parsed = contactSchema.safeParse(body)
  if (!parsed.success) {
    const errors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const field = issue.path[0]
      if (typeof field === 'string' && !errors[field]) {
        errors[field] = issue.message
      }
    }
    logContactRequest(400, logName)
    res.status(400).json({ ok: false, errors })
    return
  }

  try {
    await sendContactEmail({
      name: parsed.data.name,
      email: parsed.data.email,
      message: parsed.data.message,
    })
    logContactRequest(200, parsed.data.name)
    res.status(200).json({ ok: true })
  } catch {
    logContactRequest(500, parsed.data.name)
    res.status(500).json({ ok: false, error: 'Could not send message.' })
  }
})
