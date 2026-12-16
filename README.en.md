# My AI Universe · 我的 AI 大人们

A Windows wallpaper with three explorable worlds, eight companions and 34 scenes. Follow a planet into its world, open a card and click its constellation. The **世界入口** button takes you back to orbit.

[Download](https://github.com/dnmds2/My-AI-Universe/releases/latest) · [中文](README.md) · [Artwork packs](docs/artwork.md) · [Optional launcher](launcher/README.md#english)

![Constellation edition with three interactive planets](wallpaper/thumbnail.jpg)

## Getting started

1. Open [Lively Wallpaper](https://github.com/lively-community/lively) on Windows.
2. Download **My-AI-Universe-1.0.0-Lively.zip** from [Releases](https://github.com/dnmds2/My-AI-Universe/releases). Drag the intact [wallpaper archive](https://github.com/lively-community/lively/wiki/Lively-Wallpaper-File) into Lively and select it in your library.
3. Click either large planet or the small city in the upper right. The interface is in Chinese. For a browser preview, extract the repository source and open `wallpaper/index.html` in Chrome or Edge.

The downloadable edition uses the procedural constellations shown here. The character paintings, group illustrations and video loops in the author's personal edition are managed separately. You can [build a version with your own art](docs/artwork.md).

| Starlight | Moonsea Library | Cyber Nexus |
|:--:|:--:|:--:|
| ![Starlight](wallpaper/selector/starry-home-cover.webp) | ![Moonsea](wallpaper/selector/moonsea-home-cover.webp) | ![Cyber Nexus](wallpaper/selector/cyber-home-cover.webp) |
| Click the sky above the cards for a hidden study. | Explore the lower row, including the group scene at the far right. | Click 切换画面 for a second view. Preferences persist when local storage is available. |

## Local shortcuts

The wallpaper works offline without a login, an AI service or a native helper. The optional **My-AI-Universe-1.0.0-Launcher.zip** enables shortcuts to programs installed on your own PC. Follow the [pairing guide](launcher/README.md#english) with Windows and Node.js 22+. If clicks do nothing, check Lively's mouse input settings. If animations are paused, check Lively's playback policy and the OS motion setting.

To remove the project, stop and unpair the launcher if used, switch wallpapers and remove the entry from Lively's library.

## Build

Run `python tools/package.py` with Python 3.10+ to produce two ZIPs and checksums in `dist/`. Run `node --test launcher/launcher.test.mjs` and `node tools/smoke.mjs` with Node.js 22+ and Chrome. Set `CHROME` to a custom browser executable if needed.

[Development](docs/development.md) · [Security](SECURITY.md) · [Changes](CHANGELOG.md) · [MIT license](LICENSE) · [Artwork terms](wallpaper/ASSETS.md)

Independent project. Product names identify themes and installed applications. No vendor endorsement is implied.
