import { Hono } from 'hono';
import { getRequestListener } from '@hono/node-server';
import { context, createServer, getServerPort, reddit, redis } from '@devvit/web/server';
import { handleCommentDelete, handleCommentSubmit, handleDailyTurn, handlePostDelete } from '../adapters/devvit/handlers.ts';
import { fileBill, finish, share, today } from '../adapters/devvit/api.ts';
import { parseCommentDelete, parseCommentSubmit, parsePostDelete } from '../adapters/devvit/triggerPayload.ts';
import type { OnCommentDeleteRequest, OnCommentSubmitRequest, OnPostDeleteRequest } from '@devvit/web/shared';
import type { Deps } from '../adapters/devvit/types.ts';

const app = new Hono();
const deps = (): Deps => ({ reddit, redis, subredditName: context.subredditName! });

app.post('/internal/triggers/comment-submit', async (c) => {
  const ids = parseCommentSubmit(await c.req.json<OnCommentSubmitRequest>());
  if (ids) await handleCommentSubmit(deps(), ids);
  return c.json({});
});
app.post('/internal/triggers/comment-delete', async (c) => {
  const ids = parseCommentDelete(await c.req.json<OnCommentDeleteRequest>());
  if (ids) await handleCommentDelete(deps(), ids);
  return c.json({});
});
app.post('/internal/triggers/post-delete', async (c) => {
  const ids = parsePostDelete(await c.req.json<OnPostDeleteRequest>());
  if (ids) await handlePostDelete(deps(), ids);
  return c.json({});
});
app.post('/internal/scheduler/daily-turn', async (c) => {
  const r = await handleDailyTurn(deps());
  console.log('rule-court daily-turn', JSON.stringify(r));
  return c.json({ status: 'ok' });
});

const fail = (e: unknown): string => (e instanceof Error ? e.message : 'error');
app.get('/api/today', async (c) => c.json(await today(deps(), context.postId!)));
app.post('/api/finish', async (c) => {
  if (!context.userId) return c.json({ error: 'sign in to keep a streak' }, 401);
  try { return c.json(await finish(deps(), context.postId!, context.userId, (await c.req.json<{ correct: unknown }>()).correct)); }
  catch (e) { return c.json({ error: fail(e) }, 400); }
});
app.post('/api/bill', async (c) => {
  if (!context.userId) return c.json({ error: 'sign in to file a bill' }, 401);
  try { return c.json(await fileBill(deps(), context.postId!, (await c.req.json<{ text: unknown }>()).text)); }
  catch (e) { return c.json({ error: fail(e) }, 400); }
});

app.post('/api/share', async (c) => {
  if (!context.userId) return c.json({ error: 'sign in to share' }, 401);
  try { return c.json(await share(deps(), context.postId!, context.userId, await c.req.json())); }
  catch (e) { return c.json({ error: fail(e) }, 400); }
});

createServer(getRequestListener(app.fetch)).listen(getServerPort());
