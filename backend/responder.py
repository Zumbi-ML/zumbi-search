# -*- coding: UTF-8 -*-

from zmb_codes import StatusCode

# Helper functions
# ==============================================================================

def json_response(status_code, data=None, message=None):
    """
    Build a JSON response
    """
    if data is None:
        data = []
    if (not message):
        message = StatusCode.find_msg_by_code(status_code)
    return {"data": data, "message": message, "status_code": status_code}


def error_body(status, message):
    """
    Envelope de erro consistente para toda a API: {"error": {status, message}}.
    Não inclui detalhes internos/segredos.
    """
    return {"error": {"status": status, "message": message}}
