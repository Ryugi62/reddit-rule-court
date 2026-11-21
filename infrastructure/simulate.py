"""18일 모의 진행. `python3 -m infrastructure.simulate [일수] [수명]`"""
import sys

from adapters.fakes import FakeCommentSource, InMemoryStateStore, synthetic_comments
from application.daily_cycle import run_days
from domain.rules import end_card, todays_rule_text


def simulate(days: int = 18, lifespan: int = 5, seed: int = 7):
    src = FakeCommentSource(synthetic_comments(days, seed))
    store = InMemoryStateStore()
    states = run_days(src, store, days, lifespan)
    return states


def render(states) -> str:
    lines = ["| 일차 | 시행 룰 수 | 누적 채택 | 누적 판례 | 오늘의 룰 |", "|---|---|---|---|---|"]
    for s in states:
        lines.append("| %d | %d | %d | %d | %s |" % (s.day, len(s.active), s.ledger.rules_adopted,
                                                  s.ledger.precedents, todays_rule_text(s)))
    last = states[-1]
    lines += ["", "종료 카드: " + end_card(last), "", "판례:"] + ["- " + p.line for p in last.precedents]
    return "\n".join(lines)


if __name__ == "__main__":
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 18
    life = int(sys.argv[2]) if len(sys.argv) > 2 else 5
    print(render(simulate(n, life)))
