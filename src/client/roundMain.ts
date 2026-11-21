import { castVote, newRound, showCandidates, startRound, type Round } from '../application/round.ts';
import { initialState, advance, type Comment, type State } from '../domain/rules.ts';
import { renderBody } from './roundView.ts';

declare const RC_DATA: { comments: Record<string, Comment[]>; lifespan: number; day: number };

/** 브라우저 진입: 그날 전날까지의 모의 진행(순수 advance) 뒤 한 판을 시작한다. 네트워크·계정 없음. */
export function stateBefore(day: number): State {
  let s = initialState();
  for (let d = 1; d < day; d++) s = advance(s, RC_DATA.comments[String(d)] ?? [], RC_DATA.lifespan);
  return s;
}

let round: Round = newRound(stateBefore(RC_DATA.day), RC_DATA.comments[String(RC_DATA.day)] ?? []);
const root = document.getElementById('app')!;

function paint(): void {
  root.innerHTML = renderBody(round);
  const on = (sel: string, fn: (el: HTMLElement) => void): void => root.querySelectorAll<HTMLElement>(sel).forEach((el) => el.addEventListener('click', () => fn(el)));
  on('#start', () => { round = startRound(round, Date.now()); paint(); });
  on('#next', () => { round = showCandidates(round); paint(); });
  on('[data-vote]', (el) => { round = castVote(round, el.dataset.vote!, Date.now()); paint(); });
}
paint();
