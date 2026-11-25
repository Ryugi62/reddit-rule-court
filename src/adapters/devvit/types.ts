// @devvit/web/server의 reddit·redis 중 우리가 쓰는 면만 구조적으로 적는다(실물 객체가 그대로 들어맞는지는 tsc가 server/index.ts에서 검사).
export interface DevvitCommentLike {
  id: string; authorName: string; body: string; score: number; createdAt: Date; removed: boolean;
}
export interface RedditLike {
  getComments(o: { postId: `t3_${string}`; sort: 'top'; limit: number; pageSize: number }): { all(): Promise<DevvitCommentLike[]> };
  submitComment(o: { id: `t3_${string}`; text: string; runAs: 'USER' }): Promise<{ id: string }>;
  submitCustomPost(o: { subredditName: string; title: string; splash: { appDisplayName: string } }): Promise<{ id: string }>;
}
export interface RedisLike {
  get(key: string): Promise<string | undefined>;
  set(key: string, value: string): Promise<unknown>;
  incrBy(key: string, value: number): Promise<number>;
  del(...keys: string[]): Promise<unknown>;
  expire(key: string, seconds: number): Promise<unknown>;
}
export interface Deps { reddit: RedditLike; redis: RedisLike; subredditName: string }
