from adapters.fakes import FakeCommentSource, InMemoryStateStore, synthetic_comments
from application.daily_cycle import run_days, run_turn
from domain.rules import Comment


def test_run_turn_saves_state():
    store = InMemoryStateStore()
    src = FakeCommentSource({1: [Comment("a", "u", "룰A", 3, 0)]})
    s = run_turn(src, store, 3)
    assert store.saves == 1 and store.load() is s and s.day == 1


def test_run_days_18():
    states = run_days(FakeCommentSource(synthetic_comments(18)), InMemoryStateStore(), 18, 5)
    assert len(states) == 18 and states[-1].day == 18


def test_simulation_deterministic():
    from infrastructure.simulate import render, simulate
    assert render(simulate()) == render(simulate())


def test_simulation_has_empty_days_and_precedents():
    from infrastructure.simulate import simulate
    last = simulate()[-1]
    assert last.ledger.days_without_adoption >= 2 and last.ledger.precedents >= 5
