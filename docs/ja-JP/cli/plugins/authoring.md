---
read_when:
    - ツール、機能、またはプロバイダープラグインのひな形を作成したい
    - '`plugins build`、`validate`、または`pack`のコントラクトが必要です'
summary: '`openclaw plugins init`を使用してOpenClawプラグインのひな形を作成し、ビルド、検証、パッケージ化する'
title: プラグインを作成
x-i18n:
    generated_at: "2026-11-29T16:50:05Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Author","### Feature scaffold and artifacts","### Provider scaffold"]
    prompt_version: 32
    source_hash: ba6cb9ddbeca69571d153fa7b4a8bdc45dd33a8c642aa4e10efdacb8671f3270
    source_path: cli/plugins/authoring.md
    workflow: 17
---

このページでは、作成コマンド `plugins init`、`plugins build`、
`plugins validate`、`plugins lint`、`plugins pack`と、それらが生成するツール、機能、プロバイダーの
ひな形について説明します。

## 作成

```bash
openclaw plugins init stock-quotes --name "Stock Quotes"
cd stock-quotes
npm run plugin:build
npm run plugin:validate
```

`plugins init`は、デフォルトで最小構成のTypeScriptツールプラグインを作成します。最初の
引数はプラグインIDで、`--name`は表示名を設定します。OpenClawは、
デフォルトの出力ディレクトリとパッケージの命名にこのIDを使用します。スコープ付きのツールIDとプロバイダー
IDではnpmスコープが維持されます。`@author/tools`は`@author/openclaw-plugin-tools`を作成します。
ツールのひな形は
`defineToolPlugin`を使用し、ビルド後に`openclaw plugins build`/`validate`を呼び出す
`package.json`スクリプト`plugin:build`と
`plugin:validate`を生成します。

`plugins build`は、ビルド済みのエントリをインポートし、静的なツールメタデータを読み取り、
`openclaw.plugin.json`を書き込み、`package.json`の`openclaw.extensions`との整合性を維持します。
`plugins validate`は、生成されたマニフェスト、パッケージメタデータ、
現在のエントリのエクスポートが引き続き一致しているかを確認します。機械可読な
検証結果を得るには、`--json`を渡します。作成ワークフローの全体については、
[ツールプラグイン](/ja-JP/plugins/tool-plugins)を参照してください。

作成用メタデータは、有効なUTF-8 JSONを含む通常ファイルでなければなりません。通常ファイルへの
シンボリックリンクはサポートされます。パイプやその他の特殊ファイルは、読み取り前に拒否されます。

`plugins init`、`build`、`validate`は、
出力ディレクトリがすでに存在する、エントリが見つからない、パッケージメタデータの形式が不正であるなどの具体的な入力エラーを、
デバッグ出力なしで報告します。これらの入力が拒否された場合も、プロジェクトファイルを書き込む前に
コード1で終了します。機能プラグインのIDは小文字の英字で始まり、
小文字の英字、数字、ハイフンのみを含む必要があります。IDが無効な場合、
対象ディレクトリは変更されません。

`plugins lint --root <path>`は、プラグインのコードをインポートしたり運用者の設定を読み取ったりせずに、
プラグインと実体化されたランタイム依存関係を検査します。
構造化された互換性の警告を得るには、`--json`を使用します。検出事項によってインストールが妨げられることはありません。
対象範囲と制限については、[ランタイム互換性](/plugins/runtime-compatibility)を参照してください。

ひな形はTypeScriptソースを書き込みますが、メタデータはビルド済みの
`./dist/index.js`エントリから生成するため、このワークフローは公開済みCLIでも機能します。
エントリがパッケージのデフォルトエントリではない場合は、`--entry <path>`を使用します。
CIでは`plugins build --check`を使用すると、生成済みメタデータが古い場合に、
ファイルを書き換えずに失敗させることができます。

ツールとプロバイダーのひな形は、`src/index.ts`とそこからインポートされるモジュールを
`dist`にコンパイルし、独立したテストファイルをパッケージから除外します。機能のひな形では、
別個のブラウザーエントリもTypeScriptのチェック対象に含めます。すべてのひな形で
TypeScriptを7.0.2に固定し、`rootDir`を`src`に設定することで、コンパイル済みエントリを
`dist/index.js`に維持します。

### 機能のひな形と成果物

型付きのバックエンド操作、エージェントツール、ネイティブページ、
コンポーザーの置き換えには、`--type feature`を使用します。生成されたプロジェクトで`npm install`、`npm run build`、
`npm run validate`を実行します。ブラウザー用ソースは
`package.json.openclaw.controlUi`で宣言され、`plugins build`が不変のバンドル済み
アセットとそのマニフェスト宣言を書き込みます。

プラグインAPIは[実験的](https://docs.openclaw.ai/plugins/sdk-overview#api-stability)です。
ひな形のネイティブブラウザーUIは、プラグインを有効にするとデフォルトで利用可能になります。
ラボでのオプトインは不要です。既存の詳細なオプトアウト設定は引き続き尊重されます。
[カスタムプラグインUIを有効にする](/plugins/feature-plugins#enable-custom-plugin-ui)を参照してください。

`plugins pack`は、ビルド済みプロジェクトを検証し、バックエンドの依存関係をバンドルして、
インストールスクリプトやランタイムパッケージの依存関係を含まない、コンパイル済みコードとUIを収めたアーカイブを
書き込みます。`--json`は、その絶対パス、SHA-256ダイジェスト、
正確な`plugin_activate_artifact`リクエストを返します。出力ファイルは存在していてはいけません。
デフォルトのファイル名はプロジェクトルートの`<plugin-id>.tgz`で、スコープ付きIDの場合は`/`が
`__`に置き換えられます（例：`@author__tools.tgz`）。別のパスを選ぶには、`--out`を使用します。
パッケージ化では、`runtimeExtensions`を含め、パッケージのランタイムエントリの選択に従い、
宣言されたセットアップエントリを個別にバンドルします。ソースおよびランタイムの
エントリパスは、アーカイブに含まれるコンパイル済みファイルを指すように書き換えられます。
有効化の承認、再読み込み、
ビューのライフサイクル、復旧については、[機能プラグイン](/plugins/feature-plugins)を参照してください。

プラグインマニフェストが見つからない、アーカイブの拡張子がサポートされていないなど、
検証時に拒否された場合は、具体的な理由を出力し、ステータス`1`で終了します。
コンパイラが見つからない場合、CLIはプラグインの
`devDependencies`に`esbuild`をインストールし、`plugins build`を再実行するよう案内します。
バンドル時に拒否された場合も、サポートされていないインポートやモジュール相対のリソースについて、
既存の復旧手順とともに報告します。拒否されたビルドもステータス`1`で終了します。

### プロバイダーのひな形

```bash
openclaw plugins init acme-models --name "Acme Models" --type provider
cd acme-models
npm install
npm run build
npm test
npm run validate
```

プロバイダーのひな形は、汎用的なOpenAI互換モデルプロバイダープラグインを作成します。
これには、APIキー認証の基盤、`clawhub package validate`を実行する
`npm run validate`スクリプト、ClawHubのパッケージメタデータ、将来GitHub
OIDC経由で信頼済み公開を行うための、手動で
起動するGitHub Actionsワークフローが含まれます。プロバイダーのひな形はスキルを生成せず、
`openclaw plugins build`/`validate`も使用しません。これらのコマンドは、
ツールのひな形でメタデータを生成する処理用です。

`@acme/demo`のようなスコープ付きIDの場合、プラグインはスコープ付きIDとパッケージ
名を維持しますが、生成されるプロバイダーIDは`acme-demo`、デフォルトのモデルは
`acme-demo/example-chat`になります。モデル参照では、プロバイダーと
モデルを区切るために`/`が予約されています。

公開前に、仮のAPIベースURL、モデルカタログ、ドキュメントの
ルート、認証情報の説明文、READMEの文章を、実際のプロバイダーの詳細に置き換えてください。
初めてのClawHubへの公開と信頼済み公開元の設定には、生成されたREADMEを使用してください。
