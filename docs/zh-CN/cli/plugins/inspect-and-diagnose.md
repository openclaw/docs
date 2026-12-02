---
read_when:
    - 你想了解某个插件的身份、能力、钩子或运行时注册项
    - 你正在排查插件加载失败或插件注册表过时的问题
summary: '`plugins inspect`、`plugins doctor` 和 `plugins registry`，用于插件状态、加载失败和冷注册表'
title: 检查和诊断插件
x-i18n:
    generated_at: "2026-11-29T09:15:36Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Inspect","## Doctor","### Doctor priorities and repair steps","## Registry"]
    prompt_version: 32
    source_hash: 3fb180e7262bd5ba40d67bca61213862bdd53cbfdaf1faffbba1a5dc4d15854a
    source_path: cli/plugins/inspect-and-diagnose.md
    workflow: 17
---

本页介绍只读诊断命令：`openclaw plugins inspect`、
`openclaw plugins doctor` 和 `openclaw plugins registry`。

## 检查

```bash
openclaw plugins inspect <id>
openclaw plugins inspect <id> --runtime
openclaw plugins inspect <id> --json
openclaw plugins inspect --all
```

检查命令会显示身份、加载状态、来源、清单声明的能力、策略标志、诊断信息、安装元数据、捆绑包能力，以及检测到的 MCP 或 LSP 服务器支持，默认不导入插件运行时。JSON 输出包含插件清单契约，例如 `contracts.agentToolResultMiddleware` 和 `contracts.trustedToolPolicies`，便于运维人员在启用或重启插件之前审计受信任功能范围的声明。添加 `--runtime` 可加载插件模块，并包含已注册的钩子、工具、命令、服务、网关方法和 HTTP 路由。运行时检查会直接报告缺失的插件依赖；安装和修复仍由 `openclaw plugins install`、`openclaw plugins update` 和 `openclaw doctor --fix` 处理。

默认的人工可读检查输出使用 `enabled`、`disabled` 或 `error` 状态标签，
与 `plugins list` 保持一致。它描述的是元数据快照，并不表示
插件模块已被导入。使用 `--runtime` 时，成功的运行时检查
会使用 `CLI status: loaded` 表示此 CLI 进程中的模块加载状态，而非网关中的状态。
JSON 使用 `inspectionScope: "cli"` 标记这些注册项，并保留
底层注册表状态和单独的 `imported` 字段。本地网关运行时，
会通过现有的 `plugins.list` RPC 单独查询网关状态。
JSON 将该结果包含在 `gatewayRuntime` 中，不可用时则为 `null`。
已知不兼容的插件仍会显示，并附带修复指导。它们的
诊断信息不会阻止对其他插件的检查，使用 `--runtime` 时也是如此。

未完成的插件数据迁移也会阻止运行时求值。插件
仍会显示，并附带诊断工具的处理操作，而不会使用尚未迁移的数据运行。
停止网关，针对同一份状态和配置运行 `openclaw doctor --fix`，
然后重新启动网关。重新加载遇到此情况时，会在停止现有插件之前
拒绝替换。

对于包含多个入口的包，检查任意子插件都会显示共享的包安装元数据。`inspect --all --json` 会为每个子插件包含同一条记录。如果包归属缺失或不明确，检查会省略安装元数据，而不会将无关的安装记录归给该插件。

插件提供的 CLI 命令通常安装为顶层 `openclaw` 命令组，但插件也可以在 `openclaw nodes` 等核心父命令下注册嵌套命令。当 `inspect --runtime` 在 `cliCommands` 下显示某个命令后，请按列出的路径运行它；例如，对于注册了 `demo-git` 的插件，可以使用 `openclaw demo-git ping` 进行验证。

每个插件根据其在运行时实际注册的内容分类：

| 形态               | 含义                                                           |
| ------------------- | ----------------------------------------------------------------- |
| `plain-capability`  | 恰好一种能力类型（例如仅提供模型提供商能力的插件）         |
| `hybrid-capability` | 多于一种能力类型（例如文本 + 语音 + 图像）       |
| `hook-only`         | 只有钩子，没有能力、工具、命令、服务或路由 |
| `non-capability`    | 有工具/命令/服务，但没有能力                       |

有关能力模型的更多信息，请参阅[插件形态](https://docs.openclaw.ai/plugins/architecture#plugin-shapes)。

<Note>
`--json` 标志会输出适用于脚本处理和审计的机器可读报告。`inspect --all` 会呈现一张覆盖所有插件的表格，包含形态、能力种类、兼容性提示、捆绑包能力和钩子摘要等列。`info` 是 `inspect` 的别名。

全局发现诊断信息会输出到标准错误，使用 `--json` 时也是如此。这些信息可解释为何在工作区发现未选定系统所有者时只得到部分清单，即使未找到任何插件也会输出。插件特定的诊断信息保留在各自的报告中。策略字段采用与运行时配置相同的不区分大小写的插件 ID 匹配方式；报告中的插件 ID 保留其声明时的拼写。
</Note>

SDK 导入失败会显示在现有的插件错误输出和诊断工具的
插件诊断信息中。诊断信息会注明插件、导入的
`openclaw/plugin-sdk/*` API、正在运行的核心版本，以及已知的构建版本。
对于官方插件，运行 `openclaw plugins update <id>`。正在运行的网关会在
命令完成前应用更新；否则会在下次启动时加载更新。
如果错误指出存在嵌套 SDK，则说明插件捆绑了不兼容的
OpenClaw SDK；请更新插件或联系其作者。

JSON 诊断信息可能包含 `code: "sdk-incompatible"` 和一个可选的
`sdkCompatibility` 对象，其中包含 `seam`、`coreVersion`、`builtWithOpenClawVersion`
（已知时）和 `nestedSdk`。不含这些字段的现有诊断信息仍然
有效。模型错误会提示进行运行时检查，而不会包含原始加载器
错误。

## 诊断

```bash
openclaw plugins doctor
openclaw plugins doctor --json
```

`doctor` 会报告插件加载错误、清单/发现诊断信息、兼容性提示，以及缺失插件槽位等过时的插件配置引用。它会加载插件模块，但不会激活插件，也不会查询正在运行的网关。这些本地检查通过后，会输出 `Plugin discovery, module loading, compatibility, and configuration checks passed. Run "openclaw health" to check the running Gateway, including runtime quarantines and fallbacks.` [健康检查命令](/zh-CN/cli/health)从网关读取当前运行时的隔离和回退状态。如果仍有过时配置，但安装目录树的其他部分正常，摘要会明确说明这一点，而不会暗示插件完全健康。

使用 `--json` 时，相同的发现、兼容性和配置诊断信息
会作为一个机器可读对象返回。

诊断工具会等待检查过程中注册的资源释放完毕，然后
打印报告并设置诊断退出状态。清理失败
会产生命令错误，而不是成功报告。此次检查不会释放
正在运行的网关中的注册项。

如果已配置的插件存在于磁盘上，但被加载器的路径安全检查阻止，配置验证会保留该插件条目，并将其报告为 `present but blocked`。请修复前面阻止插件加载的诊断信息所指出的问题，例如路径所有权或所有用户均可写入的权限，而不是删除 `plugins.entries.<id>` 或 `plugins.allow` 配置。

对于缺少 `register`/`activate` 导出等模块结构错误，请使用 `OPENCLAW_PLUGIN_LOAD_DEBUG=1` 重新运行，以在诊断输出中包含简明的导出结构摘要。

### 诊断优先级和修复步骤

主 `openclaw doctor` 摘要会将当前插件检查和加载
失败列在**立即修复**下。对
指出的插件运行 `openclaw plugins inspect <id> --runtime`，然后根据该诊断信息修复其配置的路径、所有权、依赖或安装。
对于不兼容的官方插件，运行
`openclaw plugins update <id>`，然后重新运行诊断工具。修复文件时，
保留已启用插件的配置。

旧版兼容性提示属于**建议改进**：更新或替换
受影响的插件，消除其对旧版 API 的依赖。插件版本
不匹配时，若有可用的更新命令，诊断信息会包含已确认的命令；请先更新，
再重启网关。如果注册中心没有兼容的发布版本，请保留
当前安装并检查是否有兼容版本，而不是尝试安装
不可用的版本。这些本地检查结果不能替代正在运行的网关的
健康检查。

## 注册表

```bash
openclaw plugins registry
openclaw plugins registry --refresh
openclaw plugins registry --json
```

本地插件注册表是 OpenClaw 持久化的冷读取模型，记录已安装插件的身份、启用状态、来源元数据和所提供功能的归属。常规启动、提供商归属查询、渠道设置分类和插件清单都可以读取它，而无需导入插件运行时模块。

当该注册表缺失或过时时，网关启动过程会验证当前插件元数据，并基于准备好的快照提供服务。就绪后，维护任务会在共享状态工作线程中持有插件生命周期租约，使用当前配置和包的实际信息刷新持久化注册表。这样既能为后续更新保留元数据，又不会因 SQLite 写入而阻塞请求处理。刷新失败会产生警告，但不会替换当前运行时快照。配置恢复和数据库兼容性检查仍是启动的前置条件；更新会保留这些检查。

使用 `plugins registry` 检查持久化注册表是否存在、是否为最新状态或是否过时。使用 `--refresh` 根据持久化插件索引、配置策略以及清单/包元数据重建注册表。这是修复途径，不是运行时激活途径。

检查会根据当前配置，重新验证针对不可用或不可读的已配置插件加载路径的警告，
包括权限错误和符号链接
循环。移除最后一个路径后，检查视图中也会移除其警告；如果路径
仍在配置中，且不可用或不可读，则仍会产生警告。
检查不会重写持久化注册表。使用 `--refresh` 更新该记录。

当持久化插件记录与推导出的插件记录不一致时，命令会列出每个存在差异的插件及其两个来源。JSON 输出会在 `differences` 中返回相同的行。策略过时时，会在 `refreshReasons` 中报告 `policy-changed`，并将 `differences` 留空，因为策略验证先于记录比较执行；策略刷新仍可更新启用状态字段。刷新操作会重新读取并验证持久化后的替代数据，然后才报告成功。如果验证期间插件包文件持续变化，请停止这些更新，然后再次运行 `openclaw plugins registry --refresh`。

`openclaw doctor --fix` 还会修复与注册表相关的托管 npm 状态偏差。如果托管插件 npm 项目或旧版扁平结构的托管 npm 根目录下存在孤立或恢复的 `@openclaw/*` 包，并遮蔽了捆绑插件，诊断工具会移除该过时包并重建注册表，使启动过程依据捆绑清单进行验证。当权威安装记录选定某一代托管安装，但较旧的扁平目录或代际目录仍然存在时，诊断工具会将这些过时的目录树标记为弃用，以便在网关重启后清理。诊断工具还会将宿主的 `openclaw` 包重新链接到声明了 `peerDependencies.openclaw` 的托管 npm 插件中，使 `openclaw/plugin-sdk/*` 等包内运行时导入在更新或 npm 修复后能够正确解析。
