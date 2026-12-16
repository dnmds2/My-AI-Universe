# 本地安全 · Security

星座版通过本地 HTML、JavaScript 和媒体文件运行。应用启动功能默认关闭。请只为自己检查过、愿意信任的副本运行配对，并使用普通用户权限。

- 配对会在已导入副本的 `starry/launcher-config.js` 中写入本机密钥。不要分享配对后的目录、导出的已配对壁纸、日志中的密钥或应用路径清单。
- 启动器是可选的前台进程。它监听 `127.0.0.1:47839`，按固定 ID 匹配程序。外部页面只取自启动器自带的固定 HTTPS 清单。网络请求无法指定网址、命令或路径。不要将端口转发到其他设备。
- 有权读取或修改壁纸的本机程序也可能读取密钥。来源检查无法隔离所有文件来源。如怀疑配置泄漏，先停止启动器并取消配对，核对文件后重新配对。
- 报告问题请先删除截图、路径和配置中的个人信息。有安全风险时请通过仓库支持的私密渠道沟通。

Only pair a trusted imported copy. Never share a paired wallpaper folder, a key or your application overrides. The optional foreground launcher uses a loopback port and a fixed application list. Local processes with file access may read the key. Stop and unpair before rotating credentials. Do not forward the port. See the [launcher guide](launcher/README.md#english) for setup and removal.
