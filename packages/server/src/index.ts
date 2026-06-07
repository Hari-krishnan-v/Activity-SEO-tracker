import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { PrismaClient } from '@prisma/client';
import { createEventsRouter } from './routes/events';
import { createSessionsRouter } from './routes/sessions';

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3001;

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// Routes
app.use('/api/events', createEventsRouter(prisma));
app.use('/api/sessions', createSessionsRouter(prisma));

async function main() {
  await prisma.$connect();
  app.listen(PORT, () => {
    console.log(`[Pulse Server] Running on http://localhost:${PORT}`);
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

export { app, prisma };
