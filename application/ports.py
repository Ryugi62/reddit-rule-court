"""포트(인터페이스). Devvit 대응: CommentSource=reddit.getComments, StateStore=redis, Clock=scheduler."""
from typing import List, Protocol

from domain.rules import Comment, State


class CommentSource(Protocol):
    def comments_for_day(self, day: int) -> List[Comment]: ...


class StateStore(Protocol):
    def load(self) -> State: ...
    def save(self, state: State) -> None: ...
