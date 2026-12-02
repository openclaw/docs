---
read_when:
    - 你需要日志或重启网关服务
    - 网关已启动，但始终收不到回复
summary: 日志位置、服务的启动与重启，以及始终收不到回复时应检查的内容
title: 日志记录与调试
x-i18n:
    generated_at: "2026-11-29T09:31:37Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Logging and debugging"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","where-are-logs"],["accordionOpen","how-do-i-start-stop-restart-the-gateway-service"],["accordionOpen","i-closed-my-terminal-on-windows-how-do-i-restart-openclaw"],["accordionOpen","the-gateway-is-up-but-replies-never-arrive-what-should-i-check"],["accordionOpen","disconnected-from-gateway-no-reason-what-now"],["accordionOpen","telegram-setmycommands-fails-what-should-i-check"],["accordionOpen","tui-shows-no-output-what-should-i-check"],["accordionOpen","how-do-i-completely-stop-then-start-the-gateway"],["accordionOpen","eli5-openclaw-gateway-restart-vs-openclaw-gateway"],["accordionOpen","fastest-way-to-get-more-details-when-something-fails"]]
    source_hash: 460ef3377da5056a406a6929e457c521807d0f3e4fdcebf1fdfde49f5e5172b1
    source_path: help/faq/logging-and-debugging.md
    workflow: 17
---

## 日志与调试

<AccordionGroup>
  <Accordion title="日志在哪里？">
    文件日志（结构化）：位于所选状态目录下的 `logs/openclaw-YYYY-MM-DD.log`，命名配置档案则使用 `logs/openclaw-<profile>-YYYY-MM-DD.log`。备用位置参见[日志位置](https://docs.openclaw.ai/logging#where-logs-live)。通过 `logging.file` 设置固定路径；通过 `logging.level` 设置文件日志级别；通过 `--verbose` 和 `logging.consoleLevel` 设置控制台输出的详细程度。

    最快的实时日志查看方式：

    ```bash
    openclaw logs --follow
    ```

    服务/进程管理器日志（网关通过 launchd/systemd 运行时）：

    - macOS launchd 标准输出和标准错误：`~/Library/Logs/openclaw/gateway.log`（配置档案使用 `gateway-<profile>.log`；两个流共用此文件，因此在日志记录器启动前发生的启动故障也会记录在这里）。
    - Linux：`journalctl --user -u openclaw-gateway[-<profile>].service -n 200 --no-pager`。
    - Windows：`schtasks /Query /TN "OpenClaw Gateway (<profile>)" /V /FO LIST`。

    更多信息参见[故障排查](/zh-CN/gateway/troubleshooting)。

  </Accordion>

  <Accordion title="如何启动/停止/重启网关服务？">
    ```bash
    openclaw gateway status
    openclaw gateway restart
    ```

    如果你手动运行网关，`openclaw gateway --force` 可以重新占用该端口。参见[网关](/zh-CN/gateway)。

  </Accordion>

  <Accordion title="我关闭了 Windows 上的终端，该如何重启 OpenClaw？">
    Windows 有三种安装模式：

    **1) Windows Hub 本地设置**：原生应用管理由该应用拥有的本地 WSL 网关。从开始菜单或托盘打开 **OpenClaw Companion**，然后使用**网关设置**或“连接”选项卡。

    **2) 手动安装的 WSL2 网关**：网关在 Linux 内运行。
    ```powershell
    wsl
    openclaw gateway status
    openclaw gateway restart
    ```
    如果你从未安装过服务，请在前台启动：`openclaw gateway run`。

    **3) 原生 Windows CLI/网关**：直接在 Windows 中运行。
    ```powershell
    openclaw gateway status
    openclaw gateway restart
    ```
    如果你手动运行它（未安装服务）：`openclaw gateway run`。

    文档：[Windows](/zh-CN/platforms/windows)、[网关服务运行手册](/zh-CN/gateway)。

  </Accordion>

  <Accordion title="网关已启动，但始终收不到回复。应该检查什么？">
    快速健康检查：

    ```bash
    openclaw status
    openclaw models status
    openclaw channels status
    openclaw logs --follow
    ```

    常见原因：**网关主机**上未加载模型认证信息（检查 `models status`）、渠道配对/允许列表阻止了回复（检查渠道配置和日志），或打开 WebChat/仪表盘时未使用正确的令牌。如果是远程连接，请确认隧道/Tailscale 连接正常，且网关 WebSocket 可访问。

    文档：[渠道](/zh-CN/channels)、[故障排查](/zh-CN/gateway/troubleshooting)、[远程访问](/zh-CN/gateway/remote)。

  </Accordion>

  <Accordion title='“与网关断开连接：未提供原因”——该怎么办？'>
    这通常表示界面失去了 WebSocket 连接。请检查：网关是否正在运行（`openclaw gateway status`）？运行是否正常（`openclaw status`）？界面是否使用了正确的令牌（`openclaw dashboard`）？如果是远程连接，隧道/Tailscale 链路是否正常？

    然后实时查看日志：

    ```bash
    openclaw logs --follow
    ```

    文档：[仪表盘](/zh-CN/web/dashboard)、[远程访问](/zh-CN/gateway/remote)、[故障排查](/zh-CN/gateway/troubleshooting)。

  </Accordion>

  <Accordion title="Telegram setMyCommands 失败。应该检查什么？">
    ```bash
    openclaw channels status
    openclaw channels logs --channel telegram
    ```

    然后根据错误进行排查：

    - `BOT_COMMANDS_TOO_MUCH`：Telegram 菜单条目过多。OpenClaw 已经会按 Telegram 的限制裁减条目，并以更少的命令重试，但仍可能丢弃部分菜单条目。请减少插件/技能/自定义命令，或在不需要菜单时禁用 `channels.telegram.commands.native`。
    - `TypeError: fetch failed`、`Network request for 'setMyCommands' failed!` 或类似网络错误：如果运行在 VPS 上或通过代理连接，请确认允许出站 HTTPS 连接，且 `api.telegram.org` 的 DNS 解析正常。

    如果网关位于远程主机，请在网关主机上检查日志。

    文档：[Telegram](/zh-CN/channels/telegram)、[渠道故障排查](/zh-CN/channels/troubleshooting)。

  </Accordion>

  <Accordion title="TUI 没有输出。应该检查什么？">
    ```bash
    openclaw status
    openclaw models status
    openclaw logs --follow
    ```

    在 TUI 中，使用 `/status` 查看当前状态。如果你希望在聊天渠道中收到回复，请确认已启用投递（`/deliver on`）。

    文档：[TUI](/zh-CN/web/tui)、[斜杠命令](/zh-CN/tools/slash-commands)。

  </Accordion>

  <Accordion title="如何完全停止网关后再启动？">
    如果你安装了服务（macOS 上使用 launchd，Linux 上使用 systemd）：

    ```bash
    openclaw gateway stop
    openclaw gateway start
    ```

    在前台运行时，按 Ctrl-C 停止，然后执行 `openclaw gateway run`。

    文档：[网关服务运行手册](/zh-CN/gateway)。

  </Accordion>

  <Accordion title="通俗解释：openclaw gateway restart 与 openclaw gateway">
    `openclaw gateway restart` 会重启**后台服务**（launchd/systemd）。`openclaw gateway` 会在当前终端会话中**以前台方式**运行网关。如果安装了服务，请使用 gateway 子命令；如果只是临时运行一次，直接使用前台运行命令即可。
  </Accordion>

  <Accordion title="发生故障时获取更多详细信息的最快方式">
    使用 `--verbose` 启动网关，以获取更详细的控制台输出，然后检查日志文件中的渠道认证、模型路由和 RPC 错误。
  </Accordion>
</AccordionGroup>
