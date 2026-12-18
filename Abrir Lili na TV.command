#!/bin/zsh
cd "${0:A:h}"
export PATH="/opt/homebrew/opt/node@24/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
  echo "Este Mac precisa do Node.js para iniciar a sala."
  exit 1
fi
if curl -fsS --max-time 1 http://127.0.0.1:8734/ 2>/dev/null | grep 'id="pairPhone"' >/dev/null; then
  open -a 'Google Chrome' http://127.0.0.1:8734/#tv
  exit
fi
if [[ ! -d node_modules/ws || ! -d node_modules/qrcode-generator || ! -f node_modules/three/build/three.min.js ]]; then
  npm ci --ignore-scripts --no-audit --no-fund || exit 1
fi
exec node sala.cjs --open
