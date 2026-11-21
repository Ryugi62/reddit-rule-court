export const KEY_STATE = 'rc:state';
export const keyPost = (day: number): string => `rc:post:${day}`;
export const keyCount = (postId: string): string => `rc:count:${postId}`;
