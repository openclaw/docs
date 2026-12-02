---
read_when:
    - 你正在启用沙箱或放宽沙箱限制
    - 记忆未按预期持久保存
summary: 沙箱模式、主机文件夹绑定挂载及智能体记忆的持久化方式
title: 沙箱隔离与记忆
x-i18n:
    generated_at: "2026-11-29T06:47:34Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Sandboxing and memory"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","is-there-a-dedicated-sandboxing-doc"],["accordionOpen","docker-feels-limited-how-do-i-enable-full-features"],["accordionOpen","can-i-keep-dms-personal-but-make-groups-public-sandboxed-with-one-agent"],["accordionOpen","how-do-i-bind-a-host-folder-into-the-sandbox"],["accordionOpen","how-does-memory-work"],["accordionOpen","memory-keeps-forgetting-things-how-do-i-make-it-stick"],["accordionOpen","does-memory-persist-forever-what-are-the-limits"],["accordionOpen","does-semantic-memory-search-require-an-openai-api-key"]]
    source_hash: 3ccccddbdc6ebb54cbb4ddb8ca8b5dcfd9d31ff46cbfe089eca320950b2b5b4f
    source_path: help/faq/sandboxing-and-memory.md
    workflow: 17
---

## 沙箱与记忆

<AccordionGroup>
  <Accordion title="有专门的沙箱文档吗？">
    有：[沙箱](/zh-CN/gateway/sandboxing)。有关 Docker 专用设置（在 Docker 中运行完整网关或使用沙箱镜像），请参阅 [Docker](/zh-CN/install/docker)。
  </Accordion>

  <Accordion title="Docker 的功能似乎有限，如何启用完整功能？">
    默认镜像优先考虑安全性，以 `node` 用户身份运行，因此不包含系统软件包、Homebrew 和内置浏览器。如需更完整的配置：

    - 使用 `OPENCLAW_HOME_VOLUME` 持久化 `/home/node`，以保留缓存。
    - 使用 `OPENCLAW_IMAGE_APT_PACKAGES` 将系统依赖构建到镜像中。
    - 使用 `OPENCLAW_INSTALL_BROWSER=1` 将 Playwright Chromium 及其系统依赖构建到镜像中。

    文档：[Docker](/zh-CN/install/docker)、[浏览器](/zh-CN/tools/browser)。

  </Accordion>

  <Accordion title="能否用一个智能体保持私信私密，同时让群组公开并在沙箱中运行？">
    可以，前提是私密流量来自**私信**，公开流量来自**群组**。设置 `agents.defaults.sandbox.mode: "non-main"`，使群组/频道会话（非主会话键）在配置的沙箱后端中运行，而主私信会话仍在宿主机上运行。使用 Docker 时选择 `backend: "docker"`，使用 Podman 时选择 `backend: "podman"`。通过 `tools.sandbox.tools` 限制沙箱会话中可用的工具。

    设置指南：[群组：私人私信 + 公开群组](/zh-CN/channels/groups#pattern-personal-dms-public-groups-single-agent)。配置键参考：[网关配置](https://docs.openclaw.ai/gateway/config-agents/sandbox#agentsdefaultssandbox)。

  </Accordion>

  <Accordion title="如何将宿主机文件夹绑定挂载到沙箱中？">
    将 `agents.defaults.sandbox.docker.binds` 设置为 `["host:container:mode"]`（例如 `"/home/user/src:/src:ro"`）。全局绑定挂载与各智能体的绑定挂载会合并；当 `scope: "shared"` 时，各智能体的绑定挂载会被忽略。对于任何敏感内容，请使用 `:ro`；绑定挂载会绕过沙箱的文件系统隔离边界。

    OpenClaw 会同时根据规范化路径和通过最深层现有祖先目录解析出的真实路径来验证绑定挂载源，因此，即使路径的最后一段尚不存在，通过符号链接父目录逃逸的路径也会被拒绝。

    请参阅[沙箱](https://docs.openclaw.ai/gateway/sandboxing#multiple-folders-for-one-agent)和[沙箱、工具策略与提权](https://docs.openclaw.ai/gateway/sandbox-vs-tool-policy-vs-elevated#bind-mounts-security-quick-check)。

  </Accordion>

  <Accordion title="记忆如何工作？">
    OpenClaw 的记忆是智能体工作区中的 Markdown 文件：每日笔记存放在 `memory/YYYY-MM-DD.md` 中，经过整理的长期笔记存放在 `MEMORY.md` 中（仅限主会话/私密会话）。

    OpenClaw 还会在压缩操作总结对话之前，静默执行一次**压缩前记忆写入**，提醒模型先写下需要长期保留的笔记。此操作仅在工作区可写时运行（只读沙箱会跳过）；可通过 `agents.defaults.compaction.memoryFlush.enabled: false` 禁用。请参阅[记忆](/zh-CN/concepts/memory)。

  </Accordion>

  <Accordion title="记忆总是遗忘内容，如何让它记住？">
    要求机器人**将事实写入记忆**：长期笔记写入 `MEMORY.md`，短期上下文写入 `memory/YYYY-MM-DD.md`。提醒模型保存记忆通常就能解决问题。如果它仍然遗忘，请确认网关每次运行时都使用同一个工作区。

    文档：[记忆](/zh-CN/concepts/memory)、[智能体工作区](/zh-CN/concepts/agent-workspace)。

  </Accordion>

  <Accordion title="记忆会永久保留吗？有哪些限制？">
    记忆文件存储在磁盘上，在删除之前会一直保留；限制取决于你的存储空间，而非模型。**会话上下文**仍受模型上下文窗口的限制，因此长对话可能会被压缩或截断——这正是记忆搜索存在的原因，它只将相关部分重新引入上下文。

    文档：[记忆](/zh-CN/concepts/memory)、[上下文](/zh-CN/concepts/context)。

  </Accordion>

  <Accordion title="语义记忆搜索需要 OpenAI API 密钥吗？">
    不需要。默认提供商 **OpenAI 嵌入**可以在账户拥有嵌入访问权限时使用已保存的 Codex OAuth 配置，也可以使用 API 密钥（`OPENAI_API_KEY` 或 `models.providers.openai.apiKey`）。单独的 Sign in with ChatGPT 令牌共享授权不授予嵌入访问权限。运行 `openclaw memory status --deep` 检查你配置的账户。

    若要保持本地运行，请设置 `memory.search.provider: "local"`（GGUF/llama.cpp）。其他受支持的提供商包括：Bedrock、DeepInfra、Gemini（`GEMINI_API_KEY` 或 `memory.search.remote.apiKey`）、GitHub Copilot、LM Studio、Mistral、Ollama、兼容 OpenAI 的提供商以及 Voyage。有关设置详情，请参阅[记忆](/zh-CN/concepts/memory)和[记忆搜索](/zh-CN/concepts/memory-search)。

  </Accordion>
</AccordionGroup>
