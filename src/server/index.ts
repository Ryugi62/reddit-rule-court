import { Hono } from 'hono';
import { getRequestListener } from '@hono/node-server';
import { context, createServer, getServerPort, reddit, redis } from '@devvit/web/server';
import { handleCommentSubmit, handleDailyTurn } from '../adapters/devvit/handlers.ts';
import type { Deps } from '../adapters/devvit/types.ts';

const app = new Hono();
const deps = (): Deps => ({ reddit, redis, subredditName: context.subredditName! });

app.post('/internal/triggers/comment-submit', async (c) => {
  const b = await c.req.json();
  await handleCommentSubmit(deps(), { postId: b.post?.id ?? b.comment?.postId, commentId: b.comment?.id });
  return c.json({ status: 'ok' });
});
app.post('/internal/scheduler/daily-turn', async (c) => {
  const r = await handleDailyTurn(deps());
  console.log('rule-court daily-turn', JSON.stringify(r));
  return c.json({ status: 'ok' });
});

createServer(getRequestListener(app.fetch)).listen(getServerPort());
