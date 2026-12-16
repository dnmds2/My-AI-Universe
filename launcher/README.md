# 可选的本机应用启动器

[English](#english) · Windows 10/11 · [Node.js 22+](https://nodejs.org/) · MIT

壁纸可独立使用。只有希望壁纸上的按钮打开本机应用时，才需要运行此工具。工具只在前台运行，不修改开机选项。请用普通用户账户操作，只给自己信任的壁纸副本配对。

## 配对和停用

1. 用 Lively 导入公版壁纸。保留发行包里的整个 `launcher` 文件夹。
2. 双击 `setup.cmd`。它在默认 Lively 库中查找唯一带公版标记的目录。在自定义库或多副本时，可把**已导入的壁纸文件夹**拖放到 `setup.cmd` 上。该目录须直接包含 `PROJECT_ID`、`index.html` 和 `starry`。工具拒绝写入 Git 仓库。
3. 在 Lively 中重新加载壁纸，双击 `start.cmd`，保持窗口打开。每次使用时运行一次。查看窗口列出的应用 ID，核实对应的程序后再点击。
4. 按 Ctrl+C 临时停止。双击 `uninstall.cmd` 解除配对，再重新加载壁纸。此操作会恢复默认配置，并保留自己编辑过的 `apps.json`。移除本工具无需卸载 Lively 或 Node.js。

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
  "dafeiyu": null
}
```

- 用 Windows PowerShell 的 `Get-StartApps` 核对已注册的 `AppID`。
- 可手动填入本地固定磁盘上的可信 Windows EXE 的完整路径。参数、脚本、快捷方式、网络路径、符号链接不可用。安装的应用缺失时，去掉对应条目或把值设为 `null`。
- 使用 `null` 关闭某个按钮的启动。默认配置是空对象 `{}`。
- 仅支持下表中的键。多个按钮别名共享同一个设置。

| JSON 键 / ID | 应用 / Application |
| --- | --- |
| `claude` | Claude |
| `deepseek` | DeepSeek Harness |
| `dafeiyu` | 大肥鱼 |
| `gemini` | Gemini |
| `antigravity` | Antigravity |
| `zcode` | ZCode，兼容 `glm` |
| `chatglm` | 智谱清言 |
| `gpt` | ChatGPT |
| `grok` | Cursor |
| `grok-bot` | Grok Bot |
| `grok-desktop` | Grok |
| `kimi` | Kimi |
| `kimi-code` | Kimi Code |
| `qwen` | 千问 |
| `qoder-cn` | Qoder CN |
| `opencode` | OpenCode，兼容 `study` |
| `vscode` | Visual Studio Code |

## 配对数据和排查

每次配对时生成独立的随机密钥，写到已导入副本的 `starry/launcher-config.js`。本机的 `pairing.json` 保存目录与配置摘要。**请勿分享配对后的副本、密钥或本机配置**。重新分享时使用干净的发行包。若副本或密钥泄露，先停止服务，再重新配对、重载壁纸并启动。更换壁纸副本前先解除配对。

服务器仅监听 `127.0.0.1:47839`。本机执行 `curl.exe -i http://127.0.0.1:47839/health` 应返回 204。启动请求只接受本机文件页和该壁纸在 Lively WebView2 中的虚拟来源。文件页可能共享 `null` 来源，因此所有启动请求都必须提供密钥。其他播放后端可能不兼容。遇到来源错误时检查配对目录和播放后端，保留来源限制。

| HTTP | 排查 / Troubleshooting |
| --- | --- |
| 200 | 已提交启动请求。Request dispatched. |
| 400 / 405 | 需要空的 POST 请求。Send an empty POST. |
| 401 | 配对已变更，重载或重新配对。Reload or pair again. |
| 403 | 核对播放后端和安装目录。Check the wallpaper origin and directory. |
| 404 | 应用 ID 不支持。Unsupported ID. |
| 409 | 应用未配置或已禁用。App missing or disabled. |
| 429 | 点击过快或刚启动，稍后再试。Wait before retrying. |
| 502 | 检查应用安装和权限。Check the program and permissions. |

## English

The optional foreground launcher opens installed applications on Windows 10/11 with Node.js 22 or newer. No npm install, administrator privileges, scheduled tasks, or startup entries are required.

1. Import a trusted public wallpaper package into Lively. Keep the launcher folder. Run `setup.cmd` to locate the single marked copy in Lively's standard library. For custom or multiple installations, drag the imported folder containing `PROJECT_ID` onto `setup.cmd`. Git checkouts are rejected.
2. Reload the wallpaper, run `start.cmd`, and keep the terminal open. Check the list of detected IDs before using the buttons. Use Ctrl+C to stop. Use `uninstall.cmd` to unpair and reload the wallpaper. Edited app preferences are retained.
3. Override unique Windows Start menu matches in `%LOCALAPPDATA%\MyAIUniverse\Launcher\apps.json` using the IDs and JSON above. Specify a registered `appId` listed by PowerShell's `Get-StartApps`, an absolute trusted local `exe` on a fixed drive, or `null` to disable an ID. Remove an override to restore detection. Restart the launcher after edits.
4. Keep the installed copy private. It contains a random key in `starry/launcher-config.js`. If exposed, stop, pair again, reload the wallpaper and restart. Unpair before changing folders. Distribute a clean release package.
5. The API accepts empty `POST /launch/<id>` requests with `X-Wallpaper-Key`, a matching file or virtual origin and the exact loopback Host. A successful response means Windows received a launch request. The launcher cannot guarantee an app finished starting.

Run `node --test` inside this folder. Tests pair temporary fixtures and use mocked launch callbacks. The virtual origin calculation follows Lively's [WebView2 host mapping](https://github.com/lively-community/lively/blob/core-separation/src/Lively/Lively.Player.WebView2/Extensions/WebView2/CoreWebView2Extensions.cs) and [directory identifier](https://github.com/lively-community/lively/blob/core-separation/src/Lively/Lively.Common/Helpers/LinkUtil.cs).
