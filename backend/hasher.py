# -*- coding: UTF-8 -*-

import hashlib

def hash_url(url):
    encoded = url.encode('utf-8')
    return hashlib.md5(encoded).hexdigest()

def hash_api_key(api_key):
    """
    Hash (SHA-256, hex) de uma API key. Só o hash é armazenado em tb_users;
    a chave em claro nunca é persistida.
    """
    return hashlib.sha256(api_key.encode('utf-8')).hexdigest()
