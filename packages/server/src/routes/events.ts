import { Router, type Request, type Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const eventSchema = z.object({
  id: z.string(),
  type: z.string(),
  category: z.enum(['interaction', 'navigation', 'performance', 'system', 'error', 'custom']),
  timestamp: z.number(),
  sessionId: z.string(),
  userId: z.string().optional(),
  organizationId: z.string().optional(),
  data: z.record(z.unknown()),
  meta: z.record(z.unknown()),
});

const batchSchema = z.object({
  events: z.array(eventSchema).min(1).max(100),
});

export function createEventsRouter(prisma: PrismaClient): Router {
  const router = Router();

  // Ingest events
  router.post('/', async (req: Request, res: Response) => {
    try {
      const { events } = batchSchema.parse(req.body);

      for (const e of events) {
        await prisma.event.upsert({
          where: { id: e.id },
          update: {},
          create: {
            id: e.id,
            type: e.type,
            category: e.category,
            timestamp: BigInt(e.timestamp),
            sessionId: e.sessionId,
            userId: e.userId ?? null,
            organizationId: e.organizationId ?? null,
            data: JSON.stringify(e.data),
            meta: JSON.stringify(e.meta),
          },
        });
      }

      res.json({ success: true, count: events.length });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ success: false, errors: error.errors });
        return;
      }
      console.error('Failed to ingest events:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  });

  // Query events
  router.get('/', async (req: Request, res: Response) => {
    try {
      const { sessionId, type, category, userId, limit = '100', offset = '0' } = req.query;

      const where: Record<string, unknown> = {};
      if (sessionId) where.sessionId = sessionId;
      if (type) where.type = type;
      if (category) where.category = category;
      if (userId) where.userId = userId;

      const events = await prisma.event.findMany({
        where,
        orderBy: { timestamp: 'desc' },
        take: Math.min(Number(limit), 1000),
        skip: Number(offset),
      });

      const parsed = events.map((e) => ({
        ...e,
        timestamp: Number(e.timestamp),
        data: JSON.parse(e.data),
        meta: JSON.parse(e.meta),
      }));

      res.json({ success: true, data: parsed, count: parsed.length });
    } catch (error) {
      console.error('Failed to query events:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  });

  // Get event stats
  router.get('/stats', async (req: Request, res: Response) => {
    try {
      const totalEvents = await prisma.event.count();
      const uniqueSessions = await prisma.event.groupBy({
        by: ['sessionId'],
      });
      const eventsByCategory = await prisma.event.groupBy({
        by: ['category'],
        _count: { id: true },
      });
      const eventsByType = await prisma.event.groupBy({
        by: ['type'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 20,
      });

      res.json({
        success: true,
        data: {
          totalEvents,
          uniqueSessions: uniqueSessions.length,
          eventsByCategory: eventsByCategory.map((e) => ({
            category: e.category,
            count: e._count.id,
          })),
          topEventTypes: eventsByType.map((e) => ({
            type: e.type,
            count: e._count.id,
          })),
        },
      });
    } catch (error) {
      console.error('Failed to get stats:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  });

  return router;
}
