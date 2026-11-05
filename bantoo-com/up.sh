if ! curl -s -o /dev/null http://127.0.0.1:3100/public/events/00000000-0000-4000-8000-000000000000; then
  [ -f /tmp/api.pid ] && kill $(cat /tmp/api.pid) 2>/dev/null
  if ! node -e "const {Client}=require('pg');const c=new Client({host:'127.0.0.1',port:54329,user:'bantoo',password:'bantoo',database:'bantoo_test'});c.connect().then(()=>process.exit(0)).catch(()=>process.exit(1))"; then
    rm -rf /tmp/pgdata /tmp/pg.log
    setsid nohup ./start_pg.sh > /dev/null 2>&1 < /dev/null &
    for i in $(seq 1 30); do sleep 1; grep -q "PG PRET" /tmp/pg.log 2>/dev/null && break; done
  fi
  setsid nohup ./start_api.sh > /dev/null 2>&1 < /dev/null &
  for i in $(seq 1 40); do sleep 1; grep -q "API démarrée" /tmp/api.log 2>/dev/null && break; done
fi
curl -s -o /dev/null -w "API http %{http_code}\n" http://127.0.0.1:3100/public/events/00000000-0000-4000-8000-000000000000