---
read_when:
    - 你正在评估 OpenClaw 或向他人介绍它
    - 你想获得有关所有权、资金来源或对比问题的解答
summary: OpenClaw 是什么、适合谁使用、资金从何而来，以及与其他产品的对比
title: 什么是 OpenClaw？
x-i18n:
    generated_at: "2026-11-29T09:00:02Z"
    postprocess_version: locale-links-v2
    source_headings: ["## What is OpenClaw?"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","what-is-openclaw-in-one-paragraph"],["accordionOpen","can-my-team-share-one-openclaw"],["accordionOpen","value-proposition"],["accordionOpen","i-just-set-it-up-what-should-i-do-first"],["accordionOpen","what-are-the-top-five-everyday-use-cases-for-openclaw"],["accordionOpen","can-openclaw-help-with-lead-gen-outreach-ads-and-blogs-for-a-saas"],["accordionOpen","is-openclaw-owned-by-openai"],["accordionOpen","what-does-openclaw-send-to-the-foundation"],["accordionOpen","how-is-openclaw-funded-and-how-does-that-compare"],["accordionOpen","what-are-the-advantages-vs-claude-code-for-web-development"]]
    source_hash: a144b8a6aa627518f6fa599f049ff04c32132a95efcca0c7d707b8b6a8f38083
    source_path: help/faq/what-is-openclaw.md
    workflow: 17
---

## 什么是 OpenClaw？

<AccordionGroup>
  <Accordion title="用一段话介绍 OpenClaw？">
    OpenClaw 是一个运行在你自己的基础设施上的 AI 助手，可供个人使用，也可与团队共享。它会在你已经使用的消息平台上回复（Discord、Google Chat、iMessage、Mattermost、Signal、Slack、Telegram、WebChat、WhatsApp，以及 QQ Bot 等内置渠道插件），还支持语音，以及聊天、会话仪表板和 macOS 面板中的托管小组件。**网关**是持续运行的控制平面；助手才是产品。同一个网关既可以服务于个人的 WhatsApp，也可以扩展为支持[多用户会话](/zh-CN/concepts/multi-user)的共享工作区机器人。
  </Accordion>

  <Accordion title="我的团队可以共享一个 OpenClaw 吗？">
    可以。共享网关是一种受到全面支持的一等部署方式：会话会记录不可更改的创建者、可分配的所有者，以及向会话发送过提示的人员；控制界面会实时显示谁正在查看和输入；共享会话产生的提交还可以附带 `Co-authored-by` 尾注，注明参与引导的人员。[命名操作员角色](https://docs.openclaw.ai/gateway/operator-scopes#named-operator-roles)限定了每位团队成员可以执行的操作。

    需要遵守一个边界：一个网关就是一个信任域。请与彼此信任的人共享；互相敌对的用户需要使用独立的网关。参见[多人协作](/start/multiplayer)、[多用户模式](/zh-CN/concepts/multi-user)和[安全](/zh-CN/gateway/security)。

  </Accordion>

  <Accordion title="价值主张">
    OpenClaw 并非“只是 Claude 的封装”。它是一个**本地优先的控制平面**，在**你自己的硬件**上运行功能强大的助手，你可以通过已经使用的聊天应用访问它，并获得有状态会话、记忆和工具，而无须将工作流交给托管 SaaS。

    - **你的设备，你的数据**：在任何你想要的地方运行网关（Mac、Linux、VPS），并将工作区和会话历史保存在本地。
    - **真实渠道，而非网页沙箱**：Discord/iMessage/Signal/Slack/Telegram/WhatsApp 等，外加移动端语音和托管小组件。
    - **不绑定模型**：使用 Anthropic、MiniMax、OpenAI、OpenRouter 等，支持按智能体配置路由和故障转移。
    - **纯本地选项**：运行本地模型，让所有数据都能留在你的设备上。
    - **多智能体路由**：按渠道、账号或任务划分独立智能体，每个智能体都有自己的工作区和默认设置。
    - **开源且可自由修改**：查看、扩展并自行托管，不受供应商锁定。

    文档：[网关](/zh-CN/gateway)、[渠道](/zh-CN/channels)、[多智能体](/zh-CN/concepts/multi-agent)、[记忆](/zh-CN/concepts/memory)。

  </Accordion>

  <Accordion title="刚完成设置，应该先做什么？">
    适合入门的项目：搭建网站（WordPress、Shopify 或静态网站）；制作移动应用原型（大纲、界面、API 方案）；整理文件和文件夹；连接 Gmail，自动生成摘要或处理后续跟进。

    它可以处理大型任务，但将任务分成多个阶段，并通过子智能体并行处理，效果最好。

  </Accordion>

  <Accordion title="OpenClaw 最常见的五种日常用途是什么？">
    - **个人简报**：汇总收件箱、日历和你关注的新闻。
    - **研究与起草**：快速开展研究、生成摘要，并起草邮件或文档。
    - **提醒与跟进**：通过定时任务或心跳驱动提醒和检查清单。
    - **浏览器自动化**：填写表单、收集数据、重复执行网页任务。
    - **跨设备协作**：从手机发送任务，让网关在服务器上运行，然后在聊天中接收结果。

  </Accordion>

  <Accordion title="OpenClaw 能为 SaaS 的潜在客户开发、客户触达、广告和博客提供帮助吗？">
    可以，用于**研究、筛选和起草**：浏览网站、建立候选名单、汇总潜在客户信息，以及起草客户触达文案或广告文案。

    对于**客户触达或广告投放**，应保留人工参与环节。避免发送垃圾信息，遵守当地法律和平台政策，并在发送前审核所有内容。让 OpenClaw 起草，由你批准。

    文档：[安全](/zh-CN/gateway/security)。

  </Accordion>

  <Accordion title="OpenClaw 归 OpenAI 所有吗？">
    不是。OpenClaw 由 [OpenClaw 基金会](https://openclaw.org)管理，该基金会是一个独立的 501(c)(3) 组织。OpenAI 是多个捐赠方之一，OpenClaw 的创始人在那里工作。捐赠方不拥有、控制或指挥该项目。Codex 是多个[智能体运行框架](/zh-CN/concepts/agent-runtimes)插件之一，代码中没有优先对待任何实验室的模型。

  </Accordion>

  <Accordion title="OpenClaw 会向基金会发送什么？">
    默认情况下，OpenClaw 每天检查更新。基金会的更新服务会记录 OpenClaw 版本、操作系统、Node.js 版本、CPU 架构、请求来自网关还是 CLI，以及由 Cloudflare 推导的国家、地区、城市和时区。分析记录不包含原始 IP 地址。

    匿名功能统计需要主动启用。当接收端声明支持时，即使没有启用功能统计，也可以发送不含标识符的安装计数和更新结果。网关更新遥测不会发送提示、消息、模型名称、凭据、文件路径，或持久化的安装标识符或机器标识符。

    设置 `update.checkOnStart: false` 或 `OPENCLAW_NO_AUTO_UPDATE=1` 可停止网关更新遥测和自动更新。手动更新仍然可用。[ClawHub 和其他控制项](/gateway/telemetry#telemetry-controls)是独立的，你配置的模型提供商和聊天平台的流量也是如此。参见[OpenClaw 使用的所有数据都保存在本地吗？](/zh-CN/help/faq/where-things-live-on-disk#is-all-data-used-with-openclaw-saved-locally)。

  </Accordion>

  <Accordion title="OpenClaw 的资金从何而来，与其他项目相比有何不同？">
    基金会的资金来自捐赠，没有产品出售：没有付费套餐，没有托管服务，也没有代币。它不接受风险投资。一些其他自托管智能体由获得风险投资的公司开发，这些公司出售订阅服务，并通过智能体在设置过程中推介。这是激励机制的差异，并非对其工程水平的评价；参见[治理对比](/start/why-openclaw#governance)。

  </Accordion>

  <Accordion title="在 Web 开发方面，与 Claude Code 相比有什么优势？">
    OpenClaw 是一个**助手和协调层**，并非 IDE 的替代品。使用 Claude Code 或 Codex，可以在仓库中获得最快的直接编码迭代体验。使用 OpenClaw，则可以获得持久记忆、跨设备访问和工具编排能力。

    - 跨会话保留的持久记忆和工作区。
    - 多平台访问（Telegram、WhatsApp、TUI、WebChat）。
    - 工具编排（浏览器、文件、调度、钩子）。
    - 持续运行的网关（运行在 VPS 上，可从任何地方交互）。
    - 用于本地浏览器/屏幕/摄像头/命令执行的节点。

  </Accordion>
</AccordionGroup>
