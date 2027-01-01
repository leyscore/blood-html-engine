#!/bin/sh
# Builds the engine as a WebAssembly module: engine/web/build.sh [OUT]. Needs `blood`, wasm-ld and, to make it smaller, wasm-opt.
# Pages are laid out by functions that call themselves, box in box: they need more stack than Blood gives a module, and a
# package cannot ask for it. Hence a linker of our own, which only adds that.
set -eu
out=${1:-engine.wasm}
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
ld=${BLOOD_WASM_LD:-wasm-ld}
printf '#!/bin/sh\nfor a in "$@"; do case "$a" in --version|-v) exec %s "$@" ;; esac; done\nexec %s "$@" -z stack-size=%s\n' "$ld" "$ld" "${STACK:-16777216}" > "$tmp/ld"
chmod +x "$tmp/ld"
BLOOD_WASM_LD="$tmp/ld" "${BLOOD:-blood}" build engine.web --emit cdylib --target wasm32-unknown-unknown --release --opt 2 --strip-blame -o "$tmp/engine.wasm"
if command -v wasm-opt > /dev/null; then
  wasm-opt -O3 --enable-simd --enable-bulk-memory --enable-mutable-globals --enable-sign-ext --enable-nontrapping-float-to-int \
    --strip-debug --strip-producers "$tmp/engine.wasm" -o "$out"
else cp "$tmp/engine.wasm" "$out"; fi
ls -l "$out"
