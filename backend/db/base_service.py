from db.credentials import get_session
from sqlalchemy.exc import IntegrityError

class BaseService(object):
    """
    A Base class for all services. Automatically handles session creation,
    the commiting and closing the connections.
    """
    def __init__(self, session=None, commit_on_exit=True, close_on_exit=True):
        """
        Constructor
        """
        self._session = get_session() if (not session) else session
        self._commit_on_exit = commit_on_exit
        self._close_on_exit = close_on_exit

    def __enter__(self):
        """
        On enter
        """
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        """
        On exit: rollback em erro, commit só no caminho feliz, fecha sempre.
        """
        try:
            if self._session is None:
                return
            if exc_type is not None:
                self._session.rollback()
            elif self._commit_on_exit:
                self._session.commit()
        finally:
            if self._session is not None and self._close_on_exit:
                self._session.close()
