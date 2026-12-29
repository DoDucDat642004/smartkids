#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# Publish a random loopback port and discard the replica set on exit.
cid=$(docker run --rm -d -p 127.0.0.1::27017 mongo:7 --replSet rs0 --bind_ip_all)
trap 'docker stop -t 1 "$cid" >/dev/null || true' EXIT
port=$(docker port "$cid" 27017/tcp | cut -d: -f2)

mongo() {
  docker exec "$cid" mongosh --quiet --eval "$1"
}

wait_for() {
  for attempt in {1..30}; do
    if mongo "$1" >/dev/null 2>&1; then return 0; fi
    sleep 1
  done
  docker logs --tail 20 "$cid" >&2
  exit 1
}

wait_for 'quit(db.adminCommand({ping:1}).ok ? 0 : 1)'
mongo 'quit(rs.initiate({_id:"rs0",members:[{_id:0,host:"localhost:27017"}]}).ok ? 0 : 1)'
wait_for 'quit(db.hello().isWritablePrimary ? 0 : 1)'
node -r ts-node/register/transpile-only -r tsconfig-paths/register test/mongo-integration.cjs "$port"
