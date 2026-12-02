---
read_when:
    - 解答常见的设置、安装、初始配置或运行时支持问题
    - 在深入调试前对用户报告的问题进行初步排查
summary: 有关 OpenClaw 安装、配置和使用的常见问题
title: 常见问题
x-i18n:
    generated_at: "2026-11-29T08:05:05Z"
    postprocess_version: locale-links-v2
    source_headings: ["## First 60 seconds if something is broken","## Quick start and first-run setup","## Models, failover, and auth profiles","## Miscellaneous","## Where each section moved","## Related"]
    prompt_version: 32
    source_component_anchors: [["stepOpen","quick-status"],["stepOpen","pasteable-report-safe-to-share"],["stepOpen","daemon-%2B-port-state"],["stepOpen","deep-checks"],["stepOpen","tail-the-latest-log"],["stepOpen","run-the-doctor-repairs"],["stepOpen","gateway-snapshot-ws-only"],["accordionOpen","what-is-the-default-model-for-anthropic-with-an-api-key"]]
    source_hash: 557e4e7acc6314500ec2c19204464e6f5437adb157e817bd71fbb73c8b658db4
    source_path: help/faq.md
    workflow: 17
---

针对实际部署场景（本地开发、VPS、多智能体、OAuth/API 密钥、模型故障转移）的快速解答和深入故障排查。有关运行时诊断，请参阅[故障排查](/zh-CN/gateway/troubleshooting)。有关完整的配置参考，请参阅[配置](/zh-CN/gateway/configuration)。

本页是索引。日常常见问题分为十三个页面，每页对应一个
主题。分步排查流程保留在本页；请打开与你的问题对应的页面。

| 页面                                                                                       | 适用情况                                                                    |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| [什么是 OpenClaw？](/zh-CN/help/faq/what-is-openclaw)                                            | 你正在评估 OpenClaw，或解释它是什么以及由谁资助。         |
| [技能与自动化](/zh-CN/help/faq/skills-and-automation)                                   | 你正在自定义技能，或 cron 任务、提醒、子智能体的行为异常。    |
| [沙箱与记忆](/zh-CN/help/faq/sandboxing-and-memory)                                   | 你正在调整沙箱，或记忆未能持久保存。                        |
| [数据在磁盘上的存放位置](/zh-CN/help/faq/where-things-live-on-disk)                           | 你需要查找、备份、移动或删除 OpenClaw 数据。                       |
| [配置基础](/zh-CN/help/faq/config-basics)                                                   | 你正在编辑配置、启用网页搜索，或从 `config.apply` 中恢复。 |
| [远程网关与节点](/zh-CN/help/faq/remote-gateways-and-nodes)                           | 你在 VPS 或另一台机器上运行网关，或正在添加节点。      |
| [环境变量与 .env 加载](/zh-CN/help/faq/env-vars)                                            | 你正在通过环境变量或 `.env` 设置密钥，或服务丢失了这些密钥。           |
| [会话与多个聊天](/zh-CN/help/faq/sessions-and-chats)                                | 你正在管理会话、重置、上下文限制、群组或多个机器人。     |
| [网关端口、已在运行与远程模式](/zh-CN/help/faq/gateway-ports-and-remote-mode) | 网关无法绑定端口、提示已在运行，或你想使用远程模式。 |
| [日志与调试](/zh-CN/help/faq/logging-and-debugging)                                   | 你需要查看日志或重启服务，或始终收不到回复。                    |
| [媒体与附件](/zh-CN/help/faq/media-and-attachments)                                   | 技能生成了图片或 PDF，但没有发送任何内容。                          |
| [安全与访问控制](/zh-CN/help/faq/security-and-access-control)                       | 你正在开放 OpenClaw 以接收入站消息，或评估插件风险。           |
| [聊天命令、中止任务与停止运行](/zh-CN/help/faq/chat-commands-and-stopping)  | 任务无法停止，或你正在调整斜杠命令和队列。           |

## 发生故障后的前 60 秒

<Steps>
  <Step title="快速查看状态">
    ```bash
    openclaw status
    ```
    快速提供本地概况：操作系统及更新、网关/服务可达性、智能体/会话、提供商配置及运行时问题（网关可达时）。
  </Step>
  <Step title="可粘贴的报告（可安全分享）">
    ```bash
    openclaw status --all
    ```
    只读诊断，附带日志末尾内容（令牌已脱敏）。
  </Step>
  <Step title="守护进程与端口状态">
    ```bash
    openclaw gateway status
    ```
    显示进程管理器的运行状态与 RPC 可达性、检查目标 URL，以及服务可能使用的配置。
  </Step>
  <a id="deep-probes" />

  <Step title="深入检查">
    ```bash
    openclaw status --deep
    ```
    实时检查网关健康状况，在支持时包含渠道检查（要求网关可达）。请参阅[健康检查](/zh-CN/gateway/health)。
  </Step>
  <Step title="持续查看最新日志">
    ```bash
    openclaw logs --follow
    ```
    如果 RPC 不可用，改用：
    ```bash
    tail -f "${OPENCLAW_STATE_DIR:-$HOME/.openclaw}/logs/openclaw-$(date +%F).log"
    # Named profile example:
    tail -f "${OPENCLAW_STATE_DIR:-$HOME/.openclaw-dev}/logs/openclaw-dev-$(date +%F).log"
    ```
    文件日志与服务日志相互独立；请参阅[日志](/zh-CN/logging)和[故障排查](/zh-CN/gateway/troubleshooting)。
  </Step>
  <Step title="运行诊断工具（修复）">
    ```bash
    openclaw doctor
    ```
    修复/迁移配置和状态，然后运行健康检查。请参阅[诊断工具](/zh-CN/gateway/doctor)。
  </Step>
  <Step title="网关快照（仅限 WS）">
    ```bash
    openclaw health --json
    openclaw health --verbose   # shows the target URL + config path on errors
    ```
    请求正在运行的网关提供完整快照。请参阅[健康检查](/zh-CN/gateway/health)。
  </Step>
</Steps>

## 快速入门与首次运行设置

首次运行相关问答——安装、初始设置、身份验证途径、订阅、初次运行故障——请参阅[首次运行常见问题](/zh-CN/help/faq-first-run)。

## 模型、故障转移与身份验证配置档案

模型相关问答——默认值、选择、别名、切换、故障转移、身份验证配置档案——请参阅[模型常见问题](/zh-CN/help/faq-models)。

## 其他

<AccordionGroup>
  <Accordion title='使用 API 密钥时，Anthropic 的默认模型是什么？'>
    凭据与模型选择相互独立。设置 `ANTHROPIC_API_KEY`（或在身份验证配置档案中存储 Anthropic API 密钥）会启用身份验证，但实际的默认模型取决于你在 `agents.defaults.model.primary` 中配置的内容（例如 `anthropic/claude-sonnet-4-6` 或 `anthropic/claude-opus-4-6`）。`No credentials found for profile "anthropic:default"` 表示网关在运行中的智能体可用的 SQLite 身份验证存储中找不到 Anthropic 凭据。
  </Accordion>
</AccordionGroup>

---

仍未解决？如需 OpenClaw 官方支持，请访问 [community.openclaw.ai](https://community.openclaw.ai/)。对于可复现的产品或文档缺陷，请使用 [GitHub 问题类型选择页面](https://github.com/openclaw/openclaw/issues/new/choose)。请通过[安全政策](https://github.com/openclaw/openclaw/blob/main/SECURITY.md)私下报告安全漏洞。

## 各章节迁移到了哪里

先前单页版本中每个问题标题的锚点都保留在
这里，因此 `/help/faq#where-things-live-on-disk` 等现有链接仍然
有效。每个条目都指向现在包含对应答案的页面。

- <a id="what-is-openclaw%3F" /><a id="what-is-openclaw" />[什么是 OpenClaw？](/zh-CN/help/faq/what-is-openclaw#what-is-openclaw)
- <a id="what-is-openclaw-in-one-paragraph" />[如何用一段话介绍 OpenClaw？](/zh-CN/help/faq/what-is-openclaw#what-is-openclaw-in-one-paragraph)
- <a id="can-my-team-share-one-openclaw" />[我的团队可以共用一个 OpenClaw 吗？](/zh-CN/help/faq/what-is-openclaw#can-my-team-share-one-openclaw)
- <a id="value-proposition" />[价值主张](/zh-CN/help/faq/what-is-openclaw#value-proposition)
- <a id="i-just-set-it-up-what-should-i-do-first" />[我刚完成设置，应该先做什么？](/zh-CN/help/faq/what-is-openclaw#i-just-set-it-up-what-should-i-do-first)
- <a id="what-are-the-top-five-everyday-use-cases-for-openclaw" />[OpenClaw 最常见的五种日常使用场景是什么？](/zh-CN/help/faq/what-is-openclaw#what-are-the-top-five-everyday-use-cases-for-openclaw)
- <a id="can-openclaw-help-with-lead-gen-outreach-ads-and-blogs-for-a-saas" />[OpenClaw 能帮助 SaaS 业务获取潜在客户、开展推广、投放广告和撰写博客吗？](/zh-CN/help/faq/what-is-openclaw#can-openclaw-help-with-lead-gen-outreach-ads-and-blogs-for-a-saas)
- <a id="is-openclaw-owned-by-openai" />[OpenClaw 属于 OpenAI 吗？](/zh-CN/help/faq/what-is-openclaw#is-openclaw-owned-by-openai)
- <a id="what-does-openclaw-send-to-the-foundation" />[OpenClaw 会向基金会发送什么？](/zh-CN/help/faq/what-is-openclaw#what-does-openclaw-send-to-the-foundation)
- <a id="how-is-openclaw-funded-and-how-does-that-compare" />[OpenClaw 如何获得资助，相比之下有何不同？](/zh-CN/help/faq/what-is-openclaw#how-is-openclaw-funded-and-how-does-that-compare)
- <a id="what-are-the-advantages-vs-claude-code-for-web-development" />[在 Web 开发方面，与 Claude Code 相比有哪些优势？](/zh-CN/help/faq/what-is-openclaw#what-are-the-advantages-vs-claude-code-for-web-development)
- <a id="skills-and-automation" />[技能与自动化](/zh-CN/help/faq/skills-and-automation#skills-and-automation)
- <a id="how-do-i-customize-skills-without-keeping-the-repo-dirty" />[如何自定义技能，同时避免仓库一直存在未提交的更改？](/zh-CN/help/faq/skills-and-automation#how-do-i-customize-skills-without-keeping-the-repo-dirty)
- <a id="can-i-load-skills-from-a-custom-folder" />[可以从自定义文件夹加载技能吗？](/zh-CN/help/faq/skills-and-automation#can-i-load-skills-from-a-custom-folder)
- <a id="how-can-i-use-different-models-or-settings-for-different-tasks" />[如何针对不同任务使用不同的模型或设置？](/zh-CN/help/faq/skills-and-automation#how-can-i-use-different-models-or-settings-for-different-tasks)
- <a id="the-bot-freezes-while-doing-heavy-work-how-do-i-offload-that" />[机器人在执行繁重任务时会卡住。如何分流这些工作？](/zh-CN/help/faq/skills-and-automation#the-bot-freezes-while-doing-heavy-work-how-do-i-offload-that)
- <a id="how-do-thread-bound-subagent-sessions-work-on-discord" />[Discord 上绑定到话题的子智能体会话如何运作？](/zh-CN/help/faq/skills-and-automation#how-do-thread-bound-subagent-sessions-work-on-discord)
- <a id="a-subagent-finished-but-the-completion-update-went-to-the-wrong-place-or-never-posted-what-should-i-check" />[子智能体已完成任务，但完成通知发错了地方或根本没有发送。应该检查什么？](/zh-CN/help/faq/skills-and-automation#a-subagent-finished-but-the-completion-update-went-to-the-wrong-place-or-never-posted-what-should-i-check)
- <a id="cron-or-reminders-do-not-fire-what-should-i-check" />[Cron 或提醒没有触发。应该检查什么？](/zh-CN/help/faq/skills-and-automation#cron-or-reminders-do-not-fire-what-should-i-check)
- <a id="cron-fired-but-nothing-was-sent-to-the-channel-why" />[Cron 已触发，但没有向频道发送任何内容。为什么？](/zh-CN/help/faq/skills-and-automation#cron-fired-but-nothing-was-sent-to-the-channel-why)
- <a id="why-did-an-isolated-cron-run-switch-models-or-retry-once" />[为什么一次隔离的 cron 运行会切换模型或重试一次？](/zh-CN/help/faq/skills-and-automation#why-did-an-isolated-cron-run-switch-models-or-retry-once)
- <a id="how-do-i-install-skills-on-linux" />[如何在 Linux 上安装技能？](/zh-CN/help/faq/skills-and-automation#how-do-i-install-skills-on-linux)
- <a id="can-openclaw-run-tasks-on-a-schedule-or-continuously-in-the-background" />[OpenClaw 可以定时运行任务或在后台持续运行任务吗？](/zh-CN/help/faq/skills-and-automation#can-openclaw-run-tasks-on-a-schedule-or-continuously-in-the-background)
- <a id="can-i-run-apple-macos-only-skills-from-linux" />[可以从 Linux 运行 Apple macOS 专属技能吗？](/zh-CN/help/faq/skills-and-automation#can-i-run-apple-macos-only-skills-from-linux)
- <a id="do-you-have-a-notion-or-heygen-integration" />[是否提供 Notion 或 HeyGen 集成？](/zh-CN/help/faq/skills-and-automation#do-you-have-a-notion-or-heygen-integration)
- <a id="how-do-i-use-my-existing-signed-in-chrome-with-openclaw" />[如何在 OpenClaw 中使用我现有的已登录 Chrome？](/zh-CN/help/faq/skills-and-automation#how-do-i-use-my-existing-signed-in-chrome-with-openclaw)
- <a id="sandboxing-and-memory" />[沙箱隔离与记忆](/zh-CN/help/faq/sandboxing-and-memory#sandboxing-and-memory)
- <a id="is-there-a-dedicated-sandboxing-doc" />[有专门介绍沙箱隔离的文档吗？](/zh-CN/help/faq/sandboxing-and-memory#is-there-a-dedicated-sandboxing-doc)
- <a id="docker-feels-limited-how-do-i-enable-full-features" />[Docker 的功能似乎受限，如何启用全部功能？](/zh-CN/help/faq/sandboxing-and-memory#docker-feels-limited-how-do-i-enable-full-features)
- <a id="can-i-keep-dms-personal-but-make-groups-public-sandboxed-with-one-agent" />[可以用同一个智能体让私信保持个人专用，同时让群组公开或在沙箱中运行吗？](/zh-CN/help/faq/sandboxing-and-memory#can-i-keep-dms-personal-but-make-groups-public-sandboxed-with-one-agent)
- <a id="how-do-i-bind-a-host-folder-into-the-sandbox" />[如何将主机文件夹绑定挂载到沙箱中？](/zh-CN/help/faq/sandboxing-and-memory#how-do-i-bind-a-host-folder-into-the-sandbox)
- <a id="how-does-memory-work" />[记忆如何运作？](/zh-CN/help/faq/sandboxing-and-memory#how-does-memory-work)
- <a id="memory-keeps-forgetting-things-how-do-i-make-it-stick" />[记忆总是遗忘信息。如何让它记牢？](/zh-CN/help/faq/sandboxing-and-memory#memory-keeps-forgetting-things-how-do-i-make-it-stick)
- <a id="does-memory-persist-forever-what-are-the-limits" />[记忆会永久保留吗？有哪些限制？](/zh-CN/help/faq/sandboxing-and-memory#does-memory-persist-forever-what-are-the-limits)
- <a id="does-semantic-memory-search-require-an-openai-api-key" />[语义记忆搜索需要 OpenAI API 密钥吗？](/zh-CN/help/faq/sandboxing-and-memory#does-semantic-memory-search-require-an-openai-api-key)
- <a id="where-things-live-on-disk" />[各类内容在磁盘上的存储位置](/zh-CN/help/faq/where-things-live-on-disk#where-things-live-on-disk)
- <a id="is-all-data-used-with-openclaw-saved-locally" />[OpenClaw 使用的所有数据都保存在本地吗？](/zh-CN/help/faq/where-things-live-on-disk#is-all-data-used-with-openclaw-saved-locally)
- <a id="where-does-openclaw-store-its-data" />[OpenClaw 将数据存储在哪里？](/zh-CN/help/faq/where-things-live-on-disk#where-does-openclaw-store-its-data)
- <a id="where-should-agents-md-soul-md-user-md-memory-md-live" />[AGENTS.md / SOUL.md / USER.md / MEMORY.md 应该放在哪里？](/zh-CN/help/faq/where-things-live-on-disk#where-should-agents-md-soul-md-user-md-memory-md-live)
- <a id="can-i-make-soul-md-bigger" />[可以扩充 SOUL.md 的内容吗？](/zh-CN/help/faq/where-things-live-on-disk#can-i-make-soul-md-bigger)
- <a id="recommended-backup-strategy" />[推荐的备份策略](/zh-CN/help/faq/where-things-live-on-disk#recommended-backup-strategy)
- <a id="how-do-i-completely-uninstall-openclaw" />[如何彻底卸载 OpenClaw？](/zh-CN/help/faq/where-things-live-on-disk#how-do-i-completely-uninstall-openclaw)
- <a id="can-agents-work-outside-the-workspace" />[智能体可以在工作区之外工作吗？](/zh-CN/help/faq/where-things-live-on-disk#can-agents-work-outside-the-workspace)
- <a id="remote-mode-where-is-the-session-store" />[远程模式：会话存储在哪里？](/zh-CN/help/faq/where-things-live-on-disk#remote-mode-where-is-the-session-store)
- <a id="config-basics" />[配置基础](/zh-CN/help/faq/config-basics#config-basics)
- <a id="what-format-is-the-config-where-is-it" />[配置使用什么格式？存储在哪里？](/zh-CN/help/faq/config-basics#what-format-is-the-config-where-is-it)
- <a id="i-set-gateway-bind-lan-or-tailnet-and-now-nothing-listens-the-ui-says-unauthorized" />[设置 gateway.bind: "lan"（或 "tailnet"）后，没有服务在监听 / 界面提示未授权](/zh-CN/help/faq/config-basics#i-set-gateway-bind-lan-or-tailnet-and-now-nothing-listens-the-ui-says-unauthorized)
- <a id="why-do-i-need-a-token-on-localhost-now" />[为什么现在访问 localhost 也需要令牌？](/zh-CN/help/faq/config-basics#why-do-i-need-a-token-on-localhost-now)
- <a id="do-i-have-to-restart-after-changing-config" />[更改配置后必须重启吗？](/zh-CN/help/faq/config-basics#do-i-have-to-restart-after-changing-config)
- <a id="how-do-i-enable-web-search-and-web-fetch" />[如何启用网页搜索（和网页抓取）？](/zh-CN/help/faq/config-basics#how-do-i-enable-web-search-and-web-fetch)
- <a id="config-apply-wiped-my-config-how-do-i-recover-and-avoid-this" />[config.apply 清空了我的配置。如何恢复并避免这种情况？](/zh-CN/help/faq/config-basics#config-apply-wiped-my-config-how-do-i-recover-and-avoid-this)
- <a id="how-do-i-run-a-central-gateway-with-specialized-workers-across-devices" />[如何运行一个中央网关，并在各设备上部署专用工作进程？](/zh-CN/help/faq/config-basics#how-do-i-run-a-central-gateway-with-specialized-workers-across-devices)
- <a id="can-the-openclaw-browser-run-headless" />[OpenClaw 浏览器可以在无头模式下运行吗？](/zh-CN/help/faq/config-basics#can-the-openclaw-browser-run-headless)
- <a id="how-do-i-use-brave-for-browser-control" />[如何使用 Brave 进行浏览器控制？](/zh-CN/help/faq/config-basics#how-do-i-use-brave-for-browser-control)
- <a id="remote-gateways-and-nodes" />[远程网关与节点](/zh-CN/help/faq/remote-gateways-and-nodes#remote-gateways-and-nodes)
- <a id="how-do-commands-propagate-between-telegram-the-gateway-and-nodes" />[命令如何在 Telegram、网关和节点之间传递？](/zh-CN/help/faq/remote-gateways-and-nodes#how-do-commands-propagate-between-telegram-the-gateway-and-nodes)
- <a id="how-can-my-agent-access-my-computer-if-the-gateway-is-hosted-remotely" />[如果网关托管在远程，我的智能体如何访问我的电脑？](/zh-CN/help/faq/remote-gateways-and-nodes#how-can-my-agent-access-my-computer-if-the-gateway-is-hosted-remotely)
- <a id="tailscale-is-connected-but-i-get-no-replies-what-now" />[Tailscale 已连接，但我收不到回复。接下来该怎么办？](/zh-CN/help/faq/remote-gateways-and-nodes#tailscale-is-connected-but-i-get-no-replies-what-now)
- <a id="can-two-openclaw-instances-talk-to-each-other-local-vps" />[两个 OpenClaw 实例可以相互通信吗（本地 + VPS）？](/zh-CN/help/faq/remote-gateways-and-nodes#can-two-openclaw-instances-talk-to-each-other-local-vps)
- <a id="do-i-need-separate-vpses-for-multiple-agents" />[多个智能体需要各自独立的 VPS 吗？](/zh-CN/help/faq/remote-gateways-and-nodes#do-i-need-separate-vpses-for-multiple-agents)
- <a id="is-there-a-benefit-to-using-a-node-on-my-personal-laptop-instead-of-ssh-from-a-vps" />[在个人笔记本电脑上使用节点，相比从 VPS 通过 SSH 连接有什么好处？](/zh-CN/help/faq/remote-gateways-and-nodes#is-there-a-benefit-to-using-a-node-on-my-personal-laptop-instead-of-ssh-from-a-vps)
- <a id="do-nodes-run-a-gateway-service" />[节点会运行网关服务吗？](/zh-CN/help/faq/remote-gateways-and-nodes#do-nodes-run-a-gateway-service)
- <a id="is-there-an-api-rpc-way-to-apply-config" />[能通过 API / RPC 应用配置吗？](/zh-CN/help/faq/remote-gateways-and-nodes#is-there-an-api-rpc-way-to-apply-config)
- <a id="minimal-sane-config-for-a-first-install" />[首次安装的最小合理配置](/zh-CN/help/faq/remote-gateways-and-nodes#minimal-sane-config-for-a-first-install)
- <a id="how-do-i-set-up-tailscale-on-a-vps-and-connect-from-my-mac" />[如何在 VPS 上设置 Tailscale 并从 Mac 连接？](/zh-CN/help/faq/remote-gateways-and-nodes#how-do-i-set-up-tailscale-on-a-vps-and-connect-from-my-mac)
- <a id="how-do-i-connect-a-mac-node-to-a-remote-gateway-tailscale-serve" />[如何将 Mac 节点连接到远程网关（Tailscale Serve）？](/zh-CN/help/faq/remote-gateways-and-nodes#how-do-i-connect-a-mac-node-to-a-remote-gateway-tailscale-serve)
- <a id="should-i-install-on-a-second-laptop-or-just-add-a-node" />[应该在第二台笔记本电脑上安装，还是只添加一个节点？](/zh-CN/help/faq/remote-gateways-and-nodes#should-i-install-on-a-second-laptop-or-just-add-a-node)
- <a id="env-vars-and-.env-loading" /><a id="env-vars-and-env-loading" />[环境变量与 .env 加载](/zh-CN/help/faq/env-vars#env-vars-and-env-loading)
- <a id="how-does-openclaw-load-environment-variables" />[OpenClaw 如何加载环境变量？](/zh-CN/help/faq/env-vars#how-does-openclaw-load-environment-variables)
- <a id="i-started-the-gateway-via-the-service-and-my-env-vars-disappeared-what-now" />[通过服务启动网关后，环境变量消失了。该怎么办？](/zh-CN/help/faq/env-vars#i-started-the-gateway-via-the-service-and-my-env-vars-disappeared-what-now)
- <a id="i-set-copilot-github-token-but-models-status-shows-shell-env-off-why" />[设置了 COPILOT_GITHUB_TOKEN，但 models status 显示“Shell 环境：关闭。”。为什么？](/zh-CN/help/faq/env-vars#i-set-copilot-github-token-but-models-status-shows-shell-env-off-why)
- <a id="sessions-and-multiple-chats" />[会话与多个聊天](/zh-CN/help/faq/sessions-and-chats#sessions-and-multiple-chats)
- <a id="how-do-i-start-a-fresh-conversation" />[如何开始新的对话？](/zh-CN/help/faq/sessions-and-chats#how-do-i-start-a-fresh-conversation)
- <a id="do-sessions-reset-automatically-if-i-never-send-new" />[如果从不发送 /new，会话会自动重置吗？](/zh-CN/help/faq/sessions-and-chats#do-sessions-reset-automatically-if-i-never-send-new)
- <a id="is-there-a-way-to-make-a-team-of-openclaw-instances-one-ceo-and-many-agents" />[能将多个 OpenClaw 实例组成团队（一个 CEO 和多个智能体）吗？](/zh-CN/help/faq/sessions-and-chats#is-there-a-way-to-make-a-team-of-openclaw-instances-one-ceo-and-many-agents)
- <a id="why-did-context-get-truncated-mid-task-how-do-i-prevent-it" />[为什么上下文在任务执行过程中被截断？如何避免？](/zh-CN/help/faq/sessions-and-chats#why-did-context-get-truncated-mid-task-how-do-i-prevent-it)
- <a id="how-do-i-completely-reset-openclaw-but-keep-it-installed" />[如何彻底重置 OpenClaw，同时保留安装？](/zh-CN/help/faq/sessions-and-chats#how-do-i-completely-reset-openclaw-but-keep-it-installed)
- <a id="i-am-getting-context-too-large-errors-how-do-i-reset-or-compact" />[遇到“上下文过大”错误，该如何重置或压缩？](/zh-CN/help/faq/sessions-and-chats#i-am-getting-context-too-large-errors-how-do-i-reset-or-compact)
- <a id="why-am-i-seeing-llm-request-rejected-messages-content-tool-use-input-field-required" />[为什么会看到“LLM 请求被拒绝：messages.content.tool_use.input 字段为必填项”？](/zh-CN/help/faq/sessions-and-chats#why-am-i-seeing-llm-request-rejected-messages-content-tool-use-input-field-required)
- <a id="why-am-i-getting-heartbeat-messages-every-30-minutes" />[为什么每 30 分钟就会收到心跳消息？](/zh-CN/help/faq/sessions-and-chats#why-am-i-getting-heartbeat-messages-every-30-minutes)
- <a id="do-i-need-to-add-a-bot-account-to-a-whatsapp-group" />[需要向 WhatsApp 群组添加“机器人账号”吗？](/zh-CN/help/faq/sessions-and-chats#do-i-need-to-add-a-bot-account-to-a-whatsapp-group)
- <a id="how-do-i-get-the-jid-of-a-whatsapp-group" />[如何获取 WhatsApp 群组的 JID？](/zh-CN/help/faq/sessions-and-chats#how-do-i-get-the-jid-of-a-whatsapp-group)
- <a id="why-does-openclaw-not-reply-in-a-group" />[为什么 OpenClaw 不在群组中回复？](/zh-CN/help/faq/sessions-and-chats#why-does-openclaw-not-reply-in-a-group)
- <a id="do-groups-threads-share-context-with-dms" />[群组/话题会与私信共享上下文吗？](/zh-CN/help/faq/sessions-and-chats#do-groups-threads-share-context-with-dms)
- <a id="how-many-workspaces-and-agents-can-i-create" />[可以创建多少个工作区和智能体？](/zh-CN/help/faq/sessions-and-chats#how-many-workspaces-and-agents-can-i-create)
- <a id="can-i-run-multiple-bots-or-chats-at-the-same-time-slack-and-how-should-i-set-that-up" />[可以同时运行多个机器人或聊天（Slack）吗？应该如何设置？](/zh-CN/help/faq/sessions-and-chats#can-i-run-multiple-bots-or-chats-at-the-same-time-slack-and-how-should-i-set-that-up)
- <a id="gateway%3A-ports%2C-%22already-running%22%2C-and-remote-mode" /><a id="gateway-ports-already-running-and-remote-mode" />[网关：端口、“已在运行”和远程模式](/zh-CN/help/faq/gateway-ports-and-remote-mode#gateway-ports-already-running-and-remote-mode)
- <a id="what-port-does-the-gateway-use" />[网关使用哪个端口？](/zh-CN/help/faq/gateway-ports-and-remote-mode#what-port-does-the-gateway-use)
- <a id="why-does-openclaw-gateway-status-say-runtime-running-but-connectivity-probe-failed" />[为什么 openclaw gateway status 报告进程正在运行，但连接失败？](/zh-CN/help/faq/gateway-ports-and-remote-mode#why-does-openclaw-gateway-status-say-runtime-running-but-connectivity-probe-failed)
- <a id="why-does-openclaw-gateway-status-show-config-cli-and-config-service-different" />[为什么 openclaw gateway status 显示的“配置（cli）”和“配置（服务）”不同？](/zh-CN/help/faq/gateway-ports-and-remote-mode#why-does-openclaw-gateway-status-show-config-cli-and-config-service-different)
- <a id="what-does-another-gateway-instance-is-already-listening-mean" />[“另一个网关实例已在监听”是什么意思？](/zh-CN/help/faq/gateway-ports-and-remote-mode#what-does-another-gateway-instance-is-already-listening-mean)
- <a id="how-do-i-run-openclaw-in-remote-mode-client-connects-to-a-gateway-elsewhere" />[如何以远程模式运行 OpenClaw（客户端连接到其他位置的网关）？](/zh-CN/help/faq/gateway-ports-and-remote-mode#how-do-i-run-openclaw-in-remote-mode-client-connects-to-a-gateway-elsewhere)
- <a id="the-control-ui-says-unauthorized-or-keeps-reconnecting-what-now" />[控制界面提示“未授权”（或一直重新连接）。该怎么办？](/zh-CN/help/faq/gateway-ports-and-remote-mode#the-control-ui-says-unauthorized-or-keeps-reconnecting-what-now)
- <a id="i-set-gateway-bind-tailnet-but-it-listens-only-on-loopback" />[设置了 gateway.bind tailnet，但它只监听回环地址](/zh-CN/help/faq/gateway-ports-and-remote-mode#i-set-gateway-bind-tailnet-but-it-listens-only-on-loopback)
- <a id="can-i-run-multiple-gateways-on-the-same-host" />[可以在同一台主机上运行多个网关吗？](/zh-CN/help/faq/gateway-ports-and-remote-mode#can-i-run-multiple-gateways-on-the-same-host)
- <a id="what-does-invalid-handshake-code-1008-mean" />[“无效握手”/代码 1008 是什么意思？](/zh-CN/help/faq/gateway-ports-and-remote-mode#what-does-invalid-handshake-code-1008-mean)
- <a id="logging-and-debugging" />[日志记录与调试](/zh-CN/help/faq/logging-and-debugging#logging-and-debugging)
- <a id="where-are-logs" />[日志在哪里？](/zh-CN/help/faq/logging-and-debugging#where-are-logs)
- <a id="how-do-i-start-stop-restart-the-gateway-service" />[如何启动/停止/重启网关服务？](/zh-CN/help/faq/logging-and-debugging#how-do-i-start-stop-restart-the-gateway-service)
- <a id="i-closed-my-terminal-on-windows-how-do-i-restart-openclaw" />[关闭了 Windows 上的终端后，如何重启 OpenClaw？](/zh-CN/help/faq/logging-and-debugging#i-closed-my-terminal-on-windows-how-do-i-restart-openclaw)
- <a id="the-gateway-is-up-but-replies-never-arrive-what-should-i-check" />[网关已启动，但始终收不到回复。应该检查什么？](/zh-CN/help/faq/logging-and-debugging#the-gateway-is-up-but-replies-never-arrive-what-should-i-check)
- <a id="disconnected-from-gateway-no-reason-what-now" />[“与网关的连接已断开：无原因”，该怎么办？](/zh-CN/help/faq/logging-and-debugging#disconnected-from-gateway-no-reason-what-now)
- <a id="telegram-setmycommands-fails-what-should-i-check" />[Telegram setMyCommands 失败。应该检查什么？](/zh-CN/help/faq/logging-and-debugging#telegram-setmycommands-fails-what-should-i-check)
- <a id="tui-shows-no-output-what-should-i-check" />[TUI 没有显示任何输出。应该检查什么？](/zh-CN/help/faq/logging-and-debugging#tui-shows-no-output-what-should-i-check)
- <a id="how-do-i-completely-stop-then-start-the-gateway" />[如何彻底停止网关，然后再启动？](/zh-CN/help/faq/logging-and-debugging#how-do-i-completely-stop-then-start-the-gateway)
- <a id="eli5-openclaw-gateway-restart-vs-openclaw-gateway" />[通俗解释：openclaw gateway restart 与 openclaw gateway 的区别](/zh-CN/help/faq/logging-and-debugging#eli5-openclaw-gateway-restart-vs-openclaw-gateway)
- <a id="fastest-way-to-get-more-details-when-something-fails" />[发生故障时获取更多详细信息的最快方法](/zh-CN/help/faq/logging-and-debugging#fastest-way-to-get-more-details-when-something-fails)
- <a id="media-and-attachments" />[媒体与附件](/zh-CN/help/faq/media-and-attachments#media-and-attachments)
- <a id="my-skill-generated-an-image-pdf-but-nothing-was-sent" />[技能生成了图片/PDF，但没有发送任何内容](/zh-CN/help/faq/media-and-attachments#my-skill-generated-an-image-pdf-but-nothing-was-sent)
- <a id="security-and-access-control" />[安全与访问控制](/zh-CN/help/faq/security-and-access-control#security-and-access-control)
- <a id="is-it-safe-to-expose-openclaw-to-inbound-dms" />[让 OpenClaw 接收传入的私信安全吗？](/zh-CN/help/faq/security-and-access-control#is-it-safe-to-expose-openclaw-to-inbound-dms)
- <a id="is-prompt-injection-only-a-concern-for-public-bots" />[只有公开的机器人才需要担心提示注入吗？](/zh-CN/help/faq/security-and-access-control#is-prompt-injection-only-a-concern-for-public-bots)
- <a id="is-openclaw-less-safe-because-it-uses-typescript-node-instead-of-rust-wasm" />[OpenClaw 使用 TypeScript/Node 而非 Rust/WASM，是否因此更不安全？](/zh-CN/help/faq/security-and-access-control#is-openclaw-less-safe-because-it-uses-typescript-node-instead-of-rust-wasm)
- <a id="i-saw-reports-about-exposed-openclaw-instances-what-should-i-check" />[我看到了关于 OpenClaw 实例暴露的报道。应该检查哪些内容？](/zh-CN/help/faq/security-and-access-control#i-saw-reports-about-exposed-openclaw-instances-what-should-i-check)
- <a id="are-clawhub-skills-and-third-party-plugins-safe-to-install" />[安装 ClawHub 技能和第三方插件安全吗？](/zh-CN/help/faq/security-and-access-control#are-clawhub-skills-and-third-party-plugins-safe-to-install)
- <a id="should-my-bot-have-its-own-email-github-account-or-phone-number" />[我的机器人应该有自己的电子邮箱、GitHub 账户或电话号码吗？](/zh-CN/help/faq/security-and-access-control#should-my-bot-have-its-own-email-github-account-or-phone-number)
- <a id="can-i-give-it-autonomy-over-my-text-messages-and-is-that-safe" />[我可以让它自主处理我的短信吗？这样安全吗？](/zh-CN/help/faq/security-and-access-control#can-i-give-it-autonomy-over-my-text-messages-and-is-that-safe)
- <a id="can-i-use-cheaper-models-for-personal-assistant-tasks" />[我可以使用更便宜的模型来执行个人助理任务吗？](/zh-CN/help/faq/security-and-access-control#can-i-use-cheaper-models-for-personal-assistant-tasks)
- <a id="i-ran-start-in-telegram-but-did-not-get-a-pairing-code" />[我在 Telegram 中运行了 /start，但没有收到配对码](/zh-CN/help/faq/security-and-access-control#i-ran-start-in-telegram-but-did-not-get-a-pairing-code)
- <a id="whatsapp-will-it-message-my-contacts-how-does-pairing-work" />[WhatsApp：它会向我的联系人发送消息吗？配对是如何进行的？](/zh-CN/help/faq/security-and-access-control#whatsapp-will-it-message-my-contacts-how-does-pairing-work)
- <a id="chat-commands%2C-aborting-tasks%2C-and-%22it-will-not-stop%22" /><a id="chat-commands-aborting-tasks-and-it-will-not-stop" />[聊天命令、中止任务和“它停不下来”](/zh-CN/help/faq/chat-commands-and-stopping#chat-commands-aborting-tasks-and-it-will-not-stop)
- <a id="how-do-i-stop-internal-system-messages-from-showing-in-chat" />[如何阻止内部系统消息显示在聊天中？](/zh-CN/help/faq/chat-commands-and-stopping#how-do-i-stop-internal-system-messages-from-showing-in-chat)
- <a id="how-do-i-stop-cancel-a-running-task" />[如何停止/取消正在运行的任务？](/zh-CN/help/faq/chat-commands-and-stopping#how-do-i-stop-cancel-a-running-task)
- <a id="how-do-i-send-a-discord-message-from-telegram-cross-context-messaging-denied" />[如何从 Telegram 发送 Discord 消息？（“跨上下文消息发送被拒绝”）](/zh-CN/help/faq/chat-commands-and-stopping#how-do-i-send-a-discord-message-from-telegram-cross-context-messaging-denied)
- <a id="why-does-it-feel-like-the-bot-ignores-rapid-fire-messages" />[为什么感觉机器人会“忽略”快速连续发送的消息？](/zh-CN/help/faq/chat-commands-and-stopping#why-does-it-feel-like-the-bot-ignores-rapid-fire-messages)

## 相关内容

- [首次运行常见问题](/zh-CN/help/faq-first-run) - 安装、初始设置、身份验证、订阅、初期故障
- [模型常见问题](/zh-CN/help/faq-models) - 模型选择、故障转移、身份验证配置文件
- [故障排查](/zh-CN/help/troubleshooting) - 从症状入手排查问题
