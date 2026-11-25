import type { DevvitCommentLike, RedditLike, RedisLike } from './types.ts';

export class FakeRedis implements RedisLike {
  data = new Map<string, string>();
  async get(k: string) { return this.data.get(k); }
  async set(k: string, v: string) { this.data.set(k, v); return 'OK'; }
  async incrBy(k: string, n: number) { const v = Number(this.data.get(k) ?? 0) + n; this.data.set(k, String(v)); return v; }
  ttl = new Map<string, number>();
  async del(...ks: string[]) { for (const k of ks) { this.data.delete(k); this.ttl.delete(k); } }
  async expire(k: string, sec: number) { if (this.data.has(k)) this.ttl.set(k, sec); }
}

export class FakeReddit implements RedditLike {
  commentsByPost = new Map<string, DevvitCommentLike[]>();
  getCommentsCalls: Array<{ postId: string; sort: string; limit: number; pageSize: number }> = [];
  submitted: Array<{ subredditName: string; title: string }> = [];
  failSubmit = false;
  failFirst = 0;
  submitAttempts = 0;
  getComments(o: { postId: `t3_${string}`; sort: 'top'; limit: number; pageSize: number }) {
    this.getCommentsCalls.push(o);
    return { all: async () => this.commentsByPost.get(o.postId) ?? [] };
  }
  bills: Array<{ id: string; text: string; runAs: string }> = [];
  async submitComment(o: { id: `t3_${string}`; text: string; runAs: 'USER' }) { this.bills.push(o); return { id: `t1_fake${this.bills.length}` }; }
  async submitCustomPost(o: { subredditName: string; title: string; splash: { appDisplayName: string } }) {
    this.submitAttempts++;
    if (this.failFirst > 0) { this.failFirst--; throw new Error('submit failed'); }
    if (this.failSubmit) throw new Error('submit failed');
    this.submitted.push({ subredditName: o.subredditName, title: o.title });
    return { id: `t3_fake${this.submitted.length}` };
  }
}
