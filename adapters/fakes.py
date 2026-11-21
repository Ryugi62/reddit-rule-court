"""가짜 구현(레딧 계정 없이 로컬). 결정적 난수만 사용."""
import random
from typing import Dict, List

from domain.rules import Comment, State


class FakeCommentSource:
    def __init__(self, by_day: Dict[int, List[Comment]]):
        self._by_day = by_day

    def comments_for_day(self, day: int) -> List[Comment]:
        return list(self._by_day.get(day, []))


class InMemoryStateStore:
    def __init__(self):
        self._state = State()
        self.saves = 0

    def load(self) -> State:
        return self._state

    def save(self, state: State) -> None:
        self._state = state
        self.saves += 1


_PHRASES = ["거꾸로 입력한다", "한 손으로만 한다", "눈 감고 첫 줄을 맞춘다", "점수는 절반만 센다",
            "실수하면 처음부터", "30초 안에 끝낸다", "왼쪽부터만 누른다", "이모지 없이 답한다",
            "소리 없이 한다", "시작 전에 구호를 외친다", "틀린 칸은 두 번 센다", "마지막 줄부터 푼다"]


def synthetic_comments(days: int, seed: int = 7, per_day: int = 6) -> Dict[int, List[Comment]]:
    """각 날 댓글 per_day개. 3일에 한 번 금칙(URL) 최고점 댓글, 7·13일은 댓글 0개, 5일은 전부 동점."""
    rng = random.Random(seed)
    out: Dict[int, List[Comment]] = {}
    for d in range(1, days + 1):
        if d in (7, 13):
            out[d] = []
            continue
        cs = []
        for i in range(per_day):
            text = "%s (%d-%d)" % (rng.choice(_PHRASES), d, i) if rng.random() < 0.8 else rng.choice(_PHRASES)
            score = 4 if d == 5 else rng.randint(0, 30)
            cs.append(Comment("c%d_%d" % (d, i), "user%d" % rng.randint(1, 40), text, score, i))
        if d % 3 == 0:
            cs.append(Comment("c%d_spam" % d, "bot", "무료 쿠폰 https://x.example", 99, per_day))
        out[d] = cs
    return out
