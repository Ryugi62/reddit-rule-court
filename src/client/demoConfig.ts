import { VOTE_BONUS } from '../application/round.ts';

/** 데모 모드 설정 한 곳. 실제 레딧 연결 전까지 값은 여기서만 바꾼다. */
export const DEMO_CONFIG = { day: 9, voteBonus: VOTE_BONUS } as const;

/** 합성 댓글 끝의 ` (일차-번호)` 꼬리표를 화면용으로 뗀다. 괄호가 끝이 아니거나 숫자 꼴이 아니면 그대로. */
export function stripSyntheticTag(body: string): string {
  return body.replace(/\s*\(\d+-\d+\)\s*$/, '');
}
