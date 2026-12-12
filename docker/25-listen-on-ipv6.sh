#!/bin/sh
# Also listen on IPv6 when the container has it.
#
# nginx's own 10-listen-on-ipv6-by-default.sh only patches the *packaged*
# default.conf, so it skips ours (rendered from default.conf.template by
# 20-envsubst-on-templates.sh). Without an IPv6 listener, rootless Podman 5
# (pasta networking) forwards a host connection to localhost:8080 - which
# curl and browsers try as ::1 first - to the container over IPv6, where
# nothing listens: the connection is reset instead of served.
#
# Runs after 20-envsubst (scripts run in name order). Mirrors the upstream
# check: no /proc/net/if_inet6 means no IPv6, so stay IPv4-only rather than
# make nginx fail to bind.
set -eu

conf=/etc/nginx/conf.d/default.conf
me=$(basename "$0")

if [ ! -f /proc/net/if_inet6 ]; then
  echo "$me: info: IPv6 not available, listening on IPv4 only"
  exit 0
fi
if [ ! -w "$conf" ]; then
  echo "$me: info: $conf is not writable, listening on IPv4 only"
  exit 0
fi
# Only real directives count, not comments that mention one.
if grep -qE '^[[:space:]]*listen[[:space:]]+\[::\]' "$conf"; then
  echo "$me: info: $conf already listens on IPv6"
  exit 0
fi

# Temp file beside the config: with a read-only root (README), only conf.d is
# writable, and /tmp may not be.
tmp="$conf.ipv6.tmp"
awk -v port="${NGINX_PORT}" '
  { print }
  $1 == "listen" && $2 == port ";" { sub(/listen.*/, ""); print $0 "listen [::]:" port ";" }
' "$conf" >"$tmp"
mv "$tmp" "$conf"
echo "$me: info: also listening on [::]:${NGINX_PORT}"
