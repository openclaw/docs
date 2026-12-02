---
read_when:
    - 你正在向传入消息开放 OpenClaw
    - 你正在评估插件、技能或自主性的风险
summary: 暴露风险、提示注入、第三方技能、配对以及应授予多大的自主权
title: 安全与访问控制
x-i18n:
    generated_at: "2026-11-29T07:49:33Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Security and access control"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","is-it-safe-to-expose-openclaw-to-inbound-dms"],["accordionOpen","is-prompt-injection-only-a-concern-for-public-bots"],["accordionOpen","is-openclaw-less-safe-because-it-uses-typescript-node-instead-of-rust-wasm"],["accordionOpen","i-saw-reports-about-exposed-openclaw-instances-what-should-i-check"],["accordionOpen","are-clawhub-skills-and-third-party-plugins-safe-to-install"],["accordionOpen","should-my-bot-have-its-own-email-github-account-or-phone-number"],["accordionOpen","can-i-give-it-autonomy-over-my-text-messages-and-is-that-safe"],["accordionOpen","can-i-use-cheaper-models-for-personal-assistant-tasks"],["accordionOpen","i-ran-start-in-telegram-but-did-not-get-a-pairing-code"],["accordionOpen","whatsapp-will-it-message-my-contacts-how-does-pairing-work"]]
    source_hash: e150435fd7cd5d4235d158b39192682e2bead482162cc1813db7f6a352224c5d
    source_path: help/faq/security-and-access-control.md
    workflow: 17
---

## 安全与访问控制

<AccordionGroup>
  <Accordion title="允许外部用户通过私信联系 OpenClaw 安全吗？">
    安全——在默认采用**配对**机制的渠道（大多数支持私信的渠道）中，陌生人发给机器人的私信绝不会传递给模型：

    - 采用默认的配对机制时，未知发送者会收到配对码，其消息不会被处理。使用 `openclaw pairing approve --channel <channel> [--account <id>] <code>` 批准配对。待处理请求上限为**每个渠道 3 个**；如果没有收到配对码，请检查 `openclaw pairing list --channel <channel> [--account <id>]`。
    - 向公众开放私信需要显式启用（`dmPolicy: "open"` 和允许列表 `"*"`）。

    少数工作区渠道采用不同的默认设置——例如，ClickClack 默认允许工作区成员访问。请查看你所用渠道的页面，并运行 `openclaw doctor`，确认私信策略符合预期。

  </Accordion>

  <Accordion title="只有公共机器人才需要担心提示词注入吗？">
    不是。提示词注入的关键在于**不可信内容**，而不仅仅是谁能向机器人发送私信。如果你的助手会读取外部内容（网页搜索/抓取结果、浏览器页面、电子邮件、文档、附件、粘贴的日志），这些内容就可能携带试图劫持模型的指令——即使你是唯一的发送者。

    启用工具时风险最大：模型可能受诱导而泄露上下文，或以你的名义调用工具。请限制错误的工具调用可能造成的损害：

    - 使用只读或禁用工具的“读取”智能体来总结不可信内容
    - 对于启用工具的智能体，保持 `web_search` / `web_fetch` / `browser` 关闭
    - 同样将解码后的文件/文档文本视为不可信内容：OpenResponses `input_file` 和媒体附件提取都会用明确的外部内容边界标记包裹提取出的文本，而不是直接传递原始文件文本
    - 使用沙箱和严格的工具允许列表

    详情：[安全](/zh-CN/gateway/security)。

  </Accordion>

  <Accordion title="OpenClaw 使用 TypeScript/Node 而不是 Rust/WASM，会因此更不安全吗？">
    语言和运行时很重要，但并不是个人智能体的主要风险。实际风险包括网关暴露、谁能向机器人发送消息、提示词注入、工具权限范围、凭据处理、浏览器访问权限、exec 访问权限，以及对第三方技能/插件的信任。

    Rust 和 WASM 可以为某些类别的代码提供更强的隔离，但无法解决提示词注入、允许列表配置不当、网关公开暴露、工具权限过大，或浏览器配置文件中已登录敏感账户等问题。应将以下措施作为主要防护手段：保持网关私有或启用身份验证，为私信/群组使用配对和允许列表，对处理不可信输入时使用的高风险工具予以禁用或放入沙箱，仅安装可信的插件和技能，并在配置变更后运行 `openclaw security audit --deep`。

    详情：[安全](/zh-CN/gateway/security)、[沙箱](/zh-CN/gateway/sandboxing)。

  </Accordion>

  <Accordion title="我看到关于 OpenClaw 实例暴露的报道。应该检查哪些内容？">
    ```bash
    openclaw security audit --deep
    openclaw gateway status
    ```

    更安全的基线配置：网关绑定到 `loopback`，或仅通过经过身份验证的私有访问方式提供服务（tailnet、SSH 隧道、令牌/密码身份验证，或正确配置的可信代理）；私信处于 `pairing` 或 `allowlist` 模式；群组访问仅限于你选择的聊天室（群组允许列表），对于成员范围较广或公开的群组，使用提及触发限制或发送者允许列表；对于读取不可信内容的智能体，禁用高风险工具（`exec`、`browser`、`gateway`、`cron`）或严格限制其权限范围；在工具执行需要更小的访问范围时启用沙箱。

    应优先修复以下问题：绑定到公网却未启用身份验证、开放私信/群组且启用了工具，以及浏览器控制功能暴露。详情：[openclaw security audit](/gateway/security/running-the-audit#openclaw-security-audit)。

  </Accordion>

  <Accordion title="安装 ClawHub 技能和第三方插件安全吗？">
    应将第三方技能和插件视为你选择信任的代码。ClawHub 技能页面会在安装前展示扫描状态，但扫描并不是完整的安全边界。OpenClaw 在安装或更新插件/技能时，不会运行内置的本地危险代码拦截机制；请使用由运维人员掌控的 `security.installPolicy` 来决定在本地允许、警告或拦截。

    更安全的做法：优先选择可信作者并固定版本，在启用前阅读技能/插件内容，严格限制插件/技能允许列表，在仅配备最少工具的沙箱中运行处理不可信输入的工作流，并避免给予第三方代码广泛的文件系统、exec、浏览器或密钥访问权限。

    详情：[技能](/zh-CN/tools/skills)、[插件](/zh-CN/tools/plugin)、[安全](/zh-CN/gateway/security)。

  </Accordion>

  <Accordion title="我的机器人应该拥有独立的电子邮箱、GitHub 账户或电话号码吗？">
    对于大多数配置，是的。使用独立的账户和电话号码隔离机器人，可以限制出错时造成的损害，也更容易在不影响个人账户的情况下轮换凭据或撤销访问权限。

    从小范围开始：仅授予对实际需要的工具和账户的访问权限，之后再按需扩展。

    文档：[安全](/zh-CN/gateway/security)、[配对](/zh-CN/channels/pairing)。

  </Accordion>

  <Accordion title="可以让它自主处理我的短信吗？这样安全吗？">
    我们**不**建议让它完全自主处理你的个人消息。最安全的做法：将私信保持在**配对模式**或严格的允许列表内；如果需要它代你发送消息，请使用**独立的号码或账户**；让它起草消息，由你**在发送前批准**。

    如需试验，请使用专用且隔离的账户。参见[安全](/zh-CN/gateway/security)。

  </Accordion>

  <Accordion title="可以使用更便宜的模型处理个人助理任务吗？">
    可以，**前提是**智能体仅用于聊天，且输入可信。较小的模型更容易遭受指令劫持，因此应避免将其用于启用了工具的智能体，或用于读取不可信内容。如果必须使用较小的模型，请严格限制工具权限，并在沙箱中运行。参见[安全](/zh-CN/gateway/security)。
  </Accordion>

  <Accordion title="我在 Telegram 中运行了 /start，但没有收到配对码">
    **只有**当未知发送者向机器人发送消息且启用了 `dmPolicy: "pairing"` 时，才会发送配对码；仅执行 `/start` 本身不会生成配对码。

    检查待处理请求：

    ```bash
    openclaw pairing list telegram
    ```

    如需立即访问，请将你的发送者 ID 加入允许列表，或为该账户设置 `dmPolicy: "open"`。

  </Accordion>

  <Accordion title="WhatsApp：它会给我的联系人发消息吗？配对如何运作？">
    不会。WhatsApp 的默认私信策略是**配对**。未知发送者只会收到配对码；其消息**不会被处理**。OpenClaw 只会回复收到的聊天消息，或执行你明确触发的发送操作。

    ```bash
    openclaw pairing approve whatsapp <code>
    openclaw pairing list whatsapp
    ```

    向导中的电话号码输入提示用于设置你的**允许列表/所有者**，以允许你自己发送的私信——该号码不会用于自动发送消息。使用个人 WhatsApp 号码时，请填写该号码并启用 `channels.whatsapp.selfChatMode`。

  </Accordion>
</AccordionGroup>
