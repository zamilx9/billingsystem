import { PrismaClient } from '@prisma/client';

const enableQueryLog = process.env.PRISMA_QUERY_LOG === 'true';

const prisma = new PrismaClient({
  log: enableQueryLog ? ['query', 'error'] : ['error'],
});

export default prisma;
