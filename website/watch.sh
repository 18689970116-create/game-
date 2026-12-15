#!/bin/bash
# Keep the game server and the fixed Serveo hostname alive.
SITE=/workspace/yuexia-site
URL=https://yuexiadengzhou.serveousercontent.com
bad=0

ensure_server() {
  if ! ss -lnt | grep -q ':8088 '; then
    nohup python3 $SITE/server.py >> $SITE/server.log 2>&1 &
    echo $! > $SITE/server.pid
  fi
}

tunnel_alive() {
  pgrep -f 'yuexiadengzhou.serveousercontent.com:80:127.0.0.1:8088' >/dev/null
}

start_tunnel() {
  nohup ssh -p 443 -i $SITE/ssh/id_ed25519 -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=$SITE/known_hosts -o ServerAliveInterval=30 -o ExitOnForwardFailure=yes -R yuexiadengzhou.serveousercontent.com:80:127.0.0.1:8088 serveo.net >> $SITE/serveo-fixed.log 2>&1 &
  echo $! > $SITE/serveo-fixed.pid
  echo "$URL" > $SITE/public-url.txt
}

stop_tunnel() {
  pkill -f 'yuexiadengzhou.serveousercontent.com:80:127.0.0.1:8088' || true
}

echo "$URL" > $SITE/public-url.txt
while true; do
  ensure_server
  if ! tunnel_alive; then
    start_tunnel
    bad=0
  else
    code=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 15 "$URL/" || echo 000)
    if [ "$code" = "502" ] || [ "$code" = "000" ]; then
      bad=$((bad+1))
      echo "$(date '+%F %T') public status $code ($bad)" >> $SITE/watch.log
      if [ "$bad" -ge 2 ]; then
        echo "$(date '+%F %T') restarting tunnel" >> $SITE/watch.log
        stop_tunnel
        sleep 1
        start_tunnel
        bad=0
      fi
    else
      bad=0
    fi
  fi
  sleep 30
done
