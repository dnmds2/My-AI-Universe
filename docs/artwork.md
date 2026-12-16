# 自带星图与自定义插图

公版可以直接离线浏览。三个世界的星图由 [constellations.js](../wallpaper/constellations.js) 在本地绘制，角色按钮使用 [SVG 图标](../wallpaper/starry/icons)。随包素材说明见 [ASSETS.md](../wallpaper/ASSETS.md)。如果只想改星图的颜色、轨道或图案，修改绘图代码后重新打包即可。

## 构建公版

在仓库根目录用 Python 3.10 或更高版本运行以下命令。无需安装第三方 Python 包。

```powershell
python tools/package.py
```

默认输出到 `dist/`。用 `--out "D:\My AI Builds\Public"` 可指定其他目录。

| 文件 | 用法 |
| --- | --- |
| `My-AI-Universe-1.0.0-Lively.zip` | 直接导入 Lively。入口文件 `index.html` 和 `LivelyInfo.json` 在压缩包根目录。 |
| `My-AI-Universe-1.0.0-Launcher.zip` | 需要从壁纸启动应用时再解压。按 [launcher/README.md](../launcher/README.md) 配对。 |
| `SHA256SUMS.txt` | 仅列出上述两个公版文件。可用 PowerShell 的 `Get-FileHash -Algorithm SHA256 .\dist\*.zip` 比对。 |

脚本只打包 [package.py](../tools/package.py) 清单内的文件，检查路径、普通文件类型、媒体文件头及默认配置，逐包核对文件名并验证 CRC。若项目已配对，请使用干净的仓库副本构建。保留源码中 `window.wallpaperLauncher = null;` 和 `window.MYU_ART = false;` 两项默认值。

## 使用自己的 74 个媒体文件

把素材放在仓库以外的独立文件夹。以下命令还会在指定输出目录中生成 `My-AI-Universe-1.0.0-Illustrated.zip`，可以直接导入 Lively。

```powershell
python tools/package.py --art-dir "D:\My AI Art" --out "D:\My AI Builds\Private"
```

插图版在压缩包内将 `edition.js` 设为 `window.MYU_ART = true;`，源码和公版保持原样。素材目录中的脚本、配置和其他文件都会被忽略。现有输出目录里的旧文件会保留，同名构建产物会被替换。建议分开保存公版和私人构建，发布前逐项核对授权和文件清单，避免上传整个私人目录。自备插图不在公版校验清单内。

下表路径相对于 `--art-dir`，目录下应直接看到 `selector/`、`starry/`、`moonsea/`、`cyber/` 和 `thumbnail.jpg`。将 `<id>` 分别替换为八个小写文件名 `claude`、`deepseek`、`gemini`、`glm`、`gpt`、`grok`、`kimi`、`qwen`。花括号里的每个选项都要提供。

| 路径 | 数量 | 建议规格与用途 |
| --- | ---: | --- |
| `thumbnail.jpg` | 1 | 800 × 500，Lively 库预览 |
| `selector/{starry,moonsea,cyber}-home-cover.webp` | 3 | 1600 × 1000 或更高，三个世界的入口封面 |
| `selector/city-skyline.webp` | 1 | 640 × 400，城市远景 |
| `starry/images/home.png` | 1 | 2560 × 1600，含八个角色的完整星空首页 |
| `starry/loops/<id>.{png,mp4}` | 16 | 单人画面和循环视频 |
| `starry/loops/study.{png,mp4}` | 2 | 月夜书房合照和循环视频 |
| `moonsea/art/<id>.{jpg,mp4}` | 16 | 单人画面和循环视频 |
| `moonsea/art/group.jpg` | 1 | 月海合照，静态 |
| `cyber/city.png` | 1 | 赛博首页的城市背景 |
| `cyber/<id>.png`、`cyber/alt/<id>.png` | 16 | 每人两套全屏插图 |
| `cyber/thumbs/<id>.webp`、`cyber/alt/thumbs/<id>.webp` | 16 | 与两套插图分别对应的 768 × 480 缩略图 |

### 构图和播放检查

- 全屏图和视频推荐 16∶10、2560 × 1600。循环视频建议使用无声 H.264 MP4、24 fps，起始画面与同名静态图对齐。脚本不会转码，也不会检查分辨率或播放效果。
- 星空首页使用整张合成图，点击区域按 [wallpaper.css](../wallpaper/starry/wallpaper.css) 中的坐标定位。左列从上到下为 Claude、Grok、GLM，中间两列为 DeepSeek、GPT，右列从上到下为 Kimi、Qwen、Gemini。顶部星空留作月夜书房入口。更换单人图后，记得更新该合成图和对应世界封面。
- 月海画面的左侧留给文字，主体可放在画面宽度约 63% 处。赛博缩略图要和同路径层级的全屏图一致。导入后分别检查三处入口、星空合照、视频循环和赛博场景切换。
