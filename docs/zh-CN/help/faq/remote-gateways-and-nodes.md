---
read_when:
    - 你在 VPS 或另一台机器上运行网关
    - 你正在添加节点或接入 Tailscale
summary: 命令传播、Tailscale 配置、多设备节点以及远程应用配置
title: 远程网关和节点
x-i18n:
    generated_at: "2026-11-29T10:24:33Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Remote gateways and nodes"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","how-do-commands-propagate-between-telegram-the-gateway-and-nodes"],["accordionOpen","how-can-my-agent-access-my-computer-if-the-gateway-is-hosted-remotely"],["accordionOpen","tailscale-is-connected-but-i-get-no-replies-what-now"],["accordionOpen","can-two-openclaw-instances-talk-to-each-other-local-vps"],["accordionOpen","do-i-need-separate-vpses-for-multiple-agents"],["accordionOpen","is-there-a-benefit-to-using-a-node-on-my-personal-laptop-instead-of-ssh-from-a-vps"],["accordionOpen","do-nodes-run-a-gateway-service"],["accordionOpen","is-there-an-api-rpc-way-to-apply-config"],["accordionOpen","minimal-sane-config-for-a-first-install"],["accordionOpen","how-do-i-set-up-tailscale-on-a-vps-and-connect-from-my-mac"],["accordionOpen","how-do-i-connect-a-mac-node-to-a-remote-gateway-tailscale-serve"],["accordionOpen","should-i-install-on-a-second-laptop-or-just-add-a-node"]]
    source_hash: 1071e3e90290f4152302ad99c3b230410f53148d897cf7356e92fc5e83da8482
    source_path: help/faq/remote-gateways-and-nodes.md
    workflow: 17
---

## 远程网关和节点

<AccordionGroup>
  <Accordion title="命令如何在 Telegram、网关和节点之间传递？">
    Telegram 消息由**网关**处理，网关运行智能体，只有在需要节点工具时，才通过**网关 WebSocket** 调用节点：

    Telegram -> 网关 -> 智能体 -> `node.*` -> 节点 -> 网关 -> Telegram

    节点看不到来自提供商的入站流量；它们只接收节点 RPC 调用。

  </Accordion>

  <Accordion title="如果网关托管在远程，智能体如何访问我的电脑？">
    将你的电脑配对为**节点**。网关在其他位置运行，但可以通过网关 WebSocket 调用本地机器上的 `node.*` 工具（屏幕、摄像头、系统）。

    1. 在始终在线的主机（VPS/家庭服务器）上运行网关。
    2. 将网关主机和你的电脑接入同一个 tailnet。
    3. 检查网关 WS 是否可达（绑定 tailnet 或使用 SSH 隧道）。
    4. 在本地打开 macOS 应用，以**通过 SSH 远程连接**模式（或直接通过 tailnet）连接，使其注册为节点。
    5. 批准节点：
       ```bash
       openclaw devices list
       openclaw devices approve <requestId>
       ```

    无需单独的 TCP 桥接；节点通过网关 WebSocket 连接。

    安全提醒：配对 macOS 节点会允许在该机器上执行 `system.run`。仅配对你信任的设备；请查阅[安全](/zh-CN/gateway/security)。

    文档：[节点](/zh-CN/nodes)、[网关协议](/zh-CN/gateway/protocol)、[macOS 远程模式](/zh-CN/platforms/mac/remote)、[安全](/zh-CN/gateway/security)。

  </Accordion>

  <Accordion title="Tailscale 已连接，但收不到回复。该怎么办？">
    检查基本状态：

    ```bash
    openclaw gateway status
    openclaw status
    openclaw channels status
    ```

    然后验证身份认证和路由：如果使用 Tailscale Serve，请确认 `gateway.auth.allowTailscale` 设置正确；如果通过 SSH 隧道连接，请确认隧道已建立且指向正确的端口；确认私信/群组允许列表包含你的账户。

    文档：[Tailscale](/zh-CN/gateway/tailscale)、[远程访问](/zh-CN/gateway/remote)、[渠道](/zh-CN/channels)。

  </Accordion>

  <Accordion title="两个 OpenClaw 实例能否相互通信（本地 + VPS）？">
    可以，不过没有内置的机器人间桥接功能。

    **最简单的方式**：使用两个机器人都能访问的普通聊天渠道（Slack/Telegram/WhatsApp）。让机器人 A 向机器人 B 发送消息，然后让机器人 B 照常回复。

    **CLI 桥接（通用）**：运行脚本，通过 `openclaw agent --message ... --deliver` 调用另一个网关，目标设为另一个机器人正在监听的聊天。如果其中一个机器人位于远程 VPS 上，请通过 SSH/Tailscale 将 CLI 指向该远程网关（参见[远程访问](/zh-CN/gateway/remote)）：

    ```bash
    openclaw agent --message "Hello from local bot" --deliver --channel telegram --reply-to <chat-id>
    ```

    添加防护措施，避免两个机器人无限循环回复（仅在被提及时响应、渠道允许列表，或“不要回复机器人消息”规则）。

    文档：[远程访问](/zh-CN/gateway/remote)、[智能体 CLI](/zh-CN/cli/agent)、[智能体发送](/zh-CN/tools/agent-send)。

  </Accordion>

  <Accordion title="多个智能体需要各自独立的 VPS 吗？">
    不需要。一个网关可以承载多个智能体，每个智能体都有自己的工作区、默认模型设置和路由——这是常规配置，比每个智能体各用一台 VPS 更便宜、更简单。仅在需要强隔离（安全边界），或配置差异很大且不希望共用时，才使用独立的 VPS。
  </Accordion>

  <Accordion title="与从 VPS 通过 SSH 访问相比，在个人笔记本电脑上使用节点有什么好处？">
    有：节点是从远程网关访问笔记本电脑的首选方式，提供的功能也不局限于 shell 访问。网关可在 macOS、Linux 和 Windows（原生或 WSL2）上运行，且资源占用很低（小型 VPS 或 Raspberry Pi 级别的设备即可；4 GB 内存已很充裕），因此常见配置是使用一台始终在线的主机，再将笔记本电脑作为节点。

    - **无需入站 SSH 连接** - 节点通过设备配对，主动向网关 WebSocket 发起连接。
    - **更安全的执行控制** - `system.run` 受该笔记本电脑上的节点允许列表/审批机制控制。
    - **更多设备工具** - 除了 `system.run`，节点还提供 `camera` 和 `screen`；Mac 还提供小组件面板。
    - **本地浏览器自动化** - 网关仍运行在 VPS 上，但可通过节点主机在本地运行 Chrome，或通过 Chrome MCP 连接本地 Chrome。

    SSH 适合临时的 shell 访问；对于持续运行的智能体工作流和设备自动化，节点更简单。

    文档：[节点](/zh-CN/nodes)、[节点 CLI](/zh-CN/cli/nodes)、[浏览器](/zh-CN/tools/browser)。

  </Accordion>

  <Accordion title="节点会运行网关服务吗？">
    不会。每台主机应仅运行**一个网关**，除非你有意运行相互隔离的配置档案（参见[多个网关](/zh-CN/gateway/multiple-gateways)）。节点是连接到网关的外围设备（iOS/Android 节点，或菜单栏应用中的 macOS“节点模式”）。有关无头节点主机和 CLI 控制，请参见[节点主机 CLI](/zh-CN/cli/node)。

    网关的绑定地址、端口及其他启动设置需要完全重启才能生效。
    托管的插件功能界面可通过插件热重载进行更新。有关
    各项设置的规则，请参见[配置热重载](/gateway/configuration/hot-reload)。

  </Accordion>

  <Accordion title="是否可以通过 API / RPC 应用配置？">
    可以：

    - `config.schema.lookup`：在写入前，检查一个配置子树及其浅层模式节点、匹配的 UI 提示和直接子项摘要。
    - `config.get`：获取当前快照及其哈希值。
    - `config.patch`：安全的局部更新（大多数 RPC 编辑的首选方式）；尽可能热重载，必要时重启。
    - `config.apply`：验证并替换完整配置；尽可能热重载，必要时重启。
    - 面向智能体的 `gateway` 运行时工具仍会拒绝重写 `tools.exec.ask` / `tools.exec.security`；旧版 `tools.bash.*` 别名会被规范化为相同的受保护路径。

  </Accordion>

  <Accordion title="首次安装的最小合理配置">
    ```json5
    {
      agents: { defaults: { workspace: "~/.openclaw/workspace" } },
      channels: { whatsapp: { allowFrom: ["+15555550123"] } },
    }
    ```

    设置你的工作区，并限制谁可以触发机器人。

  </Accordion>

  <Accordion title="如何在 VPS 上设置 Tailscale 并从 Mac 连接？">
    1. **在 VPS 上安装并登录**：
       ```bash
       curl -fsSL https://tailscale.com/install.sh | sh
       sudo tailscale up
       ```
    2. 使用 Tailscale 应用**在 Mac 上安装并登录**，接入同一个 tailnet。
    3. 在 Tailscale 管理控制台中**启用 MagicDNS**，使 VPS 具有稳定的名称。
    4. **使用 tailnet 主机名**：SSH `ssh user@your-vps.tailnet-xxxx.ts.net`；网关 WS `ws://your-vps.tailnet-xxxx.ts.net:18789`。

    如需不通过 SSH 访问控制界面，请在 VPS 上使用 Tailscale Serve：

    ```bash
    openclaw gateway --tailscale serve
    ```

    这样会使网关保持绑定到回环地址，并通过 Tailscale 提供 HTTPS 访问。参见 [Tailscale](/zh-CN/gateway/tailscale)。

  </Accordion>

  <Accordion title="如何将 Mac 节点连接到远程网关（Tailscale Serve）？">
    Serve 对外提供**网关控制界面 + WS**；节点通过同一个网关 WS 端点连接。

    1. 确保 VPS 和 Mac 位于同一个 tailnet。
    2. 以远程模式使用 macOS 应用（SSH 目标可以是 tailnet 主机名）——它会通过隧道转发网关端口，并作为节点连接。
    3. 批准节点：
       ```bash
       openclaw devices list
       openclaw devices approve <requestId>
       ```

    文档：[网关协议](/zh-CN/gateway/protocol)、[发现](/zh-CN/gateway/discovery)、[macOS 远程模式](/zh-CN/platforms/mac/remote)。

  </Accordion>

  <Accordion title="应该在第二台笔记本电脑上安装网关，还是只添加一个节点？">
    如果在第二台笔记本电脑上**只需要本地工具**（屏幕/摄像头/exec），将其添加为**节点**即可——共用一个网关，无需重复配置。节点提供的本地工具取决于其平台。有关各平台的默认配置，请参见[节点](/zh-CN/nodes)。仅在需要**强隔离**或两个完全独立的机器人时，才安装第二个网关。

    文档：[节点](/zh-CN/nodes)、[节点 CLI](/zh-CN/cli/nodes)、[多个网关](/zh-CN/gateway/multiple-gateways)。

  </Accordion>
</AccordionGroup>
