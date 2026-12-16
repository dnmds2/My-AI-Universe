# 开发与验证 · Development

只改壁纸时，直接在浏览器打开 `wallpaper/index.html`。三个子页面都由同一个主页载入。不要把已配对的 Lively 库副本当作开发目录。

| 位置 | 职责 |
| --- | --- |
| `wallpaper/index.html`、`selector/` | 星球、飞船、预加载、转场、昼夜光照与返回消息 |
| `wallpaper/constellations.js` | 离线 SVG 绘制与主题配色 |
| `wallpaper/universe.js` | 画面地址、启动请求与失败提示 |
| `wallpaper/starry/` | 星空卡片、隐藏书房、星空和月海共用的互动区域 |
| `wallpaper/moonsea/` | 月海首页、画面、文案和水下效果 |
| `wallpaper/cyber/` | 未来城、双画面切换和局部特效 |
| `launcher/` | 配对、应用识别与可选的回环服务 |
| `tools/package.py` | 固定文件清单、校验、打包和 SHA-256 |

## 本地检查

```powershell
node --test launcher/launcher.test.mjs
node tools/smoke.mjs
node tools/smoke.mjs --motion
python tools/package.py
Get-FileHash -Algorithm SHA256 .\dist\*.zip
```

Node.js 22+、Python 3.10+。无需 npm 或 pip 安装依赖。检查脚本默认查找 Windows 常见位置的 Chrome；自定义位置可先设置 `$env:CHROME`。浏览器在独立的临时配置下运行。

- 启动器单元测试使用临时目录和模拟应用。按键测试验证未配对提示，不会打开用户的软件。
- 浏览器检查覆盖 3 个首页、24 个单人入口、2 个群星入口、8 次切换、6 次官网提示，以及返回主页面的操作。默认使用减少动画模式，`--motion` 保留动画。
- 使用 `node tools/smoke.mjs --root="D:\Extracted Wallpaper"` 检查从发行包解压的未配对副本。目录里应直接包含 `index.html`。
- 改动首页后，运行 `node tools/smoke.mjs --covers` 重建星座版封面和缩略图。这个命令会覆盖四张预览 WebP 和一张 JPEG。先检查改动，再重新打包。动态星点与系统字体会影响截图。

## Windows x64 整合包

从 [Node.js 官方目录](https://nodejs.org/dist/v24.24.0/) 下载 `node-v24.24.0-win-x64.zip`，运行 `python tools/package.py --node-zip 路径/node-v24.24.0-win-x64.zip`。脚本校验固定 SHA-256，只提取原版 node.exe 和 LICENSE，整合包只嵌入星座版。更新运行时时请核对官方校验值和 Windows 签名。

## 发布前检查

1. 用干净的源码构建。核对 [素材说明](../wallpaper/ASSETS.md)，把个人媒体留在仓库外。
2. 检查配对开关仍为 null，各公版 ZIP 的 SHA-256 与清单一致。每个 ZIP 只发布明确列出的文件。
3. 用目标版本的 Lively 在单独环境导入，检查多屏、鼠标输入、暂停恢复、重新登录和应用配对。Chrome 中的测试不能覆盖这些宿主行为。
4. 遇到问题请给出版本、屏幕比例、缩放、进入路径和预期结果。截图先遮挡个人信息，凭据不要进工单。

## English

Open `wallpaper/index.html` locally. Use the commands above from the repository root. The Chrome suite uses a temporary profile, visits every world, checks card navigation, tests the eight view switches and verifies the unpaired launcher state. Use `--motion` for animated transitions or `--root=PATH` for an extracted, unpaired build. The optional `--covers` command overwrites the demo preview assets. Inspect those changes before committing.

For a custom theme, see [the media layout](artwork.md). Run host checks separately in Lively. A browser test does not exercise desktop layering, startup, multiple displays or launching real programs.
