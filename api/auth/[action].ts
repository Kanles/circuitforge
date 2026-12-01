import type { IncomingMessage, ServerResponse } from 'node:http'
import { handleAuthApiRequest } from '../apps/web/server/authCore.js'

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const chunks: Buffer[] = []
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
  }
  const rawBody = Buffer.concat(chunks).toString('utf8')
  const result = handleAuthApiRequest(
    req.method ?? 'GET',
    req.url ?? '/api/auth/session',
    rawBody,
    req.headers.cookie,
  )
  res.statusCode = result.status
  for (const [k, v] of Object.entries(result.headers)) {
    res.setHeader(k, v)
  }
  res.end(result.body)
}
