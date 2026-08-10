from unittest.mock import MagicMock
from db.base_service import BaseService


def test_commit_and_close_on_success():
    s = MagicMock()
    with BaseService(session=s, close_on_exit=True):
        pass
    s.commit.assert_called_once()
    s.rollback.assert_not_called()
    s.close.assert_called_once()


def test_rollback_and_close_on_exception():
    s = MagicMock()
    try:
        with BaseService(session=s, close_on_exit=True):
            raise ValueError("boom")
    except ValueError:
        pass
    s.rollback.assert_called_once()
    s.commit.assert_not_called()
    s.close.assert_called_once()  # fecha mesmo em erro


def test_no_commit_no_close_when_disabled():
    s = MagicMock()
    with BaseService(session=s, commit_on_exit=False, close_on_exit=False):
        pass
    s.commit.assert_not_called()
    s.close.assert_not_called()
