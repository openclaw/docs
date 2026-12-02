---
read_when:
    - 网关无法绑定或报告已在运行
    - 你正在将客户端连接到另一处的 Gateway
summary: 网关端口、远程模式客户端、绑定地址，以及运行多个网关
title: 网关端口、已在运行和远程模式
x-i18n:
    generated_at: "2026-11-29T08:59:39Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Gateway: ports, \"already running\", and remote mode"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","what-port-does-the-gateway-use"],["accordionOpen","why-does-openclaw-gateway-status-report-a-running-process-but-a-failed-connection"],["accordionOpen","why-does-openclaw-gateway-status-show-config-cli-and-config-service-different"],["accordionOpen","what-does-another-gateway-instance-is-already-listening-mean"],["accordionOpen","how-do-i-run-openclaw-in-remote-mode-client-connects-to-a-gateway-elsewhere"],["accordionOpen","the-control-ui-says-unauthorized-or-keeps-reconnecting-what-now"],["accordionOpen","i-set-gateway-bind-tailnet-but-it-listens-only-on-loopback"],["accordionOpen","can-i-run-multiple-gateways-on-the-same-host"],["accordionOpen","what-does-invalid-handshake-code-1008-mean"]]
    source_hash: d90857d3dfc1edb3bcf003d623d0a360edd68c19f8855f5fe447ed7cc15b4cf3
    source_path: help/faq/gateway-ports-and-remote-mode.md
    workflow: 17
---

## 网关：端口、“已在运行”和远程模式

<AccordionGroup>
  <Accordion title="网关使用哪个端口？">
    `gateway.port` 控制 WebSocket + HTTP（控制界面、钩子等）共用的单个多路复用端口。优先级：

    ```text
    --port > OPENCLAW_GATEWAY_PORT > gateway.port > 命名配置档案的默认值 > 18789
    ```

    对于 `dev`，命名配置档案的默认值为 `19001`；其他命名配置档案则使用根据配置档案名称派生的端口（`--profile <name>` 或 `OPENCLAW_PROFILE`）。当 `--profile dev` 选定配置档案且 `OPENCLAW_GATEWAY_PORT` 未设置时，CLI 会设置 `OPENCLAW_GATEWAY_PORT=19001`，因此 `19001` 的优先级高于 `gateway.port`。

  </Accordion>

  <a id="why-does-openclaw-gateway-status-say-runtime-running-but-connectivity-probe-failed" />

  <Accordion title='为什么 openclaw gateway status 报告进程正在运行，但连接失败？'>
    “运行中”是**进程管理器**（launchd/systemd/schtasks）所看到的状态；连通性检查则是 CLI 实际连接到网关 WebSocket。在 `openclaw gateway status` 中，将连接目标 URL 与 `Listening:`（实际绑定到端口的进程）进行比较；当进程仍在运行但端口未处于监听状态时，检查 `Last gateway error:` 以了解失败原因。
  </Accordion>

  <Accordion title='为什么 openclaw gateway status 显示的“配置（CLI）”与“配置（服务）”不同？'>
    你正在编辑一个配置文件，而服务使用的是另一个配置文件（通常是 `--profile` / `OPENCLAW_STATE_DIR` 不匹配）。

    修复方法：在你希望服务使用的同一个 `--profile` / 环境中运行：

    ```bash
    openclaw gateway install --force
    ```

  </Accordion>

  <Accordion title='“另一个网关实例已在监听”是什么意思？'>
    OpenClaw 在启动时立即绑定 WebSocket 监听器（默认 `ws://127.0.0.1:18789`），以此实施运行时锁。如果绑定失败并返回 `EADDRINUSE`，它会抛出 `GatewayLockError`（“另一个网关实例已在监听”）。

    修复方法：停止另一个实例、释放端口，或使用 `openclaw gateway --port <port>` 运行。

  </Accordion>

  <Accordion title="如何以远程模式运行 OpenClaw（客户端连接到其他位置的网关）？">
    设置 `gateway.mode: "remote"` 并指向远程 WebSocket URL，也可以提供基于共享密钥的远程凭据：

    ```json5
    {
      gateway: {
        mode: "remote",
        remote: {
          url: "ws://gateway.tailnet:18789",
          token: "your-token",
          password: "your-password",
        },
      },
    }
    ```

    - `openclaw gateway` 仅在 `gateway.mode` 为 `local` 时启动（或在你传入覆盖标志时启动）。
    - macOS 应用会监视配置文件，并在这些值发生变化时实时切换模式。
    - `gateway.remote.token` / `.password` 仅为客户端的远程凭据；它们本身不会启用本地网关身份验证。

  </Accordion>

  <Accordion title='控制界面提示“未授权”（或不断重新连接），该怎么办？'>
    你的网关身份验证流程与界面的身份验证方式不匹配。

    事实（来自代码）：

    - 控制界面将令牌保存在 `sessionStorage` 中，其作用域限定为当前浏览器标签页和选定的网关 URL，因此在同一标签页中刷新后仍可继续使用，无需在 localStorage 中长期持久化保存令牌。
    - 在 `AUTH_TOKEN_MISMATCH` 情况下，当网关返回重试提示（`canRetryWithDeviceToken=true`、`recommendedNextStep=retry_with_device_token`）时，受信任的客户端可以使用缓存的设备令牌进行一次受限重试。
    - 该缓存令牌重试会复用与设备令牌一同保存的已获批准的缓存权限范围；显式使用 `deviceToken` / 显式使用 `scopes` 的调用方会保留其请求的权限范围集合，而不会继承缓存的权限范围。
    - 在该重试流程之外，连接身份验证的优先级从高到低依次为：显式共享令牌/密码、显式 `deviceToken`、已存储的设备令牌、引导令牌。
    - 内置设置码引导流程会返回一个带有 `scopes: []` 的节点设备令牌，以及一个用于受信任移动端引导设置的受限操作员移交令牌。操作员移交机制可以读取设置时的原生配置，但不会授予配对修改权限范围或 `operator.admin`。

    修复方法：

    - 最快的方法：`openclaw dashboard`（打印并复制仪表盘 URL，尝试打开；在无图形界面环境中会显示 SSH 提示）。
    - 尚无令牌：`openclaw doctor --generate-gateway-token`。
    - 远程：先使用 `ssh -N -L 18789:127.0.0.1:18789 user@host` 建立隧道，然后打开 `http://127.0.0.1:18789/`。
    - 共享密钥模式：设置 `gateway.auth.token` / `OPENCLAW_GATEWAY_TOKEN` 或 `gateway.auth.password` / `OPENCLAW_GATEWAY_PASSWORD`，然后在控制界面设置中粘贴匹配的密钥。
    - Tailscale Serve 模式：确认已启用 `gateway.auth.allowTailscale`，且你打开的是 Serve URL，而不是绕过 Tailscale 身份标头的原始回环/tailnet URL。
    - 受信任代理模式：确认你通过已配置的身份感知代理访问。同一主机上的回环代理还需要 `gateway.auth.trustedProxy.allowLoopback = true`。
    - 重试一次后仍不匹配：轮换/重新批准已配对的设备令牌：
      ```bash
      openclaw devices list
      openclaw devices rotate --device <id> --role operator
      ```
    - 轮换被拒绝：已配对设备的会话只能轮换其**自身**的设备令牌，除非它们还具有 `operator.admin`，且显式指定的 `--scope` 值不能超出调用方当前的操作员权限范围。
    - 仍未解决：使用 `openclaw status --all` 并参阅[故障排查](/zh-CN/gateway/troubleshooting)。身份验证详情请参阅[仪表盘](/zh-CN/web/dashboard)。

  </Accordion>

  <Accordion title="我设置了 gateway.bind tailnet，但它只监听回环地址">
    `tailnet` 绑定模式会从你的网络接口中选取一个 Tailscale IP（100.64.0.0/10）。如果机器未接入 Tailscale（或接口已关闭），网关会回退到回环地址，而不会暴露其他网络接口。

    修复方法：在该主机上启动 Tailscale 并重启网关，或显式切换到 `gateway.bind: "loopback"` / `"lan"`。

    `tailnet` 是显式指定；`auto` 优先使用回环地址。使用 `gateway.bind: "tailnet"` 可将非回环地址的暴露范围限制在 Tailnet 内，同时保留所需的同一主机上的 `127.0.0.1` 监听器。

  </Accordion>

  <Accordion title="可以在同一台主机上运行多个网关吗？">
    通常不需要——一个网关可以运行多个消息渠道和智能体。仅在需要冗余（例如救援机器人）或强隔离时使用多个网关，并为每个网关配置各自的 `OPENCLAW_CONFIG_PATH`、`OPENCLAW_STATE_DIR`、`agents.defaults.workspace` 和唯一的 `gateway.port` 来进行隔离；对于常规派生端口范围，基础端口之间至少要相隔 120。显式沙箱/浏览器/CDP 端口覆盖设置和高位基础端口回退仍可能产生重叠，因此应单独检查这些端口。

    建议：每个实例使用 `openclaw --profile <name> ...`（自动创建 `~/.openclaw-<name>`），每个配置档案的配置使用唯一的 `gateway.port`（手动运行时则使用 `--port`），并通过 `openclaw --profile <name> gateway install` 为每个配置档案设置服务。

    配置档案还会为服务名称添加后缀：launchd `ai.openclaw.<profile>`、systemd `openclaw-gateway-<profile>.service`、Windows `OpenClaw Gateway (<profile>)`。不带限定信息的 `openclaw-gateway` systemd 单元仅用于默认配置档案；重命名前的旧 systemd 单元名称 `clawdbot-gateway` 会自动迁移。

    完整指南：[多个网关](/zh-CN/gateway/multiple-gateways)。

  </Accordion>

  <Accordion title='“无效握手”/代码 1008 是什么意思？'>
    网关是一个 **WebSocket 服务器**，要求第一条消息为 `connect` 帧。任何其他消息都会导致连接以**代码 1008**（违反策略）关闭。

    常见原因：你在浏览器中打开了 **HTTP** URL，而不是使用 WS 客户端；使用了错误的端口/路径；或代理/隧道移除了身份验证标头，或发送了非网关请求。

    修复方法：使用 WS URL（`ws://<host>:18789`，或通过 HTTPS 使用 `wss://...`），不要在普通浏览器标签页中打开 WS 端口，并在启用身份验证时将令牌/密码包含在 `connect` 帧中。CLI/TUI 示例：

    ```bash
    openclaw tui --url ws://<host>:18789 --token <token>
    ```

    协议详情：[网关协议](/zh-CN/gateway/protocol)。

  </Accordion>
</AccordionGroup>
