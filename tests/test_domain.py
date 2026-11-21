from domain import rules as R
from domain.rules import Comment, Rule, State


def C(id, body, score, seq=0, removed=False):
    return Comment(id, "u", body, score, seq, removed)


def test_highest_score_wins():
    w = R.pick_winner([C("a", "가", 5), C("b", "나", 9), C("c", "다", 3)])
    assert w.id == "b"


def test_tie_earlier_seq_wins():
    assert R.pick_winner([C("a", "가", 9, 2), C("b", "나", 9, 1)]).id == "b"


def test_tie_same_seq_id_order():
    assert R.pick_winner([C("b", "가", 9, 1), C("a", "나", 9, 1)]).id == "a"


def test_url_banned_skipped():
    w = R.pick_winner([C("a", "http://x.y", 99), C("b", "정상", 2)])
    assert w.id == "b"


def test_banned_word_skipped():
    assert R.pick_winner([C("a", "NSFW 룰", 50), C("b", "정상", 1)]).id == "b"


def test_too_long_banned():
    assert R.is_banned(C("a", "가" * 81, 5))
    assert not R.is_banned(C("a", "가" * 80, 5))


def test_empty_and_removed_banned():
    assert R.is_banned(C("a", "   ", 5))
    assert R.is_banned(C("a", "ok", 5, removed=True))


def test_score_below_min_ineligible():
    assert R.pick_winner([C("a", "가", 0), C("b", "나", -3)]) is None


def test_no_comments_no_winner():
    assert R.pick_winner([]) is None


def test_duplicate_of_active_rule_skipped():
    active = (Rule("r1", "거꾸로  한다", 1, 5),)
    w = R.pick_winner([C("a", "거꾸로 한다", 50), C("b", "다른 룰", 2)], active)
    assert w.id == "b"


def test_expires_day():
    assert Rule("r1", "x", 1, 3).expires_day == 4


def test_sunset_boundary_not_yet():
    keep, gone = R.sunset((Rule("r1", "x", 1, 3),), 3)
    assert len(keep) == 1 and gone == ()


def test_sunset_on_expiry_day_makes_precedent():
    keep, gone = R.sunset((Rule("r1", "x", 1, 3),), 4)
    assert keep == () and gone[0].line == "「x」 3일 시행, 4일차 만료"


def test_advance_adopts_and_counts():
    s = R.advance(State(), [C("a", "룰A", 5)], 3)
    assert s.day == 1 and s.active[0].text == "룰A" and s.ledger.rules_adopted == 1
    assert s.ledger.comments_seen == 1


def test_advance_no_adoption_counts_empty_day():
    s = R.advance(State(), [], 3)
    assert s.ledger.days_without_adoption == 1 and s.ledger.rules_adopted == 0
    assert R.todays_rule_text(s) == R.SEED_RULE_TEXT


def test_rule_lifecycle_three_day_lifespan():
    s = R.advance(State(), [C("a", "룰A", 5)], 3)  # 1일차 채택
    for _ in range(2):
        s = R.advance(s, [], 3)  # 2,3일차: 아직 시행
    assert len(s.active) == 1 and s.ledger.precedents == 0
    s = R.advance(s, [], 3)  # 4일차 만료
    assert s.active == () and s.ledger.precedents == 1
    assert s.precedents[0].line.endswith("4일차 만료")


def test_todays_rule_is_newest_adopted():
    s = R.advance(State(), [C("a", "룰A", 5)], 9)
    s = R.advance(s, [C("b", "룰B", 5)], 9)
    assert R.todays_rule_text(s) == "룰B"


def test_end_card_numbers():
    s = R.advance(State(), [C("a", "룰A", 5)], 1)
    s = R.advance(s, [], 1)
    card = R.end_card(s)
    assert "2일 동안 룰 1개" in card and "1개는 수명이 다해 판례" in card and "1일입니다" in card


def test_advance_is_pure():
    s0 = State()
    R.advance(s0, [C("a", "룰A", 5)], 3)
    assert s0.day == 0 and s0.active == ()


def test_whitespace_normalized_in_rule():
    s = R.advance(State(), [C("a", "  룰   A ", 5)], 3)
    assert s.active[0].text == "룰 A"
