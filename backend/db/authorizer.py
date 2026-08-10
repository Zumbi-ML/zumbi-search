from constants import API_KEY_SIZE
from db.base_service import BaseService
from db.credentials import get_session
from db.tables.tb_definitions import TableUsers
from hasher import hash_api_key
from random import randint

class Authorizer(BaseService):
    """
    Handles authorization issues in the database
    """
    # Static method
    def create_api_key(n=API_KEY_SIZE):
        """
        Creates an API key_size
        Args:
            n: API key size. Defaults to constants.API_KEY_SIZE
        """
        QUOTE, DOUBLE_QUOTE, APOSTROPHE = 34, 39, 96
        exceptions = [QUOTE, DOUBLE_QUOTE, APOSTROPHE]

        ini, end = 33, 126 # ASCII Codes
        key = ""
        key_size = 0
        while (key_size < n):
            num = randint(ini, end + 1)
            if (num in exceptions):
                continue
            key += chr(num)
            key_size += 1
        return key

    def is_api_key_valid(self, api_key):
        """
        Checks whether an API key is valid (compara o hash da chave recebida
        com o hash armazenado em tb_users).
        Args:
            api_key: the API key to be validated
        """
        if not api_key:
            return False
        hashed = hash_api_key(api_key)
        result = self._session.query(TableUsers)                             \
                                    .filter(TableUsers.api_key == hashed)    \
                                        .scalar()
        return result is not None
