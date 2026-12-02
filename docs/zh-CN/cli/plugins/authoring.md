---
read_when:
    - 你想为工具、功能或提供商插件搭建脚手架
    - 你需要 `plugins build`、`validate` 或 `pack` 契约
summary: 使用 `openclaw plugins init` 搭建 OpenClaw 插件脚手架，并进行构建、验证和打包
title: 编写插件
x-i18n:
    generated_at: "2026-11-29T08:42:51Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Author","### Feature scaffold and artifacts","### Provider scaffold"]
    prompt_version: 32
    source_hash: ba6cb9ddbeca69571d153fa7b4a8bdc45dd33a8c642aa4e10efdacb8671f3270
    source_path: cli/plugins/authoring.md
    workflow: 17
---

本页介绍编写命令：`plugins init`、`plugins build`、
`plugins validate`、`plugins lint` 和 `plugins pack`，以及这些命令生成的工具、功能和提供商
脚手架。

## 编写

```bash
openclaw plugins init stock-quotes --name "Stock Quotes"
cd stock-quotes
npm run plugin:build
npm run plugin:validate
```

`plugins init` 默认创建一个最小化的 TypeScript 工具插件。第一个
参数是插件 ID；`--name` 用于设置显示名称。OpenClaw 使用该
ID 作为默认输出目录名和包命名的依据。带作用域的工具和提供商
ID 会保留其 npm 作用域：`@author/tools` 会创建 `@author/openclaw-plugin-tools`。
工具脚手架使用
`defineToolPlugin`，并生成 `package.json` 脚本 `plugin:build` 和
`plugin:validate`，这些脚本先执行构建，再调用 `openclaw plugins build`/`validate`。

`plugins build` 导入构建后的入口，读取其静态工具元数据，写入
`openclaw.plugin.json`，并保持 `package.json` 的 `openclaw.extensions` 与之同步。
`plugins validate` 检查生成的清单、包元数据和
当前入口导出是否仍然一致。传入 `--json` 可获取机器可读的
验证结果。完整的
编写工作流请参阅[工具插件](/zh-CN/plugins/tool-plugins)。

编写元数据必须存放在包含有效 UTF-8 JSON 的常规文件中。支持指向
常规文件的符号链接；管道和其他特殊文件会在读取前被拒绝。

`plugins init`、`build` 和 `validate` 会报告各自具体的输入错误，例如
输出目录已存在、入口缺失或包元数据格式错误，
无需启用调试输出。遇到这些被拒绝的输入时，命令仍会在写入项目文件前
以退出码 1 退出。功能插件 ID 必须以小写
字母开头，且只能包含小写字母、数字或连字符；无效的 ID
不会导致目标目录发生任何更改。

`plugins lint --root <path>` 检查插件及其已物化的运行时
依赖项，不会导入插件代码或读取运维人员的配置。
使用 `--json` 可获取结构化的兼容性警告。检查结果不会阻止安装；
适用范围和限制请参阅[运行时兼容性](/plugins/runtime-compatibility)。

脚手架写入 TypeScript 源码，但从构建后的
`./dist/index.js` 入口生成元数据，因此该工作流也适用于已发布的 CLI。当
入口不是默认的包入口时，使用 `--entry <path>`。在 CI 中使用
`plugins build --check`，可在生成的元数据过期时使检查失败，而不
重写文件。

工具和提供商脚手架将 `src/index.ts` 及其导入的模块编译到
`dist`，将独立的测试文件排除在包之外。功能脚手架还会
将其单独的浏览器入口纳入 TypeScript 检查。所有脚手架都固定使用
TypeScript 7.0.2，并将 `rootDir` 设置为 `src`，使编译后的入口保持位于
`dist/index.js`。

### 功能脚手架和产物

使用 `--type feature` 可生成带类型的后端操作、智能体工具、原生页面
和输入编辑器替换组件。在生成的项目中运行 `npm install`、`npm run build` 和
`npm run validate`。其浏览器源码在
`package.json.openclaw.controlUi` 中声明；`plugins build` 会写入不可变的打包
资源及其清单声明。

插件 API 处于[实验阶段](https://docs.openclaw.ai/plugins/sdk-overview#api-stability)。
启用插件后，脚手架的原生浏览器 UI 默认可用；
无需在实验室中选择启用。现有的高级禁用设置仍然有效。请参阅
[启用自定义插件 UI](/plugins/feature-plugins#enable-custom-plugin-ui)。

`plugins pack` 验证已构建的项目，打包其后端依赖项，并
写入包含编译后的代码和 UI 的归档文件，其中不含安装脚本或
运行时包依赖项。`--json` 返回其绝对路径、SHA-256 摘要
以及确切的 `plugin_activate_artifact` 请求。输出文件必须尚不存在。
默认文件名为项目根目录下的 `<plugin-id>.tgz`，对于带作用域的 ID，`/` 会被
替换为 `__`（例如 `@author__tools.tgz`）。使用 `--out` 可选择
其他路径。打包遵循包的运行时入口选择规则，包括
`runtimeExtensions`，并单独打包已声明的设置入口。源码和运行时
入口路径会被重写为归档文件中包含的编译后文件的路径。
有关激活审批、重新加载、
视图生命周期和恢复的说明，请参阅[功能插件](/plugins/feature-plugins)。

验证被拒绝时，例如缺少插件清单或归档文件
扩展名不受支持，会打印具体原因，并以状态码 `1` 退出。
如果缺少编译器，CLI 会提示你在插件的
`devDependencies` 中安装 `esbuild`，然后再次运行 `plugins build`。
打包被拒绝时，也会报告不受支持的导入或相对于模块的资源，
并提供现有的恢复指导；被拒绝的构建仍会以状态码 `1` 退出。

### 提供商脚手架

```bash
openclaw plugins init acme-models --name "Acme Models" --type provider
cd acme-models
npm install
npm run build
npm test
npm run validate
```

提供商脚手架创建一个通用的 OpenAI 兼容模型提供商插件，
其中包含 API 密钥认证基础设施、用于运行
`clawhub package validate` 的 `npm run validate` 脚本、ClawHub 包元数据，以及一个手动
触发的 GitHub Actions 工作流，用于将来通过 GitHub
OIDC 进行可信发布。提供商脚手架不会生成技能，也不使用
`openclaw plugins build`/`validate`；这些命令用于工具
脚手架的元数据生成流程。

对于 `@acme/demo` 这样的带作用域的 ID，插件会保留其带作用域的 ID 和包
名称，而生成的提供商 ID 为 `acme-demo`，默认模型为
`acme-demo/example-chat`。模型引用保留 `/`，用于分隔提供商
和模型。

发布前，请将 API 基础 URL、模型目录、文档
路由、凭据文本和 README 文案中的占位内容替换为真实的提供商信息。首次
向 ClawHub 发布以及设置可信发布者时，请参照生成的 README。
