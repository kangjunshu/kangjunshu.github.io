set -eu
cd "$(dirname "$0")"
npm ci
cp ../*.webp ../yuye.jpeg source/
./node_modules/.bin/hexo clean
./node_modules/.bin/hexo generate
cp ../waline.css ../waline.js ../guestbook.js public/
python3 finish.py
