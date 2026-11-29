---
read_when:
    - 向新用户介绍 OpenClaw
summary: OpenClaw 是一款运行在你自己的硬件上，并能在你已使用的每个聊天应用中与你互动的开源 AI 助手。
title: OpenClaw
x-i18n:
    generated_at: "2026-11-29T18:23:57Z"
    postprocess_version: locale-links-v2
    source_headings: ["# OpenClaw 🦞","## Browse docs","## What is OpenClaw?","## How it works","## Key capabilities","## Quick start","## Dashboard","## Configuration (optional)","## Start here","## Learn more"]
    prompt_version: 32
    source_hash: 3e6b89afa8f8e80e75cd641615fb68507a133d5485e8efc840527fb153e4b301
    source_path: index.md
    workflow: 17
---

# OpenClaw 🦞

<p align="center">
    <img
        src="/assets/openclaw-hero-light.png"
        alt="OpenClaw"
        width="500"
        class="dark:hidden"
    />
    <img
        src="/assets/openclaw-hero-dark.png"
        alt="OpenClaw"
        width="500"
        class="hidden dark:block"
    />
</p>

> _“去角质！去角质！”_ — 大概是一只太空龙虾

<p align="center">
  <strong>你的 AI 助手，运行在你自己的硬件上，存在于你已经使用的每个聊天应用中。</strong><br />
  一个网关。任意模型。任意设备。中间没有托管服务。<br />
  由独立的 501(c)(3) 非营利组织 <a href="https://openclaw.org">OpenClaw 基金会</a>以开放方式开发。没有付费层级，除可关闭的<a href="/gateway/telemetry">版本检查</a>外默认不收集遥测数据，也不归任何实验室所有。
</p>

<Columns>
  <Card title="开始使用" href="/zh-CN/start/getting-started" icon="rocket">
    安装 OpenClaw，只需几分钟即可启动网关。
  </Card>
  <Card title="运行初始设置" href="/zh-CN/start/wizard" icon="list-checks">
    通过 `openclaw onboard` 和配对流程完成引导式设置。
  </Card>
  <Card title="连接频道" href="/zh-CN/channels" icon="message-circle">
    关联 Discord、Signal、Telegram、WhatsApp 等应用，随时随地进行聊天。
  </Card>
  <Card title="打开控制界面" href="/web/control-ui" icon="layout-dashboard">
    启动浏览器仪表板，以管理聊天、配置和会话。
  </Card>
</Columns>

## 浏览文档

移动端浏览器可能会显示章节菜单，但不显示完整的桌面端标签栏。使用
这些中心页面链接，可从页面正文访问相同的顶级文档区域。

<Columns>
  <Card title="开始使用" href="/zh-CN/start/getting-started" icon="rocket">
    概览、入门步骤和设置指南。
  </Card>
  <Card title="安装" href="/zh-CN/install" icon="download">
    安装方式、更新、容器、托管和高级设置。
  </Card>
  <Card title="频道" href="/zh-CN/channels" icon="messages-square">
    消息频道、配对、路由、访问组和频道质量保证。
  </Card>
  <Card title="智能体" href="/zh-CN/concepts/architecture" icon="bot">
    架构、会话、上下文、记忆和多智能体路由。
  </Card>
  <Card title="功能" href="/zh-CN/tools" icon="wand-sparkles">
    工具、技能、cron、Webhook 和自动化功能。
  </Card>
  <Card title="ClawHub" href="/zh-CN/clawhub" icon="store">
    插件市场、发布、策展和信任指南。
  </Card>
  <Card title="模型" href="/zh-CN/providers" icon="brain">
    提供商、模型配置、故障转移和本地模型服务。
  </Card>
  <Card title="平台" href="/zh-CN/platforms" icon="monitor-smartphone">
    macOS、Windows、iOS、Android、节点和 Web 界面。
  </Card>
  <Card title="网关与运维" href="/zh-CN/gateway" icon="server">
    网关配置、安全、诊断和运维。
  </Card>
  <Card title="参考" href="/zh-CN/cli" icon="terminal">
    CLI 参考、架构、RPC 和模板。
  </Card>
  <Card title="版本发布" href="/zh-CN/releases" icon="tag">
    各版本的发布说明，包括亮点和源代码链接。
  </Card>
  <Card title="帮助" href="/zh-CN/help" icon="life-buoy">
    故障排除、常见问题、测试、诊断和环境检查。
  </Card>
</Columns>

## 什么是 OpenClaw？

OpenClaw 是一个**自托管网关**，它通过频道插件将你喜爱的聊天应用（Discord、Google Chat、iMessage、Matrix、Microsoft Teams、Signal、Slack、Telegram、WhatsApp、Zalo 等）连接到 AI 编码智能体。你在自己的计算机（或服务器）上运行一个网关进程，它就会成为消息应用与随时可用的 AI 助手之间的桥梁。

**它适合谁？** 希望随时随地向 AI 助手发送消息，同时又不愿放弃数据控制权或依赖托管服务的开发者、高级用户和团队。同一个网关既可以在一台笔记本电脑上作为个人 claw 运行，也可以作为共享的[多人 claw](/start/multiplayer) 运行；两者唯一的区别是配置。

**它有何不同？**

- **自托管**：在你的硬件上按你的规则运行
- **多频道**：一个网关同时服务所有已配置的频道插件
- **智能体原生**：专为支持工具调用、会话、记忆和多智能体路由的编码智能体构建
- **开源**：采用 MIT 许可证，由社区驱动

完整的架构说明——可信网关、不可信执行、由代码强制实施的策略，以及一个产品如何同时覆盖个人和团队使用场景——请参阅[为什么选择 OpenClaw](/start/why-openclaw)。

**需要什么？** Node 26（推荐），或其他受支持的版本：Node 24.22.1+ 或 Node 26.12.1+。你还需要所选提供商的 API 密钥和 5 分钟时间。为获得最佳质量和安全性，请使用可用的最强最新一代模型。

## 工作原理

```mermaid
flowchart LR
  A["聊天应用 + 插件"] --> B["网关"]
  B --> C["OpenClaw 智能体"]
  B --> D["CLI"]
  B --> E["Web 控制界面"]
  B --> F["macOS 应用"]
  B --> G["iOS 和 Android 节点"]
```

网关是会话、路由和频道连接的唯一事实来源。

## 核心功能

<Columns>
  <Card title="多频道网关" icon="network" href="/zh-CN/channels">
    通过一个网关进程支持 Discord、iMessage、Signal、Slack、Telegram、WhatsApp、WebChat 等应用。
  </Card>
  <Card title="插件频道" icon="plug" href="/zh-CN/tools/plugin">
    频道插件可添加 Matrix、Nostr、Twitch、Zalo 等应用；官方插件可按需安装。
  </Card>
  <Card title="多智能体路由" icon="route" href="/zh-CN/concepts/multi-agent">
    按智能体、工作区或发送者隔离会话。
  </Card>
  <Card title="媒体支持" icon="image" href="/zh-CN/nodes/images">
    发送和接收图像、音频及文档。
  </Card>
  <Card title="Web 控制界面" icon="monitor" href="/web/control-ui">
    用于聊天、配置、会话和节点的浏览器仪表板。
  </Card>
  <Card title="移动节点" icon="smartphone" href="/zh-CN/nodes">
    配对 iOS 和 Android 节点，以实现支持摄像头、屏幕和语音的工作流。
  </Card>
  <Card title="技能" icon="graduation-cap" href="/zh-CN/tools/skills">
    教会智能体可按需加载的可重复流程。
  </Card>
  <Card title="自动化" icon="clock" href="/zh-CN/automation">
    使用 cron 作业、钩子和 Webhook 按计划运行任务。
  </Card>
  <Card title="构建插件" icon="hammer" href="/zh-CN/plugins/building-plugins">
    基于插件 SDK 编写你自己的频道、提供商和工具插件。
  </Card>
</Columns>

## 快速开始

<Steps>
  <Step title="安装 OpenClaw">
    <Tabs>
      <Tab title="macOS / Linux / WSL2">
        ```bash
        curl -fsSL https://openclaw.ai/install.sh | bash
        ```
      </Tab>
      <Tab title="Windows (PowerShell)">
        ```powershell
        iwr -useb https://openclaw.ai/install.ps1 | iex
        ```
      </Tab>
    </Tabs>

    安装程序会检测你的操作系统，按需安装 Node，安装 OpenClaw，
    然后开始初始设置。其他安装方式（npm、pnpm、bun、Docker、
    Nix、从源代码安装）请参阅[安装](/zh-CN/install)页面。

  </Step>
  <Step title="完成初始设置">
    初始设置提供**快速开始**和**自定义设置**。快速开始会复用
    检测到的 AI 访问权限，通过一次真实补全进行验证，询问是否让
    网关在后台持续运行，并打开 Web 仪表板。自定义设置会引导你完成完整的
    设置流程。`openclaw onboard --classic` 则会打开经典的分步
    向导。

  </Step>
  <Step title="安装网关服务">
    如果你在快速开始中接受了后台运行选项，请跳过此步骤。否则，
    按 **Ctrl+C**，然后安装后台服务并等待其
    就绪：

    ```bash
    openclaw gateway install
    openclaw gateway start
    ```

  </Step>
  <Step title="聊天">
    在浏览器中打开控制界面并发送消息：

    ```bash
    openclaw dashboard
    ```

    或连接一个频道（[Telegram](/zh-CN/channels/telegram) 最快），然后通过手机聊天。

  </Step>
</Steps>

需要完整的安装和开发环境设置说明？请参阅[开始使用](/zh-CN/start/getting-started)。

## 仪表板

网关启动后，打开浏览器控制界面。

- 本地默认地址：[http://127.0.0.1:18789/](http://127.0.0.1:18789/)
- 远程访问：[Web 界面](/zh-CN/web)和 [Tailscale](/zh-CN/gateway/tailscale)

<p align="center">
  <img src="/whatsapp-openclaw.jpg" alt="OpenClaw" width="420" />
</p>

## 配置（可选）

配置位于 `~/.openclaw/openclaw.json`。

- 如果你**不进行任何操作**，OpenClaw 会使用内置的 OpenClaw 智能体运行时；私信共享智能体的主会话，每个群聊则拥有自己的会话。
- 如果你希望限制访问，请先配置 `channels.whatsapp.allowFrom`，并为群组配置提及规则。

示例：

```json5
{
  channels: {
    whatsapp: {
      allowFrom: ["+15555550123"],
      groups: { "*": { requireMention: true } },
    },
  },
  messages: { groupChat: { mentionPatterns: ["@openclaw"] } },
}
```

## 从这里开始

<Columns>
  <Card title="文档中心" href="/zh-CN/start/hubs" icon="book-open">
    按使用场景组织的所有文档和指南。
  </Card>
  <Card title="配置" href="/zh-CN/gateway/configuration" icon="settings">
    网关核心设置、令牌和提供商配置。
  </Card>
  <Card title="远程访问" href="/zh-CN/gateway/remote" icon="globe">
    SSH 和 tailnet 访问模式。
  </Card>
  <Card title="频道" href="/zh-CN/channels" icon="message-square">
    Discord、飞书、Microsoft Teams、Telegram、WhatsApp 等应用的频道专属设置。
  </Card>
  <Card title="节点" href="/zh-CN/nodes" icon="smartphone">
    支持配对、摄像头、屏幕和设备操作的 iOS 与 Android 节点。
  </Card>
  <Card title="帮助" href="/zh-CN/help" icon="life-buoy">
    常见修复方法和故障排除入口。
  </Card>
</Columns>

## 了解更多

<Columns>
  <Card title="完整功能列表" href="/zh-CN/concepts/features" icon="list">
    完整的频道、路由和媒体功能。
  </Card>
  <Card title="多智能体路由" href="/zh-CN/concepts/multi-agent" icon="route">
    工作区隔离和各智能体独立会话。
  </Card>
  <Card title="安全" href="/zh-CN/gateway/security" icon="shield">
    令牌、允许列表和安全控制。
  </Card>
  <Card title="故障排除" href="/zh-CN/gateway/troubleshooting" icon="wrench">
    网关诊断和常见错误。
  </Card>
  <Card title="关于与致谢" href="/zh-CN/reference/credits" icon="info">
    项目起源、贡献者和许可证。
  </Card>
</Columns>
