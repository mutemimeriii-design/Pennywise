
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import transactionRoutes from './routes/transactions'
import authRoutes from './routes/auth'
import cookieParser from 'cookie-parser'
dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}))

app.use(express.json())
app.use(cookieParser())
app.use('/api/transactions', transactionRoutes)
app.use('/api/auth', authRoutes)
// API health check
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Pennywise API is running!',
    timestamp: new Date().toISOString(),
  })
})

// Start server
app.listen(PORT, () => {
  console.log(`Pennywise API running on http://localhost:${PORT}`)
})
