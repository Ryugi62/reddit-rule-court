import { floor, lawsInForce, onlyBills, type Today } from '../application/bills.ts';
import { advance, initialState, type Comment, type State } from '../domain/rules.ts';

/** 서버 없이 열었을 때의 연습 법정. 합성 법안이며 화면에 "Practice court"라고 밝힌다. */
const BILLS: Array<Array<[string, number]>> = [
  [['Ban red', 12], ['Ban stars', 7]], [['Allow red stars', 15], ['Ban odd', 9]], [['Ban even triangles', 11], ['Ban green', 10]],
  [['Ban blue squares', 14], ['Allow red', 8]], [['Allow even blue squares', 9], ['Ban yellow', 5]], [['Ban yellow circles', 18], ['Ban odd stars', 13]],
];
const FLOOR: Array<[string, number]> = [['Ban odd stars', 14], ['Allow yellow', 12], ['Ban green squares', 6]];
const toComments = (xs: Array<[string, number]>): Comment[] =>
  xs.map(([body, score], seq) => ({ id: `${body}`, author: 'sample', body, score, seq, removed: false }));

export function practice(): Today {
  let s: State = initialState();
  for (const b of BILLS) s = advance(s, onlyBills(toComments(b)));
  return { day: s.day, open: true, laws: lawsInForce(s), floor: floor(s, toComments(FLOOR)), adopted: s.ledger.rulesAdopted,
    retired: s.ledger.precedents, plays: 0, demo: true };
}
