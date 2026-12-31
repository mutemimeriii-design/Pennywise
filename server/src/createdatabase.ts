import 'dotenv/config'
import { Client } from 'pg'

const databaseUrl = process.env.DATABASE_URL

if (!databaseUrl) {
  throw new Error('DATABASE_URL is missing from .env')
}

const adminUrl = new URL(databaseUrl)
adminUrl.pathname = '/postgres'

const client = new Client({
  connectionString: adminUrl.toString(),
})

async function createDatabase() {
  try {
    await client.connect()

    const result = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      ['pennywise']
    )

    if (result.rowCount === 0) {
      await client.query('CREATE DATABASE pennywise')
      console.log('Pennywise database created successfully!')
    } else {
      console.log('Pennywise database already exists.')
    }
  } catch (error) {
    console.error('Database setup failed:', error)
  } finally {
    await client.end()
  }
}

createDatabase()