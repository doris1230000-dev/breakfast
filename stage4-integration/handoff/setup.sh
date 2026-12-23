#!/bin/bash
# 還原開發環境到 /home/user/brave。用法：bash setup.sh <yuge-adventure 的資料夾>
set -e; H=$(cd "$(dirname "$0")" && pwd); G=$(cd "${1:-/home/user/yuge-adventure}" && pwd); B=/home/user/brave
[ -e "$B" ] && { echo "$B 已經存在，不覆蓋"; exit 1; }
mkdir -p $B/src/brave-learning-github $B/tools $B/trial $B/backup $B/preview-all
gunzip -c $H/dev/original-index.html.gz > $B/src/brave-learning-github/index.html
cp $H/dev/*.py $H/dev/build_previews.sh $B/tools/; cp $H/dev/trial/gift.js $B/trial/
mkdir $B/integrated; (cd $G && tar cf - --exclude=.git .) | tar xf - -C $B/integrated
cp -r $B/integrated/{audio,worldmap} $B/preview-all/; cp $H/dev/preview-line.txt $B/preview-all/index.html
bash $B/tools/build_previews.sh; python3 $B/tools/build_cloud_test.py
cmp $G/index.html $B/integrated/index.html && cmp $G/cloud-test.html $B/integrated/cloud-test.html && echo "OK：重建結果和正式版完全一樣"
