---
doc-schema-version: 1
read_when:
    - 利用可能ですぐに実行できるスキルを確認したい
    - ClawHub を検索したい、または ClawHub、Git、ローカルディレクトリからスキルをインストールしたい
    - インストール済みの ClawHub スキルを削除する必要がある
    - ClawHub のスキルを ClawHub で検証したい
    - スキルに必要なバイナリ、環境変数、設定が見つからない問題をデバッグしたい
summary: '`openclaw skills` の CLI リファレンス (search/install/update/verify/list/info/check/library/workshop)'
title: スキル CLI
x-i18n:
    generated_at: "2026-12-02T05:35:57Z"
    postprocess_version: locale-links-v2
    source_headings: ["# `openclaw skills`","## Commands","## Release trust","## Remove a ClawHub skill","## Personal skill library","## Skill Workshop","## Related"]
    prompt_version: 32
    source_hash: 6bef8aa3082611802dfda524324ffea1fe65139d70ff1a9d2203e742b3afb0fe
    source_path: cli/skills.md
    workflow: 17
---

# `openclaw skills`

ローカルのスキルの確認、ClawHub での検索、ClawHub、Git、ローカルディレクトリからの
スキルのインストール、ClawHub スキルの検証、ClawHub で追跡されているインストールの更新を行います。

プラグインパッケージには [`openclaw plugins`](/ja-JP/cli/plugins) を使用します。独立した
[ClawHub CLI](/ja-JP/clawhub/cli) は、[公開](/ja-JP/clawhub/publishing)、レジストリの
メンテナンス、[ClawHub スキルの削除](/ja-JP/cli/skills#remove-a-clawhub-skill)を行います。

関連項目：

- スキルシステム：[スキル](/ja-JP/tools/skills)
- スキルの作成：[スキルの作成](/ja-JP/tools/creating-skills)
- スキルワークショップ：[スキルワークショップ](/ja-JP/tools/skill-workshop)
- スキルの設定：[スキルの設定](/ja-JP/tools/skills-config)

## コマンド

```bash
openclaw skills search "calendar"
openclaw skills search --limit 20 --json
openclaw skills install @owner/<slug>
openclaw skills install @owner/<slug> --version <version>
openclaw skills install skills-sh:<owner>/<repo>/<slug>
openclaw skills install git:owner/repo
openclaw skills install git:owner/repo@main
openclaw skills install ./path/to/skill --as custom-name
openclaw skills install @owner/<slug> --force
openclaw skills install @owner/<slug> --force-install
openclaw skills install @owner/<slug> --acknowledge-install-policy-warning
openclaw skills install @owner/<slug> --agent <id>
openclaw skills install @owner/<slug> --global
openclaw skills update @owner/<slug>
openclaw skills update @owner/<slug> --force
openclaw skills update @owner/<slug> --force-install
openclaw skills update @owner/<slug> --acknowledge-install-policy-warning
openclaw skills update @owner/<slug> --global
openclaw skills update --all
openclaw skills update --all --agent <id>
openclaw skills update --all --global
openclaw skills verify @owner/<slug>
openclaw skills verify @owner/<slug> --json
openclaw skills verify @owner/<slug> --version <version>
openclaw skills verify @owner/<slug> --tag <tag>
openclaw skills verify @owner/<slug> --card
openclaw skills verify @owner/<slug> --global
openclaw skills list
openclaw skills list --eligible
openclaw skills list --json
openclaw skills list --verbose
openclaw skills list --agent <id>
openclaw skills info <name>
openclaw skills info <name> --json
openclaw skills info <name> --agent <id>
openclaw skills check
openclaw skills check --agent <id>
openclaw skills check --json
openclaw skills workshop list
openclaw skills workshop changes --limit 20
openclaw skills workshop show <name>
openclaw skills workshop archive <name> --reason "Superseded"
openclaw skills workshop restore <name>
```

読み取り専用の参照（`skills`、`skills list`、`skills check`、`skills info`）
は、無関係な設定に不備があっても利用できるため、その設定を修正しながらスキルを
確認できます。これらのコマンドは設定を修正したり書き換えたりしません。
インストールなどの変更操作には、引き続き有効な設定が必要です。

`search`、`update`、`verify` は ClawHub を直接使用します。`install @owner/<slug>`
は ClawHub ネイティブのスキルをインストールします。`install skills-sh:<owner>/<repo>/<slug>` は、
外部の掲載項目を同期先の正確な GitHub コミットに解決するよう ClawHub に要求します。
OpenClaw は skills.sh からダウンロードしません。これらの項目には
**ClawHub によるスキャン未実施**と表示され、この信頼状態は更新や検証を経ても
維持されます。所有権が確認済みのスキルや ClawHub によるスキャン済みのスキルには `@owner/<slug>` を使用します。
`install git:owner/repo[@ref]` は管理対象外の Git スキルをクローンし、`install
./path` はローカルのスキルディレクトリをコピーします。パスがディレクトリへのシンボリックリンクの場合、
インストーラーはリンク自体をインストールせず、リンク先のディレクトリをコピーします。
スキルディレクトリからは `openclaw skills install .` を、子ディレクトリからは `openclaw skills install ..` を
使用します。コピー元のフォルダーに、コピー先の
`skills/` ディレクトリを含めてはいけません。`SKILL.md` がワークスペースのルートにある場合は、
スキルを専用のフォルダーに移して、そこからインストールします。
Git とローカルのどちらからインストールする場合も、ルートにある `SKILL.md` を
同じ内容規則に従って読み込めなければ、コピー前に処理が失敗します。フロントマターに説明があり、
`skills.limits.maxSkillFileBytes` 以内である必要があります。ハードリンクされたコピー元ファイルは
新しいファイルとしてコピーされるため、ハードリンクを理由にチェックが失敗することはありません。デフォルトでは、`install`、
`update`、`verify` はアクティブなワークスペースの `skills/` ディレクトリを対象とし、
`--global` を指定すると、共有の管理対象スキルディレクトリを対象とします。`list`/`info`/`check`
と引数なしの `openclaw skills` は、選択されたゲートウェイに正式なスキル一覧を
要求します。リモートゲートウェイを使用する場合、`--agent` を省略すると、そのゲートウェイのデフォルトの
エージェントが使用されます。そのゲートウェイに設定された別のエージェントを選択するには `--agent <id>` を使用します。
そのエージェントをクライアント側で設定する必要はありません。
リモートゲートウェイが設定されている場合、または `OPENCLAW_GATEWAY_URL` が明示的に指定された場合、
クライアントのローカルスキルにフォールバックすることはありません。URL の欠落、接続の失敗、
認証エラーはそのまま表示されます。ローカルのスキル一覧にフォールバックできるのは、暗黙的に選択されたローカルゲートウェイが
利用できない場合に限られます。ワークスペースを使用するコマンドは、`--agent <id>`、設定済みのエージェントのワークスペース内にある場合の現在の
作業ディレクトリ、デフォルトのエージェントの順に、対象の
ワークスペースを決定します。

検索結果では、数値のバージョンラベルにのみ `v` を付け、既存のプレフィックスや
ビルド名は維持します。JSON 出力には、レジストリの元のバージョン値が保持されます。

保存済みの ClawHub サインイン設定を読み取れない場合や、形式に不備がある場合は、
警告が表示されます。リクエストは匿名で続行できます。その設定を修正するか、再度サインインします。

スキルの表では、説明が隣接する列と揃うように、水平タブをスペース1つに
置き換えて表示します。
JSON 出力では、説明やパスに含まれるタブと改行がエスケープされた文字として
保持されます。

`list`、`info`、`check` の人間が読みやすい形式の出力では、表示スタイルを適用する前に、インストール済みスキルのメタデータに含まれる端末の制御
シーケンスを無効化します。

`info` は、スキル名の完全一致、メタデータキーの順に照合します。キーによる照合、大文字小文字を区別しない照合、
区切り文字を正規化した照合では、それぞれスキルを1つに特定する必要があります。セレクターが曖昧な場合は、
検出順で選択せず、処理が失敗します。

`check` は、**スキル一覧への登録**、**実行準備状況**、**可視性**を区別します。

- **スキル一覧への登録**とは、OpenClaw が設定済みのルートまたは同梱のソースでスキルを検出し、
  その状態を報告できることを指します。
- **実行準備状況**とは、選択されたゲートウェイまたはノードでスキルが宣言した前提条件が満たされ、
  スキルを実行できる状態にあることを指します。
- **可視性**とは、エージェントのフィルターと呼び出しフラグを適用した後に、実行可能なスキルが選択されたエージェントの
  プロンプト、選択画面、またはコマンドインターフェースに
  表示されることを指します。

`check` は、エージェントによる除外とは別に、不足している前提条件を報告します。
エージェントの許可リストによって除外されたスキルも、**満たされていない要件**に表示されることがあります。
無効化されたスキルと、同梱の許可リストによってブロックされたスキルには、引き続きそれぞれ別の
実行準備状況の区分が適用されます。要件が不足しているスキルが表示された場合、そのスキルは一覧に
登録されていますが、現時点では実行できず、エージェントにも表示されません。モデルが正常に使えるようにするには、
報告された前提条件を先にインストールするか、設定します。

ワークショップのコマンドにも、同じ対象範囲が適用されます。明示的に選択したゲートウェイで
処理に失敗した後は、クライアントのローカル状態を読み取ったり変更したりすることはありません。意図的な
オフライン動作は、暗黙的に選択されたローカル
ゲートウェイでのみ引き続き利用できます。

Git またはローカルディレクトリからのインストールでは、ソースのルートに `SKILL.md` が必要です。
インストール用のスラッグは、`SKILL.md` のフロントマターにある有効な `name`、ソースディレクトリ名または
リポジトリ名の順で決まります。上書きするには `--as <slug>` を使用します。
`--version` は ClawHub 専用です。スキルのインストールでは、npm パッケージ指定や
ZIP などのアーカイブへのパスはサポートされません。`openclaw skills update` は ClawHub で追跡されている
インストールだけを更新します。更新で同じバージョンが再インストールされる場合、CLI は
`Reinstalled` を表示し、ローカルゲートウェイに即時の再スキャンを要求します。
`skills.load.watch` が無効な場合も同様です。

オンボーディングやスキル設定から開始される、ゲートウェイ経由のスキル依存関係のインストールでは、
別のリクエストパスである `skills.install` を使用します。

対話型ターミナルで `security.installPolicy` が `warn` を返すと、
OpenClaw は理由と検出事項を表示し、`type: '<skill>' to install
anyway`（または `update anyway`）と確認します。レビューの表示内容全体が 4,000
文字を超える場合、OpenClaw は確認を表示する前に停止します。先にポリシーの
出力を短縮するか、まとめます。回答が一致すると、処理を続行する前にステージング済みのスキルが
再評価されます。承認が拒否された場合や、対話なしで CLI コマンドを直接実行した場合は、
変更が確定する前に停止します。レビュー後に `--acknowledge-install-policy-warning` を指定すると、そのコマンドの実行で発生する
すべての警告を非対話形式で明示的に承認できます。
承認された警告はすべて、処理を続行する前に再評価されます。スキルの自動インストールや管理された
インストールでは、このフラグを直接使用できません。同等の CLI コマンドがあれば、
それを直接実行します。なければ、レビュー済みのリクエストに対して `security.installPolicy` が
`allow` を返すように変更し、管理されたインストールを再試行します。`--force` と
警告の確認は、どちらも `block` やポリシーの失敗を無効にしません。

注記：

処理中の検索やトレンドのリクエストを、結果を表示せずにキャンセルするには、Ctrl-C を押します。
処理中の `verify` と `verify --card` の読み取りも、同様にキャンセルできます。

| フラグ／動作 | 説明 |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `search [query...]` | 任意の検索クエリ。省略すると、ClawHub のトレンドスキルフィードを閲覧できる。 |
| `search --limit <n>` | 返される結果の件数に上限を設定する。 |
| `install git:owner/repo[@ref]` | Git からスキルをインストールする。ブランチ参照には、`git:owner/repo@feature/foo` のようにスラッシュを含めることができる。 |
| `install ./path/to/skill` | ルートに `SKILL.md` を含むローカルディレクトリをインストールする。 |
| `install --as <slug>` | Git またはローカルディレクトリからインストールする際、自動判定されたスラッグを上書きする。 |
| `install --version <version>` | ClawHub ネイティブのスキル参照に適用され、`skills-sh:` 参照には適用されない。ミラー参照は、同期されたコミットをすでに一意に特定している。 |
| `install --force` | 同じスラッグを持つ既存のワークスペース内のスキルフォルダーを上書きする。 |
| `update --force` | インストール済みファイルが記録されたインストール時のダイジェストと一致しなくなっていても、追跡対象のスキルを置き換える。この指定がなければ、更新時にローカルの変更が保持される。ダイジェストの記録が導入される前にインストールされたスキルは、以降の更新を検証できるようにするため、一度強制更新する必要がある。該当するスキルは個別に強制更新する。`--all --force` は、ローカルでの変更が検出されたスキルも置き換える。 |
| `install/update --force-install` | GitHub をソースとする保留中の ClawHub スキルを、ClawHub のスキャンが完了する前にインストールする。 |
| `--global` | 共有の管理対象スキルディレクトリを対象にする。`--agent <id>` とは併用できない。 |
| `--agent <id>` | 設定済みのエージェントワークスペースを 1 つ選択して対象にする。現在の作業ディレクトリに基づく自動判定より優先される。 |
| `update @owner/<slug>` | 追跡対象のスキルを 1 つ更新する。ワークスペースの代わりに共有の管理対象スキルディレクトリを対象にするには、`--global` を追加する。 |
| `update --all` | 選択したワークスペースで追跡対象となっている ClawHub スキルを更新する。`--global` を指定すると、共有の管理対象スキルディレクトリが対象になる。 |
| `verify @owner/<slug>` | デフォルトでは、ClawHub の `clawhub.skill.verify.v1` JSON エンベロープを出力する。機械可読出力を明示的に指定する表記として `--json` が使用できる。互換性のため、スキルがすでにインストールされているか、一意に特定できる場合は、スラッグだけでも指定できる。所有者を明示した参照を使うと、公開元を一意に特定できる。 |
| `verify` の来歴情報 | ClawHub がサーバー側で解決したソースの来歴情報を返す場合、検証結果の JSON には、特定のコミットに固定された `openclaw.verifiedSourceUrl` も含まれる。取得できないソース URL や自己申告のソース URL は、生の来歴情報エンベロープにのみ残り、上位フィールドには反映されない。 |
| `verify` のバージョンセレクター | `verify` は、インストール済みの ClawHub スキルに `.clawhub/origin.json` を使用し、インストール元のレジストリに照らしてインストール済みのバージョンを検証する。`--version` と `--tag` はバージョンセレクターを上書きするが、インストール元のメタデータがある場合は、そのレジストリを引き続き使用する。 |
| `verify --card` | JSON の代わりに、生成されたスキルカードの Markdown を出力する。ClawHub が `ok: false` または `decision: "fail"` を返した場合は、ゼロ以外の終了コードで終了する。 |
| スキルカードのフィンガープリント | インストール済みの ClawHub バンドルには、生成された `skill-card.md` が含まれることがある。OpenClaw は検証結果を ClawHub サーバーの判定として扱い、生成されたカードによってバンドルのフィンガープリントが変わったという理由だけで、インストール済みのスキルを拒否することはない。 |
| `check --agent <id>` | 選択したエージェントのワークスペースを確認し、準備ができているスキルのうち、そのエージェントのプロンプトやコマンドのインターフェースで実際に参照できるものを報告する。 |
| `workshop --agent <id>` | Workshop の末端コマンドの前後どちらでも指定できる。例として、`workshop --agent <id> list` や `workshop list --agent <id>` がある。両方で指定した場合は、末端コマンド側の値が優先される。 |
| `list` | サブコマンドを指定しない場合のデフォルトの動作。 |
| `list`/`info`/`check` の出力 | 整形された出力は標準出力に送られる。`--json` を指定した場合も、パイプやスクリプトで利用できるよう、機械可読データは標準出力に送られる。 |

完全なスキャンレポートに対応するサーバーでは、ClawHub がレポートを保持している場合、検証結果の JSON に
`security.scannerReports.aig`（上流の完全な SARIF レポート）と `security.scannerReports.skillspector`（上流の完全な JSON レポート）が含まれる。
スキャン結果のネストされたフィールドは、カバレッジや分析が完了しなかった箇所の詳細も含め、そのまま返される。
完全な出力が保持されていない古いスキャンなど、レポートを取得できない場合は `null` となり、
代わりに要約が返されることはない。
古いサーバーでは `security.scannerReports` 自体が省略される場合がある。`verify` は
保存済みのスキャン結果を読み取り、新しいスキャンは開始しない。検証レスポンスの上限は
64 MiB。これを超えるレスポンスは明示的にエラーとなり、レポートの一部だけが
出力されることはない。その他の ClawHub JSON リクエストの上限は引き続き 16 MiB。

## リリースの信頼性

コミュニティが公開した ClawHub スキルのインストールと更新では、ダウンロード前に信頼性を確認する。
バージョン付きのコミュニティアーカイブのリリースには、そのリリース固有の信頼性メタデータを使用する。
リゾルバーを利用する GitHub スキルでは、ClawHub のインストールリゾルバーが、
固定されたコミットを返す前にスキャンと強制インストールのポリシーを適用する。
GitHub をソースとする保留中のスキルをスキャン完了前にインストールするには、`--force-install` を使用する。
悪意がある、またはブロックされているコミュニティリリースは拒否される。レビュー判定の場合は、
ClawHub の監査概要と詳細へのリンクをそのまま出力してから処理を続行する。
ClawHub の公式スキル公開元と OpenClaw に同梱されているスキルソースは、
このリリースの信頼性チェックをスキップする。

## ClawHub スキルを削除する

ClawHub で追跡されているスキルを削除するには、スタンドアロンの ClawHub CLI を使用する。
CLI がインストールされていない場合は、先に以下のコマンドでインストールする。

```bash
npm i -g clawhub
clawhub uninstall @owner/my-skill
```

CLI は、スキルディレクトリと対応する `.clawhub/lock.json` エントリを削除する前に確認を求める。
元の `skills-sh:` 参照ではなく、インストール済みスキルの所有者を明示した名前か、
スラッグのみを指定する。

スキルのインストール先と同じルートを選択する。エージェント固有のスキルの場合は
そのエージェントのワークスペースを、`--global` でインストールした共有スキルの場合は
OpenClaw の状態ディレクトリを指定する。

```bash
clawhub --workdir /path/to/agent-workspace uninstall @owner/my-skill
clawhub --workdir ~/.openclaw uninstall @owner/my-skill
```

`OPENCLAW_STATE_DIR` が設定されている場合、共有スキルには
そこで設定された状態ディレクトリを使用する。

```bash
clawhub --workdir "$OPENCLAW_STATE_DIR" uninstall @owner/my-skill
```

デフォルトの[スキル変更監視](https://docs.openclaw.ai/tools/skills#snapshots-and-refresh)は、次のエージェントターンで
削除を検知する。監視が無効な場合は、新しいセッションを開始する。

## 個人用スキルライブラリ

`openclaw skills library` は、選択したゲートウェイ上で、識別された呼び出し元のスキルを管理する。
コントロール UI やエージェントのワークフローと同じ、所有者を考慮するサービスを使用する。
CLI ホストでは、ライブラリのデータベースにもリビジョンディレクトリにも
一切書き込まない。

```bash
openclaw skills library --help
```

人間が読む形式のライブラリメタデータでは、端末制御シーケンスを無効化し、
埋め込まれたタブや改行を目に見えるエスケープ表記で表示する。JSON では元の値が保持される。
`library read` は、指定したスキルと補助ファイルの内容をそのまま出力する。

自分のライブラリを一覧表示する。

```bash
openclaw skills library list --scope mine --json
```

`SKILL.md` を含むディレクトリから非公開スキルを作成する。

```bash
openclaw skills library create ./my-skill --slug my-skill
```

編集する前に、対象の安定した ID と現在のリビジョンを読み取ります。

```bash
openclaw skills library read <skill-id> --json
```

補助ファイルを保持したまま、指示だけを更新します。

```bash
openclaw skills library update <skill-id> ./SKILL.md --expected-revision <revision-hash>
```

ディレクトリを入力に指定すると、バンドル全体が置き換わります。`SKILL.md` を単体で入力に指定すると、
現在の補助ファイルが保持されます。ファイルを明示的に削除するには、`--delete-file <relative-path>` を繰り返し指定します。
更新時には読み取ったリビジョンを照合します。競合した場合は強制的に上書きせず、
新しい内容を確認する必要があります。
リビジョンには、バイナリアセットや実行可能フラグも含め、補助ファイルが含まれます。

ZIP を非公開でインポートします。

```bash
openclaw skills library import ./my-skill.zip --slug my-skill
```

名前の末尾が
`.zip` のディレクトリも含め、ローカルのバンドルディレクトリも指定できます。ディレクトリのインポートには、`SKILL.md` と補助ファイルが含まれます。

ライブラリを公開せずに、ClawHub のスキルをインポートします。

```bash
openclaw skills library import @owner/<slug> --clawhub --slug my-skill
```

`--version <version>` は ClawHub のバージョンを指定するもので、`--clawhub` が必要です。
`share`、`unshare`、`transfer`、`enable`、`disable`、`remove`、`rollback`
は `<skill-id> --expected-revision <hash>` を受け取ります。ロールバックには
`--revision <retained-hash>` も必要です。

特定のリビジョンを既存のセッションに追加します。

```bash
openclaw skills library attach --session <session-key> --skill-id <skill-id> --revision <revision-hash>
```

`detach` は同じセッションとスキル ID を受け取ります。選択済みのスキルを 1 つ更新します。

```bash
openclaw skills library refresh --session <session-key> --skill-id <skill-id>
```

`--skill-id` を省略すると、選択済みのスキルがすべて更新されます。その時点でライブラリ内の各スキルに
アクセスできる必要があります。選択済みのスキルが、現在の呼び出し元のライブラリの内容で
置き換わることはありません。各操作では、次のターンにどう反映されるかが報告されます。

`list --session <session-key>` を使うと、セッションを変更せずに、選択済みのリビジョンと
追加できるスキルを確認できます。`read --session <session-key>`
には `--revision <hash>` も必要で、読み取るのは指定された選択済みのリビジョンだけです。
他の非公開リビジョンを公開したり、それらの編集権限を付与したりすることはありません。

個人ライブラリを操作するには、認証済みのゲートウェイプロファイルが必要です。単一ユーザーの
ゲートウェイでは、コントロール UI と、トークンまたはパスワードで認証された CLI 接続は、
CLI 接続がプレゼンスに表示されない場合でも、同じ永続的な所有者プロファイルを使用します。
所有者は共有され、クライアントごとに個別のサインインが行われるわけではありません。
明示的に選択したリモートゲートウェイが、クライアント側のローカルな個人ライブラリに
フォールバックすることはありません。

スキルを共有するとチームメンバーが利用できるようになりますが、編集権限は付与されません。
所有権をチームに移すには、管理者権限が必要です。保存した内容は
デフォルトで新しいセッションに反映されます。既存のセッションに反映するには、スキルを明示的に追加するか、
選択済みのスキルを更新します。削除しても、すでに選択されているリビジョンは保持されます。
[個人ライブラリの所有権とリビジョン](https://docs.openclaw.ai/tools/skills#personal-skills-on-a-shared-gateway)を参照してください。

## スキルワークショップ

`openclaw skills workshop` は、選択したエージェントの学習済みスキル（ワークショップ）を
確認および管理します。エージェント自身がこれらのスキルを作成し、更新します。変更のたびに
直前のバージョンが先に保存され、変更はすぐに適用されます。
[スキルワークショップ](/ja-JP/tools/skill-workshop)を参照してください。

```bash
openclaw skills workshop list
openclaw skills workshop changes --limit 20
openclaw skills workshop show release-notes
openclaw skills workshop show release-notes --file references/checklist.md
openclaw skills workshop show release-notes --version <version-id>
openclaw skills workshop archive release-notes --reason "Superseded by deploy-notes"
openclaw skills workshop restore release-notes
openclaw skills workshop restore release-notes --version <version-id>
```

| コマンド                                        | 説明                                                                                                                      |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `list`                                         | 有効な学習済みスキルを使用回数付きで一覧表示し、アーカイブ済みのスキルと保留中の下書きも表示します。自律モードとスキルのルートディレクトリも表示します。 |
| `changes [--limit <n>]`                        | 最近の変更を新しい順に表示します。変更を行った主体（`agent`、`review`、`curator`、`user`）、操作、保存済みバージョンの ID が含まれます。  |
| `show <name> [--file <path>] [--version <id>]` | 有効なスキルまたは保存済みバージョンから、`SKILL.md` または補助ファイル 1 つを出力します。                                                   |
| `archive <name> [--reason <text>]`             | スキルを、そのスキルが属するエージェントから見えないようにします。スキルは引き続き復元できます。                                                                      |
| `restore <name> [--version <id>]`              | 最新の保存済みバージョン、または指定したバージョンを復元します。現在有効な内容は先に保存されるため、復元を取り消せます。               |

すべてのワークショップコマンドで `--agent <id>` と `--json` を指定できます。リモートゲートウェイを使用する場合は、
`--agent` を省略すると、そのゲートウェイのデフォルトエージェントが使用されます。`--agent <id>` を指定すると、
ゲートウェイ上の別のエージェントを選択できます。そのエージェントがクライアントに存在する必要はありません。

`archive` と `restore` は、変更履歴では `user` として扱われます。アーカイブ操作が保存済みバージョンを返す場合、
出力される取り消しコマンドには `--agent <id>` と `--version <id>` が含まれます。現在のディレクトリで別のエージェントが選択されている場合や、
スキルに新しいバージョンがある場合でも、そのスナップショットを復元します。
スナップショットの有効期限が切れている場合、コマンドはエラーを出力します。
`restore` を `--version` なしで実行すると、従来どおり最新の保存済みバージョンが選択されます。

`workshop list` が人間向けに表示するルートパスでは、端末の制御文字を無効化し、
パスに含まれる改行とタブを目に見えるエスケープ表記で表示します。`--json` は
元のパスを保持し、ディスク上で使用されるディレクトリも変わりません。

## 関連項目

- [CLI リファレンス](/ja-JP/cli)
- [スキル](/ja-JP/tools/skills)
