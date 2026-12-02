---
doc-schema-version: 1
read_when:
    - 你想查看哪些技能可用且可以立即运行
    - 你想搜索 ClawHub，或从 ClawHub、Git 或本地目录安装技能
    - 你需要卸载已安装的 ClawHub 技能
    - 你想用 ClawHub 验证一项 ClawHub 技能
    - 你想排查技能缺少二进制可执行文件、环境变量或配置的问题
summary: '`openclaw skills` CLI 参考（search/install/update/verify/list/info/check/library/workshop）'
title: 技能 CLI
x-i18n:
    generated_at: "2026-12-02T05:35:35Z"
    postprocess_version: locale-links-v2
    source_headings: ["# `openclaw skills`","## Commands","## Release trust","## Remove a ClawHub skill","## Personal skill library","## Skill Workshop","## Related"]
    prompt_version: 32
    source_hash: 6bef8aa3082611802dfda524324ffea1fe65139d70ff1a9d2203e742b3afb0fe
    source_path: cli/skills.md
    workflow: 17
---

# `openclaw skills`

查看本地技能、搜索 ClawHub、从 ClawHub、Git 或本地目录安装技能、
验证 ClawHub 技能，以及更新由 ClawHub 跟踪的已安装技能。

插件包请使用 [`openclaw plugins`](/zh-CN/cli/plugins)。独立的
[ClawHub CLI](/zh-CN/clawhub/cli) 负责[发布](/zh-CN/clawhub/publishing)、维护注册表
以及[移除 ClawHub 技能](/zh-CN/cli/skills#remove-a-clawhub-skill)。

相关内容：

- 技能系统：[技能](/zh-CN/tools/skills)
- 技能编写：[创建技能](/zh-CN/tools/creating-skills)
- 技能工作坊：[技能工作坊](/zh-CN/tools/skill-workshop)
- 技能配置：[技能配置](/zh-CN/tools/skills-config)

## 命令

```bash
openclaw skills search "calendar"
openclaw skills search --limit 20 --json
openclaw skills install @owner/<slug>
openclaw skills install @owner/<slug> --version <version>
openclaw skills install skills-sh:<owner>/<repo>/<slug>
openclaw skills install git:owner/repo
openclaw skills install git:owner/repo@main
openclaw skills install ./path/to/skill --as custom-name
openclaw skills install @owner/<slug> --force
openclaw skills install @owner/<slug> --force-install
openclaw skills install @owner/<slug> --acknowledge-install-policy-warning
openclaw skills install @owner/<slug> --agent <id>
openclaw skills install @owner/<slug> --global
openclaw skills update @owner/<slug>
openclaw skills update @owner/<slug> --force
openclaw skills update @owner/<slug> --force-install
openclaw skills update @owner/<slug> --acknowledge-install-policy-warning
openclaw skills update @owner/<slug> --global
openclaw skills update --all
openclaw skills update --all --agent <id>
openclaw skills update --all --global
openclaw skills verify @owner/<slug>
openclaw skills verify @owner/<slug> --json
openclaw skills verify @owner/<slug> --version <version>
openclaw skills verify @owner/<slug> --tag <tag>
openclaw skills verify @owner/<slug> --card
openclaw skills verify @owner/<slug> --global
openclaw skills list
openclaw skills list --eligible
openclaw skills list --json
openclaw skills list --verbose
openclaw skills list --agent <id>
openclaw skills info <name>
openclaw skills info <name> --json
openclaw skills info <name> --agent <id>
openclaw skills check
openclaw skills check --agent <id>
openclaw skills check --json
openclaw skills workshop list
openclaw skills workshop changes --limit 20
openclaw skills workshop show <name>
openclaw skills workshop archive <name> --reason "Superseded"
openclaw skills workshop restore <name>
```

即使无关配置无效，只读浏览（`skills`、`skills list`、`skills check` 和 `skills info`）
仍然可用，因此可以在修复配置期间查看技能。
这些命令不会修复或重写配置，
安装和其他修改操作仍要求配置有效。

`search`、`update` 和 `verify` 直接使用 ClawHub。`install @owner/<slug>`
安装 ClawHub 原生技能。`install skills-sh:<owner>/<repo>/<slug>` 请求
ClawHub 将外部列表条目解析为与其同步的确切 GitHub 提交。
OpenClaw 不会从 skills.sh 下载。这些条目显示为
**未经 ClawHub 扫描**，更新和验证时会保留这一信任状态。
已认领或经 ClawHub 扫描的技能使用 `@owner/<slug>`。
`install git:owner/repo[@ref]` 克隆非托管的 Git 技能，`install
./path` 复制本地技能目录。如果路径是指向目录的符号链接，
安装程序会复制目标目录，而不是安装链接。请在技能目录中使用
`openclaw skills install .`，或在其子目录中使用 `openclaw skills install ..`。
源目录不得包含目标
`skills/` 目录。如果 `SKILL.md` 位于工作区根目录，请将技能放入
单独的目录，再从该目录安装。
如果无法按相同的内容规则加载源根目录中的 `SKILL.md`，Git 安装和本地安装都会在复制前失败。
该文件必须包含带有描述的前置元数据，且大小不得超过
`skills.limits.maxSkillFileBytes`。源文件如果是硬链接，会被复制为新文件，
因此该链接不会导致检查失败。默认情况下，`install`、
`update` 和 `verify` 以当前工作区的 `skills/` 目录为目标。使用
`--global` 时，目标为共享的托管技能目录。`list`/`info`/`check`
和不带参数的 `openclaw skills` 会向所选网关请求以该网关为准的技能清单。
使用远程网关时，省略 `--agent` 即可使用网关的默认
智能体。使用 `--agent <id>` 可选择在该网关上配置的其他智能体，
无需在客户端配置该智能体。
如果配置了远程网关或显式指定了 `OPENCLAW_GATEWAY_URL`，
则绝不会回退到客户端本地技能。URL 缺失、连接失败和
身份验证错误仍会显示。只有隐式选择的本地网关不可用时，
才可以回退到本地清单。依赖工作区的
命令按以下优先顺序确定目标工作区：`--agent <id>`、当前工作目录
（仅当其位于某个已配置智能体的工作区内），最后是
默认智能体的工作区。

搜索结果只为数字版本标签添加 `v`，并保留已有的前缀
和构建名称。JSON 输出保留注册表中的原始版本值。

如果已保存的 ClawHub 登录配置无法读取或格式有误，系统会发出
警告。请求仍可匿名继续。请修复该配置或重新登录。

技能表格将每个水平制表符显示为一个空格，使描述
与相邻列保持对齐。
JSON 输出将描述和路径中的制表符与换行符保留为转义
字符。

`list`、`info` 和 `check` 的人类可读输出会在应用显示样式前，
使已安装技能元数据中的终端控制序列失效。

`info` 优先按技能名称精确匹配，其次按元数据键匹配。按键匹配、不区分大小写的匹配
和规范化分隔符后的匹配都必须唯一确定一个技能。如果选择条件有歧义，
命令会失败，而不会按发现顺序选取技能。

`check` 区分**清单**、**就绪状态**和**可见性**：

- **清单**表示 OpenClaw 在已配置的根目录或内置来源中找到了该技能，
  并且可以报告其状态。
- **就绪状态**表示所选网关或节点已满足该技能声明的前置条件，
  因此该技能可以运行。
- **可见性**表示应用智能体筛选条件和调用标志后，符合运行条件的技能会出现在
  所选智能体的提示词、选择器或命令界面中。

`check` 会独立于智能体的排除规则报告缺失的前置条件。被智能体允许列表排除的技能
也可能出现在**缺少的前置条件**下。
已禁用的技能和受内置技能允许列表阻止的技能仍各自归入
不同的就绪状态类别。如果清单中的某个技能缺少前置条件，则该技能已列入
清单，但目前无法运行，智能体也看不到它。要让模型成功使用该技能，
请先安装或配置报告中列出的前置条件。

技能工作坊命令遵循相同的目标范围限制。显式选择的网关发生故障后，
这些命令绝不会读取或修改客户端本地状态。只有隐式选择本地网关时，
才可主动离线使用这些命令。

从 Git 或本地目录安装时，源根目录必须包含 `SKILL.md`。
安装标识优先取自 `SKILL.md` 的前置元数据中有效的 `name`，
其次取源目录名或仓库名。使用 `--as <slug>` 可覆盖该标识。
`--version` 仅适用于 ClawHub。安装技能时不支持 npm 包规格
或 zip 文件及其他归档文件的路径，且 `openclaw skills update` 仅更新由 ClawHub 跟踪的
已安装技能。如果更新时重新安装了相同版本，CLI 会报告
`Reinstalled` 并请求本地网关立即重新扫描，即使
`skills.load.watch` 已禁用。

从初始设置或技能设置触发、由网关处理的技能依赖项安装
会改用独立的 `skills.install` 请求路径。

在交互式终端中，如果 `security.installPolicy` 返回 `warn`，
OpenClaw 会打印原因和审查发现，然后给出提示 `type: '<skill>' to install
anyway`（或 `update anyway`）。如果完整呈现的审查内容超过 4,000
个字符，OpenClaw 会在显示提示前停止。请先缩减或合并
策略输出。收到符合要求的回答后，OpenClaw 会在继续前重新评估
暂存的技能。如果拒绝确认，或在非交互模式下直接运行 CLI 命令，
命令会在提交前停止。完成审查后，可通过 `--acknowledge-install-policy-warning`
在非交互模式下显式批准本次命令调用中的每一条警告。
继续前会重新评估每一条获批的警告。自动安装和托管安装
本身无法使用该标志。如果有等效的 CLI 命令，请直接运行该命令。
否则，请修改 `security.installPolicy`，使其针对已审查的请求返回
`allow`，然后重试托管流程。`--force`
和确认操作均无法覆盖 `block` 或策略失败。

注意：

按 Ctrl-C 可取消尚未完成的搜索或热门榜单请求，取消后不会打印结果。
同样可以取消尚未完成的 `verify` 和 `verify --card` 读取操作。

| 选项/行为 | 说明 |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `search [query...]` | 可选查询条件。省略时可浏览 ClawHub 热门技能列表。 |
| `search --limit <n>` | 限制返回的结果数量。 |
| `install git:owner/repo[@ref]` | 安装 Git 技能。分支引用可以包含斜杠，例如 `git:owner/repo@feature/foo`。 |
| `install ./path/to/skill` | 安装根目录中包含 `SKILL.md` 的本地目录。 |
| `install --as <slug>` | 覆盖从 Git 或本地目录安装时推断出的短标识。 |
| `install --version <version>` | 仅适用于 ClawHub 原生技能引用，不适用于 `skills-sh:` 引用。镜像引用已指明同步的确切提交。 |
| `install --force` | 覆盖工作区中具有相同短标识的现有技能目录。 |
| `update --force` | 即使已安装的文件与记录的安装摘要不再匹配，也会替换受跟踪的技能。省略此选项时，更新会保留本地修改。在引入摘要之前安装的技能需要先强制更新一次，才能验证后续更新。请逐一强制更新这些技能，因为 `--all --force` 也会替换检测到本地修改的技能。 |
| `install/update --force-install` | 在 ClawHub 完成扫描前安装由 GitHub 提供、仍待扫描的 ClawHub 技能。 |
| `--global` | 以共享托管技能目录为目标，不能与 `--agent <id>` 一起使用。 |
| `--agent <id>` | 以一个已配置的智能体工作区为目标，覆盖根据当前工作目录推断出的工作区。 |
| `update @owner/<slug>` | 更新单个受跟踪的技能。添加 `--global` 可将目标从工作区改为共享托管技能目录。 |
| `update --all` | 更新所选工作区中受跟踪的 ClawHub 技能。使用 `--global` 时，更新共享托管技能目录中受跟踪的 ClawHub 技能。 |
| `verify @owner/<slug>` | 默认输出 ClawHub 的 `clawhub.skill.verify.v1` JSON 封装。可用 `--json` 显式指定机器可读输出。为兼容现有用法，当技能已安装或可唯一确定时，也接受不带所有者的短标识。带所有者的引用可以避免发布者歧义。 |
| `verify` 来源信息 | 当 ClawHub 返回由服务器解析的来源信息时，验证命令的 JSON 输出还包含固定到具体提交的 `openclaw.verifiedSourceUrl`。无法获取或自行声明的源 URL 仅保留在原始来源信息封装中，不会提取到外层。 |
| `verify` 版本选择器 | 对于已安装的 ClawHub 技能，`verify` 使用 `.clawhub/origin.json`，据此在安装来源注册表中验证已安装的版本。`--version` 和 `--tag` 会覆盖版本选择器，但存在来源元数据时仍使用安装来源注册表。 |
| `verify --card` | 输出生成的技能卡片 Markdown，而非 JSON。ClawHub 返回 `ok: false` 或 `decision: "fail"` 时，以非零状态码退出。 |
| 技能卡片指纹 | 已安装的 ClawHub 技能包可以包含生成的 `skill-card.md`。OpenClaw 以 ClawHub 服务器的验证结果为准，不会仅因生成的卡片改变了技能包指纹而拒绝已安装的技能。 |
| `check --agent <id>` | 检查所选智能体的工作区，并报告该智能体的提示词或命令界面中实际可见的就绪技能。 |
| `workshop --agent <id>` | 可放在 Workshop 的叶子命令之前或之后，例如 `workshop --agent <id> list` 或 `workshop list --agent <id>`。如果两处都提供了值，则以叶子命令处的值为准。 |
| `list` | 未提供子命令时执行的默认操作。 |
| `list`/`info`/`check` 输出 | 渲染结果写入标准输出。使用 `--json` 时，机器可读的数据仍写入标准输出，供管道和脚本使用。 |

在支持完整扫描报告的服务器上，如果 ClawHub 保留了这些报告，验证结果的 JSON 会包含 `security.scannerReports.aig`（完整的上游 SARIF 报告）
和 `security.scannerReports.skillspector`（完整的上游 JSON 报告）。
嵌套的扫描器字段会原样传递，包括
覆盖范围和分析未完成的详细信息。报告不可用时，其值为 `null`，
包括未保留完整输出的旧扫描，不会用摘要
替代。较旧的服务器可能完全省略 `security.scannerReports`。`verify`
读取已保存的扫描结果，不会启动新的扫描。验证响应
最大为 64 MiB。超过此上限的响应会明确报错，不会输出部分
报告。其他 ClawHub JSON 请求仍受 16 MiB 的限制。

## 发布版本的信任检查

安装和更新 ClawHub 社区技能时，会在下载前检查其可信状态。
带版本号的社区归档发布版本使用对应版本的信任元数据。
通过解析器安装的 GitHub 技能由 ClawHub 安装解析器在返回固定的提交前
执行扫描和强制安装策略。使用
`--force-install` 可在扫描完成前安装由 GitHub 提供的待扫描技能。
恶意或被封禁的社区发布版本会被拒绝。
如果结果为需审核，则会原样输出 ClawHub 的审计概览和详情链接，然后继续。
ClawHub 官方技能发布者和 OpenClaw 内置技能来源
会跳过这项发布版本的信任检查。

## 移除 ClawHub 技能

使用独立的 ClawHub CLI 移除 ClawHub 跟踪的技能。如果尚未安装
该 CLI，请先手动安装：

```bash
npm i -g clawhub
clawhub uninstall @owner/my-skill
```

CLI 会在删除技能目录及其
`.clawhub/lock.json` 条目前请求确认。请使用已安装技能带所有者的名称或
不带所有者的短标识，不要使用最初的 `skills-sh:` 引用。

选择安装技能时使用的根目录。智能体专用技能使用
该智能体的工作区，通过 `--global` 安装的共享技能
使用 OpenClaw 状态目录：

```bash
clawhub --workdir /path/to/agent-workspace uninstall @owner/my-skill
clawhub --workdir ~/.openclaw uninstall @owner/my-skill
```

如果设置了 `OPENCLAW_STATE_DIR`，则对共享技能使用
该设置指定的状态目录：

```bash
clawhub --workdir "$OPENCLAW_STATE_DIR" uninstall @owner/my-skill
```

默认的[技能监视器](https://docs.openclaw.ai/tools/skills#snapshots-and-refresh)会在智能体的下一轮运行中检测到
技能已移除。如果已禁用监视，请启动新会话。

## 个人技能库

`openclaw skills library` 在所选网关上管理已识别调用者的技能。
它与控制界面和智能体工作流使用同一个能够识别所有者的服务，
永远不会在 CLI 所在的主机上写入技能库数据库或版本目录。

```bash
openclaw skills library --help
```

供人阅读的技能库元数据会使终端控制序列失效，并将
内嵌的制表符和换行符显示为可见的转义序列。JSON 保留原始值。
`library read` 会原样输出所请求的技能及其配套文件的内容。

列出你的技能库：

```bash
openclaw skills library list --scope mine --json
```

从包含 `SKILL.md` 的目录创建私有技能：

```bash
openclaw skills library create ./my-skill --slug my-skill
```

编辑前，先读取其稳定 ID 和当前修订版本：

```bash
openclaw skills library read <skill-id> --json
```

仅更新说明，保留配套文件：

```bash
openclaw skills library update <skill-id> ./SKILL.md --expected-revision <revision-hash>
```

传入目录会替换整个技能包。仅传入一个 `SKILL.md`
会保留现有配套文件。重复使用 `--delete-file <relative-path>`
可显式移除文件。更新时会比对先前读取的修订版本。如果发生
冲突，必须检查较新的内容，不能强制覆盖。
配套文件是修订版本的一部分，包括二进制资源和
可执行标志。

以私有方式导入 ZIP 文件：

```bash
openclaw skills library import ./my-skill.zip --slug my-skill
```

也可以导入本地技能包目录，包括名称以
`.zip` 结尾的目录。导入目录时会包含 `SKILL.md` 和配套文件。

导入 ClawHub 技能，无需发布你的技能库：

```bash
openclaw skills library import @owner/<slug> --clawhub --slug my-skill
```

`--version <version>` 用于选择 ClawHub 版本，并且要求提供 `--clawhub`。
`share`、`unshare`、`transfer`、`enable`、`disable`、`remove` 和 `rollback`
均接受 `<skill-id> --expected-revision <hash>`。回滚还要求提供
`--revision <retained-hash>`。

将指定的修订版本附加到现有会话：

```bash
openclaw skills library attach --session <session-key> --skill-id <skill-id> --revision <revision-hash>
```

`detach` 接受相同的会话和技能 ID。刷新一项已选技能：

```bash
openclaw skills library refresh --session <session-key> --skill-id <skill-id>
```

省略 `--skill-id` 会刷新所有已选技能，并要求当前调用者
对其中每项技能均拥有技能库访问权限。此操作绝不会用当前调用者的
技能库替换已选技能。每项操作都会报告其对下一轮交互的影响。

使用 `list --session <session-key>` 可查看已选修订版本和
可附加的技能，同时保持会话不变。`read --session <session-key>`
还要求提供 `--revision <hash>`，并且只读取指定的已选修订版本。
它不会公开其他私有修订版本，也不会授予编辑这些版本的权限。

个人操作要求使用已通过身份验证的网关身份档案。在单用户
网关上，控制界面和通过令牌或密码进行身份验证的 CLI 连接使用
同一个持久化所有者档案，即使该 CLI 连接未出现在
在线状态中也是如此。各客户端共享同一个所有者身份，无需各自以个人身份登录。
显式选定远程网关后，绝不会回退到客户端本地的个人
技能库。

共享后，团队成员可以使用该技能，但不会获得编辑权限。
将所有权转移给团队需要管理员权限。保存操作默认对
新会话生效。对于现有会话，需显式附加或刷新
已选技能。移除技能会保留已选择的修订版本。参见
[个人技能库的所有权与修订版本](https://docs.openclaw.ai/tools/skills#personal-skills-on-a-shared-gateway)。

## 技能工坊

`openclaw skills workshop` 用于查看和管理所选智能体
习得的技能（工坊技能）。智能体自行创建和更新这些技能。每次
更改都会先保存上一版本，然后立即生效。参见
[技能工坊](/zh-CN/tools/skill-workshop)。

```bash
openclaw skills workshop list
openclaw skills workshop changes --limit 20
openclaw skills workshop show release-notes
openclaw skills workshop show release-notes --file references/checklist.md
openclaw skills workshop show release-notes --version <version-id>
openclaw skills workshop archive release-notes --reason "Superseded by deploy-notes"
openclaw skills workshop restore release-notes
openclaw skills workshop restore release-notes --version <version-id>
```

| 命令                                        | 说明                                                                                                                      |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `list`                                         | 列出当前生效的习得技能及其使用次数，以及已归档的技能和待处理的草稿。显示自主模式和技能根目录。 |
| `changes [--limit <n>]`                        | 按时间从新到旧显示最近的更改，包括操作者（`agent`、`review`、`curator`、`user`）、执行的操作和已保存的版本 ID。  |
| `show <name> [--file <path>] [--version <id>]` | 输出当前生效的技能或已保存版本中的 `SKILL.md` 或一个配套文件。                                                   |
| `archive <name> [--reason <text>]`             | 对所属智能体隐藏该技能。技能仍可恢复。                                                                      |
| `restore <name> [--version <id>]`              | 恢复最新保存的版本或指定版本。恢复前会先保存当前生效的副本，因此可以撤销恢复操作。               |

每条工坊命令均接受 `--agent <id>` 和 `--json`。使用远程网关时，
省略 `--agent` 即可使用该网关的默认智能体。传入 `--agent <id>` 可选择
网关上的其他智能体，该智能体无需存在于客户端。

在更改记录中，`archive` 和 `restore` 充当 `user`。归档操作返回已保存的版本时，
它输出的撤销命令包含 `--agent <id>` 和 `--version <id>`。即使当前目录选中了其他智能体，或该技能已有更新的
版本，该命令仍会恢复对应的快照。
如果快照已过期，命令会报错。运行
`restore` 时省略 `--version`，仍会选择最新保存的版本。

供人阅读的 `workshop list` 根目录路径会使终端控制字符失效，并将
路径中的换行符和制表符显示为可见的转义序列。`--json` 保留
原始路径，磁盘上实际使用的目录保持不变。

## 相关内容

- [CLI 参考](/zh-CN/cli)
- [技能](/zh-CN/tools/skills)
