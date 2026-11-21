import { Hono } from 'hono';
import { getRequestListener } from '@hono/node-server';
import { context, createServer, getServerPort, reddit, redis } from '@devvit/web/server';
import { handleCommentSubmit, handleDailyTurn } from '../adapters/devvit/handlers.ts';
import { parseCommentSubmit } from '../adapters/devvit/triggerPayload.ts';
import type { OnCommentSubmitRequest } from '@devvit/web/shared';
import type { Deps } from '../adapters/devvit/types.ts';

const app = new Hono();
const deps = (): Deps => ({ reddit, redis, subredditName: context.subredditName! });

app.post('/internal/triggers/comment-submit', async (c) => {
  const ids = parseCommentSubmit(await c.req.json<OnCommentSubmitRequest>());
  if (ids) await handleCommentSubmit(deps(), ids);
  return c.json({});
});
app.post('/internal/scheduler/daily-turn', async (c) => {
  const r = await handleDailyTurn(deps());
  console.log('rule-court daily-turn', JSON.stringify(r));
  return c.json({ status: 'ok' });
});

createServer(getRequestListener(app.fetch)).listen(getServerPort());
