#!/usr/bin/env bash
# 깃허브 Pages 배포: 테스트 → 빌드 → dist 를 gh-pages 브랜치로 강제 푸시
# (토큰에 workflow 권한이 없어서 Actions 대신 이 방식)
set -e
cd "$(dirname "$0")/.."
npm test
npx vite build
cd dist
touch .nojekyll
rm -rf .git
git init -q -b gh-pages
git config user.name testgame873
git config user.email 319075226+testgame873@users.noreply.github.com
git add -A
git commit -q -m "배포 $(date +%Y%m%d-%H%M)"
git -c credential.helper= -c 'credential.helper=!f() { test "$1" = get || exit 0; echo username=testgame873; echo password=$(gh auth token --user testgame873); }; f' push -q -f https://github.com/testgame873/saju-site.git gh-pages
echo "배포 완료 → https://testgame873.github.io/saju-site/"
