import type { Comment, State } from '../domain/rules.ts';

/** Devvit 대응: CommentSource=reddit.getComments, StateStore=redis, PostPublisher=reddit.submitCustomPost. */
export interface CommentSource { commentsForDay(day: number): Promise<Comment[]> }
export interface StateStore { load(): Promise<State>; save(s: State): Promise<void> }
export interface PostPublisher { publish(day: number, ruleText: string): Promise<string> }
