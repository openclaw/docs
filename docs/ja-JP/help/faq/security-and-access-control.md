---
read_when:
    - OpenClawを受信メッセージにさらすことになります
    - プラグイン、スキル、または自律性に関するリスクを評価しています
summary: 外部公開、プロンプトインジェクション、サードパーティ製スキル、ペアリング、および付与する自律性の程度
title: セキュリティとアクセス制御
x-i18n:
    generated_at: "2026-11-29T15:42:22Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Security and access control"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","is-it-safe-to-expose-openclaw-to-inbound-dms"],["accordionOpen","is-prompt-injection-only-a-concern-for-public-bots"],["accordionOpen","is-openclaw-less-safe-because-it-uses-typescript-node-instead-of-rust-wasm"],["accordionOpen","i-saw-reports-about-exposed-openclaw-instances-what-should-i-check"],["accordionOpen","are-clawhub-skills-and-third-party-plugins-safe-to-install"],["accordionOpen","should-my-bot-have-its-own-email-github-account-or-phone-number"],["accordionOpen","can-i-give-it-autonomy-over-my-text-messages-and-is-that-safe"],["accordionOpen","can-i-use-cheaper-models-for-personal-assistant-tasks"],["accordionOpen","i-ran-start-in-telegram-but-did-not-get-a-pairing-code"],["accordionOpen","whatsapp-will-it-message-my-contacts-how-does-pairing-work"]]
    source_hash: e150435fd7cd5d4235d158b39192682e2bead482162cc1813db7f6a352224c5d
    source_path: help/faq/security-and-access-control.md
    workflow: 17
---

## セキュリティとアクセス制御

<AccordionGroup>
  <Accordion title="OpenClawで外部からのDMを受け付けても安全ですか？">
    はい。**ペアリング**がデフォルトのチャンネル（DMに対応するほとんどのチャンネル）では、見知らぬ相手がボットにDMを送っても、モデルに届くことはありません。

    - デフォルトのペアリング設定では、不明な送信者にペアリングコードが送られ、そのメッセージは処理されません。`openclaw pairing approve --channel <channel> [--account <id>] <code>`で承認します。保留中のリクエストは**チャンネルごとに3件**までです。コードが届かない場合は`openclaw pairing list --channel <channel> [--account <id>]`を確認してください。
    - DMを一般に開放するには、明示的なオプトイン（`dmPolicy: "open"`と許可リストの`"*"`）が必要です。

    一部のワークスペースチャンネルでは、デフォルト設定が異なります。たとえばClickClackは、デフォルトでワークスペースのメンバーを許可します。使用するチャンネルのページを確認し、`openclaw doctor`を実行して、DMポリシーが想定どおりになっていることを確認してください。

  </Accordion>

  <Accordion title="プロンプトインジェクションは公開ボットだけの問題ですか？">
    いいえ。プロンプトインジェクションで問題になるのは**信頼できないコンテンツ**であり、誰がボットにDMを送れるかだけではありません。アシスタントが外部コンテンツ（ウェブ検索や取得、ブラウザのページ、メール、ドキュメント、添付ファイル、貼り付けられたログ）を読み取る場合、そのコンテンツにモデルの動作を乗っ取ろうとする指示が含まれている可能性があります。送信者が自分だけでも同様です。

    リスクが最も大きくなるのは、ツールが有効な場合です。モデルがだまされてコンテキストを外部に流出させたり、利用者に代わってツールを呼び出したりする可能性があります。誤ったツール呼び出しによる被害を抑えてください。

    - 読み取り専用、またはツールを無効にした「読み取り」エージェントを使用して、信頼できないコンテンツを要約する
    - ツールが有効なエージェントでは、`web_search` / `web_fetch` / `browser`をオフにしておく
    - デコードされたファイルやドキュメントのテキストも信頼できないものとして扱う：OpenResponsesの`input_file`とメディア添付ファイルの抽出は、どちらもファイルの生のテキストをそのまま渡さず、抽出したテキストを明示的な外部コンテンツ境界マーカーで囲む
    - サンドボックス化し、厳格なツール許可リストを使用する

    詳細：[セキュリティ](/ja-JP/gateway/security)。

  </Accordion>

  <Accordion title="OpenClawはRust/WASMではなくTypeScript/Nodeを使用しているため、安全性が低いのですか？">
    言語とランタイムは重要ですが、個人用エージェントの主なリスクではありません。実際のリスクは、ゲートウェイの公開、ボットにメッセージを送れる相手、プロンプトインジェクション、ツールの権限範囲、認証情報の扱い、ブラウザへのアクセス、コマンド実行へのアクセス、サードパーティのスキルやプラグインの信頼性です。

    RustとWASMは、一部の種類のコードに対してより強力な隔離を提供できますが、プロンプトインジェクション、不適切な許可リスト、ゲートウェイの一般公開、権限範囲が広すぎるツール、機密性の高いアカウントにすでにログインしているブラウザプロファイルの問題は解決しません。次を主要な制御策として扱ってください。ゲートウェイを非公開にするか認証を必須にし、DMやグループにはペアリングと許可リストを使用し、信頼できない入力に対しては危険なツールを拒否するかサンドボックス化し、信頼できるプラグインとスキルのみをインストールし、設定変更後に`openclaw security audit --deep`を実行します。

    詳細：[セキュリティ](/ja-JP/gateway/security)、[サンドボックス化](/ja-JP/gateway/sandboxing)。

  </Accordion>

  <Accordion title="OpenClawインスタンスが外部に公開されているという報告を見ました。何を確認すればよいですか？">
    ```bash
    openclaw security audit --deep
    openclaw gateway status
    ```

    より安全な基本構成：ゲートウェイを`loopback`にバインドするか、認証済みのプライベートアクセス（tailnet、SSHトンネル、トークン/パスワード認証、または正しく設定された信頼済みプロキシ）経由でのみ公開する。DMを`pairing`または`allowlist`モードにする。グループアクセスを選択したルームに限定し（グループ許可リスト）、参加者の範囲が広い場合や一般公開されている場合は、メンションを必須にするか送信者の許可リストを使用する。信頼できないコンテンツを読み取るエージェントでは、高リスクのツール（`exec`、`browser`、`gateway`、`cron`）を拒否するか、その権限範囲を厳しく制限する。ツール実行時のアクセス範囲をさらに狭める必要がある場合は、サンドボックス化を有効にする。

    認証なしの公開バインド、ツールが有効な状態で開放されているDMやグループ、外部に公開されたブラウザ制御は、最優先で修正すべき検出事項です。詳細：[openclaw security audit](/gateway/security/running-the-audit#openclaw-security-audit)。

  </Accordion>

  <Accordion title="ClawHubのスキルやサードパーティのプラグインをインストールしても安全ですか？">
    サードパーティのスキルやプラグインは、自分の判断で信頼するコードとして扱ってください。ClawHubのスキルページではインストール前にスキャン状況を確認できますが、スキャンは完全なセキュリティ境界ではありません。OpenClawは、プラグインやスキルのインストール時または更新時に、組み込みのローカル機能で危険なコードをブロックしません。ローカルでの許可・警告・ブロックの判断には、運用者が管理する`security.installPolicy`を使用してください。

    より安全な運用方法：信頼できる作成者と固定されたバージョンを優先し、有効にする前にスキルやプラグインを読み、プラグインやスキルの許可リストを狭く保ち、信頼できない入力を扱うワークフローを最小限のツールでサンドボックス内で実行し、サードパーティのコードにファイルシステム、コマンド実行、ブラウザ、シークレットへの広範なアクセスを与えないようにします。

    詳細：[スキル](/ja-JP/tools/skills)、[プラグイン](/ja-JP/tools/plugin)、[セキュリティ](/ja-JP/gateway/security)。

  </Accordion>

  <Accordion title="ボットには専用のメール、GitHubアカウント、電話番号を用意すべきですか？">
    はい。ほとんどの構成では推奨されます。別のアカウントや電話番号でボットを分離すると、問題が起きた際の被害を抑えられ、個人アカウントに影響を与えずに認証情報をローテーションしたり、アクセスを取り消したりしやすくなります。

    最小限から始めてください。実際に必要なツールとアカウントへのアクセスだけを与え、必要に応じて後から広げます。

    ドキュメント：[セキュリティ](/ja-JP/gateway/security)、[ペアリング](/ja-JP/channels/pairing)。

  </Accordion>

  <Accordion title="テキストメッセージの処理を自律的に任せられますか？安全ですか？">
    個人のメッセージを完全に自律的に扱わせることは**推奨しません**。最も安全な運用方法は、DMを**ペアリングモード**または厳格な許可リストで制限し、利用者に代わってメッセージを送る必要がある場合は**別の番号またはアカウント**を使用し、下書きを作成させて**送信前に承認する**ことです。

    試す場合は、専用の隔離されたアカウントで行ってください。[セキュリティ](/ja-JP/gateway/security)を参照してください。

  </Accordion>

  <Accordion title="個人用アシスタントのタスクに、より安価なモデルを使用できますか？">
    はい。**ただし**、エージェントがチャット専用で、入力が信頼できる場合に限ります。小規模なモデルは指示の乗っ取りの影響を受けやすいため、ツールが有効なエージェントや、信頼できないコンテンツを読み取る場合には使用を避けてください。小規模なモデルを使用する必要がある場合は、ツールを厳しく制限し、サンドボックス内で実行してください。[セキュリティ](/ja-JP/gateway/security)を参照してください。
  </Accordion>

  <Accordion title="Telegramで/startを実行しましたが、ペアリングコードが届きません">
    ペアリングコードが送信されるのは、不明な送信者がボットにメッセージを送り、かつ`dmPolicy: "pairing"`が有効になっている場合**のみ**です。`/start`だけではコードは生成されません。

    保留中のリクエストを確認してください。

    ```bash
    openclaw pairing list telegram
    ```

    すぐにアクセスするには、自分の送信者IDを許可リストに追加するか、そのアカウントに`dmPolicy: "open"`を設定してください。

  </Accordion>

  <Accordion title="WhatsApp：連絡先にメッセージを送りますか？ペアリングはどのように機能しますか？">
    いいえ。WhatsAppのデフォルトのDMポリシーは**ペアリング**です。不明な送信者にはペアリングコードだけが送られ、そのメッセージは**処理されません**。OpenClawは、受信したチャットに返信するか、利用者が明示的に実行した送信に応じる場合にのみメッセージを送ります。

    ```bash
    openclaw pairing approve whatsapp <code>
    openclaw pairing list whatsapp
    ```

    ウィザードの電話番号入力では、**許可リスト/所有者**を設定し、自分のDMが許可されるようにします。自動送信には使用されません。個人のWhatsApp番号で使用する場合は、その番号を入力し、`channels.whatsapp.selfChatMode`を有効にしてください。

  </Accordion>
</AccordionGroup>
