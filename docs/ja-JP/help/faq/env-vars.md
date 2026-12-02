---
read_when:
    - envまたは.envでAPIキーを設定しています
    - ゲートウェイをサービスとして起動した後に環境変数が消えた
summary: OpenClawが環境変数を読み込む仕組みと、サービス起動時に環境変数が失われる理由
title: 環境変数と.envの読み込み
x-i18n:
    generated_at: "2026-11-29T17:03:57Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Env vars and .env loading"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","how-does-openclaw-load-environment-variables"],["accordionOpen","i-started-the-gateway-via-the-service-and-my-env-vars-disappeared-what-now"],["accordionOpen","i-set-copilot-github-token-but-models-status-shows-shell-env-off-why"]]
    source_hash: 984beb8f8cdd805eb217ec82a4eb664f8a958f46a324ed76676ef26a87e993ba
    source_path: help/faq/env-vars.md
    workflow: 17
---

## 環境変数と .env の読み込み

<AccordionGroup>
  <Accordion title="OpenClaw は環境変数をどのように読み込みますか？">
    OpenClaw は親プロセス（シェル、launchd/systemd、CI など）から環境変数を読み取り、さらに次を読み込みます。

    - 現在の作業ディレクトリにある `.env`。
    - `~/.openclaw/.env`（`$OPENCLAW_STATE_DIR/.env`）にあるグローバルなフォールバック用の `.env`。

    通常、どちらの `.env` ファイルも既存の環境変数を上書きしません。OpenClaw がインストールした systemd サービスでは、グローバルの `.env` で上書きできるのは、OpenClaw が管理対象として記録したサービスの値だけです。運用者が管理するサービスの値が引き続き優先されます。プロバイダーの認証情報とエンドポイントルーティングのキーは、ワークスペースの `.env` における例外です。`GEMINI_API_KEY`、`XAI_API_KEY`、`MISTRAL_API_KEY` などのキーや、`_ENDPOINT` で終わるすべてのキー（およびその他の組み込みプロバイダーの認証用またはエンドポイント用の環境変数）は、ワークスペースの `.env` からは読み込まれず、プロセス環境、`~/.openclaw/.env`、または設定の `env.vars` に配置する必要があります。

    設定内のインライン環境変数は、プロセス環境に存在しない場合にのみ適用されます。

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

    優先順位と読み込み元の詳細は、[/environment](/ja-JP/help/environment) を参照してください。

  </Accordion>

  <Accordion title="サービス経由でゲートウェイを起動したら、環境変数がなくなりました。どうすればよいですか？">
    2 つの解決方法があります。

    1. 不足しているキーを `~/.openclaw/.env` に配置し、サービスがシェル環境を継承しない場合でも読み込まれるようにします。
    2. シェルからのインポートを有効にします（明示的に有効化する便利機能）。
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
       これによりログインシェルが実行され、想定されるキーのうち不足しているものだけがインポートされます（上書きは一切行いません）。対応する環境変数は `OPENCLAW_LOAD_SHELL_ENV=1`、`OPENCLAW_SHELL_ENV_TIMEOUT_MS=15000` です。

  </Accordion>

  <Accordion title='COPILOT_GITHUB_TOKEN を設定しましたが、models status に「シェル環境変数: オフ」と表示されます。なぜですか？'>
    `openclaw models status` は、**シェル環境変数のインポート**が有効かどうかを表示します。「シェル環境変数: オフ」は、環境変数が存在しないという意味では**ありません**。OpenClaw がログインシェルを自動的に読み込まないことを意味するだけです。

    ゲートウェイがサービス（launchd/systemd）として動作している場合、シェル環境は継承されません。トークンを `~/.openclaw/.env` に配置するか、`env.shellEnv.enabled: true` を有効にするか、設定の `env` に追加して（存在しない場合にのみ適用）、ゲートウェイを再起動し、再確認してください。

    ```bash
    openclaw models status
    ```

    Copilot が有効になるのは、明示的な `models.providers.github-copilot` エントリ、保存済みの Copilot 認証プロファイル、または `COPILOT_GITHUB_TOKEN` がある場合だけです。汎用の `GH_TOKEN` 変数と `GITHUB_TOKEN` 変数では、Copilot の有効化や認証は行われません。サインインするには `openclaw models auth login --provider github-copilot` を実行してください。

    [/concepts/model-providers](/ja-JP/concepts/model-providers) と [/environment](/ja-JP/help/environment) を参照してください。

  </Accordion>
</AccordionGroup>
