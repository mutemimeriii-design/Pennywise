
import type { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

const JWT_SECRET: string = process.env.JWT_SECRET ?? ''

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is not defined in environment variables')
}

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is not defined in environment variables')
}

interface AuthTokenPayload {
  userId: string
}

declare global {
  namespace Express {
    interface Request {
      userId?: string
    }
  }
}

export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const token = req.cookies?.pennywise_token

    if (!token) {
      return res.status(401).json({
        message: 'Please log in to continue',
      })
    }

    const decoded = jwt.verify(token, JWT_SECRET)

if (
  typeof decoded === 'string' ||
  !('userId' in decoded) ||
  typeof decoded.userId !== 'string'
) {
  return res.status(401).json({
    message: 'Invalid authentication token',
  })
}

req.userId = decoded.userId

    return next()
  } catch {
    return res.status(401).json({
      message: 'Invalid or expired session. Please log in again.',
    })
  }
}
