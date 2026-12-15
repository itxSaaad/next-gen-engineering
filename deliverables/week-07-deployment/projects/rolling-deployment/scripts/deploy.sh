#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
version=${1:-}
case "$version" in
  ''|*[!a-z0-9.-]*) echo "Provide a lowercase image tag using letters, digits, dots or hyphens." >&2; exit 1 ;;
esac
control=$(docker info --format '{{.Swarm.ControlAvailable}}')
if [ "$control" != "true" ]; then
  echo "A running single-node Swarm manager is required." >&2
  exit 1
fi
nodes=$(docker node ls -q | wc -l | tr -d ' ')
if [ "$nodes" != "1" ]; then
  echo "This local-image example supports one Swarm node only." >&2
  exit 1
fi
npm test
export APP_IMAGE="rolling-report:$version"
docker build --build-arg "APP_VERSION=$version" -t "$APP_IMAGE" .
docker stack deploy --resolve-image never -c stack.yml rolling-report

attempt=0
while [ "$attempt" -lt 90 ]; do
  state=$(docker service inspect rolling-report_app --format '{{if .UpdateStatus}}{{.UpdateStatus.State}}{{end}}' 2>/dev/null || true)
  case "$state" in
    paused|rollback_started|rollback_paused|rollback_completed)
      echo "Update did not complete successfully: $state" >&2
      exit 1 ;;
  esac
  replicas=$(docker service ls --filter name=rolling-report_app --format '{{.Replicas}}')
  if [ "$replicas" = "3/3" ] && { [ -z "$state" ] || [ "$state" = "completed" ]; }; then
    if EXPECTED_VERSION="$version" node scripts/check-release.js; then
      echo "Release $version is serving through the proxy."
      exit 0
    fi
  fi
  attempt=$((attempt + 1))
  sleep 2
done
echo "Release verification timed out. Inspect service tasks before retrying." >&2
exit 1

