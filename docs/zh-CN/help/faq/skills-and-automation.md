---
read_when:
    - 你正在自定义、加载或安装技能
    - cron 作业、提醒或子智能体未按预期运行
summary: 自定义技能、按任务配置的模型、子智能体、定时任务和后台运行
title: 技能与自动化
x-i18n:
    generated_at: "2026-11-29T08:54:04Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Skills and automation"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","how-do-i-customize-skills-without-keeping-the-repo-dirty"],["accordionOpen","can-i-load-skills-from-a-custom-folder"],["accordionOpen","how-can-i-use-different-models-or-settings-for-different-tasks"],["accordionOpen","the-bot-freezes-while-doing-heavy-work-how-do-i-offload-that"],["accordionOpen","how-do-thread-bound-subagent-sessions-work-on-discord"],["accordionOpen","a-subagent-finished-but-the-completion-update-went-to-the-wrong-place-or-never-posted-what-should-i-check"],["accordionOpen","cron-or-reminders-do-not-fire-what-should-i-check"],["accordionOpen","cron-fired-but-nothing-was-sent-to-the-channel-why"],["accordionOpen","why-did-an-isolated-cron-run-switch-models-or-retry-once"],["accordionOpen","how-do-i-install-skills-on-linux"],["accordionOpen","can-openclaw-run-tasks-on-a-schedule-or-continuously-in-the-background"],["accordionOpen","can-i-run-apple-macos-only-skills-from-linux"],["accordionOpen","do-you-have-a-notion-or-heygen-integration"],["accordionOpen","how-do-i-use-my-existing-signed-in-chrome-with-openclaw"]]
    source_hash: 46b040c48064d7a6ccdc2508881a3644636eae4ac229914ff9c0c7c8ff94bd6e
    source_path: help/faq/skills-and-automation.md
    workflow: 17
---

## 技能与自动化

<AccordionGroup>
  <Accordion title="如何自定义技能，同时保持仓库工作区干净？">
    使用托管覆盖，而不是编辑仓库中的副本。将更改放在 `~/.openclaw/skills/<name>/SKILL.md` 中（或通过 `~/.openclaw/openclaw.json` 中的 `skills.load.extraDirs` 添加文件夹）。优先级从高到低为：`<workspace>/skills` -> `<workspace>/.agents/skills` -> `~/.agents/skills` -> `~/.openclaw/skills` -> 内置技能 -> `skills.load.extraDirs`，因此托管覆盖优先于内置技能，无需改动 git。要全局安装但仅让部分智能体可见，请将共享副本保留在 `~/.openclaw/skills` 中，并使用 `agents.defaults.skills` / `agents.entries.*.skills` 控制可见性。只有值得贡献给上游的修改，才应针对仓库副本提交 PR。
  </Accordion>

  <Accordion title="可以从自定义文件夹加载技能吗？">
    可以：通过 `~/.openclaw/openclaw.json` 中的 `skills.load.extraDirs` 添加目录（在上述顺序中优先级最低）。`clawhub` 默认安装到 `./skills`，OpenClaw 会在下次会话中将其视为 `<workspace>/skills`。要仅让特定智能体可见，请配合使用 `agents.defaults.skills` 或 `agents.entries.*.skills`。
  </Accordion>

  <Accordion title="如何为不同任务使用不同的模型或设置？">
    支持以下方式：

    - **Cron 任务**：隔离任务可以为每个任务设置 `model` 覆盖。
    - **智能体**：将任务路由到不同的智能体，各自使用不同的默认模型、思考级别和流式参数。
    - **仅当前会话**：`/model <model> -s`（或 `--session`）保留已配置的默认值不变。
    - **智能体默认值 + 当前会话**：所有者/管理员使用 `/model <model> -a`（或 `--agent`）更新所选智能体。
    - **全局默认值 + 当前会话**：所有者/管理员使用 `/model <model> -g`（或 `--global`）更新 `agents.defaults.model`。

    单独使用 `/model <model>` 时，会保留所有者/管理员对已配置默认值的持久化行为，除非
    你设置了可选的[模型选择范围](/gateway/config-agents/models#agentsdefaultsmodelselectionscope)。

    示例——相同模型，不同智能体使用不同设置：

    ```json5
    {
      agents: {
        ownership: "explicit",
        entries: {
          coder: {
            model: "xiaomi/mimo-v2.6-pro",
            thinkingDefault: "high",
            params: { temperature: 0.1 },
          },
          chat: {
            model: "xiaomi/mimo-v2.6-pro",
            thinkingDefault: "off",
            params: { temperature: 0.8 },
          },
        },
      },
    }
    ```

    将按模型共享的默认值放在 `agents.defaults.models["provider/model"].params` 中。当某个智能体需要为该模型使用不同设置时，使用 `agents.entries.*.models["provider/model"].params`。扁平的 `agents.entries.*.params` 适用于该智能体的所有模型，且优先级高于这两个按模型设置的层级。

    参见 [Cron 任务](/zh-CN/automation/cron-jobs)、[多智能体路由](/zh-CN/concepts/multi-agent)、[配置](/zh-CN/gateway/config-agents)、[斜杠命令](/zh-CN/tools/slash-commands)。

  </Accordion>

  <Accordion title="机器人在执行繁重任务时卡住了。如何分担这些工作？">
    使用**子智能体**执行耗时或并行任务：它们在各自的会话中运行，返回摘要，并让你的主聊天保持响应。让机器人“为此任务创建一个子智能体”，或使用 `/subagents`。使用 `/status` 查看网关当前是否繁忙。

    耗时任务和子智能体都会消耗 token；如果在意成本，可通过 `agents.defaults.subagents.model` 为子智能体设置更便宜的模型。

    文档：[子智能体](/zh-CN/tools/subagents)。

  </Accordion>

  <Accordion title="Discord 上绑定到线程的子智能体会话如何工作？">
    将 Discord 线程绑定到子智能体或目标会话，使该线程中的后续消息继续进入绑定的会话。

    - 通过 `sessions_spawn` 使用 `thread: true` 创建（可选用 `mode: "session"` 来持续处理后续消息）。
    - `/agents` 用于检查绑定状态。
    - `/session idle <duration|off>` 和 `/session max-age <duration|off>` 控制自动过期。
    - `/session unbind` 解除线程绑定，但不关闭智能体会话。

    配置：`session.threadBindings.enabled`（全局开关）、`session.threadBindings.idleHours`（默认为 `24`，`0` 表示禁用）、`session.threadBindings.maxAgeHours`（默认为 `0`，即无硬性上限），以及用于在创建时自动绑定的 `session.threadBindings.spawnSessions`（默认为 `true`）。

    文档：[子智能体](/zh-CN/tools/subagents)、[Discord](/zh-CN/channels/discord)、[配置参考](/zh-CN/gateway/configuration-reference)、[斜杠命令](/zh-CN/tools/slash-commands)。

  </Accordion>

  <Accordion title="子智能体已完成，但完成通知发错了地方或根本没有发布。应该检查什么？">
    检查解析后的请求方路由：

    - 完成模式下的子智能体投递会优先使用已绑定的线程或对话路由（如果存在）。
    - 如果完成来源仅包含渠道，OpenClaw 会回退到请求方会话中存储的路由（`lastChannel` / `lastTo` / `lastAccountId`），使直接投递仍有可能成功。
    - 既没有绑定路由，也没有可用的已存储路由：直接投递可能失败，结果会回退到排队的会话投递，而不是立即发布。
    - 无效或过期的目标也可能导致回退到队列，或最终投递失败。
    - 对于必须提供完成结果的子任务，`NO_REPLY` 或空输出表示缺少交付结果，会作为 `(no output)` 传给父任务，以便显式处理或重试。已记录的完成事实和源投递事实会阻止重复投递；满足要求的是已完成的最终结果，而不是过时的早期进度。

    在请求方对话中先使用 `/subagents list`，再使用 `/subagents info <id|#>` 和 `/subagents log <id|#>` 进行调试。检查网关日志中的投递失败记录；执行完成本身并不能确认其完成结果已投递。

    文档：[子智能体](/zh-CN/tools/subagents)、[会话工具](/zh-CN/concepts/session-tool)。

  </Accordion>

  <Accordion title="Cron 或提醒没有触发。应该检查什么？">
    Cron 在网关进程内运行；如果网关没有持续运行，它就不会触发。

    - 确认已启用 cron（`cron.enabled`），且未设置 `OPENCLAW_SKIP_CRON`。
    - 确认网关保持 24/7 运行（不休眠、不重启）。
    - 核实任务时区（`--tz` 与主机时区）。

    调试：
    ```bash
    openclaw automations run <jobId>
    openclaw automations runs <jobId> --limit 50
    ```

    文档：[Cron 任务](/zh-CN/automation/cron-jobs)、[自动化](/zh-CN/automation)。

  </Accordion>

  <Accordion title="Cron 已触发，但没有向渠道发送任何内容。为什么？">
    检查投递模式：

    - `--no-deliver` / `delivery.mode: "none"`：按预期，运行器不会进行回退发送。
    - 通知目标缺失或无效（`channel` / `to`）：运行器跳过了对外投递。
    - 渠道认证失败（`unauthorized`、`Forbidden`）：运行器尝试投递，但因凭据问题受阻。
    - 如果已完成的隔离运行最终结果的全文在去除首尾空白后仅为大写的 `NO_REPLY`，则会按设计不予投递，因此也会阻止排队的回退投递。小写形式、带包裹内容的形式以及带有尾随 token 的内容仍会显示。

    对于隔离的 cron 任务，如果存在聊天路由，智能体仍可使用 `message` 工具直接发送。`--announce` 仅控制运行器对智能体尚未自行发送的最终文本进行回退投递。

    调试：
    ```bash
    openclaw automations runs <jobId> --limit 50
    ```

    文档：[Cron 任务](/zh-CN/automation/cron-jobs)。

  </Accordion>

  <Accordion title="为什么隔离的 cron 运行切换了模型或重试了一次？">
    这是运行中的模型切换路径，并非重复调度。当当前运行抛出 `LiveSessionModelSwitchError` 时，隔离的 cron 会持久化运行时模型交接并重试，在重试前保留切换后的提供商/模型（以及任何已切换的认证配置文件覆盖）。

    模型选择优先级从高到低为：Gmail 钩子模型覆盖（`hooks.gmail.model`）、每个任务的 `model`、任何已存储的 cron 会话模型覆盖、常规的智能体/默认模型选择。

    重试循环最多包含首次尝试和 2 次切换重试；之后 cron 会中止，而不会无限循环。

    调试：
    ```bash
    openclaw automations runs <jobId> --limit 50
    ```

    文档：[Cron 任务](/zh-CN/automation/cron-jobs)、[cron CLI](/zh-CN/cli/cron)。

  </Accordion>

  <Accordion title="如何在 Linux 上安装技能？">
    使用原生 `openclaw skills` 命令，或将技能放入你的工作区；Linux 上没有 macOS 的技能界面。在 [https://clawhub.ai](https://clawhub.ai) 浏览技能。

    ```bash
    openclaw skills search "calendar"
    openclaw skills search --limit 20
    openclaw skills install @owner/<skill-slug>
    openclaw skills install @owner/<skill-slug> --version <version>
    openclaw skills install @owner/<skill-slug> --force
    openclaw skills install @owner/<skill-slug> --global
    openclaw skills update --all
    openclaw skills update --all --global
    openclaw skills list --eligible
    openclaw skills check
    ```

    原生 `openclaw skills install` 默认写入当前工作区的 `skills/` 目录。添加 `--global` 可安装到供所有本地智能体使用的共享托管技能目录。仅在发布或同步你自己的技能时，才需要安装独立的 `clawhub` CLI。使用 `agents.defaults.skills` 或 `agents.entries.*.skills` 限定哪些智能体能看到共享技能。

  </Accordion>

  <Accordion title="OpenClaw 可以按计划运行任务，或在后台持续运行任务吗？">
    可以，通过网关调度器实现：

    - **Cron 任务**用于定时或重复执行的任务（重启后仍会保留）。
    - **心跳**用于主会话的定期检查。
    - **隔离任务**用于发布摘要或向聊天投递内容的自主智能体。

    文档：[Cron 任务](/zh-CN/automation/cron-jobs)、[自动化](/zh-CN/automation)、[心跳](/zh-CN/gateway/heartbeat)。

  </Accordion>

  <Accordion title="可以从 Linux 运行仅适用于 Apple macOS 的技能吗？">
    不能直接运行。macOS 技能受 `metadata.openclaw.os` 和所需二进制文件的条件限制，只有在**网关主机**上满足条件时才会加载。在 Linux 上，仅适用于 `darwin` 的技能（`apple-notes`、`apple-reminders`、`things-mac`）不会加载，除非你覆盖这些限制条件。

    支持以下三种方式：

    **方案 A——在 Mac 上运行网关（最简单）**。在具备 macOS 二进制文件的机器上运行网关，然后从 Linux 通过[远程模式](/zh-CN/help/faq/gateway-ports-and-remote-mode#gateway-ports-already-running-and-remote-mode)或 Tailscale 连接。由于网关主机运行 macOS，技能会正常加载。

    **方案 B——使用 macOS 节点（无需 SSH）**。在 Linux 上运行网关，配对一个 macOS 节点（菜单栏应用），并在 Mac 上将**节点运行命令**设置为“始终询问”或“始终允许”。当节点上具备所需的二进制文件时，OpenClaw 会将仅适用于 macOS 的技能视为符合条件；智能体通过 `nodes` 工具运行它们。在“始终询问”模式下，在提示中批准“始终允许”会将该命令添加到允许列表。

    **方案 C——通过 SSH 代理 macOS 二进制文件（高级）**。让网关继续在 Linux 上运行，但将所需的 CLI 二进制文件解析为通过 SSH 在 Mac 上执行的包装脚本，然后覆盖技能配置以允许 Linux，使其保持符合条件。

    1. 为该二进制程序创建 SSH 封装脚本（例如：用于 Apple Notes 的 `memo`）：
       ```bash
       #!/usr/bin/env bash
       set -euo pipefail
       exec ssh -T user@mac-host /opt/homebrew/bin/memo "$@"
       ```
    2. 将封装脚本放在 Linux 主机的 `PATH` 中（例如 `~/bin/memo`）。
    3. 覆盖技能元数据（工作区或 `~/.openclaw/skills` 中的元数据），以允许在 Linux 上运行：
       ```markdown
       ---
       name: apple-notes
       description: 通过 macOS 上的 memo CLI 管理 Apple Notes。
       metadata: { "openclaw": { "os": ["darwin", "linux"], "requires": { "bins": ["memo"] } } }
       ---
       ```
    4. 启动新会话，以刷新技能快照。

  </Accordion>

  <Accordion title="是否提供 Notion 或 HeyGen 集成？">
    目前没有内置集成。可选方案：

    - **自定义技能 / 插件**：最适合需要可靠 API 访问的场景（两者都提供 API）。
    - **浏览器自动化**：无需编写代码，但速度较慢，也更容易出问题。

    对于代理机构按客户管理上下文的场景：为每位客户维护一个 Notion 页面（上下文 + 偏好 + 当前工作），并让智能体在会话开始时获取该页面。

    如需原生集成，可以提交功能请求，或基于这些 API 构建技能。

    ```bash
    openclaw skills install @owner/<skill-slug>
    openclaw skills update --all
    ```

    原生安装会将技能放入当前工作区的 `skills/` 目录；使用 `--global` 可供所有本地智能体使用，也可以配置 `agents.defaults.skills` / `agents.entries.*.skills` 来限制可见范围。某些技能需要通过 Homebrew 安装的二进制程序；在 Linux 上则需要使用 Linuxbrew。

    参见[技能](/zh-CN/tools/skills)、[技能配置](/zh-CN/tools/skills-config)、[ClawHub](/zh-CN/clawhub)。

  </Accordion>

  <Accordion title="如何在 OpenClaw 中使用已登录的现有 Chrome？">
    使用内置的 `user` 浏览器配置文件，它通过 Chrome DevTools MCP 连接：

    ```bash
    openclaw browser --browser-profile user tabs
    openclaw browser --browser-profile user snapshot
    ```

    如需自定义名称，请显式创建 MCP 配置文件：

    ```bash
    openclaw browser create-profile --name chrome-live --driver existing-session
    openclaw browser --browser-profile chrome-live tabs
    ```

    这可以使用本地主机上的浏览器或已连接的浏览器节点。如果网关在其他位置运行，请在浏览器所在机器上运行节点主机，或改用远程 CDP。

    与受管的 `openclaw` 配置文件相比，`existing-session` / `user` 配置文件目前存在以下限制：

    - `click`、`type`、`hover`、`scrollIntoView`、`drag` 和 `select` 需要快照引用，不能使用 CSS 选择器。
    - 上传钩子需要 `ref` 或 `inputRef`，每次只能上传一个文件，不支持 CSS `element`。
    - `responsebody`、PDF 导出、下载拦截和批量操作仍需通过受管浏览器方式执行。

    完整对比请参见[浏览器](/tools/browser/existing-session#existing-session-via-chrome-devtools-mcp)。

  </Accordion>
</AccordionGroup>
