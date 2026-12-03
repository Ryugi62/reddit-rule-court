export const keyDay = (postId: string): string => `rc:day:${postId}`;
export const keyPlays = (day: number): string => `rc:plays:${day}`;
export const keyCorrect = (day: number): string => `rc:correct:${day}`;
export const keyStreak = (userId: string): string => `rc:streak:${userId}`;
export const keyLaws = (day: number): string => `rc:laws:${day}`;
export const keyShare = (day: number, userId: string): string => `rc:share:${day}:${userId}`;
export const KEY_STATE = 'rc:state';
export const keyPost = (day: number): string => `rc:post:${day}`;
export const keyCount = (postId: string): string => `rc:count:${postId}`;
/** Devvit Web 0.15.4 설정 스키마에 계정 삭제 트리거가 없어, 사용자 id 키는 마지막 플레이 3일 뒤 스스로 사라진다(SPEC 단위 11). */
export const STREAK_TTL_SECONDS = 3 * 24 * 60 * 60;
