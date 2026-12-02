---
read_when:
    - OpenClawのデータを探す、バックアップする、または移動する必要がある
    - エージェント指示ファイルの配置場所を決めている
summary: データの保存場所、AGENTS.mdとSOUL.mdの配置、バックアップ、アンインストール
title: ディスク上の保存場所
x-i18n:
    generated_at: "2026-11-29T18:44:39Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Where things live on disk"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","is-all-data-used-with-openclaw-saved-locally"],["accordionOpen","where-does-openclaw-store-its-data"],["accordionOpen","where-should-agents-md-soul-md-user-md-memory-md-live"],["accordionOpen","can-i-make-soul-md-bigger"],["accordionOpen","recommended-backup-strategy"],["accordionOpen","how-do-i-completely-uninstall-openclaw"],["accordionOpen","can-agents-work-outside-the-workspace"],["accordionOpen","remote-mode-where-is-the-session-store"]]
    source_hash: aadd91de8cbbba6319f4ce7058047f3d30586de92dd352b236b652e3caffdff5
    source_path: help/faq/where-things-live-on-disk.md
    workflow: 17
---

## ディスク上の保存場所

<AccordionGroup>
  <Accordion title="OpenClawで使用するデータはすべてローカルに保存されますか？">
    いいえ。**OpenClaw自体の状態はローカルに保存されます**が、**外部サービスには送信した内容が引き続き渡ります**。

    - **デフォルトでローカルに保存**: セッション、メモリファイル、設定、ワークスペースはGatewayホスト上にあります（`~/.openclaw`とワークスペースディレクトリ）。
    - **必要に応じてリモートに送信**: モデルプロバイダー（Anthropic/OpenAIなど）に送信するメッセージは各プロバイダーのAPIに渡り、チャットプラットフォーム（Slack/Telegram/WhatsAppなど）はメッセージデータを自社のサーバーに保存します。
    - **データの保存・送信範囲を制御可能**: ローカルモデルを使えばプロンプトは手元のマシンにとどまりますが、チャネルの通信は引き続きそのチャネルのサーバーを経由します。

    関連: [エージェントワークスペース](/ja-JP/concepts/agent-workspace)、[メモリ](/ja-JP/concepts/memory)。

  </Accordion>

  <Accordion title="OpenClawはデータをどこに保存しますか？">
    すべて`$OPENCLAW_STATE_DIR`の下に保存されます（デフォルト: `~/.openclaw`）。

    | パス                                                               | 用途                                                            |
    | ------------------------------------------------------------------ | ------------------------------------------------------------------ |
    | `$OPENCLAW_STATE_DIR/openclaw.json`                                 | メイン設定（JSON5）                                                 |
    | `$OPENCLAW_STATE_DIR/credentials/oauth.json`                        | `openclaw doctor --fix`への移行元となる従来のOAuthデータ           |
    | `$OPENCLAW_STATE_DIR/state/openclaw.sqlite`                         | 共有認証プロファイルを含む共有SQLite状態                 |
    | `$OPENCLAW_STATE_DIR/secrets.json`                                  | `file` SecretRefプロバイダー用の任意のファイルベースのシークレットペイロード   |
    | `$OPENCLAW_STATE_DIR/agents/<agentId>/agent/auth.json`              | `openclaw doctor --fix`への移行元となる従来の認証データ             |
    | `$OPENCLAW_STATE_DIR/credentials/`                                  | プロバイダーの状態（例: `whatsapp/<accountId>/creds.json`）      |
    | `$OPENCLAW_STATE_DIR/agents/`                                       | エージェントごとの状態（agentDirと従来のセッション成果物およびアーカイブされたセッション成果物）        |
    | `$OPENCLAW_STATE_DIR/agents/<agentId>/agent/openclaw-agent.sqlite`  | ローカル認証プロファイル、セッション、トランスクリプトを含むエージェントごとのSQLite状態 |
    | `$OPENCLAW_STATE_DIR/agents/<agentId>/sessions/`                    | 従来のセッションの移行元とアーカイブ・サポート用の成果物      |

    従来の単一エージェント用パス`~/.openclaw/agent/*`は、`openclaw doctor`によって移行されます。

    従来の`auth-profiles.json`ファイルは`openclaw doctor --fix`によってインポートされます。
    新しいログインではSQLiteに書き込まれます。エージェントローカルのプロファイルは、共有のリードスルー
    ベースより優先されます。古いインストールでは、doctorが再配置するまで、その共有ストアはメインエージェントのデータベース内に
    保持されます。[認証資格情報のセマンティクス](https://docs.openclaw.ai/auth-credential-semantics#agent-copy-portability)を参照してください。

    **ワークスペース**（AGENTS.md、メモリファイル、スキルなど）は別にあり、`agents.defaults.workspace`で設定します（デフォルト: `~/.openclaw/workspace`）。

  </Accordion>

  <Accordion title="AGENTS.md / SOUL.md / USER.md / MEMORY.mdはどこに置くべきですか？">
    これらは`~/.openclaw`ではなく、**エージェントワークスペース**に置きます。

    - **ワークスペース（エージェントごと）**: `AGENTS.md`、`SOUL.md`、`IDENTITY.md`、`USER.md`、`MEMORY.md`、`memory/YYYY-MM-DD.md`。ルート直下にある小文字の`memory.md`は、従来のデータを修復するための入力としてのみ使用されます。両方が存在する場合、`openclaw doctor --fix`でその内容を`MEMORY.md`にマージできます。
    - **状態ディレクトリ（`~/.openclaw`）**: 設定、チャネル・プロバイダーの状態、認証プロファイル、セッション、ログ、共有スキル（`~/.openclaw/skills`）。

    デフォルトのワークスペースは`~/.openclaw/workspace`で、設定を変更できます。

    ```json5
    {
      agents: { defaults: { workspace: "~/.openclaw/workspace" } },
    }
    ```

    再起動後にボットが「忘れる」場合は、Gatewayが起動のたびに同じワークスペースを使用していることを確認してください（リモートモードでは、手元のノートPCではなく、**ゲートウェイホストの**ワークスペースを使用します）。

    ヒント: 動作や好みを長期的に保持するには、チャット履歴に頼るのではなく、**AGENTS.mdまたはMEMORY.mdに書き込む**ようボットに依頼してください。

    [エージェントワークスペース](/ja-JP/concepts/agent-workspace)と[メモリ](/ja-JP/concepts/memory)を参照してください。

  </Accordion>

  <Accordion title="SOUL.mdを大きくできますか？">
    はい。`SOUL.md`は、エージェントのコンテキストに注入されるワークスペースのブートストラップファイルの1つです。ファイルごとの注入上限はデフォルトで`20000`文字、全ファイルを合わせたブートストラップの総文字数上限は`60000`文字です。

    共有のデフォルト値を変更します。

    ```json5
    {
      agents: {
        defaults: {
          bootstrapMaxChars: 50000,
          bootstrapTotalMaxChars: 300000,
        },
      },
    }
    ```

    または、`agents.entries.*.bootstrapMaxChars` / `bootstrapTotalMaxChars`で個別のエージェントの設定を上書きします。

    `/context`を使って元のサイズと注入されたサイズ、および切り詰めが発生したかを確認してください。`SOUL.md`は口調、姿勢、性格に絞り、運用ルールは`AGENTS.md`に、長期的に保持する事実はメモリに記載してください。

    [コンテキスト](/ja-JP/concepts/context)と[エージェント設定](/ja-JP/gateway/config-agents)を参照してください。

  </Accordion>

  <Accordion title="推奨されるバックアップ方法">
    **エージェントワークスペース**を**非公開**のgitリポジトリに置き、非公開の場所（たとえばGitHubの非公開リポジトリ）にバックアップしてください。これにより、メモリとAGENTS/SOUL/USERファイルを保存し、後からアシスタントの「思考」を復元できます。

    `~/.openclaw`の下にあるもの（資格情報、セッション、トークン、暗号化されたシークレットペイロード）は一切コミット**しないでください**。完全に復元できるようにするには、ワークスペースと状態ディレクトリを別々にバックアップしてください。

    ドキュメント: [エージェントワークスペース](/ja-JP/concepts/agent-workspace)。

  </Accordion>

  <Accordion title="OpenClawを完全にアンインストールするにはどうすればよいですか？">
    [アンインストール](/ja-JP/install/uninstall)を参照してください。
  </Accordion>

  <Accordion title="エージェントはワークスペース外で作業できますか？">
    はい。ワークスペースは**デフォルトの作業ディレクトリ**とメモリの基点であり、厳密なサンドボックスではありません。相対パスはワークスペース内で解決されます。サンドボックス化が有効でなければ、絶対パスでホスト上のほかの場所にもアクセスできます。分離するには、[`agents.defaults.sandbox`](/ja-JP/gateway/sandboxing)またはエージェントごとのサンドボックス設定を使用してください。リポジトリをデフォルトの作業ディレクトリにするには、そのエージェントの`workspace`をリポジトリのルートに設定してください。OpenClawリポジトリ自体は単なるソースコードなので、意図的にその中でエージェントを作業させたい場合を除き、ワークスペースは別にしてください。

    ```json5
    {
      agents: {
        defaults: {
          workspace: "~/path/to/my-repo",
        },
      },
    }
    ```

  </Accordion>

  <Accordion title="リモートモード: セッションストアはどこにありますか？">
    セッションの状態は**ゲートウェイホスト**が所有します。リモートモードで対象となるセッションストアは、手元のノートPCではなく、リモートマシン上にあります。[セッション管理](/ja-JP/concepts/session)を参照してください。
  </Accordion>
</AccordionGroup>
