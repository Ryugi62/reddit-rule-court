// 순수 도메인: 법안 문법 · 판정 · 사건 묶음. import 없음.
export const COLORS = ['red', 'blue', 'green', 'yellow'] as const;
export const SHAPES = ['circle', 'square', 'triangle', 'star'] as const;
export const PARITIES = ['even', 'odd'] as const;
export type Color = (typeof COLORS)[number];
export type Shape = (typeof SHAPES)[number];
export type Parity = (typeof PARITIES)[number];
export type Verdict = 'ban' | 'allow';
export interface Bill { verdict: Verdict; parity?: Parity; color?: Color; shape?: Shape }
export interface Exhibit { color: Color; shape: Shape; number: number }
export const SEED_LAW = 'Ban red';
export const DOCKET_SIZE = 12;

/** 요일 난이도: 회차 주(7일) 안 날짜별 최소 법 수. 커뮤니티 법이 모자라면 집 법이 채운다. */
export const HOUSE_CURVE = [1, 2, 2, 3, 3, 4, 4] as const;
/** 집 법 사슬(채택 순서 = 일반 금지 → 예외 허용). 주마다 다음 사슬. */
const HOUSE_CHAINS: readonly (readonly string[])[] = [
  [SEED_LAW, 'Allow red stars', 'Ban odd squares', 'Allow odd blue squares'],
  ['Ban circles', 'Allow even circles', 'Ban yellow', 'Allow yellow stars'],
  ['Ban odd', 'Allow odd green', 'Ban blue triangles', 'Allow even blue'],
];

/** 이 날 채울 집 법(새 법이 앞). community = 시행 중 커뮤니티 법 문장. */
export function houseLaws(day: number, community: string[]): string[] {
  const i = (day - 1) % 7, week = Math.floor((day - 1) / 7);
  const need = HOUSE_CURVE[i] - community.length;
  if (need <= 0) return [];
  const taken = new Set(community);
  return HOUSE_CHAINS[week % HOUSE_CHAINS.length].filter((t) => !taken.has(t)).slice(0, need).reverse();
}

const RE = /^(ban|allow)(?: (even|odd))?(?: (red|blue|green|yellow))?(?: (circle|square|triangle|star)s?)?[.!]?$/;

export function parseBill(text: string): Bill | null {
  const m = RE.exec(text.trim().toLowerCase().split(/\s+/).join(' '));
  if (!m || (!m[2] && !m[3] && !m[4])) return null;
  const b: Bill = { verdict: m[1] as Verdict };
  if (m[2]) b.parity = m[2] as Parity;
  if (m[3]) b.color = m[3] as Color;
  if (m[4]) b.shape = m[4] as Shape;
  return b;
}

export const billText = (b: Bill): string =>
  [b.verdict === 'ban' ? 'Ban' : 'Allow', b.parity, b.color, b.shape && `${b.shape}s`].filter(Boolean).join(' ');

/** 문법에 맞으면 표준 문장, 아니면 null. 같은 뜻의 법안은 같은 문장이 된다. */
export function canonicalBill(text: string): string | null {
  const b = parseBill(text);
  return b && billText(b);
}

export const matches = (b: Bill, e: Exhibit): boolean =>
  (!b.color || b.color === e.color) && (!b.shape || b.shape === e.shape)
  && (!b.parity || (b.parity === 'even') === (e.number % 2 === 0));

/** laws는 새 법이 앞. 처음 맞는 법이 가른다. 없으면 allow(law null). */
export function judge(laws: string[], e: Exhibit): { verdict: Verdict; law: string | null } {
  for (const text of laws) {
    const b = parseBill(text);
    if (b && matches(b, e)) return { verdict: b.verdict, law: text };
  }
  return { verdict: 'allow', law: null };
}

/** 시드 난수(mulberry32): 같은 일차 → 모두 같은 사건 묶음. */
function rng(seed: number): () => number {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle<T>(xs: T[], r: () => number): T[] {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

export function docket(day: number, laws: string[], size: number = DOCKET_SIZE): Exhibit[] {
  const r = rng(day + 1);
  const all: Exhibit[] = [];
  for (const color of COLORS) for (const shape of SHAPES) for (let number = 1; number <= 9; number++) all.push({ color, shape, number });
  const deck = shuffle(all, r);
  // allow 쪽은 법이 실제로 다투는 증거물(어떤 ban에 걸렸다가 새 allow로 풀린 것)을 먼저 넣는다.
  const isBan = (e: Exhibit): boolean => judge(laws, e).verdict === 'ban';
  // 다툼 = 새 allow 법이 가르고, 그보다 오래된 ban 법도 맞는 증거물(「newer wins」가 보이는 판).
  const contested = (e: Exhibit): boolean => {
    const j = judge(laws, e);
    if (j.verdict !== 'allow' || j.law === null) return false;
    return laws.slice(laws.indexOf(j.law) + 1).some((t) => { const b = parseBill(t); return !!b && b.verdict === 'ban' && matches(b, e); });
  };
  const bans = deck.filter(isBan);
  const free = deck.filter((e) => !isBan(e));
  const allows = [...free.filter(contested).slice(0, 3), ...free.filter((e) => !contested(e))];
  const half = Math.floor(size / 2);
  let picked = [...bans.slice(0, half), ...allows.slice(0, size - Math.min(half, bans.length))];
  if (picked.length < size) picked = [...bans.slice(0, size - allows.length), ...allows];
  return shuffle(picked, r);
}
