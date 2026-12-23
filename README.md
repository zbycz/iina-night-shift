# iina-night-shift

[IINA](https://iina.io) plugin for macOS: turns Night Shift off while a video plays
in fullscreen, and turns it back on 20 seconds after it stops (only if it was on before).

## Install

Requires a Rust compiler (`rustc`) and Xcode or Command Line Tools.

    git clone <this repo> && cd iina-night-shift
    ./install.sh

Restart IINA and enable the plugin in Settings → Plugins.

## Notes

- `nightshift.rs` is a tiny helper (`status|on|off`) using the private
  CoreBrightness framework, so a macOS update may break it. Tested on macOS 26, Apple Silicon.
- If you quit IINA during playback, Night Shift may stay off.
