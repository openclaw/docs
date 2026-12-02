---
read_when:
    - サンドボックスを有効にするか、制限を緩和しようとしている
    - メモリが期待どおりに永続化されない
summary: サンドボックスモード、ホストフォルダーのバインド、エージェントメモリが永続化される仕組み
title: サンドボックス化とメモリ
x-i18n:
    generated_at: "2026-11-29T15:38:26Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Sandboxing and memory"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","is-there-a-dedicated-sandboxing-doc"],["accordionOpen","docker-feels-limited-how-do-i-enable-full-features"],["accordionOpen","can-i-keep-dms-personal-but-make-groups-public-sandboxed-with-one-agent"],["accordionOpen","how-do-i-bind-a-host-folder-into-the-sandbox"],["accordionOpen","how-does-memory-work"],["accordionOpen","memory-keeps-forgetting-things-how-do-i-make-it-stick"],["accordionOpen","does-memory-persist-forever-what-are-the-limits"],["accordionOpen","does-semantic-memory-search-require-an-openai-api-key"]]
    source_hash: 3ccccddbdc6ebb54cbb4ddb8ca8b5dcfd9d31ff46cbfe089eca320950b2b5b4f
    source_path: help/faq/sandboxing-and-memory.md
    workflow: 17
---

## サンドボックスとメモリ

<AccordionGroup>
  <Accordion title="サンドボックス専用のドキュメントはありますか？">
    はい。[サンドボックス](/ja-JP/gateway/sandboxing)を参照してください。Docker 固有のセットアップ（Docker 内でのゲートウェイ全体の実行やサンドボックスイメージ）については、[Docker](/ja-JP/install/docker)を参照してください。
  </Accordion>

  <Accordion title="Docker では機能が限られているように感じます。すべての機能を有効にするにはどうすればよいですか？">
    デフォルトのイメージはセキュリティを最優先に設計され、`node` ユーザーとして実行されるため、システムパッケージ、Homebrew、同梱ブラウザーは含まれていません。より充実した環境を構築するには、次のように設定します。

    - `OPENCLAW_HOME_VOLUME` を使用して `/home/node` を永続化し、キャッシュが保持されるようにします。
    - `OPENCLAW_IMAGE_APT_PACKAGES` を使用して、システム依存関係をイメージに組み込みます。
    - `OPENCLAW_INSTALL_BROWSER=1` を使用して、Playwright Chromium とそのシステム依存関係をイメージに組み込みます。

    ドキュメント: [Docker](/ja-JP/install/docker)、[ブラウザー](/ja-JP/tools/browser)。

  </Accordion>

  <Accordion title="1 つのエージェントで、DM は個人用のまま、グループは公開用としてサンドボックスで実行できますか？">
    はい。非公開のやり取りが **DM**、公開のやり取りが**グループ**であれば可能です。`agents.defaults.sandbox.mode: "non-main"` を設定すると、グループやチャンネルのセッション（メイン以外のキー）は設定されたサンドボックスバックエンドで実行され、メインの DM セッションは引き続きホスト上で実行されます。Docker には `backend: "docker"`、Podman には `backend: "podman"` を選択します。`tools.sandbox.tools` を使用して、サンドボックス内のセッションで利用できるツールを制限します。

    セットアップ手順: [グループ: 個人用 DM + 公開グループ](/ja-JP/channels/groups#pattern-personal-dms-public-groups-single-agent)。設定キーのリファレンス: [ゲートウェイ設定](https://docs.openclaw.ai/gateway/config-agents/sandbox#agentsdefaultssandbox)。

  </Accordion>

  <Accordion title="ホストのフォルダーをサンドボックスにバインドするにはどうすればよいですか？">
    `agents.defaults.sandbox.docker.binds` を `["host:container:mode"]`（例: `"/home/user/src:/src:ro"`）に設定します。グローバルのバインドとエージェントごとのバインドはマージされます。`scope: "shared"` の場合、エージェントごとのバインドは無視されます。機密性の高いものには `:ro` を使用してください。バインドはサンドボックスのファイルシステムの境界を迂回します。

    OpenClaw は、正規化されたパスと、既存の最も深い祖先を通じて解決した実際のパスの両方に対してバインド元を検証します。そのため、パスの最後の要素がまだ存在しない場合でも、親のシンボリックリンクを利用した境界の逸脱は拒否されます。

    [サンドボックス](https://docs.openclaw.ai/gateway/sandboxing#multiple-folders-for-one-agent)および[サンドボックス・ツールポリシー・昇格権限の違い](https://docs.openclaw.ai/gateway/sandbox-vs-tool-policy-vs-elevated#bind-mounts-security-quick-check)を参照してください。

  </Accordion>

  <Accordion title="メモリはどのように機能しますか？">
    OpenClaw のメモリは、エージェントのワークスペースにある Markdown ファイルです。日々のノートは `memory/YYYY-MM-DD.md` に、整理された長期ノートは `MEMORY.md` に保存されます（メインセッションと非公開セッションのみ）。

    OpenClaw は、コンパクションによって会話が要約される前に、通知を表示せずに**コンパクション前のメモリフラッシュ**も実行し、長期的に残すノートを先に書き込むようモデルに促します。これはワークスペースが書き込み可能な場合にのみ実行されます（読み取り専用のサンドボックスではスキップされます）。無効にするには `agents.defaults.compaction.memoryFlush.enabled: false` を使用します。[メモリ](/ja-JP/concepts/memory)を参照してください。

  </Accordion>

  <Accordion title="メモリが何度も情報を忘れてしまいます。定着させるにはどうすればよいですか？">
    ボットに**その事実をメモリに書き込む**よう依頼してください。長期ノートは `MEMORY.md` に、短期的なコンテキストは `memory/YYYY-MM-DD.md` に保存します。通常は、記憶を保存するようモデルに促すことで解決します。それでも忘れる場合は、ゲートウェイが実行のたびに同じワークスペースを使用していることを確認してください。

    ドキュメント: [メモリ](/ja-JP/concepts/memory)、[エージェントのワークスペース](/ja-JP/concepts/agent-workspace)。

  </Accordion>

  <Accordion title="メモリは永久に保持されますか？制限はありますか？">
    メモリファイルはディスク上に保存され、削除されるまで保持されます。制限となるのはモデルではなくストレージ容量です。**セッションのコンテキスト**は引き続きモデルのコンテキストウィンドウによって制限されるため、長い会話はコンパクションや切り詰めの対象になることがあります。そのため、関連する部分だけをコンテキストに戻すメモリ検索が用意されています。

    ドキュメント: [メモリ](/ja-JP/concepts/memory)、[コンテキスト](/ja-JP/concepts/context)。

  </Accordion>

  <Accordion title="メモリのセマンティック検索には OpenAI API キーが必要ですか？">
    いいえ。デフォルトのプロバイダーである **OpenAI 埋め込み**では、アカウントに埋め込みへのアクセス権がある場合は保存済みの Codex OAuth プロファイルを使用でき、API キー（`OPENAI_API_KEY` または `models.providers.openai.apiKey`）も使用できます。別途付与される Sign in with ChatGPT のトークン共有権限では、埋め込みの使用は認可されません。`openclaw memory status --deep` を実行して、設定済みのアカウントを確認してください。

    ローカルで実行するには、`memory.search.provider: "local"`（GGUF/llama.cpp）を設定します。ほかにサポートされているプロバイダーは、Bedrock、DeepInfra、Gemini（`GEMINI_API_KEY` または `memory.search.remote.apiKey`）、GitHub Copilot、LM Studio、Mistral、Ollama、OpenAI 互換、Voyage です。セットアップの詳細は、[メモリ](/ja-JP/concepts/memory)および[メモリ検索](/ja-JP/concepts/memory-search)を参照してください。

  </Accordion>
</AccordionGroup>
