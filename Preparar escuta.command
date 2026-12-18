#!/bin/zsh
# Opcional em outro Mac. O ditado do teclado funciona sem esta preparação.
set -e
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
for dep in cmake ffmpeg clang; do
  command -v "$dep" >/dev/null || { echo "Instale $dep antes de continuar."; exit 1; }
done
mkdir -p .voz-local/stt
cd .voz-local/stt
function baixar_escuta_lili(){
  if [[ ! -f "$1" ]]; then
    curl -fLsS --retry 2 "$2" -o "$1.part"
    echo "$3  $1.part" | shasum -a 256 -c -
    mv "$1.part" "$1"
  fi
  echo "$3  $1" | shasum -a 256 -c -
}
baixar_escuta_lili whisper.tgz https://github.com/ggml-org/whisper.cpp/archive/refs/tags/v1.8.2.tar.gz bcee25589bb8052d9e155369f6759a05729a2022d2a8085c1aa4345108523077
baixar_escuta_lili ggml-base.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin 60ed5bc3dd14eea856493d334349b405782ddcaf0028d4b5df4088345fba2efe
tar xzf whisper.tgz
cmake -S whisper.cpp-1.8.2 -B build -DCMAKE_BUILD_TYPE=Release -DWHISPER_BUILD_TESTS=OFF -DGGML_METAL=OFF -DGGML_BLAS=ON -DBUILD_SHARED_LIBS=OFF
cmake --build build --config Release --target whisper-cli -j 4
echo "Escuta instalada. Feche e reabra a sala da Lili."
