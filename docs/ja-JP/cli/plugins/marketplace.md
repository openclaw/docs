---
read_when:
    - OpenClawマーケットプレイスのフィードを閲覧、一覧表示、または更新したい場合
    - 署名付きフィードプロファイルを設定する、またはフィードペイロードのチェックサムを固定する場合
summary: '`plugins marketplace` のエントリ、一覧表示、更新、およびホスト型フィードの信頼と署名付きフィードプロファイル'
title: マーケットプレイスのフィード
x-i18n:
    generated_at: "2026-11-29T15:22:52Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Marketplace"]
    prompt_version: 32
    source_hash: f40bacb0d38d56329014a46c2e0fd93b633437f45a6f0637e8ce7163b51b5dfa
    source_path: cli/plugins/marketplace.md
    workflow: 17
---

このページでは、`openclaw plugins marketplace`について説明します。エントリの読み取り、マーケットプレイスソースの
一覧表示、ホスト型フィードのスナップショットの更新を扱います。

## マーケットプレイス

```bash
openclaw plugins marketplace entries
openclaw plugins marketplace entries --offline
openclaw plugins marketplace entries --json
openclaw plugins marketplace entries --feed-profile <name>
openclaw plugins marketplace entries --feed-url <url>
openclaw plugins marketplace list <source>
openclaw plugins marketplace list <source> --json
openclaw plugins marketplace refresh
openclaw plugins marketplace refresh --feed-profile <name>
openclaw plugins marketplace refresh --feed-url <url>
openclaw plugins marketplace refresh --expected-sha256 <sha256> --json
```

ホスト型フィードの取得時にはスナップショットが保存されるため、`--offline`を指定しない`entries`と`refresh`の実行には、
ゲートウェイを停止しておく必要があります。ゲートウェイの稼働中に受け入れ済みの
スナップショットを読み取るには、`entries --offline`を使用します。

`plugins marketplace entries`は、設定されたOpenClawマーケットプレイスフィードのエントリを一覧表示します。デフォルトではホスト型フィードの取得を試み、取得できない場合は最新の受け入れ済みスナップショットまたは同梱データにフォールバックします。設定済みの特定のプロファイルを読み取るには`--feed-profile <name>`を、明示的に指定したホスト型フィードURLを読み取るには`--feed-url <url>`を、フィードを取得せずに最新の受け入れ済みスナップショットを読み取るには`--offline`を使用します。

`plugins marketplace refresh`は、設定されたホスト型フィードのスナップショットを更新し、OpenClawがホスト上のデータ、ホスト型フィードのスナップショット、または同梱のフォールバックデータのいずれを受け入れたかを報告します。新たに取得したホスト上のペイロードが固定されたチェックサムと一致しない限りコマンドを失敗させる必要がある場合は、呼び出し元で`--expected-sha256`を使用します。

マーケットプレイスの`list`は、ローカルのマーケットプレイスパス、`marketplace.json`のパス、`owner/repo`のようなGitHubの短縮表記、GitHubリポジトリURL、またはgit URLを受け付けます。`--json`は、解決されたソースラベルと、解析済みのマーケットプレイスマニフェストおよびプラグインエントリを出力します。

人が読む形式の出力では、数値のバージョンラベルにのみ`v`を追加し、既存の接頭辞と
ビルド名を保持します。JSON出力では、解析済みのバージョン値をそのまま保持します。

マーケットプレイスの更新では、ホスト型のOpenClawマーケットプレイスフィードを読み込み、
検証済みのレスポンスをローカルのホスト型フィードスナップショットとして永続化します。オプションを指定しない場合は、
設定されたデフォルトのフィードプロファイルを使用します。設定済みの特定のプロファイルを
更新するには`--feed-profile <name>`を、明示的に指定したホスト型フィードURLを更新するには`--feed-url <url>`を、
ペイロードのチェックサムの一致を必須にするには`--expected-sha256 <sha256>`を
（`sha256:<hex>`または接頭辞のない64文字の16進ダイジェスト）、機械可読形式で出力するには`--json`を
使用します。明示的に指定するホスト型フィードURLには、
認証情報、クエリ文字列、フラグメントを含めてはいけません。チェックサムを固定しない更新では、
コマンドを失敗させずに、ホスト型フィードのスナップショットまたは同梱データへのフォールバック結果を報告する場合があります。チェックサムを固定した
更新は、新たに取得したホスト上のペイロードを受け入れない限り失敗します。また、ホスト上のデータによる
更新が成功しても、OpenClawが検証済みのスナップショットを永続化できない場合は失敗します。

組み込みの`clawhub-public`プロファイルは、ペイロード識別子として
`clawhub-official`を想定しています。ClawHubが本番用公開鍵を
生成して引き渡した後、OpenClawにその鍵が同梱されます。それまでは、組み込みプロファイルは
署名付きフィードに基づくインストール権限を付与しません。公開鍵は、信頼できる
リリースまたは運用者の経路から入手する必要があり、フィードホスト上の鍵エンドポイントから入手してはいけません。

OpenClawはDSSEエンベロープを検証し、プロファイルが`feedId`を宣言している場合は、
デコードされたペイロードIDがその値と一致することを必須とします。組み込みの`clawhub-public`
プロファイルは常に自身の識別子を宣言し、別のフィード用の有効なドキュメントが
そのプロファイルを通じてリプレイされることを防ぎます。

段階的な展開中は、`feedId`を省略している既存のカスタム署名付きプロファイルでも、
ペイロード識別子への紐付けなしで署名検証が維持されます。新しいカスタム
プロファイルでは、`feedId`を宣言することが推奨されます。フィードプロファイルの設定機能は、
コントロールUIに必要な表示用メタデータとともに、別途導入される予定です。その
Doctor診断では、不足している識別子の指定を運用者に求める必要があり、
フィードURLから識別子を推測してはいけません。この信頼関係の紐付けによって、廃止された
ルートの`marketplaces`キーが復元されることはありません。
