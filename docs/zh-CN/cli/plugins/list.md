---
read_when:
    - 你想检查某个插件是否已安装、已启用且可被发现
    - 你正在调试 `plugins.allow` 警告或持久化的插件索引
summary: '`plugins list` 输出与选项、发现诊断，以及持久化的插件索引'
title: 列出已安装的插件
x-i18n:
    generated_at: "2026-11-29T10:15:05Z"
    postprocess_version: locale-links-v2
    source_headings: ["## List","### Plugin index"]
    prompt_version: 32
    source_hash: 81639db2a6d951002f758415f11d1156c6ec261e7f949cf9def2de8571d1c005
    source_path: cli/plugins/list.md
    workflow: 17
---

本页介绍 `openclaw plugins list`、其选项和发现
诊断，以及支撑它的由系统管理的插件索引。

## 列表

表格显示每个插件记录的信任原因；`--verbose` 会在
`trust:` 行中包含相同的原因。单元格为空或省略该行表示没有可用的信任记录。
信任描述的是来源，并不保证插件代码安全。

```bash
openclaw plugins list
openclaw plugins list --enabled
openclaw plugins list --verbose
openclaw plugins list --json
```

<ParamField path="--enabled" type="boolean">
  仅显示已启用的插件。
</ParamField>
<ParamField path="--verbose" type="boolean">
  从表格视图切换为逐个插件的详情行，包含格式、来源、出处、版本和激活元数据。
</ParamField>
<ParamField path="--json" type="boolean">
  提供机器可读的清单，以及注册表诊断和包依赖安装状态。
</ParamField>

<Note>
`plugins list` 会先读取持久化的本地插件注册表；当注册表缺失或无效时，会回退到仅从清单派生的注册表。它可用于检查插件是否已安装、已启用，以及是否对冷启动规划可见，但不能实时检查已在运行的网关进程。编辑插件代码后，应先对提供该渠道服务的网关运行 [`plugins reload <id>`](/zh-CN/cli/plugins/uninstall-and-update#reload)，新的 `register(api)` 代码或钩子才会运行。默认的混合重载模式还会应用插件配置和发现路径的更改；禁用被动重载时，管理用 `plugins.refresh` RPC 会显式刷新清单。

`plugins list --json` 包含每个插件的 `dependencyStatus`，这些信息来自 `package.json`
的 `dependencies` 和 `optionalDependencies`。OpenClaw 会检查这些包名是否
存在于插件常规的 Node `node_modules` 查找路径中；它
不会导入插件运行时代码、运行包管理器，也不会修复缺失的
依赖。
</Note>

如果启动日志中出现 `plugins.allow is empty; discovered non-bundled plugins may auto-load: ...`，
请使用列出的插件 ID 运行 `openclaw plugins list --enabled --verbose` 或
`openclaw plugins inspect <id>`，以确认插件
ID，并将可信的 ID 复制到 `openclaw.json` 中的 `plugins.allow`。当
警告能够列出所有发现的插件时，它会输出一段可直接粘贴的
`plugins.allow` 代码片段，其中已包含这些 ID。如果插件加载时
没有安装或加载路径的来源记录，请检查该插件 ID，然后将
可信的 ID 固定在 `plugins.allow` 中，或从可信来源重新安装插件，
以便 OpenClaw 记录安装来源。

在打包的 Docker 镜像内处理内置插件时，请将插件
源代码目录绑定挂载到对应的打包源代码路径上，例如
`/app/extensions/synology-chat`。OpenClaw 会优先发现这一挂载的源代码覆盖层，
然后才是 `/app/dist/extensions/synology-chat`；仅复制的源代码目录
不会生效，因此常规的打包安装仍会使用编译后的 dist。

调试运行时钩子时：

- `openclaw plugins inspect <id> --runtime --json` 会显示通过加载模块进行的一轮检查所获得的已注册钩子和诊断信息。运行时检查使用不缓存、不激活插件的注册表，并在输出结果前释放其检查占用。它会等待此次释放应触发的资源清理完成；如果清理失败，就不会返回成功结果。如果 SDK 宿主仍在借用此次检查中的提供商回调，该宿主会保留支撑这些回调的资源，并在拆除过程中报告后续发生的任何清理失败；请参阅[保留的 SDK 契约](https://docs.openclaw.ai/plugins/sdk-migration/compatibility-policy#retained-helper-contracts)。这不会停止正在运行的网关，也不会调用上下文引擎工厂。运行时检查绝不会安装依赖；请使用 `openclaw doctor --fix` 清理旧版依赖状态，或恢复配置中引用但已缺失的可下载插件。
- `openclaw gateway status --deep --require-rpc` 会确认可访问的网关 URL/配置档案、服务/进程提示、配置路径和 RPC 健康状况。
- 如果运行时检查中没有出现仅提供钩子的插件，请确认其[钩子启动意图](https://docs.openclaw.ai/tools/plugin#plugin-hooks)：可以是在清单中设置 `activation.onCapabilities: ["hook"]` 并显式启用插件，也可以是采用表示需要启动的 `plugins.entries.<id>.hooks` 策略，例如 `allowConversationAccess: true`。全局禁用、拒绝规则和限制性允许列表仍具有更高优先级。
- 非内置的对话钩子（`before_model_resolve`、`agent_turn_prepare`、`before_prompt_build`、`before_agent_reply`、`llm_input`、`llm_output`、`before_agent_run`、`before_agent_finalize`、`agent_end`）需要 `plugins.entries.<id>.hooks.allowConversationAccess=true`。
- `session_end` 元数据不需要对话访问权限。其限定读取范围的 `ctx.endedTranscript` 读取器则需要，并会在未获授权时报告 `conversation-access-required`。

### 插件索引

插件安装元数据是由系统管理的状态，不属于用户配置。安装和更新会将其写入当前 OpenClaw 状态目录下的共享 SQLite 状态数据库。以 `plugins.installedIndex` 为键的 `config_machine_state` 值存储持久化的 `installRecords` 元数据，包括插件清单损坏或缺失时的记录，以及从清单派生的冷启动注册表缓存；该缓存供 `openclaw plugins update`、卸载、诊断和冷启动插件注册表使用。

索引无法读取并不意味着数据无效。权限、锁及其他读取错误会停止回退、迁移和刷新，并返回原始错误。请恢复数据库访问，然后重新运行 `openclaw plugins registry`，在尝试修复之前检查状态。除非检查成功并确认安装记录无效，否则不要删除 `plugins.installedIndex` 行；仅仅读取失败不足以成为删除的理由。

通过状态架构版本 13 升级旧版插件索引时，格式错误的 JSON 或不符合预期的 JSON 结构不再导致安装记录簿被丢弃。迁移会将完整的原始行保存在 `diagnostic_events` 中的 `plugins.installedIndex.quarantine` 下，记录一条警告，然后继续执行。即使派生的注册表元数据损坏，有效的安装记录仍然可用。运行 `openclaw doctor --fix` 或 `openclaw plugins registry --refresh` 可重建这些元数据。无效的安装记录会继续标记为无效，且必须从保留的原始行或经过验证的备份中恢复；它们绝不会被视为空的安装记录。恢复记录在重新打开数据库后仍会保留，也不会被常规诊断保留策略清理。如果保存失败，迁移会回滚，并保持旧版行完整无损。

`plugins.installs` 是已停用的手动配置入口。运行时和更新命令仅读取 SQLite 中由系统管理的插件状态索引。在正常运行之前，请运行 `openclaw doctor --fix`，将旧版配置记录导入索引并移除已停用的键。
