import cors from 'cors'
import express, { type NextFunction, type Request, type Response } from 'express'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import { contactRouter } from './routes/contact.js'
import { healthRouter } from './routes/health.js'

function parseAllowedOrigins(rawOrigins: string | undefined): Set<string> {
  const origins = new Set<string>()

  if (rawOrigins) {
    for (const origin of rawOrigins.split(',')) {
      const trimmed = origin.trim().replace(/\/$/, '')
      if (trimmed) {
        origins.add(trimmed)
      }
    }
  } else {
    origins.add('http://localhost:5173')
  }

  if (process.env.VERCEL_URL) {
    origins.add(`https://${process.env.VERCEL_URL}`)
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    origins.add(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
  }

  return origins
}

export function createApp() {
  const app = express()
  app.set('trust proxy', 1)

  const allowedOrigins = parseAllowedOrigins(process.env.CLIENT_ORIGIN)

  // 1. Security headers
  app.use(helmet())

  // 2. CORS allowlist
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.has(origin)) {
          callback(null, true)
          return
        }
        callback(null, false)
      },
      methods: ['GET', 'POST'],
    }),
  )

  // 3. Body parser capped at 10kb
  app.use(express.json({ limit: '10kb' }))

  // 4. Rate limiter on /api/contact only (5 requests per 15 minutes per IP)
  const contactLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        ok: false,
        error: 'Too many requests. Try again later.',
      })
    },
  })

  app.use('/api/contact', contactLimiter)
  app.use(healthRouter)
  app.use(contactRouter)

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const statusCode =
      typeof err === 'object' &&
      err !== null &&
      'status' in err &&
      typeof (err as { status: unknown }).status === 'number'
        ? (err as { status: number }).status
        : 500

    if (statusCode === 400 || statusCode === 413) {
      res.status(400).json({
        ok: false,
        errors: { message: 'Invalid request payload.' },
      })
      return
    }

    res.status(500).json({ ok: false, error: 'Could not send message.' })
  })

  return app
}
