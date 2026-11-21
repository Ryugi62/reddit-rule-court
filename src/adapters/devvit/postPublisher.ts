import type { PostPublisher } from '../../application/ports.ts';
import { keyPost } from './keys.ts';
import type { RedditLike, RedisLike } from './types.ts';

export class DevvitPostPublisher implements PostPublisher {
  private reddit: RedditLike;
  private redis: RedisLike;
  private subredditName: string;
  constructor(reddit: RedditLike, redis: RedisLike, subredditName: string) {
    this.reddit = reddit; this.redis = redis; this.subredditName = subredditName;
  }
  async publish(day: number, ruleText: string): Promise<string> {
    const post = await this.reddit.submitCustomPost({
      subredditName: this.subredditName,
      title: `[${day}일차] 오늘의 룰: ${ruleText}`,
      splash: { appDisplayName: 'rule-court' },
    });
    await this.redis.set(keyPost(day), post.id);
    return post.id;
  }
}
