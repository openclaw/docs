---
read_when:
    - プラグインがインストール済みで、有効になっており、検出可能かどうかを確認したい
    - '`plugins.allow` 警告または永続化されたプラグインインデックスをデバッグしている'
summary: '`plugins list` の出力とオプション、検出の診断情報、および永続化されたプラグインインデックス'
title: インストール済みのプラグインを一覧表示する
x-i18n:
    generated_at: "2026-11-29T18:35:57Z"
    postprocess_version: locale-links-v2
    source_headings: ["## List","### Plugin index"]
    prompt_version: 32
    source_hash: 81639db2a6d951002f758415f11d1156c6ec261e7f949cf9def2de8571d1c005
    source_path: cli/plugins/list.md
    workflow: 17
---

このページでは、`openclaw plugins list`、そのオプションと検出に関する
診断、およびその基盤となるシステム管理のプラグインインデックスについて説明します。

## 一覧

表には、各プラグインに記録された信頼の理由が表示されます。`--verbose` には、同じ
理由が `trust:` 行に表示されます。セルが空欄の場合や行が省略されている場合は、信頼の記録が
ないことを意味します。信頼は出自を示すものであり、プラグインコードの安全性を保証するものではありません。

```bash
openclaw plugins list
openclaw plugins list --enabled
openclaw plugins list --verbose
openclaw plugins list --json
```

<ParamField path="--enabled" type="boolean">
  有効なプラグインのみを表示します。
</ParamField>
<ParamField path="--verbose" type="boolean">
  表形式の表示から、形式/ソース/出自/バージョン/有効化のメタデータを含むプラグインごとの詳細行に切り替えます。
</ParamField>
<ParamField path="--json" type="boolean">
  機械可読の一覧に加え、レジストリの診断情報とパッケージ依存関係のインストール状態を表示します。
</ParamField>

<Note>
`plugins list` は、まず永続化されたローカルのプラグインレジストリを読み取り、レジストリが存在しないか無効な場合は、マニフェストのみから導出した情報にフォールバックします。プラグインがインストール済みか、有効か、コールド起動の計画時に認識されるかを確認するのに役立ちますが、すでに実行中の Gateway プロセスのランタイムを直接検査するものではありません。プラグインコードを編集した後は、新しい `register(api)` コードやフックの実行を期待する前に、チャネルを提供する Gateway に対して [`plugins reload <id>`](/ja-JP/cli/plugins/uninstall-and-update#reload) を実行してください。デフォルトのハイブリッドリロードモードでは、プラグイン設定と検出パスの変更も適用されます。パッシブリロードが無効な場合は、管理用の `plugins.refresh` RPC が一覧を明示的に更新します。

`plugins list --json` には、各プラグインの `dependencyStatus`（`package.json` の
`dependencies` および `optionalDependencies` から取得）が含まれます。OpenClaw は、それらのパッケージ
名がプラグインの通常の Node `node_modules` 検索パスに存在するかを確認します。
プラグインのランタイムコードのインポート、パッケージマネージャーの実行、欠落した
依存関係の修復は行いません。
</Note>

起動時に `plugins.allow is empty; discovered non-bundled plugins may auto-load: ...` がログに記録される場合は、
`openclaw plugins list --enabled --verbose`、または
一覧にあるプラグイン ID を指定した `openclaw plugins inspect <id>` を実行して、プラグイン
ID を確認し、信頼する ID を `openclaw.json` 内の `plugins.allow` にコピーしてください。
検出されたすべてのプラグインを警告に列挙できる場合は、それらの ID をすでに含む、
そのまま貼り付けられる `plugins.allow` スニペットが表示されます。プラグインが
インストール元や読み込みパスの出自情報なしで読み込まれる場合は、そのプラグイン ID を調べてから、
信頼する ID を `plugins.allow` に固定するか、信頼できるソースからプラグインを再インストールして、
OpenClaw がインストール元の出自情報を記録できるようにしてください。

パッケージ化された Docker イメージ内で同梱プラグインを開発する場合は、プラグインの
ソースディレクトリを、`/app/extensions/synology-chat` などの
対応するパッケージ内のソースパスにバインドマウントしてください。OpenClaw は、このマウントされたソースのオーバーレイを
`/app/dist/extensions/synology-chat` より先に検出します。単にコピーされたソースディレクトリは
使用されないため、通常のパッケージインストールでは引き続きコンパイル済みの dist が使用されます。

ランタイムフックをデバッグする場合：

- `openclaw plugins inspect <id> --runtime --json` は、モジュールを読み込む検査処理で得られた登録済みフックと診断情報を表示します。ランタイム検査では、キャッシュを使用せず、有効化も行わないレジストリを使用し、結果を表示する前に検査用の利用権を解放します。その解放に伴って必要になる破棄処理の完了を待機し、失敗した場合は成功結果を返しません。SDK ホストが検査から取得したプロバイダーコールバックを引き続き借用している場合、そのホストはコールバックを支えるリソースを保持し、後で破棄に失敗した場合は終了処理中に報告します。[保持される SDK 契約](https://docs.openclaw.ai/plugins/sdk-migration/compatibility-policy#retained-helper-contracts)を参照してください。この処理は実行中の Gateway を停止せず、コンテキストエンジンのファクトリーも呼び出しません。ランタイム検査で依存関係がインストールされることはありません。従来の依存関係の状態をクリーンアップするか、設定で参照されている、ダウンロード可能な欠落プラグインを復旧するには、`openclaw doctor --fix` を使用してください。
- `openclaw gateway status --deep --require-rpc` は、到達可能な Gateway の URL/プロファイル、サービス/プロセスの手掛かり、設定パス、および RPC の正常性を確認します。
- フックのみのプラグインがランタイム検査に表示されない場合は、その[フックの起動意図](https://docs.openclaw.ai/tools/plugin#plugin-hooks)を確認してください。プラグインの明示的な有効化とマニフェストの `activation.onCapabilities: ["hook"]`、または `allowConversationAccess: true` などの起動を指示する `plugins.entries.<id>.hooks` ポリシーのいずれかが必要です。全体の無効化、拒否、および制限的な許可リストが引き続き優先されます。
- 同梱されていない会話フック（`before_model_resolve`、`agent_turn_prepare`、`before_prompt_build`、`before_agent_reply`、`llm_input`、`llm_output`、`before_agent_run`、`before_agent_finalize`、`agent_end`）には `plugins.entries.<id>.hooks.allowConversationAccess=true` が必要です。
- `session_end` メタデータには会話へのアクセス権は不要です。その範囲が制限された `ctx.endedTranscript` リーダーにはアクセス権が必要で、付与されていない場合は `conversation-access-required` を報告します。

### プラグインインデックス

プラグインのインストールメタデータは、ユーザー設定ではなくシステム管理の状態です。インストールと更新では、使用中の OpenClaw 状態ディレクトリ内にある共有 SQLite 状態データベースに書き込まれます。`plugins.installedIndex` をキーとする `config_machine_state` 値には、破損または欠落したプラグインマニフェストのレコードを含む永続的な `installRecords` メタデータと、`openclaw plugins update`、アンインストール、診断、およびコールドプラグインレジストリが使用する、マニフェストから導出されたコールドレジストリキャッシュが格納されます。

読み取れないインデックスは、無効なデータではありません。権限、ロック、その他の読み取りエラーが発生すると、元のエラーによってフォールバック、移行、更新が停止します。データベースへのアクセスを復旧してから、`openclaw plugins registry` を再実行して状態を調べ、その後で修復を試みてください。検査が成功し、無効なインストールレコードが確認されない限り、`plugins.installedIndex` 行を削除しないでください。読み取りの失敗だけでは、削除する理由にはなりません。

状態スキーマ 13 を経由して従来のプラグインインデックスをアップグレードする際、不正な JSON や想定外の JSON 構造によってインストール台帳が破棄されることはなくなりました。移行処理は、元の行全体を `diagnostic_events` 内の `plugins.installedIndex.quarantine` に保存し、警告を記録して続行します。導出されたレジストリメタデータが破損していても、有効なインストールレコードは引き続き利用できます。`openclaw doctor --fix` または `openclaw plugins registry --refresh` を実行して、そのメタデータを再構築してください。無効なインストールレコードは無効とマークされたままで、保存された行または検証済みのバックアップからの復旧が必要です。空のインストールとして扱われることは決してありません。復旧レコードは、再オープン後も、通常の診断情報の保持処理後も残ります。保存に失敗した場合、移行はロールバックされ、従来の行はそのまま残ります。

`plugins.installs` は、廃止された手動設定項目です。ランタイムコマンドと更新コマンドは、SQLite のシステム状態にあるプラグインインデックスのみを読み取ります。通常のランタイム利用の前に `openclaw doctor --fix` を実行して、従来の設定レコードをインデックスにインポートし、廃止されたキーを削除してください。
