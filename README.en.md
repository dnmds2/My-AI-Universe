# My AI Universe · 我的 AI 大人们

A Windows wallpaper with three explorable worlds, eight companions and 34 scenes. Follow a planet into its world, open a card and click its constellation. The **世界入口** button takes you back to orbit.

[Download](https://github.com/dnmds2/My-AI-Universe/releases/latest) · [中文](README.md) · [Artwork packs](docs/artwork.md) · [Optional launcher](launcher/README.md#english)

**[Illustrated edition for Windows x64](https://github.com/dnmds2/My-AI-Universe/releases/download/v1.1.0/My-AI-Universe-1.1.0-Illustrated-Windows-x64.zip)** · [Wallpaper only](https://github.com/dnmds2/My-AI-Universe/releases/download/v1.1.0/My-AI-Universe-1.1.0-Illustrated.zip) · [Checksums](https://github.com/dnmds2/My-AI-Universe/releases/download/v1.1.0/SHA256SUMS-Illustrated.txt)

All 34 illustrated scenes, including 18 redrawn for this release, real-time atmospheric effects and eight Moonsea video loops. Some visuals differ from the personal demo. Noncommercial AI-generated fan illustrations draw on designs by ZipZipPipe and 上善无形. Whale girl adaptations use [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). MIT does not cover character art, videos or their previews. Please retain the [credits and terms](docs/illustrated.md).

**[Constellation edition for Windows x64](https://github.com/dnmds2/My-AI-Universe/releases/download/v1.1.0/My-AI-Universe-1.1.0-Windows-x64.zip)** · [Wallpaper only](https://github.com/dnmds2/My-AI-Universe/releases/download/v1.1.0/My-AI-Universe-1.1.0-Lively.zip)

The source tree and screenshots show the constellation edition.

![Constellation edition with three interactive planets](wallpaper/thumbnail.jpg)

## Getting started

1. Open [Lively Wallpaper](https://github.com/lively-community/lively) on Windows. On x64, choose either bundle above and extract the outer archive. Node.js is included.
2. Drag the intact inner **Illustrated.zip** or **Lively.zip** into Lively and select it.
3. Run `launcher/start.cmd`. When Ready appears, switch wallpapers and back once after pairing. Keep the launcher open or minimized. Run it again each session.
4. Choose a planet and a character. Click an app to launch a unique Start menu match or open the official page if missing. After installing, wait a few seconds and retry.

When switching editions, stop the old launcher and run its `uninstall.cmd`. If both editions are installed, drag the desired imported Lively folder onto `launcher/start.cmd`. You can [build a version with your own art](docs/artwork.md).

| Starlight | Moonsea Library | Cyber Nexus |
|:--:|:--:|:--:|
| ![Starlight](wallpaper/selector/starry-home-cover.webp) | ![Moonsea](wallpaper/selector/moonsea-home-cover.webp) | ![Cyber Nexus](wallpaper/selector/cyber-home-cover.webp) |
| Click the sky above the cards for a hidden study. | Explore the lower row, including the group scene at the far right. | Click 切换画面 for a second view. Preferences persist when local storage is available. |

## Local shortcuts

For offline browsing, import either wallpaper ZIP alone. Without a connected launcher, app buttons offer pairing instructions and official links. For a smaller download or ARM64, add **My-AI-Universe-1.1.0-Launcher.zip** and install Node.js 22+. Keep both extracted folders together. See the [pairing guide](launcher/README.md#english) for overrides and troubleshooting.

To remove the project, stop and unpair the launcher if used, switch wallpapers and remove the entry from Lively's library.

## Build

Run `python tools/package.py` with Python 3.10+ to produce two ZIPs and checksums in `dist/`. Run `node --test launcher/launcher.test.mjs` and `node tools/smoke.mjs` with Node.js 22+ and Chrome. Set `CHROME` to a custom browser executable if needed.

[Development](docs/development.md) · [Security](SECURITY.md) · [Changes](CHANGELOG.md) · [MIT license](LICENSE) · [Artwork terms](wallpaper/ASSETS.md)

Independent project. Product names identify themes and installed applications. No vendor endorsement is implied.
