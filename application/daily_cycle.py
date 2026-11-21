from typing import List

from application.ports import CommentSource, StateStore
from domain import rules
from domain.rules import State


def run_turn(source: CommentSource, store: StateStore,
             lifespan_days: int = rules.DEFAULT_LIFESPAN) -> State:
    """scheduler가 하루 한 번 부르는 진입점. 어제 글의 댓글을 읽어 상태를 한 칸 진행한다."""
    state = store.load()
    comments = source.comments_for_day(state.day + 1)
    new_state = rules.advance(state, comments, lifespan_days)
    store.save(new_state)
    return new_state


def run_days(source: CommentSource, store: StateStore, days: int,
             lifespan_days: int = rules.DEFAULT_LIFESPAN) -> List[State]:
    return [run_turn(source, store, lifespan_days) for _ in range(days)]
