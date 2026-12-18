#!/bin/zsh
# Usado apenas para preparar outro Mac com Python 3.12. Não precisa rodar a cada sessão.
set -e
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
mkdir -p .voz-local
cd .voz-local
python3.12 -m venv env
env/bin/python -m pip install --only-binary=:all: kokoro-onnx==0.6.1
base=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
function preparar_modelo_lili(){
  if [[ ! -f "$1" ]]; then
    curl -fLsS --retry 2 "$base/$1" -o "$1.part"
    echo "$2  $1.part" | shasum -a 256 -c -
    mv "$1.part" "$1"
  fi
  echo "$2  $1" | shasum -a 256 -c -
}
preparar_modelo_lili kokoro-v1.0.onnx 7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5
preparar_modelo_lili voices-v1.0.bin bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d
echo "Voz instalada. Feche e reabra a sala da Lili."
