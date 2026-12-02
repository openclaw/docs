---
read_when:
    - 你想浏览、列出或刷新 OpenClaw 市场订阅源
    - 你正在配置已签名的订阅源配置文件，或固定订阅源载荷的校验和
summary: '`plugins marketplace` 条目、列表和刷新，以及托管订阅源信任和已签名订阅源配置文件'
title: 市场订阅源
x-i18n:
    generated_at: "2026-11-29T06:34:05Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Marketplace"]
    prompt_version: 32
    source_hash: f40bacb0d38d56329014a46c2e0fd93b633437f45a6f0637e8ce7163b51b5dfa
    source_path: cli/plugins/marketplace.md
    workflow: 17
---

本页介绍 `openclaw plugins marketplace`：读取条目、列出
插件市场源的内容，以及刷新托管订阅源快照。

## 插件市场

```bash
openclaw plugins marketplace entries
openclaw plugins marketplace entries --offline
openclaw plugins marketplace entries --json
openclaw plugins marketplace entries --feed-profile <name>
openclaw plugins marketplace entries --feed-url <url>
openclaw plugins marketplace list <source>
openclaw plugins marketplace list <source> --json
openclaw plugins marketplace refresh
openclaw plugins marketplace refresh --feed-profile <name>
openclaw plugins marketplace refresh --feed-url <url>
openclaw plugins marketplace refresh --expected-sha256 <sha256> --json
```

获取托管订阅源时会保存快照，因此，不带 `--offline` 的 `entries` 和 `refresh`
都要求网关处于停止状态。在网关运行期间，使用 `entries --offline` 读取已接受的
快照。

`plugins marketplace entries` 列出已配置的 OpenClaw 插件市场订阅源中的条目。默认情况下，它会尝试获取托管订阅源，失败时回退到最新接受的快照或随附数据。使用 `--feed-profile <name>` 读取指定的已配置档案，使用 `--feed-url <url>` 读取明确指定的托管订阅源 URL，使用 `--offline` 读取最新接受的快照而不获取订阅源。

`plugins marketplace refresh` 刷新已配置的托管订阅源快照，并报告 OpenClaw 接受的是托管数据、托管快照还是随附的回退数据。当调用方需要命令在新获取的托管载荷与固定校验和不匹配时失败，请使用 `--expected-sha256`。

插件市场的 `list` 接受本地插件市场路径、`marketplace.json` 路径、类似 `owner/repo` 的 GitHub 简写、GitHub 仓库 URL 或 git URL。`--json` 输出解析后的源标签，以及解析得到的插件市场清单和插件条目。

面向用户的输出仅为数字版本标签添加 `v`，保留现有前缀
和构建名称。JSON 输出保留解析得到的版本值。

插件市场刷新会加载托管的 OpenClaw 插件市场订阅源，并将
通过验证的响应持久化保存为本地托管订阅源快照。不带选项时，它使用
已配置的默认订阅源档案。使用 `--feed-profile <name>` 刷新
指定的已配置档案，使用 `--feed-url <url>` 刷新明确指定的托管
订阅源 URL，使用 `--expected-sha256 <sha256>` 要求载荷校验和匹配
（`sha256:<hex>` 或不带前缀的 64 字符十六进制摘要），使用 `--json` 获取
机器可读的输出。明确指定的托管订阅源 URL 不得包含
凭据、查询字符串或片段。未固定校验和的刷新可以报告
托管快照或随附数据回退结果，而不会使命令失败。固定了校验和的
刷新只有在接受新获取的托管载荷时才会成功；成功获取托管数据的
刷新若无法让 OpenClaw 持久化保存通过验证的快照，也会失败。

内置的 `clawhub-public` 档案要求载荷身份标识为
`clawhub-official`。在 ClawHub 生成并交付其生产公钥后，
OpenClaw 将随附该公钥。在此之前，内置档案
不会授予已签名订阅源安装权限。公钥必须来自可信的
发布渠道或运维渠道，不能来自订阅源主机上的密钥端点。

OpenClaw 会验证 DSSE 封装，并在档案声明了 `feedId` 时，
要求解码后的载荷 ID 与其匹配。内置的 `clawhub-public`
档案始终声明其身份标识，以防其他订阅源的有效文档
通过该档案被重放。

在分阶段推出期间，现有的自定义签名档案若省略 `feedId`，
仍会保留签名验证，但不绑定载荷身份标识。新的自定义
档案应声明 `feedId`。订阅源档案的配置接口将
与控制界面所需的展示元数据一同单独推出；其
诊断工具必须要求操作员提供缺失的身份标识，并且不得
从订阅源 URL 推断身份标识。这种信任绑定不会恢复已停用的
根级 `marketplaces` 键。
