"""순수 도메인: 룰·판례·일몰·회차 진행. 표준 라이브러리 중 dataclasses·re만 쓴다."""
import re
from dataclasses import dataclass, field, replace
from typing import List, Optional, Tuple

MAX_LEN = 80
MIN_SCORE = 1
DEFAULT_LIFESPAN = 5
SEED_RULE_TEXT = "오늘은 제한 시간이 평소보다 짧다"
BANNED_WORDS = ("씨발", "병신", "fuck", "shit", "nsfw")
_URL = re.compile(r"(https?://|www\.)", re.I)


@dataclass(frozen=True)
class Comment:
    id: str
    author: str
    body: str
    score: int
    seq: int  # 작성 순서(작을수록 먼저)
    removed: bool = False


@dataclass(frozen=True)
class Rule:
    id: str
    text: str
    adopted_day: int
    lifespan_days: int
    author: str = ""
    score: int = 0

    @property
    def expires_day(self) -> int:
        return self.adopted_day + self.lifespan_days


@dataclass(frozen=True)
class Precedent:
    rule_id: str
    expired_day: int
    line: str


@dataclass(frozen=True)
class Ledger:
    rules_adopted: int = 0
    precedents: int = 0
    days_without_adoption: int = 0
    comments_seen: int = 0


@dataclass(frozen=True)
class State:
    day: int = 0  # 마지막으로 끝난 회차(0 = 시작 전)
    active: Tuple[Rule, ...] = ()
    precedents: Tuple[Precedent, ...] = ()
    ledger: Ledger = field(default_factory=Ledger)


def normalize(text: str) -> str:
    return " ".join(text.split())


def is_banned(comment: Comment) -> bool:
    t = normalize(comment.body)
    if comment.removed or not t or len(t) > MAX_LEN:
        return True
    if _URL.search(t):
        return True
    low = t.lower()
    return any(w in low for w in BANNED_WORDS)


def eligible(comment: Comment, active: Tuple[Rule, ...]) -> bool:
    if is_banned(comment) or comment.score < MIN_SCORE:
        return False
    t = normalize(comment.body)
    return all(normalize(r.text) != t for r in active)


def pick_winner(comments: List[Comment], active: Tuple[Rule, ...] = ()) -> Optional[Comment]:
    """점수 최고 → 동점이면 먼저 쓴 것(seq) → id 사전순."""
    pool = [c for c in comments if eligible(c, active)]
    if not pool:
        return None
    return sorted(pool, key=lambda c: (-c.score, c.seq, c.id))[0]


def precedent_line(rule: Rule, expired_day: int) -> str:
    return "「%s」 %d일 시행, %d일차 만료" % (normalize(rule.text), rule.lifespan_days, expired_day)


def sunset(state_active: Tuple[Rule, ...], day: int):
    """day일차에 만료되는 룰을 분리. 반환 (남은 룰, 새 판례)."""
    keep, gone = [], []
    for r in state_active:
        (gone if r.expires_day <= day else keep).append(r)
    return tuple(keep), tuple(Precedent(r.id, day, precedent_line(r, day)) for r in gone)


def todays_rule_text(state: State) -> str:
    if not state.active:
        return SEED_RULE_TEXT
    newest = sorted(state.active, key=lambda r: (-r.adopted_day, r.id))[0]
    return normalize(newest.text)


def advance(state: State, comments: List[Comment], lifespan_days: int = DEFAULT_LIFESPAN) -> State:
    """한 회차 진행: day+1 → 일몰 → 어제 댓글에서 다음 룰 채택 → 축적 갱신."""
    day = state.day + 1
    active, newly = sunset(state.active, day)
    winner = pick_winner(comments, active)
    ledger = state.ledger
    seen = ledger.comments_seen + len(comments)
    if winner is None:
        ledger = replace(ledger, days_without_adoption=ledger.days_without_adoption + 1)
    else:
        rule = Rule("r%d" % (ledger.rules_adopted + 1), normalize(winner.body), day,
                    lifespan_days, winner.author, winner.score)
        active = active + (rule,)
        ledger = replace(ledger, rules_adopted=ledger.rules_adopted + 1)
    ledger = replace(ledger, precedents=ledger.precedents + len(newly), comments_seen=seen)
    return State(day, active, state.precedents + newly, ledger)


def end_card(state: State) -> str:
    L = state.ledger
    return ("%d일 동안 룰 %d개가 댓글에서 태어났고, %d개는 수명이 다해 판례가 됐습니다. "
            "댓글 %d개를 읽었고 새 룰이 없던 날은 %d일입니다. 오늘의 룰: 「%s」"
            % (state.day, L.rules_adopted, L.precedents, L.comments_seen,
               L.days_without_adoption, todays_rule_text(state)))
