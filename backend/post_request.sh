#!/usr/bin/env bash
# Exemplo de requisição autenticada. A chave vem de uma variável de ambiente
# (NÃO commitar chaves). Uso:  ZUMBI_API_KEY=<sua-chave> ./post_request.sh
: "${ZUMBI_API_KEY:?defina ZUMBI_API_KEY}"
: "${ZUMBI_API_BASE_URL:=http://localhost:8090}"

curl -X POST \
    -H "X-Api-Key: ${ZUMBI_API_KEY}" \
    -H 'Content-Type: application/json' \
    -d '{"query": {"people":["Marielle Franco"],"cities":["Rio de Janeiro"]}}' \
    "${ZUMBI_API_BASE_URL}/api/v1/articles/"
