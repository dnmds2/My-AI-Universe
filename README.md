# 我的 AI 大人们 · My AI Universe

**一张可以走进去的 Windows 壁纸。** 点亮一个星球，在八位 AI 伙伴的星座间漫游。再点「世界入口」，画面就会缩回原来的星球。

[下载壁纸](https://github.com/dnmds2/My-AI-Universe/releases/latest)　·　[English](README.en.md)　·　[自定义画面](docs/artwork.md)　·　[应用启动器](launcher/README.md)

![星座版主页，左侧星空世界，右侧月海书斋，右上角赛博未来城](wallpaper/thumbnail.jpg)

## 先试试

1. 安装 [Lively Wallpaper](https://github.com/lively-community/lively)。普通 Windows x64 电脑从 [Releases](https://github.com/dnmds2/My-AI-Universe/releases) 下载 **My-AI-Universe-1.1.0-Windows-x64.zip** 并解压。整合包自带 Node.js。
2. 把里面的 **My-AI-Universe-1.1.0-Lively.zip** 保持压缩，拖进 Lively，选中「我的 AI 大人们 · My AI Universe 1.1」。
3. 双击解压目录中的 `launcher/start.cmd`。首次配对等窗口显示 Ready，在 Lively 切换到其他壁纸再切回来。启动器可最小化。以后每次登录重新运行 `start.cmd`。
4. 点击星球进入角色页面，点击应用图标。识别到应用会直接启动，未检测到会在默认浏览器打开对应官网。下载、安装由你决定。

只想预览时，下载源码并解压，用 Chrome 或 Edge 打开 [wallpaper/index.html](wallpaper/index.html)。GitHub 自动生成的 Source code 压缩包用于开发。

**版本说明**　这里提供可离线玩的星座版。角色用原创星座和图标呈现。作者演示视频里的插画、合照和循环视频单独管理，下载星座版会看到本页截图里的画面。已有自己的图包，可按[素材规格](docs/artwork.md)打包插画版。

## 三条路线

| 星空世界 | 月海书斋 | 赛博未来城 |
|:---:|:---:|:---:|
| ![星空卡片](wallpaper/selector/starry-home-cover.webp) | ![月海卡片](wallpaper/selector/moonsea-home-cover.webp) | ![赛博卡片](wallpaper/selector/cyber-home-cover.webp) |
| 点卡片上方的星空，进入隐藏书房。 | 选底部卡片，或进入最右边的群星场景。 | 从主页面右上角进入。每位伙伴有两张可切换的画面。 |

八位伙伴分别是 Claude、DeepSeek、Gemini、GLM、GPT、Grok、Kimi 和 Qwen。三个世界共有 34 张详情画面。主页面有飞船、流星和环绕卫星，环境光会随本机时间变化。未来城在浏览器允许本地存储时会记住每位伙伴的选择。

## 让按钮打开软件

启动器读取 Windows 开始菜单，支持 [16 项应用和官方入口](launcher/README.md)。例如 DeepSeek 打开 DeepSeek Harness，Grok 有 Cursor、Grok Bot 和 Grok 三个按钮。Kimi 与 Kimi Code 独立识别，共用官方下载页。安装新应用后等几秒再点即可。便携程序或同名多版本可在本机 `apps.json` 指定。

只看星座可单独下载 **Lively.zip**。未连接启动器时，点击图标会显示配对说明和官网链接，壁纸本身无法检测安装状态。已有 Node.js 22+ 或使用 Windows ARM64 时，可用 **Lively.zip** 与 **Launcher.zip**。请保留后者解压出的两个文件夹。无需账号或 API Key，项目不会读取对话或自动安装软件。

## 遇到问题

- **能看到画面但点不动**　先在浏览器打开入口页。如果浏览器正常，请检查 Lively 的鼠标输入设置，避开桌面图标和覆盖桌面的窗口。
- **动效很少**　检查系统减少动画设置和 Lively 的暂停策略。星座版没有插画视频，仍有转场、光效和点击反馈。
- **入口提示配对**　这是可选的快捷启动功能。检查配对后是否重载壁纸、启动器窗口是否仍开着，以及目标软件能否从开始菜单启动。
- **移除**　使用过启动器的用户请先停用并运行 `uninstall.cmd`，然后在 Lively 中换到另一张壁纸，移除本项目的库条目。无需更换 Windows 主题。

## 制作自己的版本

```powershell
python tools/package.py
node --test launcher/launcher.test.mjs
node tools/smoke.mjs
```

打包只需要 Python 3.10+。完整交互检查需要 Node.js 22+ 和 Chrome。详见[开发与验证](docs/development.md)、[更新记录](CHANGELOG.md)和[安全说明](SECURITY.md)。

代码、程序绘制的星座和自绘图标使用 [MIT](LICENSE)。其他素材请看[素材说明](wallpaper/ASSETS.md)。本项目由个人制作，与列出的产品及厂商无隶属关系。
