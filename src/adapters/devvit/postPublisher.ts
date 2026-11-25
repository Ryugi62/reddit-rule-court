import type { PostPublisher } from '../../application/ports.ts';
import { keyDay, keyPost } from './keys.ts';
import type { RedditLike, RedisLike } from './types.ts';

export class DevvitPostPublisher implements PostPublisher {
  private reddit: RedditLike;
  private redis: RedisLike;
  private subredditName: string;
  constructor(reddit: RedditLike, redis: RedisLike, subredditName: string) {
    this.reddit = reddit; this.redis = redis; this.subredditName = subredditName;
  }
  /** 멱등: 이 일차 글이 이미 있으면(저장 실패 뒤 재호출) 새로 올리지 않고 그 id를 돌려준다. */
  async publish(day: number, ruleText: string): Promise<string> {
    const existing = await this.redis.get(keyPost(day));
    if (existing) return existing;
    const post = await this.reddit.submitCustomPost({
      subredditName: this.subredditName,
      title: `Rule Court, Day ${day}: ${ruleText}`,
      splash: { appDisplayName: 'Rule Court' },
    });
    await this.redis.set(keyDay(post.id), String(day));
    await this.redis.set(keyPost(day), post.id);
    return post.id;
  }
}
