---
read_when:
    - 初めて設定を編集する場合
    - ウェブ検索、ブラウザ操作、または設定の復旧が必要です
summary: 設定の形式と場所、再起動、ウェブ検索、config.applyの復旧、ブラウザー制御
title: 設定の基本
x-i18n:
    generated_at: "2026-11-29T17:03:39Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Config basics"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","what-format-is-the-config-where-is-it"],["accordionOpen","i-set-gateway-bind-lan-or-tailnet-and-now-nothing-listens-the-ui-says-unauthorized"],["accordionOpen","why-do-i-need-a-token-on-localhost-now"],["accordionOpen","do-i-have-to-restart-after-changing-config"],["accordionOpen","how-do-i-enable-web-search-and-web-fetch"],["accordionOpen","config-apply-wiped-my-config-how-do-i-recover-and-avoid-this"],["accordionOpen","how-do-i-run-a-central-gateway-with-specialized-workers-across-devices"],["accordionOpen","can-the-openclaw-browser-run-headless"],["accordionOpen","how-do-i-use-brave-for-browser-control"]]
    source_hash: 0e6e60fa8e3b972b1773228cf17c792bdd5f5318a689524cc4d79086dc982006
    source_path: help/faq/config-basics.md
    workflow: 17
---

## 設定の基本

<AccordionGroup>
  <Accordion title="設定の形式と保存場所は？">
    OpenClawは、`$OPENCLAW_CONFIG_PATH`（デフォルト: `~/.openclaw/openclaw.json`）から任意の**JSON5**設定を読み込みます。ファイルが存在しない場合は、デフォルトのワークスペースを`~/.openclaw/workspace`とするなど、比較的安全なデフォルト設定を使用します。
  </Accordion>

  <Accordion title='gateway.bind: "lan"（または"tailnet"）を設定したら、何も待ち受けなくなった／UIに認証されていないと表示される'>
    ループバック以外へのバインドには、**有効なゲートウェイ認証経路が必要です**。共有シークレット認証（トークンまたはパスワード）、または正しく設定されたID認識型リバースプロキシの背後で`gateway.auth.mode: "trusted-proxy"`を使用します。

    ```json5
    {
      gateway: {
        bind: "lan",
        auth: {
          mode: "token",
          token: "replace-me",
        },
      },
    }
    ```

    - `gateway.remote.token` / `.password`だけでは、ローカルゲートウェイ認証は有効に**なりません**。ローカルの呼び出し経路で`gateway.remote.*`をフォールバックとして使用できるのは、`gateway.auth.*`が未設定の場合のみです。
    - パスワード認証では、`gateway.auth.mode: "password"`に加えて`gateway.auth.password`（または`OPENCLAW_GATEWAY_PASSWORD`）を設定します。
    - `gateway.auth.token` / `.password`がSecretRefで明示的に設定されていて解決できない場合、リモートの認証情報にフォールバックせず、認証を停止します。
    - 共有シークレットを使用するコントロールUI構成では、`connect.params.auth.token`または`connect.params.auth.password`（アプリ／UI設定に保存）を通じて認証します。Tailscale Serveや`trusted-proxy`などのID情報を伴うモードでは、代わりにリクエストヘッダーを使用します。URLに共有シークレットを含めないでください。
    - `gateway.auth.mode: "trusted-proxy"`では、同一ホスト上のループバックリバースプロキシに、明示的な`gateway.auth.trustedProxy.allowLoopback = true`と、`gateway.trustedProxies`内のループバックエントリが必要です。

  </Accordion>

  <Accordion title="localhostでもトークンが必要になったのはなぜ？">
    OpenClawは、ループバックを含め、デフォルトでゲートウェイ認証を必須にしています。認証経路が明示的に設定されていない場合、起動時にトークンモードが選択され、その起動の実行時のみ有効なトークンが生成されるため、ローカルのWSクライアントも認証する必要があります。これにより、ほかのローカルプロセスがゲートウェイを呼び出すことを防ぎます。

    ループバックで新規起動する際、ゲートウェイは`/readyz`より前に、同一ユーザーのCLI用の標準デバイス認証情報を準備します。そのため、通常の`openclaw` CLI呼び出しは、生成されたトークンを永続保存せずに認証できます。ほかのクライアントには、引き続き明示的な共有シークレットまたは承認済みのデバイスペアリングが必要です。

    クライアントが再起動後も同じシークレットを必要とする場合は、`gateway.auth.token`、`gateway.auth.password`、`OPENCLAW_GATEWAY_TOKEN`、または`OPENCLAW_GATEWAY_PASSWORD`を明示的に設定します。パスワードモードや、ID認識型リバースプロキシ向けの`trusted-proxy`も選択できます。認証なしのループバックにするには、`gateway.auth.mode: "none"`を明示的に設定します。`openclaw doctor --generate-gateway-token`はいつでもトークンを生成できます。

  </Accordion>

  <Accordion title="設定を変更したら再起動が必要？">
    ゲートウェイは設定を監視し、ホットリロードをサポートしています。`gateway.reload.mode: "hybrid"`（デフォルト）は、安全な変更を実行中に適用し、重要な変更では再起動します。`off`は設定のリロードを無効にします。以前の`hot`モードと`restart`モードは廃止されました。`tools.*`、`agents.*`ポリシー、`session.*`、`messages.*`への変更の大半は、リロード操作を一切行わずに即座に適用されます。`gateway.*`のバインド／ポート変更には再起動が必要です。
  </Accordion>

  <Accordion title="ウェブ検索（およびウェブ取得）を有効にするには？">
    `web_fetch`はAPIキーなしで動作します。`web_search`は、選択したプロバイダーによって異なります。

    | プロバイダー | キー不要 | 環境変数 |
    | --- | --- | --- |
    | Brave | いいえ | `BRAVE_API_KEY` |
    | DuckDuckGo | はい（非公式のHTMLベース） | - |
    | Exa | いいえ | `EXA_API_KEY` |
    | Firecrawl | いいえ | `FIRECRAWL_API_KEY` |
    | Gemini | いいえ | `GEMINI_API_KEY` |
    | Grok | いいえ（xAI OAuthまたはキー） | `XAI_API_KEY` |
    | Kimi | いいえ | `KIMI_API_KEY`または`MOONSHOT_API_KEY` |
    | MiniMax Search | いいえ | `MINIMAX_CODE_PLAN_KEY`、`MINIMAX_CODING_API_KEY`、または`MINIMAX_API_KEY` |
    | Ollama Web Search | ローカル: はい（`ollama signin`が必要）、ホスト型: いいえ | ホスト型: `OLLAMA_API_KEY` |
    | Perplexity | いいえ | `PERPLEXITY_API_KEY`または`OPENROUTER_API_KEY` |
    | SearXNG | はい（セルフホスト） | `SEARXNG_BASE_URL` |
    | Tavily | いいえ | `TAVILY_API_KEY` |

    Grokは、モデル認証のxAI OAuth（`openclaw onboard --auth-choice xai-oauth`）を再利用することもできます。

    **推奨**: `openclaw configure --section web`を実行し、プロバイダーを選択します。

    ```json5
    {
      plugins: {
        entries: {
          brave: {
            config: {
              webSearch: {
                apiKey: "BRAVE_API_KEY_HERE",
              },
            },
          },
        },
      },
      tools: {
        web: {
          search: {
            enabled: true,
            provider: "brave",
            maxResults: 5,
          },
          fetch: {
            enabled: true,
            provider: "firecrawl", // optional; omit for auto-detect
          },
        },
      },
    }
    ```

    プロバイダー固有のウェブ検索設定は、`plugins.entries.<plugin>.config.webSearch.*`配下にあります。従来の`tools.web.search.*`プロバイダーパスは互換性のために引き続き読み込まれますが、新しい設定では使用しないでください。Firecrawlのウェブ取得フォールバック設定は、`plugins.entries.firecrawl.config.webFetch.*`配下にあります。

    - 許可リスト: `web_search`/`web_fetch`/`x_search`を追加するか、3つすべてを対象とする`group:web`を追加します。
    - `web_fetch`はデフォルトで有効です。
    - `tools.web.fetch.provider`を省略した場合、OpenClawは利用可能な認証情報から、最初に利用準備が整っている取得フォールバックプロバイダーを自動検出します。公式のFirecrawlプラグインがこのフォールバックを提供します。
    - デーモンは、`~/.openclaw/.env`（またはサービスの環境）から環境変数を読み込みます。

    ドキュメント: [ウェブツール](/ja-JP/tools/web)。

  </Accordion>

  <Accordion title="config.applyで設定が消えてしまった。復旧方法と防止方法は？">
    `config.apply`は**設定全体**を置き換えます。一部だけのオブジェクトを指定すると、それ以外はすべて削除されます。

    現在のOpenClawは、ほとんどの意図しない上書きを防ぎます。

    - OpenClawが管理する設定の書き込みでは、書き込む前に変更後の設定全体を検証します。
    - OpenClawが管理する書き込みが無効または破壊的な場合、その書き込みは拒否され、`openclaw.json.rejected.*`として保存されます。
    - 対象となる単一ファイルの設定では、移行結果全体が検証に合格する場合、起動時に固定ルールを使って従来のキーを移行できます。この際、以前の設定は`.bak`リングに保持されます。それ以外の無効な編集は起動を停止させます。ホットリロードは、`openclaw.json`を書き換えずに無効な編集をスキップします。
    - `openclaw doctor --fix`は、その起動時の移行を超える修復を担当し、最後に正常だった設定を復元できます。また、拒否されたファイルを`openclaw.json.clobbered.*`として保存します。

    復旧方法:

    - `openclaw logs --follow`で、`Invalid config at`、`Config write rejected:`、または`config reload skipped (invalid config)`を確認します。
    - 有効な設定と同じ場所にある、最新の`openclaw.json.clobbered.*`または`openclaw.json.rejected.*`を調べます。
    - `openclaw config validate`と`openclaw doctor --fix`を実行します。
    - `openclaw config set`または`config.patch`で、必要なキーだけをコピーして戻します。
    - 最後に正常だった設定も拒否されたペイロードもない場合: バックアップから復元するか、`openclaw doctor`を再実行してチャンネル／モデルを再設定します。
    - 予期しない消失の場合: 最後に把握している設定またはバックアップを添えて、バグを報告してください。ローカルのコーディングエージェントは、多くの場合、ログや履歴から動作する設定を再構築できます。

    防止方法: 小さな変更には`openclaw config set`、対話的な編集には`openclaw configure`、不慣れなパスの調査には`config.schema.lookup`（浅い階層のスキーマノードと直下の子要素の概要を返します）、RPCによる部分編集には`config.patch`を使用します。`config.apply`は設定全体を置き換える場合に限って使用してください。エージェント向けの`gateway`ランタイムツールは、従来の`tools.bash.*`エイリアス経由でも、`tools.exec.ask` / `tools.exec.security`の書き換えを拒否します。

    ドキュメント: [設定](/ja-JP/cli/config)、[設定の構成](/ja-JP/cli/configure)、[ゲートウェイのトラブルシューティング](https://docs.openclaw.ai/gateway/troubleshooting#gateway-rejected-invalid-config)、[診断ツール](/ja-JP/gateway/doctor)。

  </Accordion>

  <Accordion title="複数のデバイスに専門ワーカーを配置して、中央のゲートウェイを運用するには？">
    一般的な構成は、**1つのゲートウェイ**（たとえばRaspberry Pi）に、**ノード**と**エージェント**を組み合わせたものです。

    - **ゲートウェイ（中央）**: チャンネル（Signal/WhatsApp）、ルーティング、セッションを管理します。
    - **ノード（デバイス）**: Mac/iOS/Androidが周辺機器として接続し、`system.run`や`camera`などのローカルツールを公開します。Macは、ホストされたウィジェットをネイティブパネルに表示することもできます。
    - **エージェント（ワーカー）**: 特定の役割（たとえば運用と個人データ）ごとに分かれた思考主体／ワークスペースです。
    - **サブエージェント**: 並列処理のために、メインエージェントからバックグラウンド作業を起動します。
    - **TUI**: ゲートウェイに接続し、エージェント／セッションを切り替えます。

    ドキュメント: [ノード](/ja-JP/nodes)、[リモートアクセス](/ja-JP/gateway/remote)、[マルチエージェントルーティング](/ja-JP/concepts/multi-agent)、[サブエージェント](/ja-JP/tools/subagents)、[TUI](/ja-JP/web/tui)。

  </Accordion>

  <Accordion title="OpenClawのブラウザーはヘッドレスで実行できる？">
    はい:

    ```json5
    {
      browser: { headless: true },
      agents: {
        defaults: {
          sandbox: { browser: { headless: true } },
        },
      },
    }
    ```

    デフォルトは`false`（ウィンドウ表示あり）です。一部のサイトでは、ヘッドレスのほうがボット対策のチェックが作動しやすくなります（X/Twitterはヘッドレスセッションをよくブロックします）。同じChromiumエンジンを使用し、ほとんどの自動化に対応します。主な違いは、ブラウザーウィンドウが表示されないことです（視覚的な確認にはスクリーンショットを使用します）。[ブラウザー](/ja-JP/tools/browser)を参照してください。

  </Accordion>

  <Accordion title="ブラウザー制御にBraveを使用するには？">
    `browser.executablePath`をBraveのバイナリ（または任意のChromiumベースのブラウザー）に設定し、ゲートウェイを再起動します。[ブラウザー](/tools/browser/configuration#use-brave-or-another-chromium-based-browser)を参照してください。
  </Accordion>
</AccordionGroup>
