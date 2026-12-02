---
read_when:
    - 你正在管理会话、重置或上下文限制
    - 你运行多个聊天、群组或机器人
summary: 全新会话、上下文截断、完全重置、群组和多智能体配置
title: 会话与多聊天
x-i18n:
    generated_at: "2026-11-29T08:05:47Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Sessions and multiple chats"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","how-do-i-start-a-fresh-conversation"],["accordionOpen","do-sessions-reset-automatically-if-i-never-send-new"],["accordionOpen","is-there-a-way-to-make-a-team-of-openclaw-instances-one-ceo-and-many-agents"],["accordionOpen","why-did-context-get-truncated-mid-task-how-do-i-prevent-it"],["accordionOpen","how-do-i-completely-reset-openclaw-but-keep-it-installed"],["accordionOpen","i-am-getting-context-too-large-errors-how-do-i-reset-or-compact"],["accordionOpen","why-am-i-seeing-llm-request-rejected-messages-content-tool-use-input-field-required"],["accordionOpen","why-am-i-getting-heartbeat-messages-every-30-minutes"],["accordionOpen","do-i-need-to-add-a-bot-account-to-a-whatsapp-group"],["accordionOpen","how-do-i-get-the-jid-of-a-whatsapp-group"],["accordionOpen","why-does-openclaw-not-reply-in-a-group"],["accordionOpen","do-groups-threads-share-context-with-dms"],["accordionOpen","how-many-workspaces-and-agents-can-i-create"],["accordionOpen","can-i-run-multiple-bots-or-chats-at-the-same-time-slack-and-how-should-i-set-that-up"]]
    source_hash: 0d729a6f1f8297272b34b64b2329dcf721b6f55b47e202ccca86f9ee13315b3e
    source_path: help/faq/sessions-and-chats.md
    workflow: 17
---

## 会话与多个聊天

<AccordionGroup>
  <Accordion title="如何开始新对话？">
    将 `/new` 或 `/reset` 作为单独一条消息发送。参见[会话管理](/zh-CN/concepts/session)。
  </Accordion>

  <Accordion title="如果我从不发送 /new，会话会自动重置吗？">
    默认不会。会话会保留相同的 `sessionId`，随着对话增长，压缩会限制当前模型上下文的大小。`/new` 和 `/reset` 仍然可用，也可以通过 `mode: "daily"` 或 `mode: "idle"` 启用自动重置。每日模式会在网关主机上的 `session.reset.atHour`（默认 `4`，0-23）重置；空闲模式使用自上次实际交互以来的 `session.reset.idleMinutes`，心跳/cron/exec 系统事件不计入实际交互。

    ```json5
    {
      session: {
        reset: { mode: "daily", atHour: 4 },
        resetByType: {
          group: { mode: "idle", idleMinutes: 120 },
          thread: { mode: "daily", atHour: 6 },
        },
        resetByChannel: {
          discord: { mode: "idle", idleMinutes: 10080 },
        },
      },
    }
    ```

    `resetByType` 支持 `direct`、`group` 和 `thread`。Doctor 会将旧版 `dm` 条目迁移到 `direct`；配置模式会拒绝 `dm`。如果未设置 `session.reset`/`resetByType` 块，旧版顶层 `session.idleMinutes` 仍可作为空闲模式默认设置的兼容别名使用。完整生命周期请参见[会话管理](/zh-CN/concepts/session)。

  </Accordion>

  <Accordion title="能否组建一个由多个 OpenClaw 实例构成的团队（一个 CEO 和多个智能体）？">
    可以，通过**多智能体路由**和**子智能体**实现：一个协调智能体，加上多个拥有各自工作区和模型的执行智能体。

    最好将其视为一项有趣的实验——它会消耗大量 token，而且效率通常不如使用一个机器人并为其建立独立会话。典型模式是与一个机器人交互，使用不同会话开展并行工作，并在需要时创建子智能体。

    文档：[多智能体路由](/zh-CN/concepts/multi-agent)、[子智能体](/zh-CN/tools/subagents)、[智能体 CLI](/zh-CN/cli/agents)。

  </Accordion>

  <Accordion title="为什么上下文会在任务进行到一半时被截断？如何避免？">
    会话上下文受模型上下文窗口大小限制。长对话、大量工具输出或过多文件都可能触发压缩或截断。

    - 让机器人总结当前状态并写入文件。
    - 在开始长任务前使用 `/compact`，切换话题时使用 `/new`。
    - 将重要上下文保存在工作区中，并让机器人重新读取。
    - 使用子智能体处理长任务或并行工作，以减小主聊天的上下文。
    - 如果这种情况经常发生，请选择上下文窗口更大的模型。

  </Accordion>

  <Accordion title="如何彻底重置 OpenClaw，同时保留安装？">
    ```bash
    openclaw reset
    ```

    非交互式完全重置：

    ```bash
    openclaw reset --scope full --yes --non-interactive
    ```

    然后重新运行设置：

    ```bash
    openclaw onboard --install-daemon
    ```

    要在重置后立即重新运行初始设置，请传入 `openclaw onboard --reset`；重置是命令标志，不是**设置模式**菜单中的选项。参见[初始设置（CLI）](/zh-CN/start/wizard)。如果使用了配置档案（`--profile` / `OPENCLAW_PROFILE`），请重置每个状态目录（默认 `~/.openclaw-<profile>`）。仅重置开发环境：`openclaw gateway --dev --reset` 会清除开发配置、凭据、会话和工作区。

  </Accordion>

  <Accordion title='遇到“上下文过大”错误时，如何重置或压缩？'>
    - **压缩**（保留对话，总结较早的轮次）：使用 `/compact`，或使用 `/compact <instructions>` 指导摘要生成。
    - **重置**（为同一个聊天键生成新的会话 ID）：`/new` 或 `/reset`。

    如果问题持续出现，请调整**会话裁剪**（`agents.defaults.contextPruning`）以精简旧的工具输出，或使用上下文窗口更大的模型。

    文档：[压缩](/zh-CN/concepts/compaction)、[会话裁剪](/zh-CN/concepts/session-pruning)、[会话管理](/zh-CN/concepts/session)。

  </Accordion>

  <Accordion title='为什么会看到“LLM 请求被拒绝：messages.content.tool_use.input 字段为必填项”？'>
    提供商验证错误：模型输出了一个 `tool_use` 块，但缺少必需的 `input`。这通常意味着会话历史已过时或损坏（常见于长线程或工具/模式变更之后）。

    修复方法：将 `/new` 作为单独一条消息发送，以开始新会话。

  </Accordion>

  <Accordion title="为什么每隔 30 分钟就会收到心跳消息？">
    定期检查现在作为普通的**自动化任务**运行。打开
    **自动化**，更改任务的调度、投递方式或临时检查清单，
    或将其禁用。通过 CLI 操作：

    ```bash
    openclaw cron list --all
    openclaw cron edit <job-id> --every 2h
    openclaw cron disable <job-id>
    ```

    如果配置中仍包含 `agents.defaults.heartbeat` 或
    `agents.entries.*.heartbeat`，请运行 `openclaw doctor --fix`，迁移受支持的
    2026 年 7 月或之后的设置，并移除这些块。转换后的任务
    会保留调度、会话、活跃时段、投递方式和临时检查清单。
    此后以对任务的修改为准；删除任务后，它不会
    再次出现。禁用任务不会停止由事件驱动的后续处理，例如后台
    exec 完成后触发的轮次。

    文档：[心跳迁移](/zh-CN/gateway/heartbeat)、[Cron 任务](/zh-CN/automation/cron-jobs)。

  </Accordion>

  <Accordion title='是否需要向 WhatsApp 群组添加一个“机器人账号”？'>
    不需要。OpenClaw 使用**你自己的账号**运行——只要你在群组中，OpenClaw 就能看到该群组。默认情况下，群组回复会被阻止，直到你允许发送者（`groupPolicy: "allowlist"`）。

    要将群组回复限制为仅回复你：

    ```json5
    {
      channels: {
        whatsapp: {
          groupPolicy: "allowlist",
          groupAllowFrom: ["+15551234567"],
        },
      },
    }
    ```

  </Accordion>

  <Accordion title="如何获取 WhatsApp 群组的 JID？">
    最快的方法：实时查看日志，并在群组中发送一条测试消息。

    ```bash
    openclaw logs --follow --json
    ```

    查找以 `@g.us` 结尾的 `chatId`（或 `from`），例如 `1234567890-1234567890@g.us`。

    如果已经配置或加入允许列表，可从配置中列出群组：

    ```bash
    openclaw directory groups list --channel whatsapp
    ```

    文档：[WhatsApp](/zh-CN/channels/whatsapp)、[目录](/zh-CN/cli/directory)、[日志](/zh-CN/cli/logs)。

  </Accordion>

  <Accordion title="为什么 OpenClaw 不在群组中回复？">
    两个常见原因：默认启用了提及限制（必须 @提及机器人，或匹配 `mentionPatterns`）；或者配置了 `channels.whatsapp.groups`，但没有配置 `"*"`，且该群组不在允许列表中。

    参见[群组](/zh-CN/channels/groups)和[群组消息](/zh-CN/channels/group-messages)。

  </Accordion>

  <Accordion title="群组/线程会与私信共享上下文吗？">
    默认情况下，私聊会合并到主会话。群组/频道拥有各自的会话键，除非路由绑定设置了 `session.groupScope: "main"`，将该聊天室合并到主会话；Telegram 话题 / Discord 线程使用独立会话。参见[群组](/zh-CN/channels/groups)和[群组消息](/zh-CN/channels/group-messages)。
  </Accordion>

  <Accordion title="可以创建多少个工作区和智能体？">
    没有硬性限制——几十个甚至几百个都可以，但需关注：

    - **磁盘占用增长**：活跃会话和对话记录存储在每个智能体各自的 SQLite 数据库中；旧版/归档产物仍可能在 `~/.openclaw/agents/<agentId>/sessions/` 下不断累积。
    - **Token 成本**：智能体越多，同时使用模型的次数就越多。
    - **运维开销**：每个智能体各自的身份验证配置档案、工作区和频道路由。

    每个智能体保留一个**活跃**工作区（`agents.defaults.workspace`）；如果磁盘占用增长，使用 `openclaw sessions cleanup` 清理旧会话（不要手动编辑正在使用的 SQLite 状态）；使用 `openclaw doctor` 查找散落的工作区和配置档案不匹配问题。

  </Accordion>

  <Accordion title="能否同时运行多个机器人或聊天（Slack），应该如何设置？">
    可以，通过**多智能体路由**实现：运行多个相互隔离的智能体，并按频道/账号/对端路由传入消息。Slack 是受支持的频道，可以绑定到特定智能体。

    浏览器访问功能很强大，但无法“完成人类能做的所有事情”——反机器人机制、验证码和多因素身份验证仍可能阻止自动化。要获得最可靠的控制，请在主机上使用本地 Chrome MCP，或在实际运行浏览器的机器上使用 CDP。

    推荐配置：始终在线的网关主机（VPS/Mac mini）、每个角色一个智能体（通过绑定配置）、将 Slack 频道绑定到这些智能体，并在需要时通过 Chrome MCP 或节点使用本地浏览器。

    文档：[多智能体路由](/zh-CN/concepts/multi-agent)、[Slack](/zh-CN/channels/slack)、[浏览器](/zh-CN/tools/browser)、[节点](/zh-CN/nodes)。

  </Accordion>
</AccordionGroup>
