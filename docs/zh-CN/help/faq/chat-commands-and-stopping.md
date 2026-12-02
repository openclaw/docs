---
read_when:
    - 任务无法停止，或机器人忽略快速连续发送的消息
    - 你正在调整斜杠命令或队列
summary: 隐藏系统消息、取消运行、跨上下文消息传递和引导队列
title: 聊天命令、中止任务和停止运行
x-i18n:
    generated_at: "2026-11-29T07:49:18Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Chat commands, aborting tasks, and \"it will not stop\""]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","how-do-i-stop-internal-system-messages-from-showing-in-chat"],["accordionOpen","how-do-i-stop-cancel-a-running-task"],["accordionOpen","how-do-i-send-a-discord-message-from-telegram-cross-context-messaging-denied"],["accordionOpen","why-does-it-feel-like-the-bot-ignores-rapid-fire-messages"]]
    source_hash: b660557067e25f4bcda5e29f233ed6669099d7f927a710086f308ef3ebf86348
    source_path: help/faq/chat-commands-and-stopping.md
    workflow: 17
---

## 聊天命令、中止任务以及“停不下来”

<AccordionGroup>
  <Accordion title="如何阻止内部系统消息显示在聊天中？">
    大多数内部消息和工具消息仅在该会话启用了**详细输出**、**跟踪**或**推理**时才会显示。

    在出现这些消息的聊天中执行以下命令：

    ```text
    /verbose off
    /trace off
    /reasoning off
    ```

    如果仍有过多消息：检查控制界面中的会话设置，将详细输出设为**继承**；确认你使用的机器人配置文件中没有配置 `verboseDefault: "on"`。

    文档：[思考与详细输出](/zh-CN/tools/thinking)、[安全](https://docs.openclaw.ai/gateway/security#reasoning-and-verbose-output-in-groups)。

  </Accordion>

  <Accordion title="如何停止或取消正在运行的任务？">
    将以下任意一项**作为独立消息**发送（不带斜杠）即可触发中止：`stop`、`stop action`、`stop current action`、`stop run`、`stop current run`、`stop agent`、`stop the agent`、`stop openclaw`、`openclaw stop`、`stop don't do anything`、`stop do not do anything`、`stop doing anything`、`do not do that`、`please stop`、`stop please`、`abort`、`esc`、`exit`、`interrupt`、`halt`。常见的非英语触发词（法语、德语、西班牙语、中文、日语、印地语、阿拉伯语、俄语）也有效。

    对于由 exec 工具启动的后台进程，请让智能体运行：

    ```text
    process action:kill sessionId:<sessionId>
    ```

    斜杠命令消息必须在任何前导空白字符或渠道自有的机器人寻址内容之后以 `/` 开头。大多数命令必须单独发送，但对于允许列表中的发送者，`/status` 等快捷命令可以与任务文本一同发送。参见[斜杠命令](/zh-CN/tools/slash-commands)。

  </Accordion>

  <Accordion title='如何从 Telegram 发送 Discord 消息？（“跨上下文消息传递被拒绝”）'>
    OpenClaw 默认允许**跨提供商**消息传递。配置好目标且工具策略和渠道策略允许时，Telegram 或 WebChat 中的智能体可以向 Discord 发送消息。

    如果出现“跨上下文消息传递被拒绝”，请检查全局配置或智能体配置中是否存在 `tools.message.crossContext.allowAcrossProviders: false`。移除该限制或显式允许跨提供商消息传递；此更改无需重启 Gateway 即可生效：

    ```json5
    {
      tools: {
        message: {
          crossContext: {
            allowAcrossProviders: true,
            marker: { enabled: true, prefix: "[from {channel}] " },
          },
        },
      },
    }
    ```

    要阻止跨提供商消息传递，请设置 `allowAcrossProviders: false`。`agents.entries.<id>.tools.message.crossContext` 下的各智能体配置值会覆盖全局设置。升级后，未指定此设置的配置会使用新的默认值；现有的显式配置值仍然有效。无需迁移配置。

    当当前对话目标不可用时，显式限制仍然适用，包括重启恢复后或子智能体继续运行时。仅凭来源提供商即可执行该限制。

  </Accordion>

  <Accordion title='为什么感觉机器人会“忽略”连续快速发送的消息？'>
    默认情况下，运行期间收到的提示会被引导至当前运行。使用 `/queue` 选择当前运行的行为：

    - `steer`（默认）- 在下一个模型边界处引导当前运行。
    - `followup` - 将消息排入队列，并在当前运行结束后逐条处理。
    - `collect` - 在当前运行结束后，将队列中相容的消息合并为一个轮次。经过独立持久化入站准入的消息（包括 Discord 和 Telegram 消息）仍会逐条处理。
    - `interrupt` - 中止当前运行并重新开始。

    可以为排队模式添加选项，例如 `debounce:0.5s cap:25 drop:summarize`。参见[命令队列](/zh-CN/concepts/queue)和[引导队列](/zh-CN/concepts/queue-steering)。

  </Accordion>
</AccordionGroup>
