// Devvit 클라이언트 효과 경계: 이 파일만 @devvit/web/client를 안다(브라우저 조건 전용 패키지).
// @ts-expect-error tsc는 browser 조건이 없어 서버용 panic 타입으로 풀린다 — esbuild(platform browser)는 실물을 묶는다.
import { navigateToPost } from '@devvit/web/client';

export function toPost(id: string): void { (navigateToPost as (p: string) => void)(id); }
