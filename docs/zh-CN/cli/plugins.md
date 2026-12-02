---
read_when:
    - 你想安装或管理网关插件或兼容的捆绑包
    - 你想为简单的工具插件生成基础框架或验证该插件
    - 你想要调试插件加载失败的问题
sidebarTitle: Plugins
summary: '`openclaw plugins` 的 CLI 参考（init、build、validate、lint、list、install、reload、marketplace、uninstall、enable/disable、doctor）'
title: 插件 CLI
x-i18n:
    generated_at: "2026-11-29T07:52:32Z"
    postprocess_version: locale-links-v2
    source_headings: ["# `openclaw plugins`","## Commands","## Plugins pages","## Where each section moved","## Related"]
    prompt_version: 32
    source_hash: 550b8c5702b9a10e618053e78db985ac5725b3a15ed31acfeeb3a93993879bb5
    source_path: cli/plugins.md
    workflow: 17
---

# `openclaw plugins`

管理网关插件、钩子包和兼容的捆绑包。

网关运行时，安装、卸载、启用、禁用和重新加载操作会使用现有的网关路由。
本地回退操作需要独占离线状态。
运行 `plugins update`、
`plugins registry --refresh`、市场订阅源刷新或钩子包安装
回退操作之前，请通过网关所属的服务管理器停止网关。`plugins marketplace entries --offline` 会读取已保存的订阅源，
不会刷新它。被拒绝的命令会说明如何重试。

插件或配置操作运行期间，只有在网关确认未接受变更时，
CLI 才会等待并重试。接纳过程仍受
命令现有的十分钟时间限制约束，包括 `plugins reload --wait`。
中断命令会取消待执行的接纳重试。已接受的
变更仍可能完成；重试前请检查插件状态。
响应丢失和接受变更后发生的失败会被报告，但不会自动重放；
重试前请检查插件状态。不提供
是否接纳这一信息的旧版网关仍会返回明确的忙碌响应。

如果命令遇到离线数据库维护，它会报告原因，
且不附带 `OPENCLAW_DEBUG`。请等待维护完成后再重试命令。

`plugins enable` 和 `plugins disable` 接受不区分大小写的插件 ID，
网关停止时也不例外。报告的 ID 保留清单中的拼写；配置中的插件
策略键使用要求的小写形式。
同一策略适用于即时激活和下次网关启动。运行时
ID 和网关方法名保留插件声明的拼写。
`plugins inspect` 及其别名 `info` 会先尝试精确匹配 ID，再精确匹配显示名称，
最后尝试从大小写变体或清单中的旧版 ID 解析出的规范 ID。

<CardGroup cols={2}>
  <Card title="插件系统" href="/zh-CN/tools/plugin">
    面向最终用户的插件安装、启用和故障排查指南。
  </Card>
  <Card title="管理插件" href="/zh-CN/plugins/manage-plugins">
    安装、列出、更新、卸载和发布的快速示例。
  </Card>
  <Card title="插件捆绑包" href="/zh-CN/plugins/bundles">
    捆绑包兼容性模型。
  </Card>
  <Card title="插件清单" href="/zh-CN/plugins/manifest">
    清单字段和配置模式。
  </Card>
  <Card title="安全" href="/zh-CN/gateway/security">
    插件安装的安全加固。
  </Card>
</CardGroup>

## 命令

```bash
openclaw plugins list [--enabled] [--verbose] [--json]
openclaw plugins search <query> [--limit <n>] [--json]
openclaw plugins install <path-or-spec> [--link] [--force] [--pin] [--no-enable] [--accept-capabilities] [--acknowledge-install-policy-warning] [--marketplace <source>]
openclaw plugins inspect <id> [--runtime] [--json]
openclaw plugins inspect --all [--runtime] [--json]
openclaw plugins info <id>                    # alias for inspect
openclaw plugins enable <ids...> [--accept-capabilities]
openclaw plugins disable <ids...>
openclaw plugins reload <ids...> [--wait] [--accept-capabilities] [--json]
openclaw plugins uninstall <ids...> [--dry-run] [--keep-files] [--force]
openclaw plugins update <ids-or-npm-specs...> | --all [--dry-run]
openclaw plugins registry [--refresh] [--json]
openclaw plugins doctor [--json]
openclaw plugins init <id> [--name <name>] [--type tool|provider|feature] [--directory <path>]
openclaw plugins build [--root <path>] [--entry <path>] [--check]
openclaw plugins validate [--root <path>] [--entry <path>] [--json]
openclaw plugins lint [--root <path>] [--json]
openclaw plugins pack [--root <path>] [--out <file.tgz>] [--json]
openclaw plugins marketplace entries [--offline] [--feed-profile <name>] [--json]
openclaw plugins marketplace list <source> [--json]
openclaw plugins marketplace refresh [--feed-profile <name>] [--expected-sha256 <sha256>] [--json]
```

中断请求被接受后，会取消只读
`plugins search` 待执行的目录读取，并抑制随后返回的搜索结果或错误。

要调查安装、检查、卸载或注册表刷新缓慢的问题，请在运行
命令时加上 `OPENCLAW_PLUGIN_LIFECYCLE_TRACE=1`。跟踪会将各阶段耗时写入
标准错误输出，并保持 JSON 输出可解析。参见[调试](https://docs.openclaw.ai/help/debugging#plugin-lifecycle-trace)。

<Note>
在 Nix 模式（`OPENCLAW_NIX_MODE=1`）下，`openclaw.json` 不可变。`install`、`update`、`uninstall`、`enable` 和 `disable` 均会拒绝运行。请在此安装的 Nix 源配置中管理这些选项（对于 nix-openclaw，使用 `programs.openclaw.config` 或 `instances.<name>.config`），然后重新构建。无需记录新的能力使用同意时，仍可重新加载；该操作会保留配置和安装状态。参见以智能体为先的[快速开始](https://github.com/openclaw/nix-openclaw#quick-start)。
</Note>

<Note>
内置插件随 OpenClaw 一同提供。略多于一半的内置插件默认启用，主要是模型和语音提供商，以及少数其他插件，例如内置浏览器插件。其他内置插件需要显式启用或进行相关配置。启用并不意味着当前正在使用。是否使用提供商取决于配置和请求。需要身份验证的提供商需要凭据；Microsoft 语音等无需密钥的提供商则不需要。`plugins list` 中的已启用条目并不意味着该插件正在执行工作。

原生 OpenClaw 插件附带 `openclaw.plugin.json`，其中包含内联 JSON Schema（`configSchema`，即使为空也必须提供）。兼容的捆绑包则使用各自的捆绑包清单。

`plugins list` 会显示 `Format: openclaw` 或 `Format: bundle`。详细的列表/信息输出还会显示捆绑包子类型（`agent (Agent Plugins)`、`codex`、`claude` 或 `cursor`），以及检测到的捆绑包能力。
</Note>

## 插件文档页面

本页是索引。`openclaw plugins` 的文档分为六个页面，每页对应
读者的一项任务。请打开与你的任务相符的页面。

| 页面                                                              | 适用场景                                                                     |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| [编写插件](/zh-CN/cli/plugins/authoring)                          | 你正在创建、构建、验证或打包插件项目。             |
| [安装插件](/zh-CN/cli/plugins/install)                           | 你正在从 ClawHub、npm、git、路径、归档文件或市场安装插件。 |
| [列出已安装的插件](/zh-CN/cli/plugins/list)                       | 你需要查看已安装插件清单、发现诊断信息或插件索引。    |
| [卸载和更新插件](/zh-CN/cli/plugins/uninstall-and-update) | 你正在移除或重新加载插件，或更新其版本和来源。      |
| [检查和诊断插件](/zh-CN/cli/plugins/inspect-and-diagnose) | 你需要了解插件身份、运行时注册信息、加载错误或注册表状态。 |
| [市场订阅源](/zh-CN/cli/plugins/marketplace)                     | 你正在浏览、列出或刷新市场或托管的已签名订阅源。    |

## 各章节的迁移位置

此前单页版本的每个章节锚点都在此保留原有 ID，
因此，`/cli/plugins#registry` 等现有链接仍可解析。每个条目
都指向现存放相应内容的页面。

- <a id="author" />[编写](/zh-CN/cli/plugins/authoring#author)
- <a id="feature-scaffold-and-artifacts" />[功能脚手架和产物](/zh-CN/cli/plugins/authoring#feature-scaffold-and-artifacts)
- <a id="provider-scaffold" />[提供商脚手架](/zh-CN/cli/plugins/authoring#provider-scaffold)
- <a id="install" />[安装](/zh-CN/cli/plugins/install#install)
- <a id="config-includes-and-invalid-config-repair" />[配置包含和无效配置修复](/zh-CN/cli/plugins/install#config-includes-and-invalid-config-repair)
- <a id="force-confirmation-and-reinstall-vs-update" />[`--force` 确认及重新安装与更新的区别](/zh-CN/cli/plugins/install#force-confirmation-and-reinstall-vs-update)
- <a id="pin-scope" />[`--pin` 的作用范围](/zh-CN/cli/plugins/install#pin-scope)
- <a id="acknowledge-install-policy-warning" />[`--acknowledge-install-policy-warning`](/zh-CN/cli/plugins/install#acknowledge-install-policy-warning)
- <a id="clawhub-security-audit" />[ClawHub 安全审计](/zh-CN/cli/plugins/install#clawhub-security-audit)
- <a id="hook-packs-and-npm-specs" />[钩子包和 npm 规格](/zh-CN/cli/plugins/install#hook-packs-and-npm-specs)
- <a id="git-repositories" />[Git 仓库](/zh-CN/cli/plugins/install#git-repositories)
- <a id="archives" />[归档文件](/zh-CN/cli/plugins/install#archives)
- <a id="marketplace-shorthand" />[市场简写](/zh-CN/cli/plugins/install#marketplace-shorthand)
- <a id="marketplace-sources" />[市场来源](/zh-CN/cli/plugins/install#marketplace-sources)
- <a id="remote-marketplace-rules" />[远程市场规则](/zh-CN/cli/plugins/install#remote-marketplace-rules)
- <a id="list" />[列出](/zh-CN/cli/plugins/list#list)
- <a id="param-enabled" />[`--enabled`](/zh-CN/cli/plugins/list#param-enabled)
- <a id="param-verbose" />[`--verbose`](/zh-CN/cli/plugins/list#param-verbose)
- <a id="param-json" />[`--json`](/zh-CN/cli/plugins/list#param-json)
- <a id="plugin-index" />[插件索引](/zh-CN/cli/plugins/list#plugin-index)
- <a id="reload" />[重新加载](/zh-CN/cli/plugins/uninstall-and-update#reload)
- <a id="uninstall" />[卸载](/zh-CN/cli/plugins/uninstall-and-update#uninstall)
- <a id="update" />[更新](/zh-CN/cli/plugins/uninstall-and-update#update)
- <a id="resolving-plugin-id-vs-npm-spec" />[插件 ID 与 npm 规格的解析](/zh-CN/cli/plugins/uninstall-and-update#resolving-plugin-id-vs-npm-spec)
- <a id="beta-channel-updates" />[Beta 渠道更新](/zh-CN/cli/plugins/uninstall-and-update#beta-channel-updates)
- <a id="existing-plugin-source-choices" />[现有插件的来源选项](/zh-CN/cli/plugins/uninstall-and-update#existing-plugin-source-choices)
- <a id="version-checks-and-integrity-drift" />[版本检查和完整性漂移](/zh-CN/cli/plugins/uninstall-and-update#version-checks-and-integrity-drift)
- <a id="acknowledge-install-policy-warning-on-update" />[更新时的 `--acknowledge-install-policy-warning`](/zh-CN/cli/plugins/uninstall-and-update#acknowledge-install-policy-warning-on-update)
- <a id="clawhub-security-audit-on-update" />[更新时的 ClawHub 安全审计](/zh-CN/cli/plugins/uninstall-and-update#clawhub-security-audit-on-update)
- <a id="inspect" />[检查](/zh-CN/cli/plugins/inspect-and-diagnose#inspect)
- <a id="doctor" />[诊断](/zh-CN/cli/plugins/inspect-and-diagnose#doctor)
- <a id="registry" />[注册表](/zh-CN/cli/plugins/inspect-and-diagnose#registry)
- <a id="marketplace" />[市场](/zh-CN/cli/plugins/marketplace#marketplace)

## 相关内容

- [运行时兼容性静态检查](/plugins/runtime-compatibility)
- [构建插件](/zh-CN/plugins/building-plugins)
- [CLI 参考](/zh-CN/cli)
- [ClawHub](/zh-CN/clawhub)
- [ClawHub CLI](/zh-CN/clawhub/cli) - 独立的注册表命令
- [ClawHub 发布](/zh-CN/clawhub/publishing) - 所有者、作用域和发布审核
