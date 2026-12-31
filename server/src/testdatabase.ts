
import prisma from './lib/prisma'

async function testDatabase() {
  try {
    const result = await prisma.$queryRaw<
      { database: string; version: string }[]
    >`
      SELECT
        current_database() AS database,
        version() AS version
    `

    console.log('Database connection successful!')
    console.log(result)
  } catch (error) {
    console.error('Database connection failed:', error)
  } finally {
    await prisma.$disconnect()
  }
}

testDatabase()
