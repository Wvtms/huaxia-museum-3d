#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
PORT=8765
LAN_IP=$(python3 -c "import socket; s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM); s.connect(('8.8.8.8',80)); print(s.getsockname()[0]); s.close()" 2>/dev/null || echo "")
echo "======================================================="
echo "  华夏历史三维数字博物馆 V33.0 双境归一 · 时间长河无缝入画版"
echo "  本机访问: http://127.0.0.1:${PORT}/index.html"
if [ -n "$LAN_IP" ]; then
  echo "  平板/手机同Wi-Fi访问: http://${LAN_IP}:${PORT}/index.html"
fi
echo "======================================================="
(sleep 1 && (open "http://127.0.0.1:${PORT}/index.html" 2>/dev/null || xdg-open "http://127.0.0.1:${PORT}/index.html" 2>/dev/null || true)) &
python3 -m http.server "${PORT}" --bind 0.0.0.0
