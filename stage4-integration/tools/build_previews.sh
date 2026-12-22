#!/bin/bash
# 重建正式版 index.html 與所有 preview-*（正式版不含預覽設定）
set -e; cd /home/user/brave; SP=/tmp/claude-0/s/441944472482/scratchpad
python3 tools/patch_bundle.py src/brave-learning-github/index.html integrated/index.html --sky | tail -1 &
python3 tools/patch_bundle.py src/brave-learning-github/index.html $SP/pv_index.html --sky --preview | tail -1 &
python3 tools/patch_bundle.py src/brave-learning-github/index.html $SP/pv_space.html --sky --space --preview | tail -1 & wait
for d in preview-*; do line=$(grep -o '<script>window.BRAVE_PREVIEW_DEFAULT=[^<]*</script>' $d/index.html | head -1)
B=$SP/pv_index.html; [ "$d" = preview-all ] && B=$SP/pv_space.html
python3 - "$B" "$d/index.html" "$line" <<'PY'
import sys;s=open(sys.argv[1],encoding='utf-8').read();l=sys.argv[3];k='<script src="stage4/preview.js">'
assert l and s.count(k)==1;open(sys.argv[2],'w',encoding='utf-8').write(s.replace(k,l+k))
PY
for m in stage4 stage5 stage6 stage7 stage8 skychest words wordcard; do rm -rf "/home/user/brave/${d:?}/${m:?}"; cp -r integrated/$m $d/$m; done; done
# 打地鼠試玩版：只加進「關卡全開放」測試網址（正式版 index.html 不會載入）
rm -rf /home/user/brave/preview-all/stage9; cp -r trial/stage9 preview-all/stage9
python3 - <<'PY'
p='preview-all/index.html';s=open(p,encoding='utf-8').read();k='<script src="stage8/stage8.js"></script>'
assert s.count(k)==1;open(p,'w',encoding='utf-8').write(s.replace(k,k+'<link rel="stylesheet" href="stage9/stage9.css"><script src="stage9/stage9.js"></script>').replace('<script src="stage4/preview.js"></script>','<script src="stage4/preview.js"></script><script src="stage9/gift.js"></script>'))
PY
echo built
