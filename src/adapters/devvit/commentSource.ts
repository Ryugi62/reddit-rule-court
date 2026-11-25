import type { CommentSource } from '../../application/ports.ts';
import type { Comment } from '../../domain/rules.ts';
import { keyPost } from './keys.ts';
import type { RedditLike, RedisLike } from './types.ts';

export const COMMENT_LIMIT = 100;

/** day회차에 읽을 댓글 = (day-1)일차에 올린 글의 댓글. 글이 없으면(1일차) 빈 목록. */
export class DevvitCommentSource implements CommentSource {
  private reddit: RedditLike;
  private redis: RedisLike;
  constructor(reddit: RedditLike, redis: RedisLike) { this.reddit = reddit; this.redis = redis; }

  async commentsForDay(day: number): Promise<Comment[]> {
    const postId = await this.redis.get(keyPost(day - 1));
    return postId ? this.commentsOfPost(postId) : [];
  }

  async commentsOfPost(postId: string): Promise<Comment[]> {
    const list = await this.reddit
      .getComments({ postId: postId as `t3_${string}`, sort: 'top', limit: COMMENT_LIMIT, pageSize: COMMENT_LIMIT })
      .all();
    // seq = 작성 시각 오름차순 순번(같은 시각이면 id 순) — 동점 판정용
    const order = [...list].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || (a.id < b.id ? -1 : 1));
    const seq = new Map(order.map((c, i) => [c.id, i]));
    // 작성자 이름은 읽지 않는다(Devvit Rules 계정 삭제 의무 — 저장소에 남길 이름 자체를 받지 않음).
    return list.map((c) => ({ id: c.id, author: '', body: c.body, score: c.score, seq: seq.get(c.id)!, removed: c.removed }));
  }
}
