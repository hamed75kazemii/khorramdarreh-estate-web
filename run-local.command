#!/bin/bash
# دابل‌کلیک کنید تا فایل‌یاب املاک خرمدره روی همین مک اجرا شود.
cd "$(dirname "$0")"
PORT=8765
echo "فایل‌یاب املاک خرمدره روی http://localhost:$PORT اجرا شد. برای توقف این پنجره را ببندید."
( sleep 1; open "http://localhost:$PORT/#dashboard" ) &
exec python3 -m http.server "$PORT" --bind 127.0.0.1
