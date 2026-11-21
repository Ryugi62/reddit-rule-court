import type { StateStore } from '../../application/ports.ts';
import { initialState, type State } from '../../domain/rules.ts';
import { KEY_STATE } from './keys.ts';
import type { RedisLike } from './types.ts';

export class RedisStateStore implements StateStore {
  private redis: RedisLike;
  constructor(redis: RedisLike) { this.redis = redis; }
  async load(): Promise<State> {
    const raw = await this.redis.get(KEY_STATE);
    return raw === undefined || raw === null ? initialState() : (JSON.parse(raw) as State); // 깨진 JSON은 그대로 던진다
  }
  async save(s: State): Promise<void> { await this.redis.set(KEY_STATE, JSON.stringify(s)); }
}
