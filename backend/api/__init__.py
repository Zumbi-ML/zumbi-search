# encoding: utf-8
"""
Flask-RESTx API registration module
======================================
"""

from flask import Flask, Blueprint, request, jsonify
from flask_restx import Api
from werkzeug.exceptions import HTTPException
from .articles.resources import article as articles_ns
from .users.resources import user as users_ns
from .stats.resources import stats as stats_ns
from .search.resources import search as search_ns
from db.authorizer import Authorizer
from responder import error_body
from markdown import markdown

app = Flask(__name__)
blueprint = Blueprint('api', __name__)
app.register_blueprint(blueprint)

api_desc = \
"""
This is the Zumbi API
"""

api = Api(app, title="Zumbi API", version='1.0', description=api_desc, prefix='/api/v1')
api.add_namespace(articles_ns, path='/articles')
api.add_namespace(users_ns, path='/users')
api.add_namespace(stats_ns, path='/stats')
api.add_namespace(search_ns, path='/search')

# Caminhos públicos: índice (README) e documentação do Swagger.
_OPEN_PATHS = {"/", "/api/v1", "/api/v1/", "/api/v1/swagger.json"}

def _is_open(path):
    return path in _OPEN_PATHS or path.startswith("/swaggerui")

@app.before_request
def require_api_key():
    """
    Exige uma X-Api-Key válida (contra tb_users) em todos os endpoints de dados.
    """
    if request.method == "OPTIONS":
        return None
    if _is_open(request.path):
        return None
    api_key = request.headers.get("X-Api-Key")
    if not api_key:
        return jsonify(error_body(401, "X-Api-Key ausente")), 401
    with Authorizer() as authorizer:
        if not authorizer.is_api_key_valid(api_key):
            return jsonify(error_body(401, "X-Api-Key inválida")), 401
    return None


# Erros com envelope consistente {"error": {status, message}}, sem vazar internals.
@app.errorhandler(HTTPException)
def _handle_http_exception(exc):
    return jsonify(error_body(exc.code, exc.name)), exc.code

@app.errorhandler(Exception)
def _handle_unexpected(exc):
    return jsonify(error_body(500, "Erro interno")), 500

@api.errorhandler(Exception)
def _handle_api_error(exc):
    code = getattr(exc, "code", 500) or 500
    return error_body(code, getattr(exc, "description", None) or "Erro interno"), code


@app.route("/", methods=["GET", "POST"])
def index():
    """
    Presents the Zumbi API README.md
    """
    with open('README.md', 'r') as f:
        return markdown(f.read())
