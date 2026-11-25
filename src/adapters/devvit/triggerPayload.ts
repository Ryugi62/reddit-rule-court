import type { OnCommentDeleteRequest, OnCommentSubmitRequest, OnPostDeleteRequest } from '@devvit/web/shared';

/**
 * onCommentSubmit 본문 → 글 id·댓글 id. 모양은 @devvit/protos events.d.ts의 CommentSubmit
 * (comment?: CommentV2{id, postId}, post?: PostV2{id}) — 둘 다 선택 필드라 없으면 null(세지 않는다).
 * 접두(t3_)가 없는 id가 오면 붙인다(실제 접두 형식은 playtest 전 미실측).
 */
export function parseCommentSubmit(b: OnCommentSubmitRequest | null | undefined): { postId: string; commentId: string } | null {
  const raw = b?.post?.id || b?.comment?.postId;
  const commentId = b?.comment?.id;
  if (!raw || !commentId) return null;
  return { postId: raw.startsWith('t3_') ? raw : `t3_${raw}`, commentId };
}

const withPrefix = (p: string, id: string): string => (id.startsWith(p) ? id : `${p}${id}`);

/** onCommentDelete 본문(CommentDelete{commentId, postId}) → 접두 붙인 id. 댓글 id가 없으면 null. */
export function parseCommentDelete(b: OnCommentDeleteRequest | null | undefined): { commentId: string; postId: string } | null {
  if (!b?.commentId) return null;
  return { commentId: withPrefix('t1_', b.commentId), postId: b.postId ? withPrefix('t3_', b.postId) : '' };
}

/** onPostDelete 본문(PostDelete{postId}) → 접두 붙인 글 id. 없으면 null. */
export function parsePostDelete(b: OnPostDeleteRequest | null | undefined): { postId: string } | null {
  return b?.postId ? { postId: withPrefix('t3_', b.postId) } : null;
}
