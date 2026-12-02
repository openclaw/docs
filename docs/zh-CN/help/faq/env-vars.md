---
read_when:
    - 你正在通过环境变量或 .env 设置 API 密钥
    - 将网关作为服务启动后，你的环境变量消失了
summary: OpenClaw 如何加载环境变量，以及服务启动时为何会丢失这些变量
title: 环境变量与 .env 加载
x-i18n:
    generated_at: "2026-11-29T08:53:57Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Env vars and .env loading"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","how-does-openclaw-load-environment-variables"],["accordionOpen","i-started-the-gateway-via-the-service-and-my-env-vars-disappeared-what-now"],["accordionOpen","i-set-copilot-github-token-but-models-status-shows-shell-env-off-why"]]
    source_hash: 984beb8f8cdd805eb217ec82a4eb664f8a958f46a324ed76676ef26a87e993ba
    source_path: help/faq/env-vars.md
    workflow: 17
---

## 环境变量与 .env 加载

<AccordionGroup>
  <Accordion title="OpenClaw 如何加载环境变量？">
    OpenClaw 从父进程（shell、launchd/systemd、CI 等）读取环境变量，并额外加载：

    - 当前工作目录中的 `.env`。
    - 全局回退 `.env`，来源为 `~/.openclaw/.env`（`$OPENCLAW_STATE_DIR/.env`）。

    通常，这两个 `.env` 文件都不会覆盖已有的环境变量。对于由 OpenClaw 安装的 systemd 服务，全局 `.env` 只能替换 OpenClaw 记录为受其管理的服务值；由运维人员管理的服务值仍然优先。工作区 `.env` 中的提供商凭据和端点路由键属于例外：`GEMINI_API_KEY`、`XAI_API_KEY`、`MISTRAL_API_KEY` 等键，或任何以 `_ENDPOINT` 结尾的键（以及其他内置提供商的身份验证或端点环境变量），如果来自工作区 `.env`，都会被忽略，应将它们放在进程环境、`~/.openclaw/.env` 或配置中的 `env.vars` 中。

    配置中的内联环境变量仅在进程环境中缺少相应变量时生效：

    ```json5
    {
      env: {
        vars: {
          OPENROUTER_API_KEY: "sk-or-...",
          GROQ_API_KEY: "gsk-...",
        },
      },
    }
    ```

    完整的优先级和来源请参阅 [/environment](/zh-CN/help/environment)。

  </Accordion>

  <Accordion title="我通过服务启动了网关，但环境变量不见了。该怎么办？">
    有两种解决方法：

    1. 将缺失的键放入 `~/.openclaw/.env`，这样即使服务未继承你的 shell 环境，也能加载这些键。
    2. 启用 shell 导入（需主动启用的便捷功能）：
       ```json5
       {
         env: {
           shellEnv: {
             enabled: true,
             timeoutMs: 15000,
           },
         },
       }
       ```
       这会运行你的登录 shell，并且仅导入预期键中缺失的键（绝不覆盖已有值）。对应的环境变量：`OPENCLAW_LOAD_SHELL_ENV=1`、`OPENCLAW_SHELL_ENV_TIMEOUT_MS=15000`。

  </Accordion>

  <Accordion title='我设置了 COPILOT_GITHUB_TOKEN，但 models status 显示“Shell 环境：关闭。”。为什么？'>
    `openclaw models status` 会报告是否启用了 **shell 环境导入**。“Shell 环境：关闭”**并不**意味着你的环境变量缺失，只表示 OpenClaw 不会自动加载你的登录 shell。

    如果网关以服务形式运行（launchd/systemd），它不会继承你的 shell 环境。解决方法是将令牌放入 `~/.openclaw/.env`、启用 `env.shellEnv.enabled: true`，或将其添加到配置中的 `env`（仅在缺失时生效），然后重启网关并重新检查：

    ```bash
    openclaw models status
    ```

    只有存在显式的 `models.providers.github-copilot` 条目、已保存的 Copilot 身份验证配置文件或 `COPILOT_GITHUB_TOKEN` 时，Copilot 才会激活。通用的 `GH_TOKEN` 和 `GITHUB_TOKEN` 变量不会启用 Copilot，也不会为其进行身份验证。运行 `openclaw models auth login --provider github-copilot` 以登录。

    请参阅 [/concepts/model-providers](/zh-CN/concepts/model-providers) 和 [/environment](/zh-CN/help/environment)。

  </Accordion>
</AccordionGroup>
