---
read_when:
    - 你需要查找、备份或迁移 OpenClaw 数据
    - 你正在决定智能体指令文件应放在哪里
summary: 数据位置、AGENTS.md 和 SOUL.md 的存放位置、备份与卸载
title: 磁盘上的存储位置
x-i18n:
    generated_at: "2026-11-29T09:31:41Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Where things live on disk"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","is-all-data-used-with-openclaw-saved-locally"],["accordionOpen","where-does-openclaw-store-its-data"],["accordionOpen","where-should-agents-md-soul-md-user-md-memory-md-live"],["accordionOpen","can-i-make-soul-md-bigger"],["accordionOpen","recommended-backup-strategy"],["accordionOpen","how-do-i-completely-uninstall-openclaw"],["accordionOpen","can-agents-work-outside-the-workspace"],["accordionOpen","remote-mode-where-is-the-session-store"]]
    source_hash: aadd91de8cbbba6319f4ce7058047f3d30586de92dd352b236b652e3caffdff5
    source_path: help/faq/where-things-live-on-disk.md
    workflow: 17
---

## 磁盘上的存储位置

<AccordionGroup>
  <Accordion title="OpenClaw 使用的所有数据都保存在本地吗？">
    不是：**OpenClaw 自身的状态保存在本地**，但**外部服务仍能看到你发送给它们的内容**。

    - **默认保存在本地**：会话、记忆文件、配置和工作区都位于网关主机上（`~/.openclaw` 以及你的工作区目录）。
    - **必要时发送到远程**：发送给模型提供商（Anthropic/OpenAI 等）的消息会传到它们的 API，聊天平台（Slack/Telegram/WhatsApp 等）会将消息数据存储在其服务器上。
    - **数据去向由你掌控**：本地模型会将提示词保留在你的机器上，但渠道流量仍会经过渠道的服务器。

    相关文档：[智能体工作区](/zh-CN/concepts/agent-workspace)、[记忆](/zh-CN/concepts/memory)。

  </Accordion>

  <Accordion title="OpenClaw 将数据存储在哪里？">
    所有内容都存储在 `$OPENCLAW_STATE_DIR` 下（默认：`~/.openclaw`）：

    | 路径                                                               | 用途                                                            |
    | ------------------------------------------------------------------ | ------------------------------------------------------------------ |
    | `$OPENCLAW_STATE_DIR/openclaw.json`                                 | 主配置（JSON5）                                                 |
    | `$OPENCLAW_STATE_DIR/credentials/oauth.json`                        | `openclaw doctor --fix` 的旧版 OAuth 迁移来源           |
    | `$OPENCLAW_STATE_DIR/state/openclaw.sqlite`                         | 共享 SQLite 状态，包括共享认证配置档案                 |
    | `$OPENCLAW_STATE_DIR/secrets.json`                                  | `file` SecretRef 提供商可选的基于文件的密钥载荷   |
    | `$OPENCLAW_STATE_DIR/agents/<agentId>/agent/auth.json`              | `openclaw doctor --fix` 的旧版认证迁移来源             |
    | `$OPENCLAW_STATE_DIR/credentials/`                                  | 提供商状态（例如 `whatsapp/<accountId>/creds.json`）      |
    | `$OPENCLAW_STATE_DIR/agents/`                                       | 每个智能体的状态（agentDir + 旧版/归档会话产物）        |
    | `$OPENCLAW_STATE_DIR/agents/<agentId>/agent/openclaw-agent.sqlite`  | 每个智能体的 SQLite 状态，包括本地认证配置档案、会话和会话记录 |
    | `$OPENCLAW_STATE_DIR/agents/<agentId>/sessions/`                    | 旧版会话迁移来源以及归档/支持产物      |

    旧版单智能体路径 `~/.openclaw/agent/*` 由 `openclaw doctor` 迁移。

    旧版 `auth-profiles.json` 文件由 `openclaw doctor --fix` 导入；
    新登录会写入 SQLite。智能体本地配置档案会覆盖作为读取后备的
    共享基础配置。较早的安装会将该共享存储保留在主智能体的数据库中，直到
    doctor 将其迁移；参见[认证凭据语义](https://docs.openclaw.ai/auth-credential-semantics#agent-copy-portability)。

    你的**工作区**（AGENTS.md、记忆文件、技能等）是独立的，通过 `agents.defaults.workspace` 配置（默认：`~/.openclaw/workspace`）。

  </Accordion>

  <Accordion title="AGENTS.md / SOUL.md / USER.md / MEMORY.md 应该放在哪里？">
    这些文件位于**智能体工作区**中，而不是 `~/.openclaw` 中。

    - **工作区（每个智能体各自拥有）**：`AGENTS.md`、`SOUL.md`、`IDENTITY.md`、`USER.md`、`MEMORY.md`、`memory/YYYY-MM-DD.md`。根目录下的小写文件 `memory.md` 仅用作旧版修复输入；当两者都存在时，`openclaw doctor --fix` 可以将其合并到 `MEMORY.md` 中。
    - **状态目录（`~/.openclaw`）**：配置、渠道/提供商状态、认证配置档案、会话、日志、共享技能（`~/.openclaw/skills`）。

    默认工作区是 `~/.openclaw/workspace`，可通过以下方式配置：

    ```json5
    {
      agents: { defaults: { workspace: "~/.openclaw/workspace" } },
    }
    ```

    如果机器人在重启后“忘记”了内容，请确认网关每次启动时都使用同一个工作区（远程模式使用的是**网关主机的**工作区，而不是你本地笔记本电脑上的工作区）。

    提示：对于需要长期保留的行为或偏好，请让机器人**将其写入 AGENTS.md 或 MEMORY.md**，不要依赖聊天历史记录。

    参见[智能体工作区](/zh-CN/concepts/agent-workspace)和[记忆](/zh-CN/concepts/memory)。

  </Accordion>

  <Accordion title="可以增大 SOUL.md 的大小吗？">
    可以。`SOUL.md` 是注入智能体上下文的工作区引导文件之一。默认的单文件注入上限为 `20000` 个字符；所有文件的引导内容总额度为 `60000` 个字符。

    修改共享默认值：

    ```json5
    {
      agents: {
        defaults: {
          bootstrapMaxChars: 50000,
          bootstrapTotalMaxChars: 300000,
        },
      },
    }
    ```

    或者在 `agents.entries.*.bootstrapMaxChars` / `bootstrapTotalMaxChars` 下为某个智能体单独覆盖设置。

    使用 `/context` 检查原始大小与注入大小，以及是否发生了截断。让 `SOUL.md` 专注于表达风格、立场和个性；将操作规则放在 `AGENTS.md` 中，将需要长期保留的事实放在记忆中。

    参见[上下文](/zh-CN/concepts/context)和[智能体配置](/zh-CN/gateway/config-agents)。

  </Accordion>

  <Accordion title="推荐的备份策略">
    将你的**智能体工作区**放在**私有** git 仓库中，并备份到私有位置（例如 GitHub 私有仓库）。这样可以保存记忆以及 AGENTS/SOUL/USER 文件，便于日后恢复助手的“心智”。

    **不要**提交 `~/.openclaw` 下的任何内容（凭据、会话、令牌、加密的密钥载荷）。要实现完整恢复，请分别备份工作区和状态目录。

    文档：[智能体工作区](/zh-CN/concepts/agent-workspace)。

  </Accordion>

  <Accordion title="如何彻底卸载 OpenClaw？">
    参见[卸载](/zh-CN/install/uninstall)。
  </Accordion>

  <Accordion title="智能体可以在工作区之外工作吗？">
    可以。工作区是**默认工作目录**和记忆存放位置，并非强制隔离的沙箱。相对路径会在工作区内解析；除非启用了沙箱，否则绝对路径可以访问主机上的其他位置。如需隔离，请使用 [`agents.defaults.sandbox`](/zh-CN/gateway/sandboxing) 或为每个智能体单独设置沙箱。要将某个仓库设为默认工作目录，请将该智能体的 `workspace` 指向仓库根目录——OpenClaw 仓库本身只是源代码，因此请将工作区单独存放，除非你有意让智能体在该仓库内工作。

    ```json5
    {
      agents: {
        defaults: {
          workspace: "~/path/to/my-repo",
        },
      },
    }
    ```

  </Accordion>

  <Accordion title="远程模式：会话存储在哪里？">
    会话状态由**网关主机**管理。在远程模式下，你需要关注的会话存储位于远程机器上，而不是你的本地笔记本电脑上。参见[会话管理](/zh-CN/concepts/session)。
  </Accordion>
</AccordionGroup>
