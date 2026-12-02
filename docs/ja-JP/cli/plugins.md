---
read_when:
    - Gatewayプラグインまたは互換バンドルをインストールまたは管理したい
    - シンプルなツールプラグインのひな形を作成または検証したい
    - プラグインの読み込み失敗をデバッグしたい場合
sidebarTitle: Plugins
summary: '`openclaw plugins` の CLI リファレンス（init, build, validate, lint, list, install, reload, marketplace, uninstall, enable/disable, doctor）'
title: プラグイン CLI
x-i18n:
    generated_at: "2026-11-29T16:48:32Z"
    postprocess_version: locale-links-v2
    source_headings: ["# `openclaw plugins`","## Commands","## Plugins pages","## Where each section moved","## Related"]
    prompt_version: 32
    source_hash: 550b8c5702b9a10e618053e78db985ac5725b3a15ed31acfeeb3a93993879bb5
    source_path: cli/plugins.md
    workflow: 17
---

# `openclaw plugins`

Gateway プラグイン、フックパック、互換バンドルを管理します。

インストール、アンインストール、有効化、無効化、再読み込みは、Gateway が稼働している場合、
既存の Gateway ルートを使用します。ローカルのフォールバックには、オフライン状態の排他的な所有権が必要です。
`plugins update`、
`plugins registry --refresh`、マーケットプレイスフィードの更新、フックパックのインストールの
フォールバックを実行する前に、サービスの管理元を通じて Gateway を停止してください。`plugins marketplace entries --offline` は保存済みのフィードを
更新せずに読み取ります。拒否されたコマンドは、再試行の方法を表示します。

プラグイン操作または設定操作の実行中、CLI は
Gateway が変更操作を受け付けていないことを確認した場合にのみ、待機して再試行します。受け付け処理は、
`plugins reload --wait` を含め、コマンドに既存の10分の制限時間内で行われます。
コマンドを中断すると、保留中の受け付けの再試行がキャンセルされます。すでに受け付けられた
変更操作は完了する場合があります。再試行する前にプラグインの状態を確認してください。
応答の消失や受け付け後の失敗は、自動で再実行せずに報告されます。
再試行する前にプラグインの状態を確認してください。受け付けの有無を通知しない
古い Gateway では、従来どおり、処理中であることを明示する応答が返されます。

コマンドの実行時にデータベースがオフラインメンテナンス中の場合、`OPENCLAW_DEBUG` なしで
理由を報告します。メンテナンスの完了を待ってから、コマンドを再試行してください。

`plugins enable` と `plugins disable` は、Gateway が停止している場合も含め、
大文字と小文字を区別せずにプラグイン ID を受け付けます。表示される ID はマニフェストの表記を維持します。設定内のプラグイン
ポリシーキーには、必須の小文字形式を使用します。
同じポリシーが、稼働中の有効化と次回の Gateway 起動に適用されます。実行時の
ID と Gateway メソッド名は、プラグインで宣言された表記を維持します。
`plugins inspect` とそのエイリアス `info` は、完全一致する ID、完全一致する表示名、
大文字と小文字の違いやマニフェストの旧 ID から解決した正規 ID の順に試します。

<CardGroup cols={2}>
  <Card title="プラグインシステム" href="/ja-JP/tools/plugin">
    プラグインのインストール、有効化、トラブルシューティングに関するエンドユーザー向けガイドです。
  </Card>
  <Card title="プラグインの管理" href="/ja-JP/plugins/manage-plugins">
    インストール、一覧表示、更新、アンインストール、公開の簡単な例です。
  </Card>
  <Card title="プラグインバンドル" href="/ja-JP/plugins/bundles">
    バンドルの互換性モデルです。
  </Card>
  <Card title="プラグインマニフェスト" href="/ja-JP/plugins/manifest">
    マニフェストのフィールドと設定スキーマです。
  </Card>
  <Card title="セキュリティ" href="/ja-JP/gateway/security">
    プラグインのインストールに関するセキュリティ強化です。
  </Card>
</CardGroup>

## コマンド

```bash
openclaw plugins list [--enabled] [--verbose] [--json]
openclaw plugins search <query> [--limit <n>] [--json]
openclaw plugins install <path-or-spec> [--link] [--force] [--pin] [--no-enable] [--accept-capabilities] [--acknowledge-install-policy-warning] [--marketplace <source>]
openclaw plugins inspect <id> [--runtime] [--json]
openclaw plugins inspect --all [--runtime] [--json]
openclaw plugins info <id>                    # alias for inspect
openclaw plugins enable <ids...> [--accept-capabilities]
openclaw plugins disable <ids...>
openclaw plugins reload <ids...> [--wait] [--accept-capabilities] [--json]
openclaw plugins uninstall <ids...> [--dry-run] [--keep-files] [--force]
openclaw plugins update <ids-or-npm-specs...> | --all [--dry-run]
openclaw plugins registry [--refresh] [--json]
openclaw plugins doctor [--json]
openclaw plugins init <id> [--name <name>] [--type tool|provider|feature] [--directory <path>]
openclaw plugins build [--root <path>] [--entry <path>] [--check]
openclaw plugins validate [--root <path>] [--entry <path>] [--json]
openclaw plugins lint [--root <path>] [--json]
openclaw plugins pack [--root <path>] [--out <file.tgz>] [--json]
openclaw plugins marketplace entries [--offline] [--feed-profile <name>] [--json]
openclaw plugins marketplace list <source> [--json]
openclaw plugins marketplace refresh [--feed-profile <name>] [--expected-sha256 <sha256>] [--json]
```

中断が受け付けられると、読み取り専用の
`plugins search` で保留中のカタログ読み取りがキャンセルされ、遅れて届く検索結果やエラーが抑制されます。

インストール、検査、アンインストール、レジストリ更新の遅延を調査するには、
`OPENCLAW_PLUGIN_LIFECYCLE_TRACE=1` を指定してコマンドを実行してください。トレースは各フェーズの所要時間を
標準エラー出力に書き込み、JSON 出力は解析可能な状態に保ちます。[デバッグ](https://docs.openclaw.ai/help/debugging#plugin-lifecycle-trace)を参照してください。

<Note>
Nix モード（`OPENCLAW_NIX_MODE=1`）では、`openclaw.json` は変更できません。`install`、`update`、`uninstall`、`enable`、`disable` はすべて実行を拒否します。これらの選択は、このインストールの Nix ソース（nix-openclaw では `programs.openclaw.config` または `instances.<name>.config`）で管理し、その後再ビルドしてください。新たな機能への同意を記録する必要がない場合、再読み込みは引き続き利用できます。設定とインストール状態は保持されます。エージェントを主な対象とした[クイックスタート](https://github.com/openclaw/nix-openclaw#quick-start)を参照してください。
</Note>

<Note>
同梱プラグインは OpenClaw とともに提供されます。半数強はデフォルトで有効です。主にモデルプロバイダーと音声プロバイダーで、同梱のブラウザープラグインなど、ほかにもいくつか含まれます。それ以外の同梱プラグインには、明示的な有効化または関連する設定が必要です。有効であっても、現在使用中とは限りません。プロバイダーの使用は設定とリクエストによって決まります。認証が必要なプロバイダーには認証情報が必要です。Microsoft の音声プロバイダーのようにキーが不要なプロバイダーには必要ありません。`plugins list` のエントリが有効でも、そのプラグインが処理を実行しているとは限りません。

ネイティブの OpenClaw プラグインには、インライン JSON Schema（`configSchema`、空でも必要）を含む `openclaw.plugin.json` が付属します。互換バンドルは、代わりに独自のバンドルマニフェストを使用します。

`plugins list` は `Format: openclaw` または `Format: bundle` を表示します。一覧表示と情報表示の詳細出力では、バンドルのサブタイプ（`agent (Agent Plugins)`、`codex`、`claude`、または `cursor`）と、検出されたバンドルの機能も表示されます。
</Note>

## プラグイン関連ページ

このページは索引です。`openclaw plugins` は、読者の作業ごとに1ページずつ、
6つのページで説明されています。作業に合ったページを開いてください。

| ページ                                                              | 参照する場面                                                                     |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| [プラグインの作成](/ja-JP/cli/plugins/authoring)                          | プラグインプロジェクトを作成、ビルド、検証、またはパッケージ化する場合。             |
| [プラグインのインストール](/ja-JP/cli/plugins/install)                           | ClawHub、npm、git、パス、アーカイブ、またはマーケットプレイスからインストールする場合。 |
| [インストール済みプラグインの一覧表示](/ja-JP/cli/plugins/list)                       | インストール済みの一覧、検出に関する診断情報、またはプラグインインデックスが必要な場合。    |
| [プラグインのアンインストールと更新](/ja-JP/cli/plugins/uninstall-and-update) | プラグインを削除または再読み込みする場合や、バージョンとソースを更新する場合。      |
| [プラグインの検査と診断](/ja-JP/cli/plugins/inspect-and-diagnose) | プラグインの識別情報、実行時の登録情報、読み込みエラー、またはレジストリの状態が必要な場合。 |
| [マーケットプレイスフィード](/ja-JP/cli/plugins/marketplace)                     | マーケットプレイスまたはホストされている署名付きフィードを閲覧、一覧表示、または更新する場合。    |

## 各セクションの移動先

以前の単一ページ版にあったすべてのセクションアンカーの ID は、このページに保持されているため、
`/cli/plugins#registry` などの既存のリンクは引き続き有効です。各項目は、
現在その内容が掲載されているページを指します。

- <a id="author" />[作成](/ja-JP/cli/plugins/authoring#author)
- <a id="feature-scaffold-and-artifacts" />[機能のひな形と成果物](/ja-JP/cli/plugins/authoring#feature-scaffold-and-artifacts)
- <a id="provider-scaffold" />[プロバイダーのひな形](/ja-JP/cli/plugins/authoring#provider-scaffold)
- <a id="install" />[インストール](/ja-JP/cli/plugins/install#install)
- <a id="config-includes-and-invalid-config-repair" />[設定のインクルードと無効な設定の修復](/ja-JP/cli/plugins/install#config-includes-and-invalid-config-repair)
- <a id="force-confirmation-and-reinstall-vs-update" />[`--force` の確認と再インストールと更新の違い](/ja-JP/cli/plugins/install#force-confirmation-and-reinstall-vs-update)
- <a id="pin-scope" />[`--pin` の適用範囲](/ja-JP/cli/plugins/install#pin-scope)
- <a id="acknowledge-install-policy-warning" />[`--acknowledge-install-policy-warning`](/ja-JP/cli/plugins/install#acknowledge-install-policy-warning)
- <a id="clawhub-security-audit" />[ClawHub セキュリティ監査](/ja-JP/cli/plugins/install#clawhub-security-audit)
- <a id="hook-packs-and-npm-specs" />[フックパックと npm 指定](/ja-JP/cli/plugins/install#hook-packs-and-npm-specs)
- <a id="git-repositories" />[Git リポジトリ](/ja-JP/cli/plugins/install#git-repositories)
- <a id="archives" />[アーカイブ](/ja-JP/cli/plugins/install#archives)
- <a id="marketplace-shorthand" />[マーケットプレイスの省略記法](/ja-JP/cli/plugins/install#marketplace-shorthand)
- <a id="marketplace-sources" />[マーケットプレイスのソース](/ja-JP/cli/plugins/install#marketplace-sources)
- <a id="remote-marketplace-rules" />[リモートマーケットプレイスのルール](/ja-JP/cli/plugins/install#remote-marketplace-rules)
- <a id="list" />[一覧表示](/ja-JP/cli/plugins/list#list)
- <a id="param-enabled" />[`--enabled`](/ja-JP/cli/plugins/list#param-enabled)
- <a id="param-verbose" />[`--verbose`](/ja-JP/cli/plugins/list#param-verbose)
- <a id="param-json" />[`--json`](/ja-JP/cli/plugins/list#param-json)
- <a id="plugin-index" />[プラグインインデックス](/ja-JP/cli/plugins/list#plugin-index)
- <a id="reload" />[再読み込み](/ja-JP/cli/plugins/uninstall-and-update#reload)
- <a id="uninstall" />[アンインストール](/ja-JP/cli/plugins/uninstall-and-update#uninstall)
- <a id="update" />[更新](/ja-JP/cli/plugins/uninstall-and-update#update)
- <a id="resolving-plugin-id-vs-npm-spec" />[プラグイン ID と npm 指定の解決の違い](/ja-JP/cli/plugins/uninstall-and-update#resolving-plugin-id-vs-npm-spec)
- <a id="beta-channel-updates" />[ベータチャンネルの更新](/ja-JP/cli/plugins/uninstall-and-update#beta-channel-updates)
- <a id="existing-plugin-source-choices" />[既存プラグインのソースの選択肢](/ja-JP/cli/plugins/uninstall-and-update#existing-plugin-source-choices)
- <a id="version-checks-and-integrity-drift" />[バージョンチェックと整合性のずれ](/ja-JP/cli/plugins/uninstall-and-update#version-checks-and-integrity-drift)
- <a id="acknowledge-install-policy-warning-on-update" />[更新時の `--acknowledge-install-policy-warning`](/ja-JP/cli/plugins/uninstall-and-update#acknowledge-install-policy-warning-on-update)
- <a id="clawhub-security-audit-on-update" />[更新時の ClawHub セキュリティ監査](/ja-JP/cli/plugins/uninstall-and-update#clawhub-security-audit-on-update)
- <a id="inspect" />[検査](/ja-JP/cli/plugins/inspect-and-diagnose#inspect)
- <a id="doctor" />[診断](/ja-JP/cli/plugins/inspect-and-diagnose#doctor)
- <a id="registry" />[レジストリ](/ja-JP/cli/plugins/inspect-and-diagnose#registry)
- <a id="marketplace" />[マーケットプレイス](/ja-JP/cli/plugins/marketplace#marketplace)

## 関連項目

- [ランタイム互換性の静的検査](/plugins/runtime-compatibility)
- [プラグインのビルド](/ja-JP/plugins/building-plugins)
- [CLI リファレンス](/ja-JP/cli)
- [ClawHub](/ja-JP/clawhub)
- [ClawHub CLI](/ja-JP/clawhub/cli) - スタンドアロンのレジストリコマンド
- [ClawHub での公開](/ja-JP/clawhub/publishing) - 所有者、スコープ、リリースレビュー
