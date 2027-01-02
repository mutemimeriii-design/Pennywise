
import { Router } from 'express'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import prisma from '../lib/prisma'
import jwt from 'jsonwebtoken'
import { authenticate } from '../lib/authMiddleware'

const router = Router()
const JWT_SECRET = process.env.JWT_SECRET

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is not defined in environment variables')
}

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must have at least 2 characters'),
  nickname: z.string().trim().optional(),
  preferredName: z.enum(['FULL_NAME', 'NICKNAME']).default('FULL_NAME'),
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must have at least 8 characters'),
}).refine(
  (data) => data.preferredName !== 'NICKNAME' || !!data.nickname,
  {
    message: 'A nickname is required when choosing nickname preference',
    path: ['nickname'],
  }
)

router.post('/register', async (req, res) => {
  try {
    const parsed = registerSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json({
        message: 'Invalid registration details',
        errors: parsed.error.flatten(),
      })
    }

    const { name, email, password } = parsed.data
    const normalizedEmail = email.toLowerCase()

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists',
      })
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const user = await prisma.user.create({
      data: {
        name,
        email: normalizedEmail,
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    })

    return res.status(201).json({
      message: 'Account created successfully',
      user,
    })
  } catch (error) {
    console.error('Registration error:', error)

    return res.status(500).json({
      message: 'Could not create account',
    })
  }
})

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

// LOGIN
router.post('/login', async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json({
        message: 'Invalid login details',
        errors: parsed.error.flatten(),
      })
    }

    const { email, password } = parsed.data

    const user = await prisma.user.findUnique({
      where: {
        email: email.toLowerCase(),
      },
    })

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password',
      })
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.passwordHash
    )

    if (!passwordMatches) {
      return res.status(401).json({
        message: 'Invalid email or password',
      })
    }

    const token = jwt.sign(
  { userId: user.id },
  JWT_SECRET,
  { expiresIn: '7d' }
)

res.cookie('pennywise_token', token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
})

return res.status(200).json({
  message: 'Login successful',
 user: {
  id: user.id,
  name: user.name,
  nickname: user.nickname,
  preferredName: user.preferredName,
  email: user.email,
  },
})
  } catch (error) {
    console.error('Login error:', error)

    return res.status(500).json({
      message: 'Could not log in',
    })
  }
})
// LOGOUT

router.post('/register', async (req, res) => {
  try {
    const parsed = registerSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json({
        message: 'Invalid registration details',
        errors: parsed.error.flatten(),
      })
    }

    const {
      name,
      nickname,
      preferredName,
      email,
      password,
    } = parsed.data

    const normalizedEmail = email.toLowerCase()

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists',
      })
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const user = await prisma.user.create({
      data: {
        name,
        nickname: nickname || null,
        preferredName,
        email: normalizedEmail,
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        nickname: true,
        preferredName: true,
        email: true,
        createdAt: true,
      },
    })

    return res.status(201).json({
      message: 'Account created successfully',
      user,
    })
  } catch (error) {
    console.error('Registration error:', error)

    return res.status(500).json({
      message: 'Could not create account',
    })
  }
})

router.get('/me', authenticate, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        name: true,
        nickname: true,
        preferredName: true,
        email: true,
      },
    })

    if (!user) {
      return res.status(404).json({
        message: 'User not found',
      })
    }

    return res.status(200).json({ user })
  } catch (error) {
    console.error('Session check error:', error)

    return res.status(500).json({
      message: 'Could not verify session',
    })
  }
})

export default router
