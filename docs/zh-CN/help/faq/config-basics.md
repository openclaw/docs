---
read_when:
    - 你正在首次编辑配置
    - 你需要网页搜索、浏览器控制或配置恢复
summary: 配置格式与位置、重启、网页搜索、config.apply 恢复和浏览器控制
title: 配置基础
x-i18n:
    generated_at: "2026-11-29T08:05:17Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Config basics"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","what-format-is-the-config-where-is-it"],["accordionOpen","i-set-gateway-bind-lan-or-tailnet-and-now-nothing-listens-the-ui-says-unauthorized"],["accordionOpen","why-do-i-need-a-token-on-localhost-now"],["accordionOpen","do-i-have-to-restart-after-changing-config"],["accordionOpen","how-do-i-enable-web-search-and-web-fetch"],["accordionOpen","config-apply-wiped-my-config-how-do-i-recover-and-avoid-this"],["accordionOpen","how-do-i-run-a-central-gateway-with-specialized-workers-across-devices"],["accordionOpen","can-the-openclaw-browser-run-headless"],["accordionOpen","how-do-i-use-brave-for-browser-control"]]
    source_hash: 0e6e60fa8e3b972b1773228cf17c792bdd5f5318a689524cc4d79086dc982006
    source_path: help/faq/config-basics.md
    workflow: 17
---

## 配置基础

<AccordionGroup>
  <Accordion title="配置是什么格式？存放在哪里？">
    OpenClaw 从 `$OPENCLAW_CONFIG_PATH`（默认：`~/.openclaw/openclaw.json`）读取可选的 **JSON5** 配置。如果文件不存在，则使用相对安全的默认设置，包括默认工作区 `~/.openclaw/workspace`。
  </Accordion>

  <Accordion title='我设置了 gateway.bind: "lan"（或 "tailnet"），现在没有任何监听 / 界面提示未授权'>
    绑定非回环地址**必须配置有效的网关认证方式**：共享密钥认证（令牌或密码），或在正确配置的身份感知反向代理后使用 `gateway.auth.mode: "trusted-proxy"`。

    ```json5
    {
      gateway: {
        bind: "lan",
        auth: {
          mode: "token",
          token: "replace-me",
        },
      },
    }
    ```

    - `gateway.remote.token` / `.password` 本身**不会**启用本地网关认证；只有在未设置 `gateway.auth.*` 时，本地调用路径才能使用 `gateway.remote.*` 作为回退。
    - 对于密码认证，需设置 `gateway.auth.mode: "password"` 以及 `gateway.auth.password`（或 `OPENCLAW_GATEWAY_PASSWORD`）。
    - 如果通过 SecretRef 显式配置了 `gateway.auth.token` / `.password`，但无法解析，认证会停止，不会回退到远程凭据。
    - 使用共享密钥的控制界面通过 `connect.params.auth.token` 或 `connect.params.auth.password`（存储在应用/界面设置中）进行认证。Tailscale Serve 或 `trusted-proxy` 等携带身份信息的模式则使用请求头——避免将共享密钥放入 URL。
    - 使用 `gateway.auth.mode: "trusted-proxy"` 时，同一主机上的回环反向代理需要显式设置 `gateway.auth.trustedProxy.allowLoopback = true`，并在 `gateway.trustedProxies` 中添加回环地址条目。

  </Accordion>

  <Accordion title="为什么现在访问 localhost 也需要令牌？">
    OpenClaw 默认强制执行网关认证，包括回环连接。如果未显式配置认证方式，启动时会采用令牌模式，并为本次启动生成仅在运行时有效的令牌，因此本地 WS 客户端必须进行认证。这可阻止其他本地进程调用网关。

    在通过回环地址全新启动时，网关会在 `/readyz` 之前准备好同一用户的标准 CLI 设备凭据，因此常规的 `openclaw` CLI 调用无需持久化生成的令牌即可完成认证。其他客户端仍需显式配置共享密钥或获得批准的设备配对。

    当客户端需要在重启后仍保持不变的密钥时，请显式配置 `gateway.auth.token`、`gateway.auth.password`、`OPENCLAW_GATEWAY_TOKEN` 或 `OPENCLAW_GATEWAY_PASSWORD`。也可以选择密码模式，或为身份感知反向代理选择 `trusted-proxy`。要开放回环访问，请显式设置 `gateway.auth.mode: "none"`。`openclaw doctor --generate-gateway-token` 可随时生成令牌。

  </Accordion>

  <Accordion title="更改配置后必须重启吗？">
    网关会监视配置并支持热重载：`gateway.reload.mode: "hybrid"`（默认）会热应用安全的更改，并在发生关键更改时重启。`off` 会禁用配置重载；早期的 `hot` 和 `restart` 模式已停用。大多数 `tools.*`、`agents.*` 策略、`session.*` 和 `messages.*` 更改会立即生效，完全无需重载操作；`gateway.*` 的绑定地址/端口更改需要重启。
  </Accordion>

  <Accordion title="如何启用网页搜索（和网页抓取）？">
    `web_fetch` 无需 API 密钥即可使用。`web_search` 则取决于所选的提供商：

    | 提供商 | 是否免密钥 | 环境变量 |
    | --- | --- | --- |
    | Brave | 否 | `BRAVE_API_KEY` |
    | DuckDuckGo | 是（基于 HTML 的非官方方式） | - |
    | Exa | 否 | `EXA_API_KEY` |
    | Firecrawl | 否 | `FIRECRAWL_API_KEY` |
    | Gemini | 否 | `GEMINI_API_KEY` |
    | Grok | 否（xAI OAuth 或密钥） | `XAI_API_KEY` |
    | Kimi | 否 | `KIMI_API_KEY` 或 `MOONSHOT_API_KEY` |
    | MiniMax Search | 否 | `MINIMAX_CODE_PLAN_KEY`、`MINIMAX_CODING_API_KEY` 或 `MINIMAX_API_KEY` |
    | Ollama Web Search | 本地：是（需要 `ollama signin`）；托管：否 | 托管：`OLLAMA_API_KEY` |
    | Perplexity | 否 | `PERPLEXITY_API_KEY` 或 `OPENROUTER_API_KEY` |
    | SearXNG | 是（自托管） | `SEARXNG_BASE_URL` |
    | Tavily | 否 | `TAVILY_API_KEY` |

    Grok 还可以复用模型认证中的 xAI OAuth（`openclaw onboard --auth-choice xai-oauth`）。

    **推荐**：运行 `openclaw configure --section web` 并选择提供商。

    ```json5
    {
      plugins: {
        entries: {
          brave: {
            config: {
              webSearch: {
                apiKey: "BRAVE_API_KEY_HERE",
              },
            },
          },
        },
      },
      tools: {
        web: {
          search: {
            enabled: true,
            provider: "brave",
            maxResults: 5,
          },
          fetch: {
            enabled: true,
            provider: "firecrawl", // optional; omit for auto-detect
          },
        },
      },
    }
    ```

    提供商专属的网页搜索配置位于 `plugins.entries.<plugin>.config.webSearch.*` 下。为保持兼容，仍会加载旧版 `tools.web.search.*` 提供商路径，但新配置不应使用这些路径。Firecrawl 网页抓取回退配置位于 `plugins.entries.firecrawl.config.webFetch.*` 下。

    - 允许列表：添加 `web_search`/`web_fetch`/`x_search`，或添加 `group:web` 以涵盖全部三项。
    - `web_fetch` 默认启用。
    - 如果省略 `tools.web.fetch.provider`，OpenClaw 会根据可用凭据自动检测第一个就绪的抓取回退提供商；官方 Firecrawl 插件提供此回退功能。
    - 守护进程从 `~/.openclaw/.env`（或服务环境）读取环境变量。

    文档：[网页工具](/zh-CN/tools/web)。

  </Accordion>

  <Accordion title="config.apply 清空了我的配置。如何恢复并避免这种情况？">
    `config.apply` 会替换**整个配置**；传入部分对象会删除其余所有内容。

    当前版本的 OpenClaw 可防止大多数意外覆盖：

    - 由 OpenClaw 执行的配置写入会在写入前验证更改后的完整配置。
    - 由 OpenClaw 执行的无效或破坏性写入会被拒绝，并保存为 `openclaw.json.rejected.*`。
    - 启动时，对于符合条件的单文件配置，如果迁移后的整体结果通过验证，则可以使用固定规则迁移旧版键，并将先前的配置保留在 `.bak` 轮转备份中。其他无效编辑会阻止启动；热重载会跳过无效编辑，不会重写 `openclaw.json`。
    - `openclaw doctor --fix` 负责该启动迁移之外的修复，可恢复上次已知有效的配置，并将被拒绝的文件保存为 `openclaw.json.clobbered.*`。

    恢复：

    - 检查 `openclaw logs --follow` 中是否有 `Invalid config at`、`Config write rejected:` 或 `config reload skipped (invalid config)`。
    - 检查当前配置旁最新的 `openclaw.json.clobbered.*` 或 `openclaw.json.rejected.*`。
    - 运行 `openclaw config validate` 和 `openclaw doctor --fix`。
    - 使用 `openclaw config set` 或 `config.patch`，仅将所需的键复制回配置中。
    - 没有上次已知有效的配置或被拒绝的载荷：从备份恢复，或重新运行 `openclaw doctor` 并重新配置渠道/模型。
    - 意外丢失：提交缺陷报告，并附上最后已知的配置或备份。本地编程智能体通常可以根据日志或历史记录重建可用的配置。

    避免这种情况：使用 `openclaw config set` 进行小幅更改，使用 `openclaw configure` 进行交互式编辑，使用 `config.schema.lookup` 检查不熟悉的路径（返回浅层架构节点及其直接子节点摘要），使用 `config.patch` 进行部分 RPC 编辑——仅在替换完整配置时使用 `config.apply`。面向智能体的 `gateway` 运行时工具拒绝重写 `tools.exec.ask` / `tools.exec.security`，即使通过旧版 `tools.bash.*` 别名也不例外。

    文档：[配置](/zh-CN/cli/config)、[配置向导](/zh-CN/cli/configure)、[网关故障排查](https://docs.openclaw.ai/gateway/troubleshooting#gateway-rejected-invalid-config)、[诊断工具](/zh-CN/gateway/doctor)。

  </Accordion>

  <Accordion title="如何运行一个中央网关，并在多台设备上部署专职工作单元？">
    常见模式：**一个网关**（例如 Raspberry Pi）加上**节点**和**智能体**。

    - **网关（中央）**：负责渠道（Signal/WhatsApp）、路由和会话。
    - **节点（设备）**：Mac/iOS/Android 作为外围设备连接，并提供 `system.run` 和 `camera` 等本地工具；Mac 还可以在原生面板中显示托管的小组件。
    - **智能体（工作单元）**：为特定角色（例如运维与个人数据处理）提供独立的大脑/工作区。
    - **子智能体**：由主智能体派生后台任务，以实现并行处理。
    - **TUI**：连接到网关并切换智能体/会话。

    文档：[节点](/zh-CN/nodes)、[远程访问](/zh-CN/gateway/remote)、[多智能体路由](/zh-CN/concepts/multi-agent)、[子智能体](/zh-CN/tools/subagents)、[TUI](/zh-CN/web/tui)。

  </Accordion>

  <Accordion title="OpenClaw 浏览器可以无头运行吗？">
    可以：

    ```json5
    {
      browser: { headless: true },
      agents: {
        defaults: {
          sandbox: { browser: { headless: true } },
        },
      },
    }
    ```

    默认值为 `false`（有界面模式）。在某些网站上，无头模式更容易触发反机器人检查（X/Twitter 经常阻止无头会话）。它使用相同的 Chromium 引擎，适用于大多数自动化任务；主要区别是没有可见的浏览器窗口（可通过截图查看画面）。参见[浏览器](/zh-CN/tools/browser)。

  </Accordion>

  <Accordion title="如何使用 Brave 进行浏览器控制？">
    将 `browser.executablePath` 设置为 Brave 二进制文件（或任何基于 Chromium 的浏览器）的路径，然后重启网关。参见[浏览器](/tools/browser/configuration#use-brave-or-another-chromium-based-browser)。
  </Accordion>
</AccordionGroup>
