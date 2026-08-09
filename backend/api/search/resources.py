# encoding: utf-8
from flask_restx import Namespace, Resource, reqparse
from db.search_service import SearchService

parser = reqparse.RequestParser()
parser.add_argument("q", type=str, required=True, help="termo de busca")
parser.add_argument("limit", type=int, default=20)
parser.add_argument("offset", type=int, default=0)

search = Namespace("Search", description="Busca textual de matérias (FULLTEXT)")


@search.route("/")
class SearchResource(Resource):
    @search.expect(parser)
    @search.response(200, "Success")
    def get(self):
        """
        Busca matérias por texto livre (título + conteúdo), com ranking por
        relevância, paginação, trecho (snippet) e entidades reconhecidas.
        """
        args = parser.parse_args()
        with SearchService() as svc:
            return svc.search(args["q"], args["limit"], args["offset"])
