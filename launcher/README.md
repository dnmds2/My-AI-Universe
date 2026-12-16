# 可选的本机应用启动器

[English](#english) · Windows 10/11 · MIT

## 配对和停用

1. 用 Lively 导入 Lively.zip，选中壁纸。Windows x64 整合包内置 Node.js。单独下载 Launcher.zip 时需要 [Node.js 22+](https://nodejs.org/)。请保留解压得到的 `launcher` 和 `wallpaper` 两个目录，后者提供固定的官网列表。
2. 使用普通账户在信任的副本上运行 `launcher/start.cmd`。它会给默认 Lively 库中唯一的公版副本配对并启动。自定义库或有多个副本时，把已导入的壁纸目录拖到 `start.cmd`。该目录应直接含有 `PROJECT_ID`、`index.html` 和 `starry`。工具拒绝写入 Git 仓库。
3. 等待 Ready，首次配对后重新加载壁纸。保持窗口打开，可最小化。以后登录时重新运行 `start.cmd` 即可。需要重置密钥时，先停止服务，再用 `setup.cmd` 重新配对并重载。
4. 按 Ctrl+C 停止。更换配对目录或移除工具时，运行 `uninstall.cmd` 解除配对后重载壁纸。自定义设置会保留。若从旧版升级，请先解除旧副本配对，清除 `apps.json` 中已不支持的键。

点击时优先启动开始菜单中唯一匹配的应用。未检测到时，通过 Windows 默认浏览器打开下表中的官网。安装由用户自行完成。新安装后等几秒再点，已识别应用的列表最多缓存 30 秒。识别失败、同名冲突、配置无效或已禁用时均不会跳转。未连接时只显示操作提示和可手动访问的链接。

命令行也可以直接运行以下命令。把示例路径替换为本机已导入的壁纸目录。

```powershell
node .\cli.mjs setup "X:\Lively Library\Imported Wallpaper"
node .\cli.mjs check
node .\cli.mjs start
# 按 Ctrl+C 后
node .\cli.mjs uninstall
```

## 自定义软件

先在开始菜单查找唯一同名的应用。在 `%LOCALAPPDATA%\MyAIUniverse\Launcher\apps.json` 中可以覆盖识别结果，未填写的按钮继续自动识别。修改后重启启动器。下面是格式示例，请使用实际安装的路径和 ID。

```json
{
  "vscode": { "appId": "Microsoft.VisualStudioCode" },
  "kimi-code": { "exe": "X:\\Tools\\Kimi Code\\Kimi Code.exe" },
  "grok-bot": null
}
```

- 用 Windows PowerShell 的 `Get-StartApps` 核对已注册的 `AppID`。
- 可手动填入本地固定磁盘上的可信 Windows EXE 的完整路径。参数、脚本、快捷方式、网络路径、符号链接不可用。安装的应用缺失时，去掉对应条目或把值设为 `null`。
- 使用 `null` 同时关闭启动和官网跳转。默认配置是空对象 `{}`。
- 仅支持下表中的键。多个按钮别名共享同一个设置。

| JSON 键 / ID | 应用与官网 / Official pages |
| --- | --- |
| `claude` | [Claude](https://claude.com/download) |
| `deepseek` | [DeepSeek Harness](https://www.deepseek.com/harness/) |
| `gemini` | [Gemini](https://gemini.google/desktop/) |
| `antigravity` | [Antigravity](https://antigravity.google/download/) |
| `zcode` | [ZCode，兼容 `glm`](https://zcode.z.ai/cn/docs/install) |
| `chatglm` | [智谱清言](https://chatglm.cn/download) |
| `gpt` | [ChatGPT](https://chatgpt.com/download/) |
| `grok` | [Cursor](https://cursor.com/download) |
| `grok-bot` | [Grok Bot](https://grok.com/bot/download) |
| `grok-desktop` | [Grok](https://grok.com/product/download) |
| `kimi` | [Kimi](https://www.kimi.com/products/download) |
| `kimi-code` | [Kimi Code](https://www.kimi.com/products/download) |
| `qwen` | [千问](https://www.qianwen.com/quarkchat/download) |
| `qoder-cn` | [Qoder CN](https://qoder.cn/download) |
| `opencode` | [OpenCode，兼容 `study`](https://opencode.ai/download) |
| `vscode` | [Visual Studio Code](https://code.visualstudio.com/Download) |

## 配对数据和排查

每次配对时生成独立的随机密钥，写到已导入副本的 `starry/launcher-config.js`。本机的 `pairing.json` 保存目录与配置摘要。**请勿分享配对后的副本、密钥或本机配置**。重新分享时使用干净的发行包。若副本或密钥泄露，先停止服务，再重新配对、重载壁纸并启动。更换壁纸副本前先解除配对。

服务器仅监听 `127.0.0.1:47839`。本机执行 `curl.exe -i http://127.0.0.1:47839/health` 应返回 204。启动请求只接受本机文件页和该壁纸在 Lively WebView2 中的虚拟来源。文件页可能共享 `null` 来源，因此所有启动请求都必须提供密钥。其他播放后端可能不兼容。遇到来源错误时检查配对目录和播放后端，保留来源限制。

| HTTP | 排查 / Troubleshooting |
| --- | --- |
| 200 | 已提交启动请求。Request dispatched. |
| 202 | 已请求在默认浏览器中打开官网。Official page dispatched. |
| 400 / 405 | 需要空的 POST 请求。Send an empty POST. |
| 401 | 配对已变更，重载或重新配对。Reload or pair again. |
| 403 | 核对播放后端和安装目录。Check the wallpaper origin and directory. |
| 404 | 应用 ID 不支持。Unsupported ID. |
| 409 | 同名或无法安全启动。Ambiguous or unsupported Start menu entry. |
| 422 | 自定义设置不可用。Invalid override. |
| 423 | 本机已禁用。Disabled by local preferences. |
| 429 | 点击过快或刚启动，稍后再试。Wait before retrying. |
| 502 | 检查应用安装和权限。Check the program and permissions. |

## English

1. Import a trusted Lively.zip. Keep the extracted launcher and wallpaper directories together. Node.js is bundled on Windows x64. The standalone launcher ZIP requires Node.js 22+.
2. Run `launcher/start.cmd` to pair and start. For a custom library or multiple copies, drag the imported folder onto it. Reload once after pairing. Keep the window open. Run again each session. Stop with Ctrl+C. Run `uninstall.cmd` to unpair before changing copies. Missing apps open the official pages listed above. Local conflicts, detection errors and disabled entries never open a page.
3. Override unique Windows Start menu matches in `%LOCALAPPDATA%\MyAIUniverse\Launcher\apps.json` using the IDs and JSON above. Specify a registered `appId` listed by PowerShell's `Get-StartApps`, an absolute trusted local `exe` on a fixed drive, or `null` to disable an ID. Remove an override to restore detection. Restart the launcher after edits.
4. Keep the installed copy private. It contains a random key in `starry/launcher-config.js`. If exposed, stop, pair again, reload the wallpaper and restart. Unpair before changing folders. Distribute a clean release package.
5. The API accepts empty `POST /launch/<id>` requests with `X-Wallpaper-Key`, a matching file or virtual origin and the exact loopback Host. A successful response means Windows received a launch request. The launcher cannot guarantee an app finished starting.

Run `node --test` inside this folder. Tests pair temporary fixtures and use mocked launch callbacks. The virtual origin calculation follows Lively's [WebView2 host mapping](https://github.com/lively-community/lively/blob/core-separation/src/Lively/Lively.Player.WebView2/Extensions/WebView2/CoreWebView2Extensions.cs) and [directory identifier](https://github.com/lively-community/lively/blob/core-separation/src/Lively/Lively.Common/Helpers/LinkUtil.cs).
