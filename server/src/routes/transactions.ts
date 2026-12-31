
import { Router } from 'express'
import { z } from 'zod'
import prisma from '../lib/prisma'
import { authenticate } from '../lib/authMiddleware'

const router = Router()

router.use(authenticate)

const transactionSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  amount: z.number().positive('Amount must be greater than zero'),
  type: z.enum(['income', 'expense']),
  category: z.string().trim().min(1, 'Category is required'),
date: z.string().refine((value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false

  const date = new Date(`${value}T00:00:00.000Z`)

  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
}, 'Invalid date'),})

async function getCategoryId(userId: string, name: string) {
  const category = await prisma.category.upsert({
    where: {
      userId_name: {
        userId,
        name,
      },
    },
    update: {},
    create: {
      userId,
      name,
    },
  })

  return category.id
}

function formatTransaction(transaction: any) {
  return {
    id: transaction.id,
    title: transaction.title,
    amount: Number(transaction.amount),
    type: transaction.type.toLowerCase(),
    category: transaction.category.name,
    date: transaction.date.toISOString().slice(0, 10),
  }
}

// GET all transactions
router.get('/', async (req, res) => {
  try {
    const userId = req.userId!

    const transactions = await prisma.transaction.findMany({
      where: { userId },
      include: { category: true },
      orderBy: [
        { date: 'desc' },
        { createdAt: 'desc' },
      ],
    })

    res.json(transactions.map(formatTransaction))
  } catch (error) {
    console.error('Could not fetch transactions:', error)
    res.status(500).json({ message: 'Could not fetch transactions' })
  }
})

// CREATE a transaction
router.post('/', async (req, res) => {
  try {
    const parsed = transactionSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json({
        message: 'Invalid transaction details',
        errors: parsed.error.flatten(),
      })
    }

    const userId = req.userId!
    const data = parsed.data
    const categoryId = await getCategoryId(userId, data.category)

    const transaction = await prisma.transaction.create({
      data: {
        title: data.title,
        amount: data.amount,
        type: data.type === 'income' ? 'INCOME' : 'EXPENSE',
        date: new Date(`${data.date}T00:00:00.000Z`),
        source: 'MANUAL',
        userId,
        categoryId,
      },
      include: { category: true },
    })

    res.status(201).json(formatTransaction(transaction))
  } catch (error) {
    console.error('Could not create transaction:', error)
    res.status(500).json({ message: 'Could not create transaction' })
  }
})

// UPDATE a transaction
router.put('/:id', async (req, res) => {
  try {
    const parsed = transactionSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json({
        message: 'Invalid transaction details',
        errors: parsed.error.flatten(),
      })
    }

    const userId = req.userId!
    const data = parsed.data
    const categoryId = await getCategoryId(userId, data.category)

    const result = await prisma.transaction.updateMany({
      where: {
        id: req.params.id,
        userId,
      },
      data: {
        title: data.title,
        amount: data.amount,
        type: data.type === 'income' ? 'INCOME' : 'EXPENSE',
        date: new Date(`${data.date}T00:00:00.000Z`),
        categoryId,
      },
    })

    if (result.count === 0) {
      return res.status(404).json({ message: 'Transaction not found' })
    }

    const updated = await prisma.transaction.findFirst({
      where: {
        id: req.params.id,
        userId,
      },
      include: { category: true },
    })

    res.json(formatTransaction(updated))
  } catch (error) {
    console.error('Could not update transaction:', error)
    res.status(500).json({ message: 'Could not update transaction' })
  }
})

// DELETE a transaction
router.delete('/:id', async (req, res) => {
  try {
   const userId = req.userId!


    const result = await prisma.transaction.deleteMany({
      where: {
        id: req.params.id,
        userId,
      },
    })

    if (result.count === 0) {
      return res.status(404).json({ message: 'Transaction not found' })
    }

    res.json({ message: 'Transaction deleted successfully' })
  } catch (error) {
    console.error('Could not delete transaction:', error)
    res.status(500).json({ message: 'Could not delete transaction' })
  }
})

export default router
