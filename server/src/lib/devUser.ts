
import prisma from './prisma'

export async function getDevUserId() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Development user is disabled in production')
  }

  const user = await prisma.user.upsert({
    where: {
      email: 'local@pennywise.dev',
    },
    update: {},
    create: {
      email: 'local@pennywise.dev',
      passwordHash: 'LOCAL_DEVELOPMENT_ONLY',
    },
  })

  return user.id
}
