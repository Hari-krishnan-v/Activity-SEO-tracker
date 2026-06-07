import { Router, type Request, type Response } from 'express';
import { PrismaClient } from '@prisma/client';

export function createSessionsRouter(prisma: PrismaClient): Router {
  const router = Router();

  router.get('/', async (req: Request, res: Response) => {
    try {
      const { limit = '50', offset = '0' } = req.query;
      const sessions = await prisma.session.findMany({
        orderBy: { startedAt: 'desc' },
        take: Math.min(Number(limit), 100),
        skip: Number(offset),
      });

      const parsed = sessions.map(s => ({
        ...s,
        meta: s.meta ? JSON.parse(s.meta) : null,
      }));

      res.json({ success: true, data: parsed });
    } catch (error) {
      console.error('Failed to query sessions:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  });

  return router;
}
