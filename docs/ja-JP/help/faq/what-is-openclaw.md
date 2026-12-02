---
read_when:
    - OpenClawを評価している、または誰かに説明している
    - 所有権、資金調達、または比較に関する回答を求めている
summary: OpenClawとは何か、誰を対象としているか、どのように資金を調達しているか、他と比べてどうか
title: OpenClawとは？
x-i18n:
    generated_at: "2026-11-29T17:09:31Z"
    postprocess_version: locale-links-v2
    source_headings: ["## What is OpenClaw?"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","what-is-openclaw-in-one-paragraph"],["accordionOpen","can-my-team-share-one-openclaw"],["accordionOpen","value-proposition"],["accordionOpen","i-just-set-it-up-what-should-i-do-first"],["accordionOpen","what-are-the-top-five-everyday-use-cases-for-openclaw"],["accordionOpen","can-openclaw-help-with-lead-gen-outreach-ads-and-blogs-for-a-saas"],["accordionOpen","is-openclaw-owned-by-openai"],["accordionOpen","what-does-openclaw-send-to-the-foundation"],["accordionOpen","how-is-openclaw-funded-and-how-does-that-compare"],["accordionOpen","what-are-the-advantages-vs-claude-code-for-web-development"]]
    source_hash: a144b8a6aa627518f6fa599f049ff04c32132a95efcca0c7d707b8b6a8f38083
    source_path: help/faq/what-is-openclaw.md
    workflow: 17
---

## OpenClawとは？

<AccordionGroup>
  <Accordion title="OpenClawを一段落で説明すると？">
    OpenClawは、自分のインフラストラクチャで稼働させるAIアシスタントです。個人でも、チームで共有しても利用できます。普段使っているメッセージングサービス（Discord、Google Chat、iMessage、Mattermost、Signal、Slack、Telegram、WebChat、WhatsApp、およびQQ Botなどの同梱チャネルプラグイン）で応答し、音声にも対応しています。また、チャット、セッションダッシュボード、macOSパネルでホスト型ウィジェットを利用できます。**ゲートウェイ**は常時稼働するコントロールプレーンであり、製品の本体はアシスタントです。同じゲートウェイを、個人のWhatsAppから、[マルチユーザーセッション](/ja-JP/concepts/multi-user)を備えた共有ワークスペースのボットまで拡張できます。
  </Accordion>

  <Accordion title="チームで1つのOpenClawを共有できますか？">
    はい。共有ゲートウェイは正式にサポートされる主要なデプロイ形態です。セッションには、変更できない作成者、割り当て可能な所有者、プロンプトを送信した人が記録されます。コントロールUIには、閲覧中や入力中の人がリアルタイムで表示されます。また、共有セッションからのコミットには、そのセッションを方向づけた人の`Co-authored-by`トレーラーを付けられます。[名前付きオペレーターロール](https://docs.openclaw.ai/gateway/operator-scopes#named-operator-roles)によって、各チームメンバーが実行できる操作が制限されます。

    守るべき境界があります。1つのゲートウェイは1つの信頼ドメインです。互いに信頼できる人と共有してください。互いに敵対するユーザーには、別々のゲートウェイが必要です。[マルチプレイヤー](/start/multiplayer)、[マルチユーザーモード](/ja-JP/concepts/multi-user)、[セキュリティ](/ja-JP/gateway/security)を参照してください。

  </Accordion>

  <Accordion title="提供する価値">
    OpenClawは「単なるClaudeのラッパー」ではありません。**自分のハードウェア**で高性能なアシスタントを稼働させる、**ローカル優先のコントロールプレーン**です。普段使っているチャットアプリからアクセスでき、状態を保持するセッション、メモリ、ツールを備えています。ワークフローをホスト型SaaSに預ける必要はありません。

    - **自分のデバイス、自分のデータ**：ゲートウェイを好きな場所（Mac、Linux、VPS）で稼働させ、ワークスペースとセッション履歴をローカルに保存できます。
    - **ウェブのサンドボックスではなく、実際のチャネル**：Discord/iMessage/Signal/Slack/Telegram/WhatsAppなどに加え、モバイルでの音声やホスト型ウィジェットに対応しています。
    - **モデルに依存しない**：Anthropic、MiniMax、OpenAI、OpenRouterなどを利用でき、エージェントごとのルーティングとフェイルオーバーに対応しています。
    - **ローカルのみでの運用も可能**：ローカルモデルを実行すれば、すべてのデータをデバイス上に保持できます。
    - **マルチエージェントルーティング**：チャネル、アカウント、タスクごとにエージェントを分け、それぞれに独自のワークスペースと既定値を設定できます。
    - **オープンソースで改変可能**：ベンダーロックインなしで、内部を確認し、拡張し、セルフホストできます。

    ドキュメント：[ゲートウェイ](/ja-JP/gateway)、[チャネル](/ja-JP/channels)、[マルチエージェント](/ja-JP/concepts/multi-agent)、[メモリ](/ja-JP/concepts/memory)。

  </Accordion>

  <Accordion title="セットアップしたばかりですが、最初に何をすればよいですか？">
    最初のプロジェクトには、ウェブサイトの構築（WordPress、Shopify、静的サイト）、モバイルアプリの試作（概要、画面、APIの計画）、ファイルやフォルダーの整理、Gmailとの連携による要約やフォローアップの自動化が適しています。

    大規模なタスクにも対応できますが、段階に分け、サブエージェントで並列作業を進めると最も効果的です。

  </Accordion>

  <Accordion title="OpenClawの日常的な活用例の上位5つは？">
    - **個人向けの情報まとめ**：受信トレイ、カレンダー、関心のあるニュースの要約。
    - **調査と下書き**：短時間での調査、要約、メールや文書の初稿作成。
    - **リマインダーとフォローアップ**：cronやハートビートを使った通知とチェックリスト。
    - **ブラウザーの自動化**：フォームへの入力、データ収集、ウェブ上の反復作業。
    - **デバイス間の連携**：スマートフォンからタスクを送り、ゲートウェイがサーバー上で実行し、結果をチャットで受け取ります。

  </Accordion>

  <Accordion title="OpenClawはSaaSの見込み客獲得、営業アプローチ、広告、ブログに役立ちますか？">
    はい。**調査、見込み客の評価、下書き作成**に役立ちます。サイトの調査、候補リストの作成、見込み客情報の要約、営業メッセージや広告文の下書き作成などができます。

    **営業アプローチや広告配信**には、人による確認を組み込んでください。スパムを避け、地域の法律とプラットフォームのポリシーに従い、送信前に内容を確認してください。OpenClawが下書きを作成し、人が承認する運用にします。

    ドキュメント：[セキュリティ](/ja-JP/gateway/security)。

  </Accordion>

  <Accordion title="OpenClawはOpenAIが所有していますか？">
    いいえ。OpenClawは、独立した501(c)(3)団体である[OpenClaw Foundation](https://openclaw.org)によって運営されています。OpenAIは複数ある寄付者の1つで、OpenClawの作成者はOpenAIで働いています。寄付者がプロジェクトを所有、支配、指揮することはありません。Codexは複数ある[エージェントハーネス](/ja-JP/concepts/agent-runtimes)プラグインの1つであり、コード上で特定の研究機関のモデルが優遇されることはありません。

  </Accordion>

  <Accordion title="OpenClawは財団に何を送信しますか？">
    既定では、OpenClawは毎日更新を確認します。財団の更新サービスは、OpenClawのバージョン、オペレーティングシステム、Node.jsのバージョン、CPUアーキテクチャ、リクエストの送信元がゲートウェイかCLIか、およびCloudflareから得られる国、地域、都市、タイムゾーンを記録します。分析用の記録に生のIPアドレスは含まれません。

    匿名の機能利用統計はオプトイン方式です。受信側が対応を表明している場合、識別子を含まないインストール数と更新結果は、機能利用統計へのオプトインなしでも送信されることがあります。ゲートウェイの更新テレメトリは、プロンプト、メッセージ、モデル名、認証情報、ファイルパス、永続的なインストール識別子やマシン識別子を送信しません。

    ゲートウェイの更新テレメトリと自動更新を停止するには、`update.checkOnStart: false`または`OPENCLAW_NO_AUTO_UPDATE=1`を設定します。手動更新は引き続き利用できます。[ClawHubおよびその他の制御](/gateway/telemetry#telemetry-controls)は別個のものであり、設定したモデルプロバイダーやチャットプラットフォームへの通信も同様です。[OpenClawで使用するデータはすべてローカルに保存されますか？](/ja-JP/help/faq/where-things-live-on-disk#is-all-data-used-with-openclaw-saved-locally)を参照してください。

  </Accordion>

  <Accordion title="OpenClawはどのように資金を調達しており、他とどう違いますか？">
    財団は寄付によって資金を調達しており、販売する製品はありません。有料プランも、ホスト型サービスも、トークンもありません。ベンチャー投資も受けていません。他のセルフホスト型エージェントの中には、ベンチャー投資を受けた企業が開発し、セットアップ中にそのエージェントが案内するサブスクリプションを販売しているものもあります。これはインセンティブの違いであり、技術力への評価ではありません。[ガバナンスの比較](/start/why-openclaw#governance)を参照してください。

  </Accordion>

  <Accordion title="ウェブ開発でClaude Codeと比べてどのような利点がありますか？">
    OpenClawは**アシスタント兼連携レイヤー**であり、IDEの代替ではありません。リポジトリ内で直接コーディングを最速で反復するには、Claude CodeまたはCodexを使用してください。永続的なメモリ、デバイスをまたいだアクセス、ツールのオーケストレーションにはOpenClawを使用してください。

    - セッション間で維持される永続的なメモリとワークスペース。
    - 複数のプラットフォームからのアクセス（Telegram、WhatsApp、TUI、WebChat）。
    - ツールのオーケストレーション（ブラウザー、ファイル、スケジューリング、フック）。
    - 常時稼働するゲートウェイ（VPS上で稼働させ、どこからでも操作できます）。
    - ローカルのブラウザー、画面、カメラ、コマンド実行に対応するノード。

  </Accordion>
</AccordionGroup>
