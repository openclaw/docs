---
read_when:
    - 你想从 ClawHub、npm、git、本地路径或插件市场安装插件
    - 你需要了解 `--force`、`--pin` 或安装策略警告背后的规则
summary: 安装源和定位符、信任与安装策略、能力使用同意，以及通过市场安装
title: 安装插件
x-i18n:
    generated_at: "2026-12-02T05:34:45Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Install","### Sources and locators","### Config includes and invalid-config repair","### --force confirmation and reinstall vs update","### --pin scope","### --acknowledge-install-policy-warning","### ClawHub security audit","### Hook packs and npm specs","### Git repositories","### Archives","### Marketplace shorthand","### Local paths and bundle formats","## Enable installed plugins"]
    prompt_version: 32
    source_component_anchors: [["tabOpen","marketplace-sources"],["tabOpen","remote-marketplace-rules"]]
    source_hash: e9942c04c17a06430001b854edecebef04725a036bd35576859a9154ea42bbe0
    source_path: cli/plugins/install.md
    workflow: 17
---

本页介绍 `openclaw plugins install`，涵盖所有受支持的来源定位符、
决定是否允许安装的信任规则和安装策略，以及支持的市场入口。
本页还说明如何启用已安装的插件。

## 安装

本地网关运行时，`plugins install` 会通过该网关从任一受支持的来源
安装插件，并返回已应用的代次。如果没有本地网关，
它会保存安装结果，以便在下次启动时应用。响应丢失或运行时
激活失败都不会触发第二次本地安装。请检查报告的状态，
并在修复激活故障后使用 `plugins reload <id>`。

替换安装会等到旧插件完成正在处理的工作，再应用新代次。
如果此次安装自身的配置没有变化，文件监视器发出的通知不会取消等待。
之后发生的配置变更仍可取代此次安装。

如果插件的激活已由配置管理，请使用 `--no-enable`。它会安装
并记录插件，但不会将其添加到 `plugins.allow`、从
`plugins.deny` 中移除、启用其条目或为其选定独占槽位。已启用的
条目会保持启用。此标志不会停用插件。仍会检查必需配置，
缺少必需配置的插件会保持停用。
钩子包安装不支持此标志。

本地路径、归档文件、npm-pack 压缩包和本地 Git 仓库都必须位于
网关主机上。市场请求也需要本地连接，因为
市场名称可能解析到网关主机上的本地注册项。CLI 会先解析本地
路径，再发送请求。控制界面仍仅提供官方来源和 ClawHub 来源。

通过 `templates add` 安装的插件依赖项会保留模板批次的租约。
该批次的实时激活独立于这条单插件命令。

```bash
openclaw plugins search "calendar"                           # search ClawHub plugins
openclaw plugins install @openclaw/<package>                 # official package from ClawHub
openclaw plugins install discord                             # official plugin-id shortcut
openclaw plugins install <package>                           # ClawHub by default
openclaw plugins install @composio/composio                  # scoped ClawHub package
openclaw plugins install clawhub:<package>                   # explicit ClawHub source
openclaw plugins install npm:<package>                       # npm only
openclaw plugins install npm-pack:<path.tgz>                 # local npm-pack tarball
openclaw plugins install git:github.com/<owner>/<repo>       # git repo
openclaw plugins install git:github.com/<owner>/<repo>@<ref>
openclaw plugins install <path>                              # local path or archive
openclaw plugins install -l <path>                           # link instead of copy
openclaw plugins install <plugin>@<marketplace>              # marketplace shorthand
openclaw plugins install <plugin> --marketplace <name>       # marketplace (explicit)
openclaw plugins install <package> --force                   # confirm source / overwrite existing
openclaw plugins install npm:<package> --pin                 # pin resolved npm version
openclaw plugins install <package> --no-enable               # preserve activation policy
openclaw plugins install <package> --acknowledge-install-policy-warning
```

维护者测试设置期间的安装时，可以通过受保护的环境变量覆盖
自动安装插件所用的来源。请参阅
[覆盖插件安装来源](/zh-CN/plugins/install-overrides)。

如果打包 macOS 应用所用的提交没有与之完全匹配的发布标签，应用会优先使用
从同一提交构建并预先准备好的官方插件。自动设置会使用这些副本，
无需从注册表获取软件包。安装官方插件时会记录随附副本的来源路径。
这些副本会随应用更新。Doctor 和插件更新会使它们与
对应的宿主 SDK 保持匹配。要显式选择注册表，请使用 `npm:<package>`。
发布构建仍沿用已发布的插件布局。

<Warning>
包名（包括 `@openclaw/*`、带作用域的名称、所有者/名称形式，以及带版本或标签选择器的名称）默认从 ClawHub 安装，不会回退到 npm。只有不带版本或标签的裸插件 ID 才能用作快捷方式。随附插件的 ID 会选用随附副本，官方插件的 ID 会按目录声明的来源顺序查找，只有目标未发布时才切换来源。仅在 ClawHub 上提供的插件始终使用 ClawHub。完整性、兼容性、信任、安装策略或能力使用同意检查失败时，安装会停止，不会切换来源。如果确实要安装外部 npm 包，请使用 `npm:<package>`。也仍可使用显式的 `clawhub:<package>` 形式。安装插件应与运行代码同等对待，优先使用固定版本。
</Warning>

<Warning>
ClawHub 软件包以及 OpenClaw 的随附和官方目录均为受信任的安装
来源。首次使用任意 npm、`npm-pack:`、Git、本地路径或归档文件，
或者市场来源时，系统会发出警告并在继续前要求确认。以非交互方式从任意来源
安装时，必须先审查并确认信任该来源，再传入 `--force`。必要时，
同一标志也可覆盖现有安装目标。正常更新已跟踪的安装
无需使用该标志。`--force` 不会绕过
`security.installPolicy` 或其余
安装安全检查。
</Warning>

随附插件和经过验证的第一方目录插件在设置、安装、启用、更新或
Doctor 修复期间无需 `--accept-capabilities`。本地
副本和未经验证的来源即使与官方插件同名，仍需征得能力使用同意。
此豁免不会授予 OAuth、操作系统或运行时工具权限。请参阅
[能力使用同意](https://docs.openclaw.ai/plugins/manage-plugins#capability-consent)。

通过 `plugins.load.paths` 选用的本地副本，包括通过 `--link` 安装的副本，
不会继承官方软件包的信任。`--force` 不会改变这一边界。
如果渠道的某项功能需要受信任的插件状态，例如持久化入站队列，
系统会在启动时记录拒绝原因，使该渠道保持阻塞，
且不会自动重试。Doctor 和 `openclaw update status` 会显示运行中的网关记录的
故障，包括来源和解决办法。请安装官方 npm 包或
ClawHub 上列出的官方软件包，从 `plugins.load.paths` 中移除本地覆盖项，然后
重启渠道。

`plugins search` 会在 ClawHub 中查询可安装的 `code-plugin` 和
`bundle-plugin` 软件包（不包括技能。查询技能请使用 `openclaw skills search`）。
`--limit` 默认为 20，上限为 100。该命令仅读取远程目录，不会
检查本地状态、修改配置、安装软件包或加载插件
运行时。结果包含 ClawHub 包名、系列、渠道、版本、
摘要以及安装提示，例如 `openclaw plugins install <package>`。
不带作用域的搜索结果会包含 `@latest`，以免被解析为裸插件 ID 快捷方式。
面向用户的输出仅在数字版本标签前添加 `v`，保留原有前缀
和构建名称。JSON 输出保留原始版本值。

<Note>
官方插件 ID 快捷方式和设置时的自动安装均遵循目录声明的来源顺序。`@openclaw/discord` 等包名会直接选择 ClawHub。
ClawHub 也支持查找插件。OpenClaw 自有的
`@openclaw/*` 插件包已恢复在 npm 上发布。当前列表见
[npmjs.com/org/openclaw](https://www.npmjs.com/org/openclaw) 或
[插件清单](/zh-CN/plugins/plugin-inventory)。从 ClawHub 安装稳定版官方插件时，
会先尝试与当前运行的 OpenClaw 版本一致的构建。如果该构建尚未发布，安装
会回退到目录中原先的候选版本，显示警告，并保留
该候选版本的固定完整性校验值。如果回退版本不兼容，系统会指出所需的
插件 API 或 OpenClaw 版本，并要求升级或显式选择
兼容的插件版本。
在 Beta 渠道全新安装时，如果使用裸名称、默认选择器或 `@latest` 指定安装目标，
符合条件的官方 npm 插件和受信任的 ClawHub 官方插件会使用与已安装核心完全一致的
Beta 版本。如果核心不是 Beta 版，则以 `@beta` 为目标。
选定的版本必须存在于已声明的来源中。要选择其他版本，
请显式传入版本号。Doctor、首次设置和插件更新的恢复流程
可以回退到已记录的选择器或默认选择器，并显示警告。
在扩展稳定版渠道，如果使用裸名称、默认选择器或
`@latest` 指定安装目标，符合条件的官方插件会解析到已安装的核心版本
（版本绑定插件对应的基础发布批次）。
安装记录会保留请求中的选择器。固定到确切版本的选择器和显式指定的
非 `latest` 标签会保留各自的目标。无关的第三方软件包不会固定
到核心版本。Doctor 会单独更新已过时且绑定到当前 OpenClaw
发布批次的官方运行时插件。现有的 npm 精确版本固定项
会在同一注册表上改为固定到确切的替换版本。
</Note>

### 来源和定位符

包规格默认使用 ClawHub，包括带作用域的名称以及可选的
版本或标签选择器：

```bash
openclaw plugins install @composio/composio
openclaw plugins install openclaw-codex-app-server
openclaw plugins install openclaw-codex-app-server@1.2.3
openclaw plugins install @scope/plugin-name@beta
```

也可以使用显式的 `clawhub:<package>` 形式。如上所述，随附插件和官方目录插件的
快捷方式仅适用于不带版本或标签的裸插件 ID。如果普通软件包
在 ClawHub 上不存在，安装会停止，不会在无提示的情况下尝试 npm。

要直接从 npm 安装，请使用 `npm:`：

```bash
openclaw plugins install npm:openclaw-codex-app-server
openclaw plugins install npm:@openclaw/discord@2026.5.20
openclaw plugins install npm:@scope/plugin-name@1.0.1
```

OpenClaw 会在安装前检查声明的插件 API 和最低网关兼容性要求。如果选定的 ClawHub 版本发布了 ClawPack 制品，OpenClaw 会下载带版本的 npm-pack `.tgz`，验证 ClawHub 摘要标头和制品摘要，然后按常规归档文件流程安装。没有 ClawPack 元数据的旧版 ClawHub 软件包仍通过旧版软件包归档验证流程安装。安装记录会保留 ClawHub 来源元数据、制品类型、npm 完整性校验值、npm shasum、压缩包名称和 ClawPack 摘要信息，供后续更新使用。
未指定版本的 ClawHub 安装会在记录中保留不含版本的包规格，以便 `openclaw plugins update` 跟踪较新的 ClawHub 版本。使用 `pkg@1.2.3` 或 `pkg@beta` 等显式版本或标签选择器时，安装仍固定到所指定的选择器。

如果旧版元数据提供了 `files[]`，但未提供归档文件摘要，OpenClaw 会在安装前验证解压后的规范化路径和 SHA-256 哈希值。使用反斜杠作为分隔符等无害的归档路径写法可以规范化为这些路径。文件缺失、变更或多出文件，以及存在带名称但不受支持的记录时，验证仍会失败。仅指向根目录且不生成任何输出的记录会被忽略。服务器提供的路径和生成的 `_meta.json` 元数据仍会经过严格验证。

如果 ZIP 归档文件中的条目名称仅在大小写或 Unicode 规范化形式上不同，
所有平台都会拒绝该归档文件。ClawHub 回退验证会报告归档文件中的
冲突。软件包作者必须重命名发生冲突的条目，并发布
修正后的归档文件，安装才能继续。

### 配置文件包含与无效配置修复

如果你的 `plugins` 节或正在修改的 `plugins.entries.<id>` 条目来自单文件 `$include`，`plugins install/update/enable/disable/uninstall` 会将更改写入负责该更改的最深层被包含文件，并保持 `openclaw.json` 不变。根级包含（指根对象定义了 `$include` 的配置中的所有节）、包含数组、带有同级覆盖项的包含、跨多个被包含文件的更改，以及自身文件仍定义了嵌套 `$include` 的包含，都会被拒绝，不会被展平。有关支持的结构，请参阅[配置包含](/zh-CN/gateway/configuration)。

如果安装前的配置无效，`plugins install` 通常会拒绝继续，并提示你先运行 `openclaw doctor --fix`。Doctor 负责[旧配置键迁移](https://docs.openclaw.ai/gateway/doctor#detailed-behavior-and-rationale)，也可以隔离无效的插件条目。Gateway 在启动和热重载时会拒绝无效的插件配置，不会执行该修复。对于插件安装前已存在的无效配置，唯一的例外是内置插件的一种有限恢复流程，仅适用于明确选择启用 `openclaw.install.allowInvalidConfigRecovery` 的插件。

如果现有宿主配置有效，但缺少新安装插件自身的配置，OpenClaw 会将该安装记录为已禁用，避免写入无效的启用条目。先配置 `plugins.entries.<id>.config`，然后运行 `openclaw plugins enable <id>`。如果插件的配置条目已存在但无效，安装会失败，并且不会改写该条目。

### --force 确认与重装和更新的区别

`--force` 无需提示即可确认非 ClawHub 来源。它不会绕过 `security.installPolicy` 或其余安装安全检查。如果插件或钩子包已安装，它还允许替换现有安装。审核任意 npm、本地、归档、Git 或市场来源后，或者有意重新安装相同 ID 的插件或钩子包时，可使用该选项。对于已跟踪的 npm 插件的常规升级，优先使用 `openclaw plugins update <id-or-npm-spec>`。

托管的 npm 安装会在私有暂存目录中准备软件包及其依赖项。系统会在替换已安装目录之前完成完整性检查、平台软件包检查、安装策略检查和制品许可确认。如果在发布前拒绝或取消安装，原有项目保持不变。升级会保留各安装代的路径，因为正在运行的插件之后可能仍需从这些路径导入模块。

如果托管的 npm 插件缺少软件包元数据或必需的依赖项，状态
和管理功能会报告**安装不完整**。检查结果和 Doctor 都会提供
`openclaw plugins install npm:<package-selector> --force`，并在有记录时使用已记录的软件包
选择器。即使插件安装完整，仍可能需要你同意
尚未接受的能力。请先审核该同意请求，再添加
`--accept-capabilities`。

如果在复制备份期间失去安装操作的所有权，清理会停止，并保留完整备份以及剩余的原始文件。如果恢复失败，系统会报告恢复路径。请保留这些文件，直到检查完当前安装。较早的事务无法将备份恢复到较新的安装上，也无法使用被替换的备份。

如果检测到已知类型的 npm 项目损坏或安装元数据不完整，OpenClaw 会将受影响的 `node_modules`、锁文件和 shrinkwrap 文件隔离到暂存目录之外，并尝试重建一次。如果重建失败，报告的隔离路径仍然可用。恢复失败时，原有项目保持不变。

安装先前已移除的插件会替换其卸载标记，并默认启用该插件。覆盖重装已禁用的现有安装时，会保留其 `enabled: false`。`--no-enable` 也会保留这一选择。`--force` 不会批准能力。如果没有可复用的有效同意记录，请在提交安装前审核并接受这些能力。之后可使用 `openclaw plugins enable <id>` 激活插件。请参阅[能力同意](https://docs.openclaw.ai/plugins/manage-plugins#capability-consent)。

如果对已安装的插件 ID 运行 `plugins install`，OpenClaw 会停止操作，并提示你使用 `plugins update <id-or-npm-spec>` 执行常规升级，或在确实要从其他来源覆盖当前安装时使用 `plugins install <package> --force`。任意来源仍会显示交互式来源警告。非交互式安装必须在审核后传入 `--force`。受信任的 ClawHub 和 OpenClaw 目录来源无需传入该选项。使用 `--link` 时，`--force` 会确认来源，但不会改变链接路径安装模式。

### --pin 的适用范围

`--pin` 仅适用于 npm 安装，并记录解析得到的确切 `<name>@<version>`。`git:` 安装不支持该选项（请在规格中固定引用，例如 `git:github.com/acme/plugin@v1.2.3`），`--marketplace` 也不支持该选项（市场安装会持久保存市场来源元数据，而非 npm 规格）。

后续更新 OpenClaw 自有的发行插件时，可为
不比核心版本新的已记录版本恢复自动跟踪。这适用于此前手动或自动
固定的版本。当前更新命令显式指定的版本仍然优先。请参阅
[插件更新行为](/zh-CN/cli/plugins/uninstall-and-update)。

### --acknowledge-install-policy-warning

当 `security.installPolicy` 在交互式终端中返回 `warn` 时，OpenClaw 会输出原因和检查结果，随后使用与可疑 ClawHub 发行版相同的确认提示文案：`type: '<plugin>' to install anyway`。如果完整渲染的审核内容超过 4,000 个字符，OpenClaw 会在提示前停止。请先缩减或合并策略输出。回复与提示要求一致时，OpenClaw 会重新评估暂存的来源，然后才继续。直接通过 CLI 安装时，如果拒绝确认或以非交互方式运行，安装会在提交前停止。审核后，`--acknowledge-install-policy-warning` 会显式批准该次命令调用中的所有警告。通过控制界面安装时，显示警告后会提供**仍然安装**选项。Gateway API 客户端可以使用 `acknowledgeInstallPolicyWarning: true` 确认已审核的请求。自动安装不会自行批准策略警告。如果托管安装入口没有显式确认步骤，请在有等效的直接 CLI 命令时重新运行该命令，或先修改 `security.installPolicy`，使其对已审核的请求返回 `allow`，再重试托管流程。每条已获批准的警告都会在继续前重新评估。确认操作和 `--force` 均无法绕过 `block` 或策略检查失败。

如果你在 ClawHub 上发布的插件因注册表扫描而被隐藏或阻止，请按 [ClawHub 发布](/zh-CN/clawhub/publishing)中的发布者步骤操作。此标志不会要求 ClawHub 重新扫描插件，也不会公开被阻止的发行版。已弃用的 `--dangerously-force-unsafe-install` 标志仍然不起作用。

### ClawHub 安全审计

从 ClawHub 安装社区插件时，OpenClaw 会在下载前检查所选发行版的信任记录。OpenClaw 会输出检查结果、审计概览原文以及详情链接。“需审核”结果仅供参考，安装会继续。如果 ClawHub 禁用下载或返回阻止安装的审核结果，OpenClaw 会拒绝安装该发行版。直接从 ClawHub 安装官方插件，以及使用 OpenClaw 内置插件来源时，会跳过此发行版信任检查。模板安装插件时也会检查官方软件包的发行版信任记录，并要求对“需审核”结果单独确认。

### 钩子包和 npm 规格

`plugins install` 也是在 `package.json` 中公开 `openclaw.hooks` 的钩子包的安装入口。使用 `openclaw hooks` 按条件查看钩子并逐个启用钩子。该命令不用于安装软件包。

npm 规格**仅支持注册表**（软件包名称加可选的**确切版本**或**分发标签**）。Git、URL 和文件规格以及语义化版本范围都会被拒绝。出于安全考虑，即使你的 shell 中已有全局 npm 安装设置，依赖项也会在每个插件各自的托管 npm 项目中使用 `--ignore-scripts` 安装。托管插件的 npm 项目会继承 OpenClaw 依赖覆盖规则中与 npm 兼容的部分。pnpm 父子选择器会被跳过；npm 别名会保留，除非当前安装的 npm 版本拒绝使用这些别名。

使用 `npm:<package>` 通过 npm 解析。没有来源前缀的软件包规格
默认使用 ClawHub。未指定版本或标签的裸插件 ID 可以选中内置
插件或官方目录条目。

`@openclaw/discord` 和 `@openclaw/discord@2026.5.20` 等软件包名称即使与内置插件的软件包名称相同，也会从 ClawHub 安装。要明确从 npm 安装，请使用 `openclaw plugins install npm:@openclaw/discord@2026.5.20 --pin`。

未指定版本的 npm 规格和 `@latest` 都遵循稳定版渠道。在此检查中，`2026.5.3-1` 等以日期标记的 OpenClaw 修正版视为稳定版。如果 npm 将其中任一形式解析为预发行版，OpenClaw 会停止，并提示你通过预发行标签（`@beta`/`@rc`）或确切的预发行版本（`@1.2.3-beta.4`）明确选择安装。

如果 npm 安装未指定确切版本（`npm:<package>` 或 `npm:<package>@latest`），OpenClaw 会在安装前检查解析得到的软件包元数据。如果最新稳定版要求更新的 OpenClaw 插件 API 或更高的最低宿主版本，OpenClaw 会检查较早的稳定版本，并安装最新的兼容发行版。确切版本和显式指定的非 `latest` 分发标签仍按严格规则处理：如果所选版本不兼容，安装会失败，并提示你升级 OpenClaw 或选择兼容版本。

如果未指定版本或标签的裸安装规格匹配官方插件 ID（例如 `diffs`），OpenClaw 会直接安装对应的目录条目。要从特定注册表安装同名软件包，请使用
`npm:diffs` 或 `clawhub:diffs`。带作用域的 npm 软件包也需要前缀，
例如 `npm:@scope/diffs`。

### Git 仓库

使用 `git:<repo>` 直接从 Git 仓库安装。支持的形式包括 `git:github.com/owner/repo`、`git:owner/repo`，以及完整的 `https://`、`ssh://`、`git://`、`file://` 和 `git@host:owner/repo.git` 克隆 URL。添加 `@<ref>` 或 `#<ref>`，可在安装前检出分支、标签或提交。

Git 安装会先将仓库克隆到临时目录，若指定了引用则检出该引用，然后使用常规的插件目录安装程序。因此，清单验证、操作员安装策略、包管理器执行的安装操作和安装记录的处理方式均与 npm 安装相同。Git 安装记录包含来源 URL 和引用，以及解析得到的提交，以便 `openclaw plugins update` 之后可以重新解析来源。

记录的来源信息一致时，Git 安装会被报告为 `third-party-git`，而非 `provenance-invalid`。固定提交可以明确选用的修订版本，但不会授予官方插件权限，也不会允许钩子启动智能体轮次。

如果重新安装相同的 Git 来源和引用时未指定 `--force`，已有托管检出副本就会导致安装被拒绝，即使仓库现在声明了不同的插件 ID。使用 `openclaw plugins update <id>` 升级已跟踪的安装，或使用 `openclaw plugins install git:<repo>@<ref> --force` 有意重装相同插件 ID。`--force` 不会将现有安装记录迁移到其他插件 ID。

托管宿主切换发行版后，OpenClaw 会刷新当前配置档案中的 Git 插件宿主链接，并保留每个检出副本及其提交。请在当前发行版中针对受影响的配置档案运行 `openclaw doctor --fix`，然后重启其 Gateway。

从 Git 安装后，使用 `openclaw plugins inspect <id> --runtime --json` 验证 Gateway 方法和 CLI 命令等运行时注册项。如果插件通过 `api.registerCli` 注册了 CLI 根命令，请直接通过 OpenClaw 根 CLI 运行该命令，例如 `openclaw demo-plugin ping`。

### 归档文件

支持的归档格式包括 `.zip`、`.tgz`、`.tar.gz`、`.tar`。原生 OpenClaw 插件归档解压后，插件根目录必须包含有效的 `openclaw.plugin.json`。如果归档仅包含 `package.json`，OpenClaw 会在写入安装记录前将其拒绝。

如果文件是 npm-pack tar 归档包，且希望使用与从注册表安装时相同的按插件管理的 npm 项目路径，请使用 `npm-pack:<path.tgz>`。
这种安装方式包括 `package-lock.json` 验证、对提升后的依赖项的扫描，
以及 npm 安装记录。直接指定归档包路径时，仍会将其作为本地
归档包安装到插件扩展根目录下。

对于扩展根目录中已注册的归档包插件，`openclaw doctor --fix`
会使用已安装的软件包修复过时或悬空的 `node_modules/openclaw` 宿主链接。
此修复无需原始归档包，也无需重新安装插件。

也支持从 Claude 插件市场安装。

### 插件市场简写

如果插件市场名称存在于 `~/.claude/plugins/known_marketplaces.json` 处的 Claude 本地注册表缓存中，请使用 `plugin@marketplace` 简写：

```bash
openclaw plugins marketplace list <marketplace-name>
openclaw plugins install <plugin-name>@<marketplace-name>
```

使用 `--marketplace` 显式指定插件市场来源：

```bash
openclaw plugins install <plugin-name> --marketplace <marketplace-name>
openclaw plugins install <plugin-name> --marketplace <owner/repo>
openclaw plugins install <plugin-name> --marketplace https://github.com/<owner>/<repo>
openclaw plugins install <plugin-name> --marketplace ./my-marketplace
```

去除首尾空白字符后，插件市场中的插件名称区分大小写。
如果多个条目与请求的名称匹配，安装和更新会因名称歧义而停止。
请在插件市场中删除重复条目或为其重命名。
列出插件以及对名称唯一的插件执行操作仍然可用。

<Tabs>
  <Tab title="插件市场来源">
    - 来自 `~/.claude/plugins/known_marketplaces.json` 的 Claude 已知插件市场名称
    - 本地插件市场根目录或 `marketplace.json` 路径
    - GitHub 仓库简写，例如 `owner/repo`
    - GitHub 仓库 URL，例如 `https://github.com/owner/repo`
    - git URL

  </Tab>
  <Tab title="远程插件市场规则">
    对于从 GitHub 或 git 加载的远程插件市场，插件条目必须位于克隆的插件市场仓库内。OpenClaw 接受指向该仓库内的相对路径作为来源，并拒绝远程清单中使用 HTTP(S)、绝对路径、git、GitHub 或其他非路径来源的插件条目。
  </Tab>
</Tabs>

### 本地路径和捆绑包格式

对于本地路径和归档包，OpenClaw 会自动检测：

- OpenClaw 原生插件（`openclaw.plugin.json`）
- Agent Plugins 捆绑包（根目录中的 `plugin.json` 声明了 [Agent Plugins](https://agent-plugins.org) 的 `$schema`）
- 兼容 Codex 的捆绑包（`.codex-plugin/plugin.json`）
- 兼容 Claude 的捆绑包（`.claude-plugin/plugin.json`，如果该清单文件不存在，则使用 Claude 的默认组件布局）
- 兼容 Cursor 的捆绑包（`.cursor-plugin/plugin.json`）

托管的本地安装必须使用插件目录或归档包。`plugins install` 不会将独立的 `.js`、
`.mjs`、`.cjs` 和 `.ts` 插件文件复制到托管插件
根目录。直接将这些文件放入
`~/.openclaw/extensions` 或 `<workspace>/.openclaw/extensions` 也不会加载它们。
这些自动发现机制扫描的根目录会加载插件软件包目录或捆绑包目录，并将
顶层脚本文件视为本地辅助脚本而跳过。请在
`plugins.load.paths` 中显式列出独立文件。

<Note>
兼容的捆绑包会安装到常规插件根目录，并使用相同的列出、查看信息、启用和禁用流程。目前支持捆绑包技能、捆绑包 MCP 服务器、Agent Plugins 技能和 MCP（遵循 `PLUGIN_ROOT`/`PLUGIN_DATA` 子进程约定）、Claude 命令技能、Claude `settings.json` 默认值、Claude `.lsp.json` / 清单中声明的 `lspServers` 默认值、Cursor 命令技能，以及兼容的 Codex 钩子目录。检测到的其他捆绑包能力会显示在诊断和信息输出中，但尚未接入运行时执行流程。各格式的映射关系见[插件捆绑包](/zh-CN/plugins/bundles)。
</Note>

使用 `-l`/`--link` 指向本地插件目录，无需复制该目录（会添加到
`plugins.load.paths`）：

```bash
openclaw plugins install -l ./my-plugin
```

`--link` 不支持 `--marketplace` 或 `git:` 安装，并且
要求本地路径已存在。要以非交互方式建立本地链接，
请在审查源代码后传入 `--force`。该参数用于确认来源，
不会复制或覆盖链接指向的目录。

在 POSIX 系统上，本地路径按文件系统遍历路径的方式解析。
在 `./link/../my-plugin` 中，会先沿 `link` 解析，再处理 `..`，因此安装的插件
是 `ls ./link/../my-plugin` 所显示的插件。路径的最后一段
保留原有拼写，因此链接安装会按输入原样记录通过符号链接指向的插件目录。

<Note>
从工作区扩展根目录发现的工作区来源插件，只有在显式启用后才会
导入或执行。进行本地开发时，
请运行 `openclaw plugins enable <plugin-id>` 或设置
`plugins.entries.<plugin-id>.enabled: true`。如果你的配置使用
`plugins.allow`，也请在其中加入同一个插件 ID。此规则
同样适用于频道设置显式指定仅为设置而加载某个工作区来源插件的情况。
只要该工作区插件仍处于禁用状态或未列入允许列表，
本地频道插件的设置代码就不会运行。链接安装
和显式的 `plugins.load.paths` 条目遵循其解析后插件来源所对应的常规策略。参见
[配置插件策略](https://docs.openclaw.ai/tools/plugin#configure-plugin-policy)
和[配置参考](/gateway/config-extensions#plugins)。

通过 npm 安装时，使用 `--pin` 可将解析出的精确软件包规范（`name@version`）保存到托管插件索引中，默认行为仍是不固定版本。
</Note>

## 启用已安装的插件

按指定顺序启用一个或多个已安装的插件：

```bash
openclaw plugins enable codex cua-computer
openclaw plugins enable <ids...> --accept-capabilities
```

每个插件分别进行策略和能力同意检查。遇到首次失败时，命令会停止。
此前成功启用的更改会保留，后续 ID 不会处理。如果本地网关正在运行，
则通过该网关应用每项更改。否则，更改会保存下来，
在网关下次启动时生效。

`openclaw plugins disable <ids...>` 遵循相同的输入顺序，也会在首次失败时停止，
并保留此前的更改。两个命令都保留重复的 ID。
每次操作都会读取上一次操作提交的配置。

无论网关正在运行还是已停止，`plugins enable` 都遵循全局禁用设置、拒绝列表和限制性
允许列表。策略拒绝发生在记录能力同意之前。`--accept-capabilities` 不会将
插件加入允许列表。ClickClack 现有的显式选择例外仍然适用。
如果启用请求受阻，请先更新已配置的策略。
