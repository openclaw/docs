---
read_when:
    - 使用或配置聊天命令
    - 排查命令路由或权限问题
    - 了解技能命令的注册方式
sidebarTitle: Slash commands
summary: 所有可用的斜杠命令、指令和行内快捷方式——配置、路由以及它们在各交互界面中的行为。
title: 斜杠命令
x-i18n:
    generated_at: "2026-12-02T05:45:26Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Three command types","## Fork a conversation","## Configuration","## Command list","### Core commands","### Bundled plugin commands","### Skill commands","## `/tools`: what the agent can use now","## `/loop`: recurring conversation work","## `/model`: model selection","## `/config`: on-disk config writes","## `/mcp`: MCP server config","## `/debug`: runtime-only overrides","## `/plugins`: plugin management","## `/trace`: plugin trace output","## `/btw`: side questions","## Surface notes","## Provider usage and status","## Related"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","directive-behavior-details"],["accordionOpen","sessions-and-runs"],["accordionOpen","model-and-run-controls"],["accordionOpen","verbose-trace-fast-reasoning-safety"],["accordionOpen","model-switching-details"],["accordionOpen","discovery-and-status"],["accordionOpen","skills-allowlists-approvals"],["accordionOpen","subagents-and-acp"],["accordionOpen","owner-only-writes-and-admin"],["accordionOpen","voice-tts-channel-control"],["accordionOpen","skill-command-dispatch"],["accordionOpen","native-command-arguments"],["accordionOpen","session-scoping-per-surface"],["accordionOpen","slack-specifics"],["accordionOpen","fast-path-and-inline-shortcuts"],["accordionOpen","argument-notes"]]
    source_hash: dbbd6987c29a77dd4b212e4e17e4214c612b76cc88f7c0a888ed91a08fd15bd6
    source_path: tools/slash-commands.md
    workflow: 17
---

仅当发送者的文本以 `/` 开头时，网关才会识别文本斜杠命令、指令和内联快捷方式
（允许前导空白和渠道原生的机器人寻址语法）。普通文本和引用，例如
`Send /model to choose another model.`，会保持原样。
开头的指令后仍可跟上任务，或与其他指令串联，
例如 `/think high /verbose on explain this code`。只要消息以
`/` 开头，就仍按现有方式解析串联指令。此解析不识别 Markdown
引用语法。
仅在主机上运行的 bash 命令使用 `! <cmd>`（别名为 `/bash <cmd>`）。
感叹号必须位于命令文本开头，紧跟在任何必需的群组提及之后。
以感叹号开头的命令仍需通过命令授权并具备提权访问权限。诸如
`hello ! poll` 的文本和诸如 `![diagram](image.png)` 的 Markdown 图片仍按普通聊天内容处理。

当对话绑定到某个 ACP 会话时，普通文本会路由到 ACP
执行框架。网关管理命令仍在本地处理。`/acp ...` 始终交由
OpenClaw 命令处理程序处理，只要相应界面启用了命令处理，`/status` 和 `/session` 就会继续
在本地处理。

## 三种命令类型

<CardGroup cols={3}>
  <Card title="命令" icon="terminal">
    由网关处理的独立 `/...` 消息。发送时，命令必须是
    消息中的唯一内容。
  </Card>
  <Card title="指令" icon="sliders">
    `/think`、`/fast`、`/verbose`、`/trace`、`/reasoning`、`/elevated`、
    `/exec`、`/model`、`/queue`。在模型处理
    消息之前解析。单独发送时，大多数指令会将设置保存到会话中。命令和
    已送达的确认回复会保留在对话历史中。`/exec` 的安全
    和审批选项仅对所在消息生效。
  </Card>
  <Card title="内联快捷方式" icon="bolt">
    `/help`、`/commands`、`/status`、`/whoami`。立即执行，并在
    模型看到剩余文本之前移除。仅限已获授权的发送者使用。
  </Card>
</CardGroup>

<AccordionGroup>
  <Accordion title="指令行为详解">
    - 模型处理任务文本之前，系统会从中移除内联指令。
      移除操作会保留剩余文本的空白和行尾，
      包括代码缩进。系统仅移除识别出的指令、指令参数
      以及相邻的一个分隔符（如果指令独占一行，则移除该行的行尾）。
      未识别出指令的文本保持原样。
      系统不会扫描附加的提示词上下文以查找文本命令，也不会将其中的内容作为指令移除。
    - 为发送者文本添加外层封装或发送者标签的集成，必须通过
      `CommandBody` 或 `BodyForCommands` 提供未经封装的命令文本。仅提供经过封装的 `Body`
      将无法识别出命令。未经封装且以斜杠开头的 `Body` 仍然有效。
    - 诸如 `How does /queue work?` 或 `Use /model openai/gpt-5.4` 的普通文本
      会保持原样，即使模型或指令参数有效也是如此。
      出现在后续行中的斜杠不会将普通文本消息变成命令。原生
      `/queue` 命令和以 `/queue:` 开头的语法仍会验证参数。
      如果模式拼写有误，例如 `/queue backlog`，仍会报错。
    - 在**仅含指令**的消息中（即整条消息只有指令），
      系统会将指令设置保存到会话中，并发出确认回复。
      命令原文和已送达的确认回复都会分别作为用户和助手消息保留，
      供后续轮次使用。
      `/exec security=... ask=...` 是例外。这些选项仅对
      当前消息生效，绝不会改变后续轮次。请将它们与
      任务一起发送。可通过[会话权限模式](/gateway/permission-modes)设置
      适用于整个会话的策略。`/exec host=... node=...` 仍会保存位置设置。
    - 对于包含任务文本且**以斜杠开头的消息**，指令用作内联提示，
      **不会**将设置保存到会话中。
      模型选择是例外。获准使用的内联 `/model` 或
      配置好的 `/<alias>` 会将模型选择保存到会话中。所有者或管理员使用的 `-a`
      和 `-g` 作用域还会请求更新所选的默认值。
    - 指令仅对**已获授权的发送者**生效。如果设置了 `commands.allowFrom`，
      则只使用该允许列表。否则，授权由
      渠道允许列表、配对和始终启用的访问组规则共同决定。未获授权的
      发送者发出的指令会按纯文本处理。
  </Accordion>
</AccordionGroup>

在所有渠道中，通过共享分发器送达的命令回复都是对话的一部分。
Discord 和 Telegram 中的原生命令菜单和按钮选择、
Slack 中的参数菜单以及 Mattermost 中的模型选择器也会在送达后保留。
这些交互会出现在会话历史和后续的模型上下文中。只读的
`/status` 回复和快速的 `/approve` 交互仍会显示在历史中，
但不会进入智能体的对话上下文或中断正在进行的轮次。轮次进行期间送达的其他交互
会在该轮次结束后记录，从而保留正在生成的回答，并将这些交互纳入
后续的模型上下文。
登录验证码、配对码、
登录 URL 以及敏感的 `/config set` 或 `/debug set` 值会在
留存记录中遮盖。实际送达的指示和命令执行不受影响。
`/new` 和 `/reset` 会将命令和确认回复记录在新会话中，
原有对话记录保持不变。`/stop` 会记录命令及其中止通知。
`/btw` 和 `/side` 仍为临时交互。编辑或删除普通消息
不会改写对话历史记录。

## 分叉对话

在 Telegram 论坛话题中使用 /fork [title]，可在
同一超级群组中创建同级话题。必须启用话题线程绑定，且机器人需要具备 **Manage
Topics** 权限。私信、频道私信话题和未启用话题线程的群组均不受支持。
原话题保留自己的会话，之后在新话题中的回复使用
复制的会话。新话题面向同一超级群组的受众。

新话题开头会原样引用最近三条可获取的可见文本消息。
这些摘录并非上下文上限。分叉会话会继承
现有的对话快照。系统不会发布隐藏的推理过程和工具输出。
复制的摘录中的链接和提及不会通知任何人，也不会展开预览。
如果源会话正在处理请求，分叉只继承到最近一个已完成的轮次，
不包含正在生成的部分回答。分叉不会克隆工作区，也不会撤销对文件或外部系统的影响。

在控制界面中，输入 `/fork [title]` 与点击**分叉
对话**执行的是同一操作，并会选中新会话。继承的消息已显示在
历史记录中，因此界面不会重复插入摘录。**从此处分叉**仍是
针对单条消息的独立操作，会在选中的用户消息之前截断历史。

会话的派生关系和所继承历史的确切截断位置沿用现有的会话
分叉记录。渠道设置和摘录发送可能各自失败。
命令会报告复制的会话、原生话题线程和摘录是否
已确认。如果已知会话已复制或话题线程已创建，后续失败时仍会保留它们。
重试前请检查命令报告的结果和话题线程列表。即使确认回复显示失败，
也不要假定没有创建任何内容。

<a id="config" />

## 配置

```json5
{
  commands: {
    native: "auto",
    nativeSkills: "auto",
    text: true,
    bash: false,
    bashForegroundMs: 2000,
    config: false,
    mcp: false,
    plugins: false,
    debug: false,
    restart: true, // enables /restart and /update
    ownerAllowFrom: ["discord:user:123456789012345678"],
    allowFrom: {
      "*": ["user1"],
      discord: ["user:123"],
    },
  },
}
```

<ParamField path="commands.text" type="boolean" default="true">
  启用对聊天消息中 `/...` 的解析。在不支持原生命令的界面上
  （WhatsApp、WebChat、Signal、iMessage、Google Chat、Microsoft Teams），
  即使此项设为 `false`，文本命令仍然有效。
</ParamField>

<ParamField path="commands.native" type='boolean | "auto"' default='"auto"'>
  注册原生命令。自动模式下，Discord 和 Telegram 启用，Slack 禁用。
  不支持原生命令的提供方会忽略此设置。可通过
  `channels.<provider>.commands.native` 按渠道覆盖。在 Discord 上，`false` 会跳过斜杠命令
  的注册。之前注册的命令可能仍然可见，直到将其移除。
</ParamField>

如果会话所在渠道同时禁用了文本命令和原生命令，系统提示词会省略
`/reasoning` 和 `/status` 提示。提示内容依据渠道级
原生命令设置生成，单个账号的覆盖设置可能不同。仅支持文本命令的界面会保留这些提示。

<ParamField path="commands.nativeSkills" type='boolean | "auto"' default='"auto"'>
  在支持原生命令的渠道上，将技能命令注册为原生命令。自动模式下，
  Discord 和 Telegram 启用，Slack 禁用。可通过
  `channels.<provider>.commands.nativeSkills` 覆盖。
</ParamField>

<ParamField path="commands.bash" type="boolean" default="false">
  允许使用 `! <cmd>` 运行主机 shell 命令（别名为 `/bash <cmd>`）。需要
  `tools.elevated` 允许列表。
</ParamField>

<ParamField path="commands.bashForegroundMs" type="number" default="2000">
  bash 切换到后台模式前的等待时间（`0` 会立即切换到
  后台）。
</ParamField>

<ParamField path="commands.config" type="boolean" default="false">
  启用 `/config`（读取和写入 `openclaw.json`）。仅限所有者。
</ParamField>

<ParamField path="commands.mcp" type="boolean" default="false">
  启用 `/mcp`（读取和写入 `mcp.servers` 下由 OpenClaw 管理的 MCP 配置）。仅限所有者。
</ParamField>

<ParamField path="commands.plugins" type="boolean" default="false">
  启用 `/plugins`（发现插件、查看插件状态，以及安装、启用或禁用插件）。写入操作仅限所有者。
</ParamField>

<ParamField path="commands.debug" type="boolean" default="false">
  启用 `/debug`（仅在运行时覆盖配置）。仅限所有者。
</ParamField>

<ParamField path="commands.restart" type="boolean" default="true">
  启用 `/restart`、`/update`、外部聊天中的 `gateway` 工具重启和更新操作，以及外部 `SIGUSR2` 重启请求。`gateway` 清理操作不会触发重启，也不受此设置影响。
</ParamField>

<ParamField path="commands.ownerAllowFrom" type="string[]">
  用于仅限所有者使用的命令界面的显式所有者允许列表。此列表独立于
  `commands.allowFrom` 和私信配对访问权限。通过 CLI 批准配对时会记录
  第一位所有者。控制界面的配对流程提供专用的所有者复选框。已获授权
  的非所有者使用仅限所有者的命令（如 `/restart` 或 `/update`）时，请求会被拒绝，
  回复中会给出适用于其发送者 ID 的确切配置命令。
  使用渠道中直接指向用户的目标格式，例如 `discord:user:123456789012345678`
  或 `telegram:123456789`。如果渠道需要通过 `user:` 区分
  用户和共享对话，Doctor 会保留它。这样，同一个所有者条目
  既可用于命令授权，也可用于心跳消息投递。
  如果某次旧版更新移除了该类型标记，请运行 `openclaw doctor --fix`。Doctor 仅在
  配置备份历史中有匹配记录时才会恢复该标记。否则，它会指出
  你确认用户 ID 后需要修正的确切所有者条目。
</ParamField>

渠道插件可通过自身的
`enforceOwnerForCommands` 策略强制执行仅限所有者的命令访问权限。这由插件实现，
独立于 `openclaw.json` 设置。带通配符的命令允许列表无法绕过此策略。

<ParamField path="commands.allowFrom" type="object">
  按提供商设置的命令授权允许列表。配置后，它是命令和指令的
  **唯一**授权来源，但以 `operator.admin` 获准接入的网关客户端除外。
  使用 `"*"` 设置全局默认值。
  提供商专用的键会覆盖该默认值。Discord 的发送者条目接受不带前缀的用户
  ID，或使用 `user:<id>` 和 `discord:<id>` 的别名。
</ParamField>

未配置 `commands.allowFrom` 时，命令授权依据
频道的允许列表和配对状态。频道允许列表引用的
访问组条目会自动解析。命令级别没有
访问组开关。

对于登录身份已经过验证的网关用户，两个命令允许列表都可以
匹配用户的个人资料 ID。仅用于标记归属的共享所有者个人资料
不属于发送者条目，因此永远不会匹配，此时由客户端获准使用的权限范围
决定。内部合成调用方无法借用真人的个人资料。非 UI
网关客户端仍可按应用 ID 匹配，例如 `cli`。
操作员界面客户端不参与应用 ID 匹配。现有的操作员权限范围和
命令启用设置仍然适用。

使用 `operator.admin` 获准接入的控制界面和 WebChat 聊天轮次
无需匹配条目即可通过 `commands.allowFrom`。这类客户端已经可以编辑
`commands.allowFrom`，因此限制其命令权限起不到保护作用。网关
在轮次开始时作出一次准入判定。

使用共享令牌或密码登录的其他网关客户端没有
用户身份，因此 `"*"` 键下的发送者条目均无法匹配这些客户端。要让
这些客户端仍可使用命令，请授予 `operator.admin`，或在各频道的键下
（例如 `commands.allowFrom.telegram`）列出频道发送者，并省略
`"*"` 键。此时，网关客户端按其操作员权限范围授权。如果网关
客户端被拒绝，拒绝消息会指明此策略。如果原生命令被拒绝，会收到
拒绝消息。如果频道发送者的文本命令被拒绝，则不会收到回复。

会话命令 `/new` 和 `/reset`（包括 `/reset soft`）仍可由
已获频道授权的发送者在不强制实施所有者专用命令限制的频道中使用，
即使这些发送者未列入 `commands.ownerAllowFrom`。
适用的 `commands.allowFrom` 策略仍具有决定权。如果发送者被拒绝，或列表明确为空，
则无法回退到频道准入规则。
重置权限不会授予使用其他命令或执行所有者专用操作的权限。具有明确权限范围的内部
网关调用方仍需具备 `operator.admin` 才能重置。
如果请求和回复均在 WebChat 中，被拒绝的 `/new` 和 `/reset`
命令会显示权限不足的提示。命令被拒绝后，既不会执行
请求的重置，也不会处理命令后的文本。正常的空闲和每日会话轮换仍然
适用。请让你的网关管理员重置会话，或发送
不带该命令的消息。

单独的 `/new` 和 `/reset` 确认回复不会启动模型轮次，也不会
查找由模型决定的默认思考和推理设置。命令后的文本仍会
使用已配置的模型和推理设置处理。

## 命令列表

命令有三个来源：

- **核心内置命令：** `src/auto-reply/commands-registry.shared.ts`
- **插件命令：** 插件中的 `registerCommand()` 调用
- **技能命令：** 由已安装的技能导出，在
  `src/auto-reply/commands-registry-list.ts` 中汇总

命令是否可用取决于配置开关、频道界面、已安装和启用的
插件，以及已安装的技能。

### 核心命令

<AccordionGroup>
  <Accordion title="会话与运行">
    | 命令 | 说明 |
    | --- | --- |
    | `/new [model\|default]` | 归档当前会话并启动新会话。`default` 可清除固定的模型 |
    | `/reset [soft [message]]` | 就地重置当前会话。`soft` 会保留对话记录、丢弃复用的 CLI 后端会话 ID，并重新执行启动流程 |
    | `/name <title>` | 为当前会话命名或重命名。省略标题可查看当前名称和建议名称 |
    | `/fork [title]` | 将当前对话复制到独立会话中。在支持此功能的频道线程中，会创建一个同级线程 |
    | `/compact [instructions]` | 压缩会话上下文。参见[压缩](/zh-CN/concepts/compaction) |
    | `/stop` | 中止当前运行 |
    | `/session idle <duration\|off>` | 管理线程绑定的空闲超时 |
    | `/session max-age <duration\|off>` | 管理线程绑定的最长有效期 |
    | `/export-session [path]` | 仅限所有者使用。将当前会话导出为工作区内的 HTML 文件。别名：`/export` |
    | `/export-trajectory [path]` | 将当前会话导出为 JSONL 轨迹包。别名：`/trajectory` |

    `/session idle` 和 `/session max-age` 会等待频道更新绑定，
    然后确认成功。如果更新失败，则不会回复成功消息。

    为 `/export-session` 显式指定路径会覆盖工作区内该路径上的现有文件。
    省略路径可生成不会发生冲突的文件名。

    HTML 导出会保留列表项中的行内 Markdown 格式，包括
    粗体文本、链接和行内代码。

    HTML 对话卡片会省略标记为隐藏的消息。为便于调试，侧边栏的**全部**
    筛选项会显示这些记录，并标有 **[隐藏]**。
    消息数量以原始归档为准。HTML 文件及其提供下载的 JSONL 文件
    仍然包含隐藏记录。隐藏消息不会从导出文件中删去其内容。

    <Note>
      控制界面会拦截输入的 `/new`，创建并切换到新的
      仪表板会话。但如果已配置 `session.dmScope: "main"`，
      且当前父会话是智能体的主会话，则 `/new`
      会就地重置主会话。输入 `/reset` 仍会执行网关的
      就地重置。要清除会话中固定的模型选择，请使用
      `/model default`。
    </Note>

  </Accordion>

  <Accordion title="模型与运行控制">
    | 命令 | 说明 |
    | --- | --- |
    | `/think <level\|default>` | 设置思考级别或清除会话覆盖设置。别名：`/thinking`、`/t` |
    | `/verbose on\|off\|full` | 切换详细输出。别名：`/v` |
    | `/trace on\|off` | 切换当前会话的插件跟踪输出 |
    | `/fast [status\|auto\|on\|off\|ultrafast\|default]` | 查看、设置或清除快速模式 |
    | `/reasoning [on\|off\|stream]` | 切换推理可见性。别名：`/reason` |
    | `/elevated [on\|off\|ask\|full]` | 切换提权模式。别名：`/elev` |
    | `/exec host=<auto\|sandbox\|gateway\|node> security=<deny\|allowlist\|full> ask=<off\|on-miss\|always> node=<id>` | 显示解析后的 exec 默认值，保存执行主机或节点的选择，并仅对当前消息应用 security/ask 设置。参见[会话权限模式](/gateway/permission-modes) |
    | `/login [provider]` | 显示登录提供商，在有多种连接方式时选择一种。仅限所有者或管理员使用 |
    | `/login refresh` | 刷新已保存的登录状态，无需重新登录。仅限所有者或管理员使用 |
    | `/model [name\|default\|list\|status] [-s\|--session\|-a\|--agent\|-g\|--global]` | 查看或选择模型。`-s` 仅更改当前会话。所有者或管理员使用 `-a` 和 `-g` 时，还会更新配置中的默认值 |
    | `/models [provider] [page] [limit=<n>\|all]` | 列出已配置或可通过身份验证使用的提供商或模型 |
    | `/queue <mode>` | 管理运行期间的队列行为。参见[队列](/zh-CN/concepts/queue)和[队列引导](/zh-CN/concepts/queue-steering) |
    | `/followup <message>` | 将此消息作为新轮次执行，等待当前任务和已排队的任务完成。已保存的队列模式保持不变。参见[队列](/zh-CN/concepts/queue) |
    | `/steer <message>` | 向当前运行注入引导指令。别名：`/tell`。参见[引导](/zh-CN/tools/steer) |

    <AccordionGroup>
      <Accordion title="详细输出 / 跟踪 / 快速模式 / 推理的安全说明">
        - `/verbose` 用于调试，正常使用时请保持**关闭**。
        - `/trace` 仅显示插件自身的跟踪和调试信息。常规详细输出仍处于关闭状态。
        - `/fast auto|on|off|ultrafast` 会保存会话覆盖设置。`/fast ultra` 是 `/fast ultrafast` 的简写，保存的值相同。使用 `/fast default` 或会话界面中的 `inherit` 选项可清除该设置。
        - `/fast` 的行为因提供商而异。在 OpenAI/Codex 上，普通快速模式从 priority 服务层级起步。只有显式选择 `"ultrafast"`，且通过身份验证的应用服务器目录显示所选原生模型支持极速模式时，Codex 才会请求极速模式。快速、自动和未指定的选项均不会自动升级。设置 `appServer.enableUltrafast: false` 可禁用极速模式，此时显式选择 `/fast ultrafast` 会发送普通快速模式（`priority`）请求，且不会检查目录是否支持极速模式。保存偏好设置无法保证提供商按该设置处理请求。标准模式和未激活的自动模式仍处于关闭状态。直接向 Anthropic 发出的快速模式请求会映射到 `service_tier=auto` 或 `standard_only`。
        - `/reasoning`、`/verbose` 和 `/trace` 在群组环境中有风险，可能会泄露内部推理或插件诊断信息。请在群聊中保持这些设置关闭。

      </Accordion>
      <Accordion title="模型切换详情">
        - 建议在创建会话时选择模型。由于不同模型的上下文限制、提示词和工具的行为以及提示词缓存行为可能各不相同，在已有会话中更换模型属于高级操作。参见[为会话选择模型](https://docs.openclaw.ai/concepts/models#choose-a-model-for-a-session)。

        **各选项的作用范围：** `-s` 仅更改当前会话，`-a` 还会更新智能体默认值，`-g` 还会更新共享的全局默认值。未指定标志时，若已设置 `agents.defaults.modelSelectionScope`，则采用该设置。未指定时仅更改当前会话。

        已配置的 `/<alias>` 简写可识别 `agents.defaults.models` 和当前智能体的 `agents.entries.<id>.models` 中的别名。这些简写接受与 `/model <alias>` 相同的末尾作用范围选项和 `--runtime` 选项。其他智能体的别名不适用。`/default` 是 `/model default` 的内置简写，可清除会话中固定的模型，无需配置别名。

        | 目标 | 命令 | 效果 |
        | --- | --- | --- |
        | 仅更改当前会话 | `/model <model> -s`（或 `--session`） | 更改当前会话。配置中的默认值保持不变 |
        | 更新智能体默认值 | `/model <model> -a`（或 `--agent`） | 更改当前会话，并请求更新所选智能体的默认值 |
        | 更新全局默认值 | `/model <model> -g`（或 `--global`） | 更改当前会话，并请求更新 `agents.defaults.model` |
        | 恢复使用配置中的默认值 | `/model default -s` | 清除当前会话的模型选择，不写入默认值。保留兼容的固定身份验证配置，并清除不兼容的配置 |

        未设置 `modelSelectionScope` 时，`/model <model>` 仅更改当前会话，对所有者和管理员也一样。没有所有者或管理员权限时，不带标志的命令仅作用于当前会话，显式的 `-a` 和 `-g` 请求会被拒绝。选择当前生效的已配置默认模型会清除会话中固定的模型，但指定智能体或全局范围时，仍会请求写入相应的默认值。不可变配置保持不变。命令回复后，请求的默认值更新仍会继续。异步写入失败不会撤销会话中的模型选择。

        - 如果智能体处于空闲状态，下一次运行会立即使用所选模型。
        - 如果有任务正在运行，模型切换会标记为待处理，并在下一个可以从干净状态重试的时机生效。

      </Accordion>
    </AccordionGroup>

  </Accordion>

  <Accordion title="发现与状态">
    | 命令 | 说明 |
    | --- | --- |
    | `/help` | 显示简要帮助 |
    | `/commands` | 显示生成的命令目录 |
    | `/tools [compact\|verbose]` | 显示当前智能体此刻可用的功能 |
    | `/status` | 显示执行和运行时状态、网关和系统的运行时长、插件健康状况，以及提供商的用量和配额 |
    | `/status plugins` | 显示详细的插件健康状况，包括加载错误、隔离情况、渠道插件故障、依赖问题和兼容性提示，并将信息性诊断单独列出，限制该部分的篇幅。需要 `commands.plugins: true` |
    | `/goal [status\|start\|edit\|pause\|resume\|complete\|block\|clear] ...` | 管理当前会话的持久化[目标](/zh-CN/tools/goal) |
    | `/dashboard [request]` | 通过控制界面的仪表板工作流创建或更新当前会话的仪表板 |
    | `/diagnostics [note]` | 仅所有者可使用的支持报告流程。每次都会请求执行审批 |
    | `/openclaw <request>` | 在所有者的私聊中运行 OpenClaw 设置和修复助手 |
    | `/context [list\|detail\|map\|json\|help]` | 不带参数时显示提示词预算卡片，或说明上下文的组装方式 |
    | `/whoami` | 显示你的发送者 ID。别名：`/id` |
    | `/usage off\|tokens\|full\|reset\|cost` | 控制每条回复末尾的用量信息（`reset`/`inherit`/`clear`/`default` 会清除会话级覆盖，恢复继承已配置的默认值），或输出本地费用摘要 |
  </Accordion>

`/dashboard` 保留为内置命令。如果已有用户技能
名为 `dashboard`，技能发现机制会将其生成的斜杠命令别名公开为
`/dashboard_2`。`$dashboard` 和 `/skill dashboard` 仍可直接选择该
用户技能。

多行 `/dashboard` 请求会保留换行和缩进，因此
要求列表会完整传给智能体。

  <Accordion title="技能、允许列表和审批">
    | 命令 | 说明 |
    | --- | --- |
    | `/skill <name> [input]` | 按名称运行技能 |
    | `/learn [request]` | 从当前对话或指定来源学习：将操作流程转为[技能工坊](/zh-CN/tools/skill-workshop)中的技能。如果选定的记忆插件支持学习，则将事实和偏好保存到该插件 |
    | `/learn undo <id>` | 仅限所有者。撤销某次后台审查所做的全部技能变更，效果与通知中的 **撤销** 按钮相同 |
    | `/loop [interval] <prompt>` | 仅限所有者。在此对话中重复运行提示词。省略间隔即可自动调整检查频率 |
    | `/loop status` | 仅限所有者。列出绑定到此对话的循环任务 |
    | `/loop stop [name]` | 仅限所有者。停止绑定到此对话且符合条件的循环任务 |
    | `/allowlist [list\|add\|remove] ...` | 管理允许列表条目。仅支持文本 |
    | `/approve <id> <decision>` | 处理执行、插件或 OpenClaw 变更的审批请求 |
    | `/btw <question>` | 提出附带问题，无需更改会话上下文。别名：`/side`。参见[附带提问](/zh-CN/tools/btw) |
  </Accordion>

  <Accordion title="子智能体和 ACP">
    | 命令 | 说明 |
    | --- | --- |
    | `/subagents list\|log\|info` | 查看当前会话的子智能体运行记录 |
    | `/acp spawn\|cancel\|steer\|close\|sessions\|status\|set-mode\|set\|cwd\|permissions\|timeout\|model\|reset-options\|doctor\|install\|help` | 管理 ACP 会话和运行时选项。控制运行时需要外部所有者身份或内部网关管理员身份 |
    | `/session unbind` | 解除当前对话的绑定，同时保持其智能体会话开启 |
    | `/agents` | 列出当前会话中绑定到话题线程的智能体 |
  </Accordion>

  <Accordion title="仅限所有者的写入操作及管理操作">
    | 命令 | 要求 | 说明 |
    | --- | --- | --- |
    | `/config show\|get\|set\|unset` | `commands.config: true` | 读取或写入 `openclaw.json`。仅限所有者 |
    | `/mcp show\|get\|set\|unset` | `commands.mcp: true` | 读取或写入由 OpenClaw 管理的 MCP 服务器配置。仅限所有者 |
    | `/plugins list\|inspect\|show\|get\|install\|enable\|disable` | `commands.plugins: true` | 查看或修改插件状态。写入仅限所有者。别名：`/plugin` |
    | `/debug show\|set\|unset\|reset` | `commands.debug: true` | 覆盖配置，仅在运行时生效。仅限所有者 |
    | `/restart` | `commands.restart: true`（默认） | 重启 OpenClaw |
    | `/update` | `commands.restart: true`（默认）、所有者 | 通过已配置的更新渠道更新 OpenClaw，支持默认工具配置档案。参见下方的通知投递规则 |
    | `/send on\|off\|inherit` | 所有者 | 设置发送策略 |

    自然语言更新请求使用 `gateway` 工具的 `update.run`
    操作。`/update` 提供相同的更新操作，无需模型正常运行
    或具备该工具的访问权限。两者都调用网关的更新处理程序，
    控制界面也使用该程序。仅有聊天访问权限并不
    授予更新权限。

    外部更新通知只会发送到
    `commands.ownerAllowFrom` 中列出的目的地，或已关联管理员的私聊，
    且目的地账户的 `actions.sendMessage` 策略必须允许
    发送。群聊和频道聊天不会继承个人的所有者权限。
    如果跳过某条通知，更新结果会保留在更新运行记录和
    控制界面中，该通知不会转发到其他聊天。内部会话
    可以在会话记录中接收通知。参见
    [从聊天中更新](https://docs.openclaw.ai/install/updating#from-chat)。

  </Accordion>

  <Accordion title="语音、文本转语音和渠道控制">
    | 命令 | 说明 |
    | --- | --- |
    | `/tts on\|off\|status\|chat\|latest\|provider\|limit\|summary\|audio\|help` | 控制文本转语音。参见[文本转语音](/zh-CN/tools/tts) |
    | `/activation mention\|always` | 设置群组激活模式 |
    | `/bash <command>` | 在宿主机上运行 shell 命令。别名：`! <command>`。需要 `commands.bash: true` |
    | `!poll [sessionId]` | 检查后台 bash 作业。仅在最终回复送达后，才确认该作业待处理的完成通知。回复发送失败或被抑制时，保留该通知 |
    | `!stop [sessionId]` | 停止后台 bash 作业 |
  </Accordion>
</AccordionGroup>

### 随附插件的命令

| 命令                                                                             | 说明                                                                                                                                                                                    |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/dreaming [on\|off\|status\|help]`                                                 | 开启或关闭记忆做梦功能（所有者或网关管理员）。参见[做梦](/zh-CN/concepts/dreaming)                                                                                                            |
| `/pair [qr\|status\|pending\|approve\|cleanup\|notify]`                             | 管理设备配对。参见[配对](/zh-CN/channels/pairing)                                                                                                                                        |
| [`/voice`](https://docs.openclaw.ai/nodes/talk#choose-a-talk-voice-from-chat) `status\|list\|set <voiceId>` | 管理 Talk 语音配置。Discord 原生命令名称：`/talkvoice`                                                                                                                                    |
| `/codex <action> ...`                                                               | 绑定、引导和查看 Codex app-server 运行框架（包括 status、threads、resume、model、fast、permissions、compact、review、mcp、skills 等）。参见 [Codex 运行框架](/zh-CN/plugins/codex-harness) |

仅限 LINE：`/card ...`（富媒体卡片预设，参见 [LINE](/zh-CN/channels/line)）

仅限 QQBot：`/bot-ping`、`/bot-version`、`/bot-help`、`/bot-upgrade`、`/bot-logs`

### 技能命令

用户可调用的技能以斜杠命令的形式提供：

- `/skill <name> [input]` 始终可用作通用入口。
- 技能可以使用声明的技能名称注册为可直接调用的命令。
- 原生技能命令的注册由 `commands.nativeSkills` 和
  `channels.<provider>.commands.nativeSkills` 控制。
- 名称会规范化为 `a-z0-9_`（最多 32 个字符）。名称冲突时会添加数字后缀。

<AccordionGroup>
  <Accordion title="技能命令分发">
    默认情况下，技能命令作为普通请求发送给模型。

    技能可以声明 `command-dispatch: tool`，将命令直接路由到工具
    （使用固定规则，无需模型参与）。

  </Accordion>
  <Accordion title="原生命令参数">
    Discord 对动态选项提供自动补全功能，在缺少必填参数时
    显示按钮菜单。Telegram 和 Slack 会为带有选项的命令
    显示按钮菜单。动态选项根据目标会话的模型确定，因此
    `/think` 级别等模型专属选项遵循该会话的 `/model` 覆盖设置。
  </Accordion>
</AccordionGroup>

## `/tools`：智能体当前可用的功能

`/tools` 回答一个运行时问题：**此智能体此刻在这个
对话中可以使用什么**，而非显示静态配置目录。

```text
/tools         # 简洁视图
/tools verbose # 附带简短说明
```

结果仅适用于当前会话。更改智能体、渠道、话题线程、发送者
授权或模型都可能改变输出。要编辑配置档案和覆盖设置，
请使用控制界面的工具面板或其他配置入口。

在受支持的运行时上，如果工具策略允许，托管会话会包含通过代理提供的
GitHub 工具。工具出现在列表中并不意味着你有权执行其操作。

## `/loop`：对话中的周期性任务

`/loop` 仅限所有者使用，因为它调用 cron 控制平面工具。`/loop 5m check deploy status` 请求智能体在当前对话中创建按固定间隔运行的 cron 作业。未指定间隔时，`/loop watch for new issues` 会创建自动调整检查频率的循环，在活跃时更频繁地检查，在空闲时逐步将间隔延长到接近 1 小时。`/loop status` 列出该对话的循环作业。`/loop stop [name]` 移除这些作业。

多行提示词保留原有的换行和缩进。生成循环名称时会压缩空白字符，使名称保持为单行。循环运行的提示词会保留完整文本。

## `/model`：模型选择

使用 `-s` 仅更改当前会话，使用 `-a` 同时更新智能体的默认模型，或使用 `-g` 同时更新共享的全局默认模型。对应的长格式分别是 `--session`、`--agent` 和 `--global`。显式指定的作用域优先于 `agents.defaults.modelSelectionScope`。

未提供标志且未配置该可选设置时，`/model <model>` 仅更改当前会话，对所有者和管理员也一样。仅当希望未指定作用域的模型选择更新相应的默认值时，才将 `agents.defaults.modelSelectionScope` 设为 `"agent"` 或 `"global"`。此设置不会授予写入已配置默认值的权限。参见[模型选择的作用域](/gateway/config-agents/models#agentsdefaultsmodelselectionscope)。

在文本命令中，使用 `provider/model` 或已配置的别名选择模型。
不支持 `/model 3` 等数字选项。

```text
/model             # 显示当前模型和用法说明
/model list        # 浏览提供商（与 /models 相同）
/models openai     # 列出指定提供商的模型
/model openai/gpt-5.4    # 使用已配置的作用域，未配置时仅作用于当前会话
/model openai/gpt-5.4 -s # 显式指定会话作用域
/model openai/gpt-5.4 -a # 请求更新当前会话和智能体默认模型
/model openai/gpt-5.4 -g # 请求更新当前会话和全局默认模型
/model default -s        # 清除当前会话选择的模型，使用已配置的默认模型
/model opus@anthropic:default -s # 将当前会话固定到此配置档案
/model "openai/gpt-5.4"@"openai:owner+work@example.com" -s # 给含特殊字符的账户名加引号
/model default     # 在所选作用域内使用已配置的默认模型
/model status      # 显示详细信息，包括端点和 API 模式
```

以纯文本浏览模型时，可用 `/models openai limit=5` 自定义每页显示的模型数量
（`size=5` 是其别名）。输出的 **更多** 命令和页码超出范围时给出的 **试试** 命令都会沿用
该设置。省略此参数时默认每页显示 20 个模型，也可使用 `all` 禁用分页。

在 Discord 中，不带参数的原生命令 `/model` 和 `/models` 会打开交互式
选择器。从下拉菜单中选择提供商和模型，然后选择 **Submit**。
Discord 遵循直接执行命令时的行为，包括 `modelSelectionScope`。
Telegram 使用回调按钮浏览模型。所做的选择始终仅对当前会话生效。
选择器遵循 `agents.defaults.modelPolicy.allow`，
包括其中的 `provider/*` 条目。如果未显式设置允许列表，模型条目和
别名不会限制可选模型。

`-a` 只更新当前智能体配置的主模型，即使该智能体此前
继承了全局默认值。`-g` 更新共享的回退模型，不会更新各智能体
显式配置的主模型。其他会话锁定的模型保持不变，但继承了被更改的默认值的未锁定会话
和 cron 作业可以在下次运行时使用新值。
选择当前生效的配置默认模型会解除会话的模型锁定，但
智能体或全局作用域仍会请求写入配置中的默认值。使用
`/model default -s` 可继承配置中的默认值而不写入配置。
没有所有者或管理员权限时，不带参数的命令仍仅对当前会话生效，显式指定
`-a` 或 `-g` 的请求会被拒绝。

## `/config`：写入磁盘配置

<Note>
  仅限所有者使用。默认禁用，可通过 `commands.config: true` 启用。
</Note>

```text
/config show
/config show channels.whatsapp.responsePrefix
/config get channels.whatsapp.responsePrefix
/config set channels.whatsapp.responsePrefix="[openclaw]"
/config unset channels.whatsapp.responsePrefix
```

写入前会验证配置。无效的更改会被拒绝。通过 `/config`
进行的更新会在重启后保留。

## `/mcp`：MCP 服务器配置

<Note>
  仅限所有者使用。默认禁用，可通过 `commands.mcp: true` 启用。
</Note>

```text
/mcp show
/mcp show context7
/mcp set context7={"command":"uvx","args":["context7-mcp"]}
/mcp unset context7
```

`/mcp` 将配置存入 OpenClaw 配置，而非嵌入式智能体的项目设置。
`/mcp show` 会遮蔽含有凭据的字段、可识别的凭据选项值，
以及符合已知密钥格式的参数。在群聊中运行时，
配置会私下发送给所有者。群聊通知会区分
已确认送达、待确认和已阻止发送三种状态。发送结果未确认时会保持待确认状态，
不会尝试私发给其他接收者。如果没有可用的所有者私发渠道，
该命令会提示所有者在私聊中重试。

## `/debug`：仅在运行时生效的覆盖设置

<Note>
  仅限所有者使用。默认禁用，可通过 `commands.debug: true` 启用。
  覆盖设置会在后续读取配置时立即生效，但**不会**写入磁盘。
</Note>

```text
/debug show
/debug set channels.whatsapp.responsePrefix="[openclaw]"
/debug set channels.whatsapp.allowFrom=["+1555","+4477"]
/debug unset channels.whatsapp.responsePrefix
/debug reset
```

## `/plugins`：插件管理

<Note>
  仅所有者可执行写入操作。默认禁用，可通过 `commands.plugins: true` 启用。
</Note>

```text
/plugins
/plugins list
/plugin show context7
/plugins enable context7
/plugins disable context7
/plugins install <package>
/plugins install npm:@openclaw/<official-package>
/plugins install npm:<package> --force
/plugins install git:<repository>@<ref> --force
```

`/plugins enable|disable` 和 `/plugins install` 通过正在运行的网关的
插件生命周期机制应用更改，并报告运行时应用结果，无需重启网关。
智能体的新轮次会使用更新后的插件运行时。参见
[应用更改并检查](https://docs.openclaw.ai/plugins/manage-plugins#apply-changes-and-inspect)。

软件包规格默认使用 ClawHub。不带版本或标签的插件 ID
仍可使用 CLI 为内置插件和官方目录提供的简写。使用 `npm:<package>` 可显式选择 npm。
从受信任的 ClawHub 或官方目录安装时，无需确认来源。任意 npm、
Git、归档文件、`npm-pack:` 和本地路径来源都会触发来源警告，且
在核查来源后，必须在命令末尾添加 `--force`。此选项表示确认
来源，并允许替换现有安装。它不会绕过
`security.installPolicy` 或安装程序的安全检查。ClawHub 审核结果
会作为提示信息输出。被阻止的版本仍无法安装。
从市场安装、链接安装和锁定安装仍只能在 shell 中进行。

`/plugins inspect <child>`（也可使用 `show` 或 `get`）和 `/plugins inspect all` 会包含具有多个入口的插件所共享的软件包安装元数据。如果软件包归属缺失或不明确，检查操作会返回 `install: null`，并保留运行时能力报告。检查操作会在返回回复前释放用于检查的注册资源，正在运行的网关中的活动注册仍可使用。清理失败会导致命令失败。

当 `/plugins install` 或 `/plugins enable` 需要授权使用插件能力时，
会返回插件声明的能力以及可直接运行的重试命令。查看
回复后，使用 `--accept-capabilities` 重新运行命令：

```text
/plugins install <package> --accept-capabilities
/plugins enable <plugin-id> --accept-capabilities
```

内置插件和 OpenClaw 官方目录中经过验证的插件无需能力授权。
第三方插件的能力授权独立于通过 `--force` 提供的
来源确认。

## `/trace`：插件跟踪输出

```text
/trace          # 显示当前跟踪状态
/trace on
/trace off
```

`/trace` 会显示当前会话的插件跟踪和调试日志，无需启用完整的详细
输出模式。它无法替代 `/debug`（运行时覆盖设置）或 `/verbose`（常规
工具输出）。

## `/btw`：补充提问

`/btw` 用于围绕当前会话上下文快速提出补充问题。别名为 `/side`。

问题可以跨多行，也可以从 `/btw` 或 `/side` 的下一行开始。粘贴的错误信息、空行和缩进都会保留在问题中。

```text
/btw 我们现在在做什么？
/side 主任务继续运行期间发生了哪些变化？
```

与普通消息相比：

- 使用当前会话作为背景上下文。
- 在 Codex 运行框架的会话中，以临时 Codex 分支对话的形式运行。
- **不会**改变后续的会话上下文。
- 不会写入会话记录。

在控制界面中，`/btw` 和 `/side` 会打开侧边聊天，而不会启动
独立的 BTW 流程。上文所述的 TUI 和
外部渠道行为保持不变。

完整行为参见 [BTW 补充提问](/zh-CN/tools/btw)。

## 各交互界面的说明

<AccordionGroup>
  <Accordion title="各交互界面的会话作用域">
    - **文本命令：**在普通聊天会话中运行（私聊共享 `main`，群聊有各自的会话）。
    - **Discord 原生命令：** `agent:<agentId>:discord:slash:<userId>`
    - **Slack 原生命令：** `agent:<agentId>:slack:slash:<userId>`（可通过 `channels.slack.slashCommand.sessionPrefix` 配置前缀）
    - **Telegram 原生命令：**与文本命令一样，在聊天会话中运行。
    - 原生命令走共享回复分发流程时，如果发出命令的会话已归档，会在执行前就地恢复该会话。会话 ID 和历史记录会保留。存在重启恢复墓碑记录或已分配活跃工作进程时，命令仍会被拦截。非人类发送方或未经授权的请求也仍会被拦截，并给出恢复指引。归档和保留策略保持不变。Discord 的直接状态查询和选择器快捷方式不走此分发流程。
    - **`/login`** 要求在私聊或控制界面会话中使用。它会显示提供商按钮，但不会启动登录。API 密钥和本地设置需转到控制界面完成。`/login codex` 仍会选择 OpenAI 设备配对。重试提示会给出确切的连接命令。
    - **`/login openrouter`** 通过网关托管的 HTTPS 地址发起浏览器登录。请在浏览器中批准访问，然后返回聊天查看已保存的结果。地址要求参见 [OpenRouter](https://docs.openclaw.ai/providers/openrouter#getting-started)。使用 `/login cancel` 可取消待完成的登录。
    - 登录后，如果模型限制隐藏了该提供商的所有模型，OpenClaw 会为这些模型添加 `<provider>/*`，并在完成消息中说明。已指定该提供商部分模型的限制保持不变。
    - 通过聊天登录时，已保存的凭据会直接应用到正在运行的网关。如果无法确认登录状态，请先使用 `/login refresh`，再使用 `/models`，无需重新进行身份验证。
    - **`/stop`** 作用于当前聊天会话，用于中止选中的运行，并停止该运行发起的常规网关命令或沙箱命令，包括已返回进程句柄的命令。停止操作在准备取消期间不会影响后续模型运行、命令或排队等待处理的输入。它会等待命令清理完成，并在无法确认清理结果时报告错误。通过 `background: true` 启动的服务会继续运行，需要使用各自的进程句柄单独停止。

  </Accordion>
  <Accordion title="Slack 专用说明">
    `channels.slack.slashCommand` 支持单个 `/openclaw` 形式的命令。
    使用 `commands.native: true` 时，为每个内置命令创建一个 Slack
    斜杠命令。请注册 `/agentstatus`（不要注册 `/status`），因为 Slack 保留了
    `/status`。文本命令 `/status` 在 Slack 消息中仍然有效。
  </Accordion>
  <Accordion title="快速处理和内联快捷命令">
    - 允许列表中的发送方发来的纯命令消息会立即处理，跳过队列和模型。
    - 内联快捷命令（`/help`、`/commands`、`/status`、`/whoami`）可与任务文本一起出现在以 `/` 开头的消息中。这些快捷命令会先被移除，再将剩余文本交给模型。句中提及的内容（如 `Please explain /status`）不会触发快捷命令。
    - 在控制界面中，可以从草稿中间选择任何非技能的斜杠命令。命令会单独运行，草稿中只会移除该次命令调用，其余内容仍不发送。
    - 即使草稿以另一个命令开头，光标处后续输入的斜杠词元仍会保留其补全菜单。按 Enter 或单击命令只会执行该次调用，按 Tab 则会补全但不发送。如果正在收集自由格式参数，形似斜杠命令的参数文本仍会按参数处理。
    - 草稿开头的斜杠词元属于草稿本身的命令，即使后面还有文本，例如在粘贴的提示词前输入 `/loop`。补全菜单会列出所有命令。选中命令后，会在原位补全词元，并将其后的文本保留为参数。选择 `/goal` 会打开目标模式，并将该文本用作目标。
    - 在控制界面（WebChat）中，从斜杠补全菜单选择技能会将现有的 `$skill-name` 引用插入消息（例如 `Please use $weather to check Sydney`）。
    - 分发内联命令时，会执行与单独发送该命令相同的连接、权限和确认检查。仅输入形似斜杠命令的文本而未选择或提交补全项，不会执行命令。
    - 在外部渠道中，未经授权的纯文本命令消息会被静默忽略。内联的 `/...` 词元按纯文本处理。如果获准使用该渠道的发送方无权使用命令，原生命令 `/compact` 会返回授权拒绝信息。重置请求被拒绝时，只有请求和回复都留在 WebChat 中，才会显示权限提示。

  </Accordion>
  <Accordion title="参数说明">
    - 命令和参数之间可以加上 `:`（`/think: high`、`/send: on`）。
    - `/new <model>` 接受模型别名、`provider/model` 或提供商名称（模糊匹配）。如果没有匹配项，则将该文本视为消息正文。`/new default` 会取消固定的会话模型，并使用配置的默认模型启动，与 `/model default` 一样。
    - `/allowlist add|remove` 需要 `commands.config: true`，并遵循渠道的 `configWrites`。

  </Accordion>
</AccordionGroup>

## 提供商用量和状态

- 启用用量跟踪后，当前模型的**提供商用量/配额**（例如“Claude 剩余 80%”）会显示在 `/status` 中。
- 当实时会话快照的信息不足时，`/status` 中的**令牌和缓存信息行**可以改用会话记录中最新的用量条目。
- **执行与运行时：** `/status` 通过 `Execution` 报告实际生效的沙箱路径，并通过 `Runtime` 报告会话由谁运行：`OpenClaw Default`、`OpenAI Codex`、CLI 后端或 ACP 后端。
- **每次响应的令牌数和费用：**由 `/usage off|tokens|full` 控制。
- `/model status` 涉及模型、身份验证和端点，与用量无关。

## 相关内容

<CardGroup cols={2}>
  <Card title="技能" href="/zh-CN/tools/skills" icon="puzzle-piece">
    技能斜杠命令如何注册，以及使用这些命令需要满足哪些条件。
  </Card>
  <Card title="创建技能" href="/zh-CN/tools/creating-skills" icon="hammer">
    创建一个能注册自身斜杠命令的技能。
  </Card>
  <Card title="顺带提问" href="/zh-CN/tools/btw" icon="comments">
    在不改变会话上下文的情况下提出额外问题。
  </Card>
  <Card title="引导" href="/zh-CN/tools/steer" icon="compass">
    使用 `/steer` 在智能体运行期间对其进行引导。
  </Card>
  <Card title="配置参考" href="/zh-CN/gateway/configuration-reference" icon="sliders">
    影响斜杠命令解析方式和使用条件的设置。
  </Card>
  <Card title="OpenProse 迁移" href="/zh-CN/prose" icon="pen-nib">
    已移除的 `/prose` 命令迁移到了哪里。
  </Card>
</CardGroup>
