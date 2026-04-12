#!/usr/bin/env bash
# 下载首页轮播代表作图到 miniprogram/images/carousel（打包进小程序，不依赖外网与 downloadFile 域名）
#
# 默认经 HTTP 代理拉取 Wikimedia（国内直连常超时）：
#   ./scripts/download-carousel-images.sh
#
# 环境变量：
#   CAROUSEL_NO_PROXY=1          不使用代理（直连）
#   CAROUSEL_DOWNLOAD_PROXY=...  自定义代理，如 socks5://127.0.0.1:7890
#
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/miniprogram/images/carousel"
mkdir -p "$OUT"

PROXY="${CAROUSEL_DOWNLOAD_PROXY:-http://127.0.0.1:6454}"
# 若 6454 为 SOCKS（如 Clash），可改为：CAROUSEL_DOWNLOAD_PROXY=socks5h://127.0.0.1:6454
CURL=(
  curl -fsSL --max-time 180
  -H "User-Agent: ArtLearningGuide/1.0 (carousel sync; Wikimedia API policy)"
)
if [[ "${CAROUSEL_NO_PROXY:-}" != "1" ]]; then
  CURL+=(-x "$PROXY")
fi

download() {
  local name="$1" url="$2"
  echo "→ $name"
  "${CURL[@]}" -o "$OUT/$name" "$url"
  sleep "${CAROUSEL_DOWNLOAD_SLEEP:-2}"
}

# 使用 800px 缩略图以控制包体；来源 Wikimedia Commons（公有领域或协议允许）
download "realism.jpg" \
  "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Jean-Fran%C3%A7ois_Millet_-_Gleaners_-_Google_Art_Project.jpg/800px-Jean-Fran%C3%A7ois_Millet_-_Gleaners_-_Google_Art_Project.jpg"
download "impressionism.jpg" \
  "https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Monet_-_Impression%2C_Sunrise.jpg/800px-Monet_-_Impression%2C_Sunrise.jpg"
download "post-impressionism.jpg" \
  "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/800px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg"
download "cubism.png" \
  "https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/Les_Demoiselles_d%27Avignon.png/800px-Les_Demoiselles_d%27Avignon.png"
download "expressionism.jpg" \
  "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Edvard_Munch%2C_1893%2C_The_Scream%2C_oil%2C_tempera_and_pastel_on_cardboard%2C_91_x_73_cm%2C_National_Gallery_of_Norway.jpg/800px-Edvard_Munch%2C_1893%2C_The_Scream%2C_oil%2C_tempera_and_pastel_on_cardboard%2C_91_x_73_cm%2C_National_Gallery_of_Norway.jpg"
download "surrealism.jpg" \
  "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/The_Persistence_of_Memory.jpg/800px-The_Persistence_of_Memory.jpg"
download "chinese-pre-qin-han.jpg" \
  "https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Terracotta_Army-China2.jpg/800px-Terracotta_Army-China2.jpg"
download "chinese-wei-tang-figure.jpg" \
  "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Emperor_Taizong_receiving_the_Tibetan_envoy.jpg/800px-Emperor_Taizong_receiving_the_Tibetan_envoy.jpg"
download "chinese-song-yuan.jpg" \
  "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Fan_Kuan_-_Travelers_Among_Mountains_and_Streams_-_Google_Art_Project.jpg/800px-Fan_Kuan_-_Travelers_Among_Mountains_and_Streams_-_Google_Art_Project.jpg"
download "chinese-ming-qing.jpg" \
  "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Xu_Wei_Grapes.jpg/800px-Xu_Wei_Grapes.jpg"
download "chinese-modern.jpg" \
  "https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Qi_Baishi_Eagle.jpg/800px-Qi_Baishi_Eagle.jpg"

echo "Done. Files in $OUT"
ls -la "$OUT"
