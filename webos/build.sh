#!/bin/sh
# 스탠바이미(webOS)용 설치 파일(.ipk)을 만듭니다.
# 필요: Node.js, 그리고  npm install -g @webos-tools/cli
# 실행: 저장소 맨 위 폴더에서  sh webos/build.sh
set -e
cd "$(dirname "$0")/.."
rm -rf webos/build && mkdir -p webos/build/app
cp -R index.html assets webos/build/app/
cp webos/appinfo.json webos/icon.png webos/largeIcon.png webos/splash.png webos/build/app/
ares-package webos/build/app -o webos/build
echo "완료: webos/build 폴더 안의 .ipk 파일을 설치하세요."
