#!/bin/sh
set -e

ROOT_DIR="/Users/Chloe/.gemini/antigravity/scratch/daoist-talisman-studio"
APP_BUNDLE="$ROOT_DIR/dist/道藏符箓.app"
CONTENTS="$APP_BUNDLE/Contents"
MACOS_DIR="$CONTENTS/MacOS"
RES_DIR="$CONTENTS/Resources"
WEB_DIR="$RES_DIR/web"

rm -rf "$ROOT_DIR/dist/丹篆玄章.app" "$APP_BUNDLE"
mkdir -p "$MACOS_DIR" "$WEB_DIR/js" "$WEB_DIR/fonts"

# 1. 编译原生 Apple Silicon Cocoa + WebKit 主程序
clang -O2 -fobjc-arc \
  -framework Cocoa \
  -framework WebKit \
  -framework UniformTypeIdentifiers \
  "$ROOT_DIR/macos/main.m" \
  -o "$MACOS_DIR/DaoZangFuLu"

chmod +x "$MACOS_DIR/DaoZangFuLu"

# 2. 写入 Info.plist、PkgInfo 与专属朱印图标
cp "$ROOT_DIR/macos/Info.plist" "$CONTENTS/Info.plist"
printf "APPL????" > "$CONTENTS/PkgInfo"
cp "$ROOT_DIR/macos/AppIcon.icns" "$RES_DIR/AppIcon.icns"

# 3. 封装全部前端界面、核心绘制引擎与 8 款本地开源书法/符篆字体
cp "$ROOT_DIR/index.html" "$WEB_DIR/index.html"
cp "$ROOT_DIR/styles.css" "$WEB_DIR/styles.css"
cp "$ROOT_DIR/js/"*.js "$WEB_DIR/js/"
cp "$ROOT_DIR/fonts/"*.ttf "$WEB_DIR/fonts/"

# 4. Apple Silicon 原生 Ad-hoc 代码签名
codesign --force --deep --sign - "$APP_BUNDLE"

echo "Built successfully: $APP_BUNDLE"
