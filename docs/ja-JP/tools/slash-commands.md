---
read_when:
    - チャットコマンドの使用や設定
    - コマンドルーティングや権限のデバッグ
    - スキルコマンドが登録される仕組み
sidebarTitle: Slash commands
summary: 利用可能なすべてのスラッシュコマンド、ディレクティブ、インラインショートカット — 設定、ルーティング、インターフェースごとの動作。
title: スラッシュコマンド
x-i18n:
    generated_at: "2026-12-02T05:57:18Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Three command types","## Fork a conversation","## Configuration","## Command list","### Core commands","### Bundled plugin commands","### Skill commands","## `/tools`: what the agent can use now","## `/loop`: recurring conversation work","## `/model`: model selection","## `/config`: on-disk config writes","## `/mcp`: MCP server config","## `/debug`: runtime-only overrides","## `/plugins`: plugin management","## `/trace`: plugin trace output","## `/btw`: side questions","## Surface notes","## Provider usage and status","## Related"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","directive-behavior-details"],["accordionOpen","sessions-and-runs"],["accordionOpen","model-and-run-controls"],["accordionOpen","verbose-trace-fast-reasoning-safety"],["accordionOpen","model-switching-details"],["accordionOpen","discovery-and-status"],["accordionOpen","skills-allowlists-approvals"],["accordionOpen","subagents-and-acp"],["accordionOpen","owner-only-writes-and-admin"],["accordionOpen","voice-tts-channel-control"],["accordionOpen","skill-command-dispatch"],["accordionOpen","native-command-arguments"],["accordionOpen","session-scoping-per-surface"],["accordionOpen","slack-specifics"],["accordionOpen","fast-path-and-inline-shortcuts"],["accordionOpen","argument-notes"]]
    source_hash: dbbd6987c29a77dd4b212e4e17e4214c612b76cc88f7c0a888ed91a08fd15bd6
    source_path: tools/slash-commands.md
    workflow: 17
---

ゲートウェイがテキストのスラッシュコマンド、ディレクティブ、インラインショートカットを認識するのは、
送信者のテキストが`/`で始まる場合に限られる（先頭の空白やチャネル固有のボット宛て指定は許可される）。
`Send /model to choose another model.`のような通常の文章や引用は
変更されない。
先頭のディレクティブの後にはタスクを続けることができ、ほかのディレクティブと連結することもできる。
例として`/think high /verbose on explain this code`がある。メッセージが
`/`で始まる場合、連結されたディレクティブは従来どおり解析される。この解析では
Markdownの引用構文は考慮されない。
ホストでのみ実行するbashコマンドには`! <cmd>`を使用する（`/bash <cmd>`はそのエイリアス）。
感嘆符は、必要なグループメンションがあればその直後に、コマンドテキストの先頭に置く必要がある。
感嘆符で始まるコマンドには引き続き、コマンド実行の認可と昇格されたアクセス権が必要となる。
`hello ! poll`のようなテキストや`![diagram](image.png)`のようなMarkdown画像は、通常のチャットとして扱われる。

会話がACPセッションに紐付けられている場合、通常のテキストはACP
ハーネスに送られる。ゲートウェイ管理コマンドは引き続きローカルで処理される。`/acp ...`は常に
OpenClawのコマンドハンドラーに届き、`/status`と`/session`は、
そのインターフェースでコマンド処理が有効な場合にローカルで処理される。

## 3種類のコマンド

<CardGroup cols={3}>
  <Card title="コマンド" icon="terminal">
    ゲートウェイが処理する単独の`/...`メッセージ。
    メッセージにはコマンドだけを含めて送信する必要がある。
  </Card>
  <Card title="ディレクティブ" icon="sliders">
    `/think`、`/fast`、`/verbose`、`/trace`、`/reasoning`、`/elevated`、
    `/exec`、`/model`、`/queue`は、モデルがメッセージを処理する前に
    解釈される。ほとんどのディレクティブは単独で送信するとセッション設定を保存する。コマンドと
    配信された確認応答は会話履歴に残る。`/exec`のセキュリティと
    承認のオプションは、それを含むメッセージにのみ適用される。
  </Card>
  <Card title="インラインショートカット" icon="bolt">
    `/help`、`/commands`、`/status`、`/whoami`は即座に実行され、モデルに残りのテキストが渡される前に
    取り除かれる。認可された送信者のみが使用できる。
  </Card>
</CardGroup>

<AccordionGroup>
  <Accordion title="ディレクティブの動作の詳細">
    - インラインディレクティブは、モデルがタスクテキストを処理する前に取り除かれる。
      残りのテキストの空白や改行は、コードのインデントも含めて
      保持される。取り除かれるのは、認識されたディレクティブとその引数、
      および隣接する区切り文字（単独で1行を占める場合はその行の改行）のみ。
      認識対象のディレクティブを含まないテキストは変更されない。
      追加されたプロンプトコンテキストでは、テキストコマンドの検索やディレクティブの除去は行われない。
    - 送信者のテキストをエンベロープや送信者ラベルでラップする連携では、
      コマンドそのもののテキストを`CommandBody`または`BodyForCommands`として渡す必要がある。ラップされた`Body`
      だけではコマンドとして認識されなくなった。スラッシュで始まるプレーンテキストの`Body`は引き続き動作する。
    - `How does /queue work?`や`Use /model openai/gpt-5.4`のような通常の文章は、
      モデルやディレクティブの引数が有効でも変更されない。後続の行に
      スラッシュがあっても、通常の文章を含むメッセージはコマンドにならない。ネイティブの
      `/queue`コマンドと先頭の`/queue:`構文では、引き続き引数が検証される。
      `/queue backlog`のようにモードを誤入力すると、引き続きエラーになる。
    - **ディレクティブのみ**のメッセージ（ディレクティブだけを含むメッセージ）では、
      設定がセッションに保存され、確認応答が返される。コマンドの原文と
      配信された確認応答は、それぞれユーザーとアシスタントのメッセージとして
      後続のターン用に保持される。
      `/exec security=... ask=...`は例外で、これらのオプションは現在のメッセージにのみ適用され、
      後続のターンには一切影響しない。タスクと一緒に指定する。
      セッション全体のポリシーには[セッションの権限モード](/gateway/permission-modes)を使用する。
      `/exec host=... node=...`では引き続き配置設定が保存される。
    - タスクテキストを含む**スラッシュで始まるメッセージ**では、ディレクティブはインラインヒントとして機能し、
      セッション設定は**保存されない**。
      モデル選択は例外で、認可されたインラインの`/model`または
      設定済みの`/<alias>`を使うと、選択がセッションに保存される。所有者または管理者向けの`-a`
      と`-g`のスコープでは、選択したデフォルト値の更新も要求される。
    - ディレクティブは**認可された送信者**にのみ適用される。`commands.allowFrom`
      が設定されている場合は、それだけが許可リストとして使用される。それ以外の場合は、
      チャネルの許可リスト、ペアリング、常時適用されるアクセスグループの制御に基づいて認可が決まる。
      認可されていない送信者のディレクティブはプレーンテキストとして扱われる。
  </Accordion>
</AccordionGroup>

共通ディスパッチャーを介して配信されたコマンドへの応答は、すべてのチャネルで
会話の一部になる。DiscordとTelegramのネイティブコマンドメニューやボタンでの選択、
Slackの引数メニュー、Mattermostのモデル選択でのやり取りも、配信後に保持される。
これらのやり取りは、セッション履歴と後続のモデルコンテキストに含まれる。読み取り専用の
`/status`の応答と高速な`/approve`のやり取りは履歴に表示され続けるが、
エージェントの会話コンテキストには入らず、進行中のターンも中断しない。ターンの進行中に配信されたその他のやり取りは、
そのターンの処理が終わった後に記録される。これにより、進行中の応答を維持しつつ、
そのやり取りを後続のモデルコンテキストに含められる。
ログインコード、ペアリングコード、
ログインURL、および機密性の高い`/config set`や`/debug set`の値は、
記録用のコピーではマスキングされる。配信される指示とコマンドの実行は変わらない。
`/new`と`/reset`は、コマンドと確認応答を新しいセッションに記録し、
元の会話記録は変更しない。`/stop`はコマンドを中止通知とともに
記録する。`/btw`と`/side`は引き続き一時的な扱いとなる。通常のメッセージの編集や削除で
会話記録の履歴が書き換わることはない。

## 会話をフォークする

Telegramのフォーラムトピックで /fork [title] を使用すると、
同じスーパーグループ内に並列のトピックが作成される。スレッドバインディングを有効にする必要があり、ボットには**Manage
Topics**権限が必要となる。DM、チャネルへのダイレクトメッセージのトピック、スレッドのないグループには対応していない。
元のトピックは既存のセッションを保持し、新しいトピックでの以後の返信には
コピーされたセッションが使われる。新しいトピックを閲覧できるメンバーは、同じスーパーグループ内で変わらない。

新しいトピックの冒頭には、参照可能な表示済みテキストメッセージのうち、直近3件が原文のまま
抜粋として投稿される。フォークされたセッションは既存の会話スナップショットを引き継ぎ、
コンテキストはこの抜粋に限定されない。非表示の推論とツール出力は投稿されない。
コピーされた抜粋内のリンクやメンションによって、人に通知が送られたり、プレビューが展開されたりすることはない。
フォーク元でターンが進行中の場合は、最後に完了したターンまでが引き継がれ、
生成途中の応答は含まれない。フォークによってワークスペースが複製されたり、ファイルへの変更や外部への影響が取り消されたりすることはない。

コントロールUIで`/fork [title]`を入力すると、**会話をフォーク**と同じ操作が実行され、
新しいセッションが選択される。引き継いだメッセージはすでに履歴に表示されるため、
UIが同じ内容を抜粋として重複して挿入することはない。**ここからフォーク**は引き続き
メッセージ単位の別の操作で、選択したユーザーメッセージの直前までを引き継ぐ。

セッションの系譜と、どこまで履歴を引き継いだかは、既存のセッションの
フォーク記録に基づく。チャネルの設定と抜粋の配信はそれぞれ独立して失敗する可能性があり、
コマンドはセッションのコピー、ネイティブスレッドの作成、抜粋の配信がそれぞれ確認できたかを
報告する。コピー済みと確認できたセッションや作成済みと確認できたスレッドは、その後に
失敗が起きても保持される。再試行する前に、報告された結果とスレッド一覧を確認する。
確認応答が失敗を示していても、何も作成されていないと判断してはならない。

<a id="config" />

## 設定

```json5
{
  commands: {
    native: "auto",
    nativeSkills: "auto",
    text: true,
    bash: false,
    bashForegroundMs: 2000,
    config: false,
    mcp: false,
    plugins: false,
    debug: false,
    restart: true, // enables /restart and /update
    ownerAllowFrom: ["discord:user:123456789012345678"],
    allowFrom: {
      "*": ["user1"],
      discord: ["user:123"],
    },
  },
}
```

<ParamField path="commands.text" type="boolean" default="true">
  チャットメッセージ内の `/...` の解析を有効にする。ネイティブコマンドに対応していないインターフェース
  （WhatsApp、WebChat、Signal、iMessage、Google Chat、Microsoft Teams）では、
  `false` に設定していてもテキストコマンドを使用できる。
</ParamField>

<ParamField path="commands.native" type='boolean | "auto"' default='"auto"'>
  ネイティブコマンドを登録する。自動設定では、Discord と Telegram で有効、Slack で無効になる。
  ネイティブコマンドに対応していないプロバイダーでは無視される。チャンネルごとに
  `channels.<provider>.commands.native` で上書きできる。Discord では、`false` を指定するとスラッシュコマンドの
  登録を省略する。以前に登録したコマンドは、削除するまで表示される場合がある。
</ParamField>

セッションのチャンネルでテキストコマンドとネイティブコマンドの両方が無効な場合、システムプロンプトには
`/reasoning` と `/status` のヒントが含まれない。ガイダンスにはチャンネル単位の
ネイティブコマンド設定が使われる。アカウント単位の上書き設定は異なる場合がある。テキストコマンドのみのインターフェースでは、ヒントが引き続き表示される。

<ParamField path="commands.nativeSkills" type='boolean | "auto"' default='"auto"'>
  対応している場合、スキルコマンドをネイティブコマンドとして登録する。自動設定では、
  Discord と Telegram で有効、Slack で無効になる。
  `channels.<provider>.commands.nativeSkills` で上書きできる。
</ParamField>

<ParamField path="commands.bash" type="boolean" default="false">
  ホストのシェルコマンドを実行するための `! <cmd>`（エイリアスは `/bash <cmd>`）を有効にする。
  `tools.elevated` の許可リストが必要。
</ParamField>

<ParamField path="commands.bashForegroundMs" type="number" default="2000">
  bash がバックグラウンドモードに切り替わるまでの待機時間
  （`0` を指定すると即座にバックグラウンドに切り替わる）。
</ParamField>

<ParamField path="commands.config" type="boolean" default="false">
  `/config`（`openclaw.json` の読み書き）を有効にする。オーナー専用。
</ParamField>

<ParamField path="commands.mcp" type="boolean" default="false">
  `/mcp`（`mcp.servers` 配下にある OpenClaw 管理の MCP 設定の読み書き）を有効にする。オーナー専用。
</ParamField>

<ParamField path="commands.plugins" type="boolean" default="false">
  `/plugins`（プラグインの検出、ステータスの確認、インストール、有効化、無効化）を有効にする。書き込みはオーナー専用。
</ParamField>

<ParamField path="commands.debug" type="boolean" default="false">
  `/debug`（実行時のみの設定の上書き）を有効にする。オーナー専用。
</ParamField>

<ParamField path="commands.restart" type="boolean" default="true">
  `/restart`、`/update`、外部チャットでの `gateway` ツールの再起動および更新アクション、外部からの `SIGUSR2` の再起動リクエストを有効にする。`gateway` のクリーンアップでは再起動は発生せず、この設定にも依存しない。
</ParamField>

<ParamField path="commands.ownerAllowFrom" type="string[]">
  オーナー専用コマンドを使うインターフェース向けの明示的なオーナー許可リスト。
  `commands.allowFrom` および DM ペアリングによるアクセスとは別に管理される。CLI でペアリングを承認すると、
  最初のオーナーが記録される。Control UI でのペアリングには、オーナーを明示的に指定するチェックボックスがある。アクセスを許可された
  オーナー以外のユーザーが `/restart` や `/update` などのオーナー専用コマンドを使用すると、
  拒否応答が返り、その送信者 ID に対応する正確な設定コマンドが示される。
  チャンネルでユーザーを直接指定するターゲットを使用する。たとえば、`discord:user:123456789012345678`
  や `telegram:123456789` が該当する。ユーザーと共有の会話を区別するためにチャンネルで必要な場合、Doctor は
  `user:` を保持する。これにより、コマンドの認可とハートビートの配信の両方で
  同じオーナーを使用できる。
  過去の更新でその種別が削除された場合は、`openclaw doctor --fix` を実行する。Doctor は該当する
  設定のバックアップ履歴からのみ、その種別を復元する。該当する履歴がなければ、
  ユーザー ID を確認した後に修正すべきオーナーエントリを正確に示す。
</ParamField>

チャンネルプラグインは、各自の `enforceOwnerForCommands` ポリシーでコマンドへのアクセスを
オーナーのみに制限できる。これはプラグインの動作であり、
`openclaw.json` の設定ではない。ワイルドカードを指定したコマンド許可リストでも、この制限は回避できない。

<ParamField path="commands.allowFrom" type="object">
  コマンドの認可に使うプロバイダー別の許可リスト。設定されている場合、
  `operator.admin` で接続を許可された Gateway クライアントを除き、コマンドとディレクティブの認可は
  このリスト**のみ**に基づく。全体のデフォルトには `"*"` を使用する。
  プロバイダー固有のキーが全体のデフォルトに優先する。Discord の送信者エントリには、ユーザー ID 単体、
  または `user:<id>` と `discord:<id>` のエイリアスを指定できる。
</ParamField>

`commands.allowFrom` が設定されていない場合、コマンドの認可は
チャンネルの許可リストとペアリング状態に従う。チャンネルの許可リストが参照する
アクセスグループのエントリは自動的に解決される。コマンド単位で
アクセスグループを切り替える設定はない。

ログイン時に本人確認済みの Gateway ユーザーは、どちらのコマンド許可リストでも
ユーザーのプロファイル ID で照合できる。帰属を示す目的でのみ使われる共有オーナープロファイルは
送信者エントリではないため、照合が成立することはない。この場合はクライアントに許可されたスコープで
認可が決まる。内部で生成された呼び出し元は、人間のユーザーのプロファイルを借用できない。UI 以外の
Gateway クライアントでは、`cli` などのアプリケーション ID による照合も引き続き行われる。
オペレーター UI クライアントでは、アプリケーション ID による照合は行われない。既存のオペレータースコープと
コマンドの有効化設定は引き続き適用される。

`operator.admin` で接続を許可された Control UI および WebChat からのチャットターンは、
一致するエントリがなくても `commands.allowFrom` のチェックを通過する。このようなクライアントはすでに
`commands.allowFrom` を編集できるため、コマンドを制限しても保護にはならない。Gateway は
ターン開始時のアクセス許可判定でこれを一度だけ決定する。

共有トークンまたはパスワードでサインインするその他の Gateway クライアントには
ユーザーのアイデンティティがないため、`"*"` キー配下の送信者エントリには一致しない。
これらのクライアントが引き続きコマンドを使用できるようにするには、`operator.admin` を付与するか、
チャンネルの送信者をチャンネル別のキー（例として `commands.allowFrom.telegram`）配下に列挙し、
`"*"` キーを省略する。キーを省略した場合、Gateway クライアントは自身のオペレータースコープを使用する。
拒否された Gateway クライアントにはこのポリシーを明示した拒否応答が返り、拒否されたネイティブコマンドにも
拒否応答が返る。チャンネルの送信者からのテキストコマンドが拒否された場合は、応答が返らない。

セッションコマンド `/new` と `/reset`（`/reset soft` を含む）は、
コマンドをオーナーのみに制限しないチャンネルで、そのチャンネルによって認可された送信者が引き続き使用できる。
これは、送信者が `commands.ownerAllowFrom` に含まれていない場合も同様。
適用対象の `commands.allowFrom` ポリシーが引き続き優先される。送信者が拒否された場合や
明示的に空のリストが設定されている場合は、チャンネル側のアクセス許可にフォールバックできない。
リセットの許可によって、他のコマンドやオーナー専用操作の権限が付与されることはない。スコープが明示された
Gateway 内部の呼び出し元にも、リセットには `operator.admin` が必要。
リクエストと応答がいずれも WebChat 内で完結する場合、`/new` と `/reset` の
コマンドが拒否されると、権限がないことが表示される。コマンドが拒否された場合、要求されたリセットは行われず、
コマンドに続くテキストも処理されない。アイドル時や日次の通常のセッション切り替えは引き続き適用される。
Gateway 管理者にセッションのリセットを依頼するか、コマンドを付けずにメッセージを送信する。

`/new` と `/reset` を単独で使用した場合の確認応答では、モデルのターンは開始されず、
モデルに由来する思考と推論のデフォルト設定も参照されない。コマンドに続くテキストは、
引き続き設定済みのモデルと推論設定で処理される。

## コマンド一覧

コマンドの提供元は3つある。

- **コアの組み込みコマンド：** `src/auto-reply/commands-registry.shared.ts`
- **プラグインコマンド：** プラグインによる `registerCommand()` の呼び出し
- **スキルコマンド：** インストール済みのスキルがエクスポートし、
  `src/auto-reply/commands-registry-list.ts` でまとめられるコマンド

利用可否は、設定フラグ、チャンネルのインターフェース、プラグインのインストールおよび有効化の状態、
インストール済みのスキルによって決まる。

### コアコマンド

<AccordionGroup>
  <Accordion title="セッションと実行">
    | コマンド | 説明 |
    | --- | --- |
    | `/new [model\|default]` | 現在のセッションをアーカイブして新しいセッションを開始する。`default` はモデルの固定を解除する |
    | `/reset [soft [message]]` | 現在のセッションをそのままリセットする。`soft` は会話履歴を保持し、再利用していた CLI バックエンドのセッション ID を破棄して、起動処理を再実行する |
    | `/name <title>` | 現在のセッションに名前を付けるか、名前を変更する。タイトルを省略すると、現在の名前と候補が表示される |
    | `/fork [title]` | 現在の会話を独立したセッションにコピーする。対応するチャネルスレッドでは、同じ親の下に新しいスレッドを作成する |
    | `/compact [instructions]` | セッションのコンテキストを圧縮する。[コンテキストの圧縮](/ja-JP/concepts/compaction)を参照 |
    | `/stop` | 現在の実行を中止する |
    | `/session idle <duration\|off>` | アイドル時間に基づくスレッド紐付けの有効期限を管理する |
    | `/session max-age <duration\|off>` | 経過時間の上限に基づくスレッド紐付けの有効期限を管理する |
    | `/export-session [path]` | 所有者のみ。現在のセッションをワークスペース内に HTML 形式でエクスポートする。エイリアスは `/export` |
    | `/export-trajectory [path]` | 現在のセッションの実行軌跡を JSONL バンドルとしてエクスポートする。エイリアスは `/trajectory` |

    `/session idle` と `/session max-age` は、チャネルの紐付けが更新されるのを
    待ってから成功を通知する。更新に失敗した場合は、成功を示す応答を返さない。

    `/export-session` のパスを明示すると、ワークスペース内にある
    指定先の既存ファイルを上書きする。パスを省略すると、既存ファイルと重複しないファイル名が生成される。

    HTML エクスポートでは、太字、リンク、インラインコードなど、
    リスト項目内のインライン Markdown 書式が保持される。

    HTML の会話カードには、非表示に設定されたメッセージは表示されない。デバッグ用に、サイドバーの
    **すべて**フィルターでは、これらのレコードに **[非表示]** ラベルを付けて表示する。
    メッセージ数は元のアーカイブに基づく。HTML ファイルと、そこからダウンロードできる JSONL には、
    非表示のレコードも含まれる。メッセージを非表示にしても、エクスポート内の内容は伏せられない。

    <Note>
      コントロール UI は、入力された `/new` を捕捉して、新しい
      ダッシュボードセッションを作成し、そこに切り替える。ただし、`session.dmScope: "main"` が設定されていて、
      現在の親セッションがエージェントのメインセッションである場合、`/new` は
      メインセッションをそのままリセットする。`/reset` を入力した場合も、Gateway は
      セッションをそのままリセットする。セッションで固定したモデルの選択を解除するには、
      `/model default` を使用する。
    </Note>

  </Accordion>

  <Accordion title="モデルと実行の制御">
    | コマンド | 説明 |
    | --- | --- |
    | `/think <level\|default>` | 思考レベルを設定するか、セッションの上書き設定を解除する。エイリアスは `/thinking`、`/t` |
    | `/verbose on\|off\|full` | 詳細出力のオンとオフを切り替える。エイリアスは `/v` |
    | `/trace on\|off` | 現在のセッションでプラグインのトレース出力のオンとオフを切り替える |
    | `/fast [status\|auto\|on\|off\|ultrafast\|default]` | 高速モードを表示、設定、または解除する |
    | `/reasoning [on\|off\|stream]` | 推論の表示と非表示を切り替える。エイリアスは `/reason` |
    | `/elevated [on\|off\|ask\|full]` | 昇格モードのオンとオフを切り替える。エイリアスは `/elev` |
    | `/exec host=<auto\|sandbox\|gateway\|node> security=<deny\|allowlist\|full> ask=<off\|on-miss\|always> node=<id>` | 解決済みの exec のデフォルト値を表示する。host/node の配置設定を保存し、security/ask はこのメッセージにのみ適用する。[セッションの権限モード](/gateway/permission-modes)を参照 |
    | `/login [provider]` | サインインプロバイダーを表示し、接続方法が複数ある場合は接続方法を選択する。所有者または管理者のみ |
    | `/login refresh` | 再度サインインせずに、保存済みのサインイン状態を更新する。所有者または管理者のみ |
    | `/model [name\|default\|list\|status] [-s\|--session\|-a\|--agent\|-g\|--global]` | モデルを表示または選択する。`-s` はこのセッションのみを変更する。所有者または管理者が使用する `-a` と `-g` は、設定済みのデフォルトも更新する |
    | `/models [provider] [page] [limit=<n>\|all]` | 設定済み、または認証により利用可能なプロバイダーやモデルを一覧表示する |
    | `/queue <mode>` | 実行中のキューの動作を管理する。[キュー](/ja-JP/concepts/queue)と[キューの制御](/ja-JP/concepts/queue-steering)を参照 |
    | `/followup <message>` | 現在の処理とキューに入っている処理の完了を待ち、このメッセージを新しいターンとして実行する。保存済みのキューモードは変更しない。[キュー](/ja-JP/concepts/queue)を参照 |
    | `/steer <message>` | 実行中の処理に指示を追加する。エイリアスは `/tell`。[指示の追加](/ja-JP/tools/steer)を参照 |

    <AccordionGroup>
      <Accordion title="詳細出力 / トレース / 高速モード / 推論の安全性">
        - `/verbose` はデバッグ用であり、通常の使用時は**オフ**にしておく。
        - `/trace` はプラグインのトレース行とデバッグ行のみを表示する。通常の詳細出力はオフのままになる。
        - `/fast auto|on|off|ultrafast` はセッションの上書き設定を保存する。`/fast ultra` は `/fast ultrafast` の短縮形で、同じ値を保存する。解除するには、`/fast default` またはセッション UI の `inherit` オプションを使用する。
        - `/fast` の動作はプロバイダーによって異なる。OpenAI/Codex では、通常の高速モードは priority から始まる。Codex が超高速モードをリクエストするのは、`"ultrafast"` が明示的に選択され、認証済みの app-server カタログで選択したネイティブモデルが超高速モードに対応すると示されている場合に限る。高速、自動、未指定の場合、自動で上位のモードに切り替わることはない。超高速モードを無効にするには `appServer.enableUltrafast: false` を設定する。この場合、`/fast ultrafast` を明示的に指定すると、カタログで超高速モードへの対応を確認せずに通常の高速モード（`priority`）でリクエストを送信する。設定を保存しても、プロバイダーがその設定どおりに処理する保証はない。標準、および自動で高速モードが有効になっていない場合は、オフのままになる。Anthropic に直接送る高速モードのリクエストは、`service_tier=auto` または `standard_only` にマッピングされる。
        - `/reasoning`、`/verbose`、`/trace` は、グループ内で使用すると内部推論やプラグインの診断情報が表示される可能性がある。グループチャットではオフにしておく。

      </Accordion>
      <Accordion title="モデル切り替えの詳細">
        - モデルはセッションの作成時に選択することを推奨する。モデルによってコンテキストの上限、プロンプトやツールの挙動、プロンプトキャッシュの挙動が異なる場合があるため、既存のセッションでモデルを変更するのは高度な操作となる。[セッションのモデルを選択する](https://docs.openclaw.ai/concepts/models#choose-a-model-for-a-session)を参照。

        **適用範囲の概要**。`-s` はこのセッションのみを変更し、`-a` はエージェントのデフォルトも更新し、`-g` は共有のグローバルデフォルトも更新する。フラグを指定しない場合、`agents.defaults.modelSelectionScope` が設定されていれば、その設定が適用される。省略した場合は、このセッションのみが変更される。

        設定済みの `/<alias>` の短縮形は、`agents.defaults.models` と現在のエージェントの `agents.entries.<id>.models` で定義されたエイリアスを認識する。`/model <alias>` と同様、末尾に適用範囲と `--runtime` のオプションを指定できる。他のエージェントのエイリアスは適用されない。`/default` は `/model default` の組み込みの短縮形で、セッションのモデルの固定を解除する。エイリアスの設定がなくても使用できる。

        | 目的 | コマンド | 効果 |
        | --- | --- | --- |
        | このセッションのみを変更する | `/model <model> -s`（または `--session`） | このセッションを変更する。設定済みのデフォルトは変更されない |
        | エージェントのデフォルトを更新する | `/model <model> -a`（または `--agent`） | このセッションを変更し、選択したエージェントのデフォルトの更新を要求する |
        | グローバルデフォルトを更新する | `/model <model> -g`（または `--global`） | このセッションを変更し、`agents.defaults.model` の更新を要求する |
        | 設定済みのデフォルトに戻す | `/model default -s` | デフォルトを書き換えずに、このセッションのモデル選択を解除する。互換性のある認証の固定設定は保持され、互換性のないものは解除される |

        `modelSelectionScope` が未設定の場合、所有者や管理者が実行しても、`/model <model>` は現在のセッションのみを変更する。所有者または管理者の権限がない場合、フラグを付けないコマンドは引き続きセッションにのみ適用され、`-a` と `-g` を明示した要求は拒否される。実際に適用される設定上のデフォルトを選択すると、セッションのモデルの固定は解除されるが、適用範囲がエージェントまたはグローバルの場合は、設定上のデフォルトへの書き込みも要求される。変更できない設定はそのまま保持される。要求されたデフォルトの更新はコマンドの応答後も続行され、非同期の書き込みでエラーが発生しても、セッションの選択は元に戻らない。

        - エージェントがアイドル状態の場合は、次回の実行ですぐに使用される。
        - 実行中の場合は、切り替えが保留になり、次に安全に再試行できる時点で適用される。

      </Accordion>
    </AccordionGroup>

  </Accordion>

  <Accordion title="コマンドの確認とステータス">
    | コマンド | 説明 |
    | --- | --- |
    | `/help` | ヘルプの概要を表示する |
    | `/commands` | 生成されたコマンド一覧を表示する |
    | `/tools [compact\|verbose]` | 現在のエージェントがその時点で利用できる機能を表示する |
    | `/status` | 実行とランタイムの状態、ゲートウェイとシステムの稼働時間、プラグインの健全性、プロバイダーの使用量とクォータを表示する |
    | `/status plugins` | プラグインの健全性の詳細として、読み込みエラー、隔離、チャネルプラグインの障害、依存関係の問題、互換性に関する通知を表示し、情報レベルの診断は表示量に上限がある別のセクションに表示する。`commands.plugins: true` が必要 |
    | `/goal [status\|start\|edit\|pause\|resume\|complete\|block\|clear] ...` | 現在のセッションに永続化される[目標](/ja-JP/tools/goal)を管理する |
    | `/dashboard [request]` | コントロール UI のダッシュボードワークフローを使って、現在のセッションのダッシュボードを作成または更新する |
    | `/diagnostics [note]` | オーナー専用のサポートレポート作成フロー。毎回 exec の承認を求める |
    | `/openclaw <request>` | オーナーの DM から OpenClaw のセットアップと修復を支援する機能を実行する |
    | `/context [list\|detail\|map\|json\|help]` | 引数なしでプロンプトの予算カードを表示するか、コンテキストの構成方法を説明する |
    | `/whoami` | 自分の送信者 ID を表示する。別名は `/id` |
    | `/usage off\|tokens\|full\|reset\|cost` | 応答ごとの使用量フッターを制御する（`reset`/`inherit`/`clear`/`default`。最後の項目はセッションの上書き設定を解除し、設定済みの既定値を再び継承する）。または、ローカルのコスト集計を出力する |
  </Accordion>

`/dashboard` は組み込みコマンドとして予約されている。既存のユーザースキルの名前が
`dashboard` の場合、スキル検出で生成されたスラッシュコマンドの別名が
`/dashboard_2` として公開される。`$dashboard` と `/skill dashboard` では引き続き、その
ユーザースキルを直接選択できる。

複数行の `/dashboard` リクエストは改行とインデントを保持するため、
要件のリストがそのままエージェントに届く。

  <Accordion title="スキル、許可リスト、承認">
    | コマンド | 説明 |
    | --- | --- |
    | `/skill <name> [input]` | 名前を指定してスキルを実行する |
    | `/learn [request]` | 現在の会話または指定した情報源から学習する。手順は[スキルワークショップ](/ja-JP/tools/skill-workshop)のスキルになり、選択したメモリプラグインが学習に対応していれば、事実と設定の好みはそのプラグインに保存される |
    | `/learn undo <id>` | オーナー専用。通知の **元に戻す** ボタンと同じように、1 回のバックグラウンドレビューで行われたすべてのスキル変更を元に戻す |
    | `/loop [interval] <prompt>` | オーナー専用。この会話でプロンプトを繰り返す。エージェントのペースで確認する場合は間隔を省略する |
    | `/loop status` | オーナー専用。この会話に紐付けられたループを一覧表示する |
    | `/loop stop [name]` | オーナー専用。この会話に紐付けられたループのうち、条件に一致するものを停止する |
    | `/allowlist [list\|add\|remove] ...` | 許可リストの項目を管理する。テキストのみ |
    | `/approve <id> <decision>` | exec、プラグイン、または OpenClaw の変更に関する承認リクエストに回答する |
    | `/btw <question>` | セッションのコンテキストを変えずに別件の質問をする。別名は `/side`。[BTW](/ja-JP/tools/btw)を参照 |
  </Accordion>

  <Accordion title="サブエージェントと ACP">
    | コマンド | 説明 |
    | --- | --- |
    | `/subagents list\|log\|info` | 現在のセッションのサブエージェントの実行を調べる |
    | `/acp spawn\|cancel\|steer\|close\|sessions\|status\|set-mode\|set\|cwd\|permissions\|timeout\|model\|reset-options\|doctor\|install\|help` | ACP セッションとランタイムオプションを管理する。ランタイムの制御には、外部オーナーまたは内部ゲートウェイ管理者のアイデンティティが必要 |
    | `/session unbind` | エージェントセッションを閉じずに、現在の会話との紐付けを解除する |
    | `/agents` | 現在のセッションでスレッドに紐付けられたエージェントを一覧表示する |
  </Accordion>

  <Accordion title="オーナー専用の書き込みと管理">
    | コマンド | 要件 | 説明 |
    | --- | --- | --- |
    | `/config show\|get\|set\|unset` | `commands.config: true` | `openclaw.json` を読み書きする。オーナー専用 |
    | `/mcp show\|get\|set\|unset` | `commands.mcp: true` | OpenClaw が管理する MCP サーバーの設定を読み書きする。オーナー専用 |
    | `/plugins list\|inspect\|show\|get\|install\|enable\|disable` | `commands.plugins: true` | プラグインの状態を確認または変更する。書き込みはオーナー専用。別名は `/plugin` |
    | `/debug show\|set\|unset\|reset` | `commands.debug: true` | ランタイムに限り設定を上書きする。オーナー専用 |
    | `/restart` | `commands.restart: true`（既定） | OpenClaw を再起動する |
    | `/update` | `commands.restart: true`（既定）、オーナー | 設定済みの更新チャネルを使って OpenClaw を更新する。既定のツールプロファイルで動作する。以下の通知配信ルールを参照 |
    | `/send on\|off\|inherit` | オーナー | 送信ポリシーを設定する |

    自然言語による更新リクエストは、`gateway` ツールの `update.run`
    アクションを使用する。`/update` は、動作するモデルや
    そのツールへのアクセスがなくても、同じ更新操作を実行できる。どちらも、
    コントロール UI と同じゲートウェイの更新ハンドラーを使用する。チャットにアクセスできるだけでは、
    更新の権限は付与されない。

    外部への更新通知は、
    `commands.ownerAllowFrom` に記載された宛先、または紐付けられた管理者とのダイレクト会話にのみ送信される。
    送信には、宛先アカウントの `actions.sendMessage` ポリシーで送信が
    許可されている必要がある。グループチャットとチャネルチャットには、個人のオーナー権限は継承されない。
    通知がスキップされた場合、結果は更新の実行記録と
    コントロール UI に残り、通知が別のチャットに転送されることはない。内部セッションでは
    会話記録に通知を受け取れる。詳細は
    [チャットからの更新](https://docs.openclaw.ai/install/updating#from-chat)を参照。

  </Accordion>

  <Accordion title="音声、TTS、チャネル制御">
    | コマンド | 説明 |
    | --- | --- |
    | `/tts on\|off\|status\|chat\|latest\|provider\|limit\|summary\|audio\|help` | TTS を制御する。[TTS](/ja-JP/tools/tts)を参照 |
    | `/activation mention\|always` | グループでの起動モードを設定する |
    | `/bash <command>` | ホストのシェルコマンドを実行する。別名は `! <command>`。`commands.bash: true` が必要 |
    | `!poll [sessionId]` | バックグラウンドの bash ジョブを確認する。保留中の完了通知は、最終応答が配信された後にのみ確認済みとする。応答の配信に失敗した場合や応答が抑止された場合は、通知が保持される |
    | `!stop [sessionId]` | バックグラウンドの bash ジョブを停止する |
  </Accordion>
</AccordionGroup>

### 同梱プラグインのコマンド

| コマンド                                                                             | 説明                                                                                                                                                                                    |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/dreaming [on\|off\|status\|help]`                                                 | メモリのドリーミングを切り替える（オーナーまたはゲートウェイ管理者）。[ドリーミング](/ja-JP/concepts/dreaming)を参照                                                                                                            |
| `/pair [qr\|status\|pending\|approve\|cleanup\|notify]`                             | デバイスのペアリングを管理する。[ペアリング](/ja-JP/channels/pairing)を参照                                                                                                                                        |
| [`/voice`](https://docs.openclaw.ai/nodes/talk#choose-a-talk-voice-from-chat) `status\|list\|set <voiceId>` | Talk の音声設定を管理する。Discord でのネイティブ名は `/talkvoice`                                                                                                                                    |
| `/codex <action> ...`                                                               | Codex の app-server ハーネスへの紐付け、実行中の指示、状態の確認を行う（status、threads、resume、model、fast、permissions、compact、review、mcp、skills など）。[Codex ハーネス](/ja-JP/plugins/codex-harness)を参照 |

LINE 専用: `/card ...`（リッチカードのプリセット。[LINE](/ja-JP/channels/line) を参照）

QQBot 専用: `/bot-ping`、`/bot-version`、`/bot-help`、`/bot-upgrade`、`/bot-logs`

### スキルコマンド

ユーザーが呼び出せるスキルは、スラッシュコマンドとして公開される。

- `/skill <name> [input]`は汎用のエントリーポイントとして常に機能する。
- スキルは、宣言したスキル名で直接コマンドとして登録できる。
- ネイティブのスキルコマンドの登録は、`commands.nativeSkills`と
  `channels.<provider>.commands.nativeSkills`で制御する。
- 名前は`a-z0-9_`に正規化される（最大32文字）。名前が重複した場合は、末尾に数字が付く。

<AccordionGroup>
  <Accordion title="スキルコマンドの振り分け">
    デフォルトでは、スキルコマンドは通常のリクエストとしてモデルに送られる。

    スキルは`command-dispatch: tool`を宣言することで、ツールに直接処理を振り分けられる
    （固定ルールを使用し、モデルは関与しない）。

  </Accordion>
  <Accordion title="ネイティブコマンドの引数">
    Discordでは、動的な選択肢にはオートコンプリートを使い、必須の
    引数が省略された場合にはボタンメニューを表示する。TelegramとSlackでは、
    選択肢のあるコマンドにボタンメニューを表示する。動的な選択肢は対象セッションのモデルに基づいて決まるため、
    `/think`のレベルなど、モデル固有の選択肢にはセッションの`/model`の上書き設定が適用される。
  </Accordion>
</AccordionGroup>

## `/tools`: エージェントが現在使えるもの

`/tools`は、**このエージェントがこの会話で今すぐ
使えるもの**を実行時に示す。静的な設定一覧ではない。

```text
/tools         # 簡潔な表示
/tools verbose # 短い説明付き
```

結果はセッション単位で異なる。エージェント、チャネル、スレッド、送信者の
認可状態、モデルが変わると、出力も変わることがある。プロファイルや上書き設定の編集には、
コントロールUIの「ツール」パネルまたは設定インターフェースを使用する。

対応するランタイムの管理対象セッションでは、ツールポリシーで許可されている場合に、
仲介サービス経由のGitHubツールが含まれる。ツールが一覧に表示されても、そのアクションを実行する権限は付与されない。

## `/loop`: 会話内で繰り返す作業

`/loop`はcronのコントロールプレーンツールを使用するため、オーナーのみが使える。`/loop 5m check deploy status`は、現在の会話で一定間隔で実行するcronジョブを作成するようエージェントに依頼する。間隔を指定しない場合、`/loop watch for new issues`は実行間隔を自動調整するループを作成する。このループはアクティビティがある間は確認の頻度を上げ、アクティビティが少ない間は確認間隔を1時間に近づける。`/loop status`は会話内のループジョブを一覧表示する。`/loop stop [name]`はそれらを削除する。

複数行のプロンプトでは、改行とインデントが保持される。自動生成されるループ名では空白を詰めて1行にまとめるが、繰り返し実行するプロンプトではテキスト全体が保持される。

## `/model`: モデルの選択

現在のセッションだけを変更するには`-s`、エージェントのデフォルトも更新するには`-a`、共有のグローバルデフォルトも更新するには`-g`を使用する。長い形式は`--session`、`--agent`、`--global`。明示的に指定した適用範囲は`agents.defaults.modelSelectionScope`より優先される。

フラグもそのオプション設定も指定されていなければ、オーナーや管理者であっても、`/model <model>`が変更するのは現在のセッションのみ。適用範囲を指定しないモデル選択で該当するデフォルトも更新したい場合に限り、`agents.defaults.modelSelectionScope`を`"agent"`または`"global"`に設定する。この設定によって、設定済みのデフォルトを書き換える権限が付与されるわけではない。[モデル選択の適用範囲](/gateway/config-agents/models#agentsdefaultsmodelselectionscope)を参照。

テキストコマンドでは、`provider/model`または設定済みのエイリアスでモデルを選択する。
`/model 3`のような番号による選択には対応していない。

```text
/model             # 現在のモデルと使い方を表示
/model list        # プロバイダーを一覧表示（/modelsと同じ）
/models openai     # プロバイダーのモデルを一覧表示
/model openai/gpt-5.4    # 設定済みの適用範囲を使用し、未設定の場合は現在のセッションのみに適用
/model openai/gpt-5.4 -s # 適用範囲に現在のセッションを明示
/model openai/gpt-5.4 -a # セッションとエージェントのデフォルトの更新を要求
/model openai/gpt-5.4 -g # セッションとグローバルデフォルトの更新を要求
/model default -s        # このセッションのモデル選択を解除し、設定済みのデフォルトを使用
/model opus@anthropic:default -s # このプロファイルを現在のセッションに固定
/model "openai/gpt-5.4"@"openai:owner+work@example.com" -s # 特殊文字を含むアカウント名は引用符で囲む
/model default     # 選択した適用範囲に従って設定済みのデフォルトを使用
/model status      # エンドポイントとAPIモードを含む詳細を表示
```

プレーンテキストでモデル一覧を閲覧する際は、`/models openai limit=5`で1ページあたりの表示件数を指定できる
（`size=5`はエイリアス）。出力される**もっと見る**コマンドと、範囲外の指定時に出力される**試す**コマンドには、
指定した件数が引き継がれる。省略するとデフォルトで1ページあたり20モデルが表示され、`all`を使用するとページ分割が無効になる。

Discordでは、ネイティブコマンド`/model`と`/models`を引数なしで実行すると、
対話型の選択画面が開く。ドロップダウンからプロバイダーとモデルを選び、**Submit**を選択する。
Discordでは、`modelSelectionScope`を含め、コマンドでモデルを直接指定した場合と同じ動作になる。
Telegramのモデル一覧ではコールバックボタンを使用する。選択は常に現在のセッションにのみ適用される。
選択画面には`agents.defaults.modelPolicy.allow`が適用され、
`provider/*`の項目も反映される。明示的な許可リストがなければ、モデルの項目や
エイリアスによって選択が制限されることはない。

`-a`は、現在のエージェントがそれまでグローバルデフォルトを継承していた場合でも、
そのエージェントの設定上のプライマリモデルのみを更新する。`-g`が更新するのは共有のフォールバックであり、各エージェントで明示的に
設定したプライマリモデルではない。他のセッションで固定されたモデルはそのままだが、モデルが固定されていないセッションや
変更後のデフォルトを継承するcronジョブは、次回の実行時にそのデフォルトを使用できる。
実際に適用される設定済みのデフォルトを選択すると、セッションのモデル固定が解除される。ただし、
エージェントまたはグローバルを適用範囲に指定していれば、設定済みのデフォルトへの書き込みも要求される。
設定済みのデフォルトを書き換えずに継承するには、`/model default -s`を使用する。
オーナーまたは管理者の権限がなければ、引数なしのコマンドは現在のセッションにのみ適用され、
`-a`または`-g`を明示したリクエストは拒否される。

## `/config`: ディスクへの設定の書き込み

<Note>
  オーナーのみ使用可能。デフォルトでは無効。`commands.config: true`で有効にできる。
</Note>

```text
/config show
/config show channels.whatsapp.responsePrefix
/config get channels.whatsapp.responsePrefix
/config set channels.whatsapp.responsePrefix="[openclaw]"
/config unset channels.whatsapp.responsePrefix
```

書き込み前に設定が検証される。無効な変更は拒否される。`/config`による
更新は再起動後も保持される。

## `/mcp`: MCPサーバーの設定

<Note>
  オーナーのみ使用可能。デフォルトでは無効。`commands.mcp: true`で有効にできる。
</Note>

```text
/mcp show
/mcp show context7
/mcp set context7={"command":"uvx","args":["context7-mcp"]}
/mcp unset context7
```

`/mcp`は設定をOpenClawの設定に保存する。組み込みエージェントのプロジェクト設定には保存しない。
`/mcp show`は、認証情報を含むフィールド、認証情報用と認識されるフラグの
値、既知のシークレット形式に一致する引数をマスクする。グループから実行した場合、
設定はオーナーに個別に送信される。グループへの通知では、
配信確認済み、配信保留中、配信抑止を区別する。配信が確認できない場合は、別の宛先への個別送信を試みず、
保留のままにする。オーナーへの個別の送信経路がない場合は、
ダイレクトチャットから再試行するようオーナーに求める。

## `/debug`: 実行時のみの上書き

<Note>
  オーナーのみ使用可能。デフォルトでは無効。`commands.debug: true`で有効にできる。
  上書きは次に設定を読み込む際に即座に適用されるが、ディスクには書き込まれ**ない**。
</Note>

```text
/debug show
/debug set channels.whatsapp.responsePrefix="[openclaw]"
/debug set channels.whatsapp.allowFrom=["+1555","+4477"]
/debug unset channels.whatsapp.responsePrefix
/debug reset
```

## `/plugins`: プラグイン管理

<Note>
  書き込みはオーナーのみ可能。デフォルトでは無効。`commands.plugins: true`で有効にできる。
</Note>

```text
/plugins
/plugins list
/plugin show context7
/plugins enable context7
/plugins disable context7
/plugins install <package>
/plugins install npm:@openclaw/<official-package>
/plugins install npm:<package> --force
/plugins install git:<repository>@<ref> --force
```

`/plugins enable|disable` と `/plugins install` は、稼働中の Gateway の
プラグインライフサイクルを通じて変更を適用し、Gateway を再起動せずにランタイムへの適用結果を報告します。
新しいエージェントターンでは、更新されたプラグインランタイムが使用されます。
[変更の適用と検査](https://docs.openclaw.ai/plugins/manage-plugins#apply-changes-and-inspect)を参照してください。

パッケージ指定では、デフォルトで ClawHub が使用されます。バージョンやタグを付けずにプラグイン ID だけを指定した場合は、
同梱プラグインや公式カタログ向けの CLI ショートカットが引き続き有効です。npm を明示的に選択するには `npm:<package>` を使用します。
ClawHub からの信頼済みのインストールと公式カタログからのインストールでは、出所を確認したことを明示する必要はありません。任意の npm、
git、アーカイブ、`npm-pack:`、ローカルパスをソースに指定すると、出所に関する警告が表示されます。
ソースを確認した後、コマンドの末尾に `--force` を付ける必要があります。このフラグはソースを確認したことを示し、
既存のインストールの置き換えを許可します。このフラグを指定しても、
`security.installPolicy` やインストーラーのセキュリティチェックは省略されません。ClawHub Review の結果は
参考情報として表示されます。ブロックされたリリースは引き続きインストールできません。
マーケットプレイスからのインストール、リンクによるインストール、固定されたインストールは、引き続きシェルでのみ利用できます。

`/plugins inspect <child>`（または `show`、`get`）と `/plugins inspect all` には、複数のエントリを持つプラグインで共有されるパッケージのインストールメタデータが含まれます。パッケージの所有元が不明または曖昧な場合、検査は `install: null` を返し、ランタイムの機能レポートを保持します。検査は応答を返す前に検査用の登録リソースを解放しますが、稼働中の Gateway の有効な登録は引き続き利用できます。クリーンアップに失敗すると、コマンドも失敗します。

`/plugins install` または `/plugins enable` でプラグインの機能への同意が必要な場合は、
プラグインが宣言した機能と、再試行に使用する正確なコマンドが返されます。
応答を確認してから、`--accept-capabilities` を付けて再実行します。

```text
/plugins install <package> --accept-capabilities
/plugins enable <plugin-id> --accept-capabilities
```

同梱プラグインと OpenClaw の公式カタログに掲載されている検証済みプラグインは、
機能への同意が不要です。サードパーティ製プラグインの機能への同意は、
`--force` でソースを確認したことを示す操作とは別です。

## `/trace`: プラグインのトレース出力

```text
/trace          # 現在のトレース状態を表示
/trace on
/trace off
```

`/trace` は、完全な詳細表示モードを有効にせずに、
セッション内のプラグインのトレース行とデバッグ行を表示します。`/debug`（ランタイムの上書き設定）や `/verbose`（通常の
ツール出力）に代わるものではありません。

## `/btw`：補足質問

`/btw` を使うと、現在のセッションのコンテキストについて手短に補足質問ができます。エイリアスは `/side` です。

質問は複数行にわたって記述でき、`/btw` または `/side` の次の行から始めることもできます。貼り付けたエラー、空行、インデントは質問内にそのまま保持されます。

```text
/btw 今は何をしていますか？
/side メインの実行が続いている間に何が変わりましたか？
```

通常のメッセージとは次の点が異なります。

- 現在のセッションを背景情報として使用します。
- Codex ハーネスのセッションでは、一時的な Codex のサイドスレッドとして実行されます。
- 以降のセッションのコンテキストは**変更しません**。
- 会話履歴には記録されません。

コントロール UI では、`/btw` と `/side` は独立した BTW 処理を開始する代わりに、サイドチャットを開きます。
TUI と
外部チャネルの動作は、上記のとおりです。

動作の詳細については、[BTW の補足質問](/ja-JP/tools/btw)を参照してください。

## インターフェースごとの注意事項

<AccordionGroup>
  <Accordion title="インターフェースごとのセッション範囲">
    - **テキストコマンド：**通常のチャットセッションで実行されます（DM は `main` を共有し、グループはそれぞれ独自のセッションを使用します）。
    - **Discord のネイティブコマンド：** `agent:<agentId>:discord:slash:<userId>`
    - **Slack のネイティブコマンド：** `agent:<agentId>:slack:slash:<userId>`（プレフィックスは `channels.slack.slashCommand.sessionPrefix` で設定できます）
    - **Telegram のネイティブコマンド：**テキストコマンドと同様に、チャットセッションで実行されます。
    - 共通の返信ディスパッチ処理を経由するネイティブコマンドは、コマンド送信元のセッションがアーカイブされている場合、実行前にそのセッションを元の場所で復元します。セッション ID と履歴は保持されます。再起動時の復旧用トゥームストーン、アクティブなワーカー配置、人間以外からのリクエストや認可されていないリクエストは引き続きブロックされ、復旧手順が案内されます。アーカイブと保持のポリシーに変更はありません。Discord でステータス表示や選択画面を直接開くショートカットは、このディスパッチ経路を使用しません。
    - **`/login`** を使用するには、プライベートチャットまたはコントロール UI のセッションが必要です。サインインを開始せずにプロバイダーのボタンを表示します。API キーの設定とローカルセットアップは、コントロール UI に引き継がれます。`/login codex` は引き続き OpenAI のデバイスペアリングを選択します。再試行を案内するメッセージには、使用する接続コマンドが明記されます。
    - **`/login openrouter`** は、Gateway の管理対象 HTTPS アドレスを経由して、ブラウザーでサインインするためのアクションを送信します。ブラウザーでアクセスを承認してから、チャットに戻って保存された結果を確認します。アドレスの要件については、[OpenRouter](https://docs.openclaw.ai/providers/openrouter#getting-started)を参照してください。保留中のサインインを取り消すには、`/login cancel` を使用します。
    - ログイン後、モデル制限によってそのプロバイダーのすべてのモデルが非表示になっている場合、OpenClaw はそれらのモデルに `<provider>/*` を追加し、その旨を完了メッセージに記載します。そのプロバイダーのモデルがすでに一部指定されている制限は変更されません。
    - チャットからのログインでは、保存された認証情報が実行中の Gateway に直接適用されます。サインイン状態を確認できない場合は、`/login refresh` に続けて `/models` を使用します。再認証は不要です。
    - **`/stop`** はアクティブなチャットセッションを対象とし、選択した実行を中止して、その実行の通常の Gateway コマンドやサンドボックスコマンドを停止します。すでにプロセスハンドルを返したコマンドも対象です。停止処理がキャンセルの準備をしている間、後続のモデル実行、コマンド、キューに入っている入力には影響しません。コマンドのクリーンアップが完了するまで待機し、完了を確認できない場合はエラーを報告します。`background: true` で起動したサービスは実行を続けるため、それぞれのプロセスハンドルを使用して個別に停止します。

  </Accordion>
  <Accordion title="Slack 固有の仕様">
    `channels.slack.slashCommand` は、`/openclaw` 形式のコマンドを 1 つサポートします。
    `commands.native: true` を使用する場合は、組み込みコマンドごとに
    Slack のスラッシュコマンドを 1 つ作成します。Slack は `/status` を予約しているため、
    `/agentstatus` を登録します（`/status` は登録しません）。テキストで入力した `/status` は、Slack メッセージ内でも引き続き機能します。
  </Accordion>
  <Accordion title="即時処理とインラインショートカット">
    - 許可リストに登録されている送信者からの、コマンドだけを含むメッセージは、キューとモデルを経由せずに即時処理されます。
    - インラインショートカット（`/help`、`/commands`、`/status`、`/whoami`）は、`/` で始まるメッセージでタスクのテキストと併用できます。モデルに渡されるのは、ショートカットを取り除いた残りのテキストです。文の途中にある `Please explain /status` のような記述では、ショートカットは実行されません。
    - コントロール UI では、スキル以外のスラッシュコマンドを下書きの途中で選択できます。コマンドは個別に実行され、下書きからはコマンドの呼び出し部分だけが取り除かれます。前後のテキストは送信されず、下書きに残ります。
    - 下書きが別のコマンドで始まっていても、キャレット位置にある後続のスラッシュトークンの補完メニューは引き続き表示されます。Enter キーを押すかコマンドをクリックすると、その呼び出しだけが実行されます。Tab キーでは、送信せずに補完できます。自由形式の引数を入力中は、スラッシュコマンドのようなテキストも引き続き引数として扱われます。
    - 貼り付けたプロンプトの前に `/loop` を入力した場合など、後ろにテキストが続いていても、下書きの先頭のスラッシュトークンは下書き自体のコマンドとして扱われます。補完メニューにはすべてのコマンドが表示され、コマンドを選択すると、その位置でトークンが補完され、後続のテキストは引数として保持されます。`/goal` を選択すると、そのテキストを目標として目標モードが開きます。
    - コントロール UI（WebChat）でスラッシュ補完からスキルを選択すると、既存の `$skill-name` 参照（例：`Please use $weather to check Sydney`）がメッセージに挿入されます。
    - インラインコマンドの実行時には、そのコマンドを単独で送信する場合と同じ接続、権限、確認のチェックが行われます。スラッシュコマンドのようなテキストを入力しても、補完候補を選択または確定しない限り、コマンドは実行されません。
    - 外部チャネルでは、実行権限のないテキストコマンドだけを含むメッセージは、応答せずに無視されます。インラインの `/...` トークンはプレーンテキストとして扱われます。チャネルへのアクセスを許可された送信者にコマンドの実行権限がない場合、ネイティブの `/compact` は認可を拒否する応答を返します。リセットが拒否された場合、要求と応答の両方が WebChat 内で完結するときに限り、権限に関する応答が表示されます。

  </Accordion>
  <Accordion title="引数に関する注意事項">
    - コマンドと引数の間には、任意で `:` を入れられます（`/think: high`、`/send: on`）。
    - `/new <model>` には、モデルのエイリアス、`provider/model`、またはプロバイダー名（あいまい一致）を指定できます。一致するものがなければ、テキストはメッセージ本文として扱われます。`/new default` は、`/model default` と同様に、セッションに固定されたモデルを解除し、既定として設定されているモデルで開始します。
    - `/allowlist add|remove` には `commands.config: true` が必要で、チャネルの `configWrites` に従います。

  </Accordion>
</AccordionGroup>

## プロバイダーの使用量とステータス

- 使用量の追跡が有効な場合、現在のモデルのプロバイダーについて、**使用量と割り当て**（例：「Claude 残り 80%」）が `/status` に表示されます。
- セッションの現在のスナップショットに十分な情報がない場合、`/status` の**トークンとキャッシュの表示行**には、会話ログにある最新の使用量の記録が使われることがあります。
- **実行とランタイム**について、`/status` は、実際に使用されるサンドボックスのパスを `Execution` に、セッションの実行主体を `Runtime` に表示します。実行主体は `OpenClaw Default`、`OpenAI Codex`、CLI バックエンド、または ACP バックエンドです。
- **応答ごとのトークン数とコスト**は、`/usage off|tokens|full` で制御します。
- `/model status` はモデル、認証、エンドポイントに関するもので、使用量は対象外です。

## 関連情報

<CardGroup cols={2}>
  <Card title="スキル" href="/ja-JP/tools/skills" icon="puzzle-piece">
    スキルのスラッシュコマンドが登録され、利用条件が適用される仕組み。
  </Card>
  <Card title="スキルの作成" href="/ja-JP/tools/creating-skills" icon="hammer">
    独自のスラッシュコマンドを登録するスキルを作成します。
  </Card>
  <Card title="補足の質問" href="/ja-JP/tools/btw" icon="comments">
    セッションのコンテキストを変更せずに補足の質問をします。
  </Card>
  <Card title="実行中の指示" href="/ja-JP/tools/steer" icon="compass">
    `/steer` を使って、実行中のエージェントに指示を出します。
  </Card>
  <Card title="設定リファレンス" href="/ja-JP/gateway/configuration-reference" icon="sliders">
    スラッシュコマンドの解決方法と利用条件を変更する設定。
  </Card>
  <Card title="OpenProse への移行" href="/ja-JP/prose" icon="pen-nib">
    削除された `/prose` コマンドの移行先。
  </Card>
</CardGroup>
