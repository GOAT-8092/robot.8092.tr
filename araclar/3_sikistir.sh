#!/bin/sh
# ham GLB dosyalarını meshopt ile sıkıştırır
cd "$(dirname "$0")/.." || exit 1
for m in robot karakter; do
  [ -f araclar/ham/$m-ham.glb ] && npx gltf-transform optimize araclar/ham/$m-ham.glb public/model/$m.glb --compress meshopt --flatten false --join false --instance false --palette false --simplify false --prune false
done
ls -la public/model
