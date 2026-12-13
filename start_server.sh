#!/bin/sh
# Toyota-RAV4-XA50 EWD (Electrical Wiring Diagram) - local server (macOS/Linux)
cd "$(dirname "$0")/pub/intro" || exit 1
echo "Сайт: http://127.0.0.1:8731/ewd.html  (Ctrl+C - остановка)"
(sleep 1.5 && (xdg-open "http://127.0.0.1:8731/ewd.html" 2>/dev/null || open "http://127.0.0.1:8731/ewd.html" 2>/dev/null)) &
python3 -m http.server 8731 --bind 127.0.0.1
