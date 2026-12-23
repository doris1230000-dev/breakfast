B="${1:-http://localhost:8085}/v1/projects/brave-adventure-f2597/databases/(default)/documents"; N="projects/brave-adventure-f2597/databases/(default)/documents"
K=TESTTESTTESTTEST; P=$(node -e "console.log([...Array(20)].map(()=>'ABCDEFGHJK23456789'[Math.random()*18|0]).join(''))")
t(){ c=$(curl -s -g -m 20 -H 'Content-Type: application/json' -o /tmp/claude-0/s/441944472482/scratchpad/r.json -w '%{http_code}' "${@:3}"); [ "$c" = "$2" ] && echo "PASS $1 $c" || { echo "FAIL $1 $c want $2"; head -c 300 /tmp/claude-0/s/441944472482/scratchpad/r.json; }; }
w(){ echo "{\"writes\":[{\"update\":{\"name\":\"$N/$1\",\"fields\":$2}$3}]}"; }
F='{"at":{"integerValue":"1"},"info":{"stringValue":"{}"},"data":{"stringValue":"{}"}}'
C="$B:commit"
t "寫入備份" 200 -d "$(w saves/$K/days/abc123-0 "$F")" "$C"
t "覆寫備份" 200 -d "$(w saves/$K/days/abc123-0 "$F")" "$C"
t "用還原碼列出" 200 "$B/saves/$K/days?pageSize=5"
t "沒有還原碼不能列出家庭" 403 "$B/saves"
t "不能跨家庭搜尋" 403 -d '{"structuredQuery":{"from":[{"collectionId":"days","allDescendants":true}]}}' "$B:runQuery"
t "不能刪備份" 403 -X DELETE "$B/saves/$K/days/abc123-0"
t "短還原碼不行" 403 -d "$(w saves/ABC/days/abc123-0 "$F")" "$C"
t "亂取名不行" 403 -d "$(w saves/$K/days/hello "$F")" "$C"
t "多餘欄位不行" 403 -d "$(w saves/$K/days/abc123-0 "${F%\}},\"x\":{\"stringValue\":\"1\"}}")" "$C"
node -e "require('fs').writeFileSync('big.json',JSON.stringify({writes:[{update:{name:'$N/saves/$K/days/abc123-1',fields:{at:{integerValue:'1'},info:{stringValue:''},data:{stringValue:'a'.repeat(300001)}}}}]}))"
t "太大不行" 403 -d @big.json "$C"
t "別的集合不行" 403 -d "$(w other/x "$F")" "$C"
t "配對尚未建立" 404 "$B/pairs/$P"
G="{\"k\":{\"stringValue\":\"$K\"},\"d\":{\"stringValue\":\"abc123-0\"}}"; TR=',"updateTransforms":[{"fieldPath":"t","setToServerValue":"REQUEST_TIME"}],"currentDocument":{"exists":false}'
t "假時間配對不行" 403 -d "$(w pairs/$P "${G%\}},\"t\":{\"timestampValue\":\"2030-01-01T00:00:00Z\"}}")" "$C"
t "建立配對" 200 -d "$(w pairs/$P "$G" "$TR")" "$C"
t "讀取配對" 200 "$B/pairs/$P"
t "不能列出配對" 403 "$B/pairs"
t "刪除配對" 200 -X DELETE "$B/pairs/$P"
