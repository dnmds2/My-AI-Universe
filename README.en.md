# My AI Universe · 我的 AI 大人们

A Windows wallpaper with three explorable worlds, eight companions and 34 scenes. Follow a planet into its world, open a card and click its constellation. The **世界入口** button takes you back to orbit.

[Download](https://github.com/dnmds2/My-AI-Universe/releases/latest) · [中文](README.md) · [Artwork packs](docs/artwork.md) · [Optional launcher](launcher/README.md#english)

![Constellation edition with three interactive planets](wallpaper/thumbnail.jpg)

## Getting started

1. Open [Lively Wallpaper](https://github.com/lively-community/lively) on Windows. On x64, download **My-AI-Universe-1.1.0-Windows-x64.zip** from [Releases](https://github.com/dnmds2/My-AI-Universe/releases) and extract the outer archive. Node.js is included.
2. Drag the intact inner **Lively.zip** into Lively and select it.
3. Run `launcher/start.cmd`. When Ready appears, switch wallpapers and back once after pairing. Keep the launcher open or minimized. Run it again each session.
4. Choose a planet and a character. Click an app to launch a unique Start menu match or open the official page if missing. After installing, wait a few seconds and retry.

The downloadable edition uses the procedural constellations shown here. The character paintings, group illustrations and video loops in the author's personal edition are managed separately. You can [build a version with your own art](docs/artwork.md).

| Starlight | Moonsea Library | Cyber Nexus |
|:--:|:--:|:--:|
| ![Starlight](wallpaper/selector/starry-home-cover.webp) | ![Moonsea](wallpaper/selector/moonsea-home-cover.webp) | ![Cyber Nexus](wallpaper/selector/cyber-home-cover.webp) |
| Click the sky above the cards for a hidden study. | Explore the lower row, including the group scene at the far right. | Click 切换画面 for a second view. Preferences persist when local storage is available. |

## Local shortcuts

For offline browsing, import **My-AI-Universe-1.1.0-Lively.zip** alone. Without a connected launcher, app buttons offer pairing instructions and official links. For a smaller download or ARM64, add **My-AI-Universe-1.1.0-Launcher.zip** and install Node.js 22+. Keep both extracted folders together. See the [pairing guide](launcher/README.md#english) for overrides and troubleshooting.

To remove the project, stop and unpair the launcher if used, switch wallpapers and remove the entry from Lively's library.

## Build

Run `python tools/package.py` with Python 3.10+ to produce two ZIPs and checksums in `dist/`. Run `node --test launcher/launcher.test.mjs` and `node tools/smoke.mjs` with Node.js 22+ and Chrome. Set `CHROME` to a custom browser executable if needed.

[Development](docs/development.md) · [Security](SECURITY.md) · [Changes](CHANGELOG.md) · [MIT license](LICENSE) · [Artwork terms](wallpaper/ASSETS.md)

Independent project. Product names identify themes and installed applications. No vendor endorsement is implied.
