
from datetime import date

import pytest

from app.utils.date_validation import (
    format_ddmmyyyy,
    parse_ddmmyyyy,
)


@pytest.mark.parametrize(
    "input_date, expected",
    [
        ("01-12-2026", date(2026, 12, 1)),
        ("09-12-2026", date(2026, 12, 9)),
        ("29-02-2024", date(2024, 2, 29)),
    ],
)
def test_valid_dates(input_date, expected):
    assert parse_ddmmyyyy(
        input_date,
        today=date(2026, 12, 9),
    ) == expected

    assert format_ddmmyyyy(expected) == input_date


@pytest.mark.parametrize(
    "bad",
    [
        "2026-12-01",
        "1-12-2026",
        "31-02-2026",
        "00-12-2026",
        "01-13-2026",
        "abc",
        20261201,
        True,
        date(2026, 12, 1),
        "01-01-0000",
        "01-12-2026 ",
        "०१-१२-२०२६",
    ],
)
def test_reject_malformed_or_nonstring(bad):
    with pytest.raises(ValueError, match="DD-MM-YYYY"):
        parse_ddmmyyyy(
            bad,
            today=date(2026, 12, 9),
        )


def test_future_date_rejected():
    with pytest.raises(ValueError, match="Future dates"):
        parse_ddmmyyyy(
            "10-12-2026",
            today=date(2026, 12, 9),
        )


def test_optional_empty_date():
    assert parse_ddmmyyyy(None) is None
    assert parse_ddmmyyyy("") is None
    assert format_ddmmyyyy(None) is None
