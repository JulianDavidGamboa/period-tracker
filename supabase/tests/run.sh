#!/usr/bin/env bash
# Prueba las migraciones y las políticas RLS en un Postgres desechable (necesita Docker).
set -euo pipefail
cd "$(dirname "$0")/.."

name="luna-rls-$$"
docker run --rm -d --name "$name" -e POSTGRES_PASSWORD=test postgres:17-alpine >/dev/null
trap 'docker stop "$name" >/dev/null' EXIT

# El arranque inicial reinicia el servidor: se espera a que acepte conexiones por TCP.
for _ in $(seq 60); do
  docker exec "$name" pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1 && break
  sleep 1
done

cat tests/stub.sql migrations/*.sql tests/rls.sql |
  docker exec -i "$name" psql -h 127.0.0.1 -U postgres -v ON_ERROR_STOP=1 -q -o /dev/null
