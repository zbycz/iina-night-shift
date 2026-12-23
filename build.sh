#!/bin/sh
cd "$(dirname "$0")" && mkdir -p bin &&
rustc --edition 2021 -C opt-level=z -C strip=symbols \
  -L framework=/System/Library/PrivateFrameworks \
  -o bin/nightshift nightshift.rs
