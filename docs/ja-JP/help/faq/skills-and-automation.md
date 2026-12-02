---
read_when:
    - スキルのカスタマイズ、読み込み、またはインストールを行っている
    - cronジョブ、リマインダー、またはサブエージェントが期待どおりに動作しなかった
summary: スキル、タスクごとのモデル、サブエージェント、cron ジョブ、バックグラウンド実行のカスタマイズ
title: スキルと自動化
x-i18n:
    generated_at: "2026-11-29T17:04:13Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Skills and automation"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","how-do-i-customize-skills-without-keeping-the-repo-dirty"],["accordionOpen","can-i-load-skills-from-a-custom-folder"],["accordionOpen","how-can-i-use-different-models-or-settings-for-different-tasks"],["accordionOpen","the-bot-freezes-while-doing-heavy-work-how-do-i-offload-that"],["accordionOpen","how-do-thread-bound-subagent-sessions-work-on-discord"],["accordionOpen","a-subagent-finished-but-the-completion-update-went-to-the-wrong-place-or-never-posted-what-should-i-check"],["accordionOpen","cron-or-reminders-do-not-fire-what-should-i-check"],["accordionOpen","cron-fired-but-nothing-was-sent-to-the-channel-why"],["accordionOpen","why-did-an-isolated-cron-run-switch-models-or-retry-once"],["accordionOpen","how-do-i-install-skills-on-linux"],["accordionOpen","can-openclaw-run-tasks-on-a-schedule-or-continuously-in-the-background"],["accordionOpen","can-i-run-apple-macos-only-skills-from-linux"],["accordionOpen","do-you-have-a-notion-or-heygen-integration"],["accordionOpen","how-do-i-use-my-existing-signed-in-chrome-with-openclaw"]]
    source_hash: 46b040c48064d7a6ccdc2508881a3644636eae4ac229914ff9c0c7c8ff94bd6e
    source_path: help/faq/skills-and-automation.md
    workflow: 17
---

## スキルと自動化

<AccordionGroup>
  <Accordion title="リポジトリに未コミットの変更を残さずにスキルをカスタマイズするにはどうすればよいですか？">
    リポジトリ内のコピーを編集する代わりに、管理対象のオーバーライドを使用します。変更は `~/.openclaw/skills/<name>/SKILL.md` に配置します（または `~/.openclaw/openclaw.json` の `skills.load.extraDirs` でフォルダーを追加します）。優先順位は高い順に `<workspace>/skills` -> `<workspace>/.agents/skills` -> `~/.agents/skills` -> `~/.openclaw/skills` -> 同梱スキル -> `skills.load.extraDirs` なので、gitに触れずに管理対象のオーバーライドを同梱スキルより優先できます。グローバルにインストールしながら一部のエージェントにのみ公開するには、共有コピーを `~/.openclaw/skills` に配置し、`agents.defaults.skills` / `agents.entries.*.skills` で公開範囲を制御します。リポジトリ内のコピーに対するPRとして提出するのは、アップストリームへの反映に適した編集だけにしてください。
  </Accordion>

  <Accordion title="カスタムフォルダーからスキルを読み込めますか？">
    はい。`~/.openclaw/openclaw.json` の `skills.load.extraDirs` でディレクトリを追加します（上記の順序では最も優先順位が低くなります）。`clawhub` はデフォルトで `./skills` にインストールし、OpenClawは次のセッションでこれを `<workspace>/skills` として扱います。特定のエージェントにのみ公開するには、`agents.defaults.skills` または `agents.entries.*.skills` と組み合わせます。
  </Accordion>

  <Accordion title="タスクごとに異なるモデルや設定を使用するにはどうすればよいですか？">
    サポートされているパターン：

    - **Cronジョブ**：分離ジョブでは、ジョブごとに `model` のオーバーライドを設定できます。
    - **エージェント**：デフォルトモデル、思考レベル、ストリームパラメーターが異なる個別のエージェントにタスクを振り分けます。
    - **現在のセッションのみ**：`/model <model> -s`（または `--session`）では、設定済みのデフォルトは変更されません。
    - **エージェントのデフォルト + 現在のセッション**：所有者/管理者による `/model <model> -a`（または `--agent`）は、選択されたエージェントを更新します。
    - **グローバルのデフォルト + 現在のセッション**：所有者/管理者による `/model <model> -g`（または `--global`）は、`agents.defaults.model` を更新します。

    `/model <model>` を単独で使用した場合、任意の[モデル選択スコープ](/gateway/config-agents/models#agentsdefaultsmodelselectionscope)を設定しない限り、
    所有者/管理者の操作で設定済みのデフォルトを永続化する動作が維持されます。

    例 - 同じモデルに対して、エージェントごとに異なる設定を使用：

    ```json5
    {
      agents: {
        ownership: "explicit",
        entries: {
          coder: {
            model: "xiaomi/mimo-v2.6-pro",
            thinkingDefault: "high",
            params: { temperature: 0.1 },
          },
          chat: {
            model: "xiaomi/mimo-v2.6-pro",
            thinkingDefault: "off",
            params: { temperature: 0.8 },
          },
        },
      },
    }
    ```

    モデルごとの共有デフォルトは `agents.defaults.models["provider/model"].params` に設定します。あるエージェントでそのモデルに異なる設定が必要な場合は、`agents.entries.*.models["provider/model"].params` を使用します。フラットな `agents.entries.*.params` は、そのエージェントのすべてのモデルに適用され、モデルごとの両方の設定レイヤーより優先されます。

    [Cronジョブ](/ja-JP/automation/cron-jobs)、[マルチエージェントルーティング](/ja-JP/concepts/multi-agent)、[設定](/ja-JP/gateway/config-agents)、[スラッシュコマンド](/ja-JP/tools/slash-commands)を参照してください。

  </Accordion>

  <Accordion title="負荷の高い作業中にボットが固まります。処理を委譲するにはどうすればよいですか？">
    長時間かかるタスクや並列タスクには**サブエージェント**を使用します。サブエージェントは独自のセッションで実行され、要約を返すため、メインチャットの応答性を維持できます。ボットに「このタスク用のサブエージェントを起動して」と依頼するか、`/subagents` を使用します。`/status` を使用すると、ゲートウェイが現在処理中かどうかを確認できます。

    長時間のタスクとサブエージェントはどちらもトークンを消費します。コストを重視する場合は、`agents.defaults.subagents.model` でサブエージェント用に安価なモデルを設定してください。

    ドキュメント：[サブエージェント](/ja-JP/tools/subagents)。

  </Accordion>

  <Accordion title="Discordでスレッドに紐づけられたサブエージェントセッションはどのように動作しますか？">
    Discordスレッドをサブエージェントまたは対象のセッションに紐づけると、そのスレッド内の後続メッセージは紐づけられたセッションで処理され続けます。

    - `thread: true` を指定して `sessions_spawn` で起動します（継続的なやり取りには、必要に応じて `mode: "session"` も指定します）。
    - `/agents` は紐づけの状態を確認します。
    - `/session idle <duration|off>` と `/session max-age <duration|off>` は自動失効を制御します。
    - `/session unbind` は、エージェントセッションを閉じずにスレッドの紐づけを解除します。

    設定：`session.threadBindings.enabled`（グローバルスイッチ）、`session.threadBindings.idleHours`（デフォルトは `24`、`0` で無効化）、`session.threadBindings.maxAgeHours`（デフォルトは `0` = 厳格な上限なし）、および起動時の自動紐づけ用の `session.threadBindings.spawnSessions`（デフォルトは `true`）。

    ドキュメント：[サブエージェント](/ja-JP/tools/subagents)、[Discord](/ja-JP/channels/discord)、[設定リファレンス](/ja-JP/gateway/configuration-reference)、[スラッシュコマンド](/ja-JP/tools/slash-commands)。

  </Accordion>

  <Accordion title="サブエージェントは完了しましたが、完了通知が別の場所に送信されたか、投稿されませんでした。何を確認すればよいですか？">
    解決された依頼元のルートを確認します：

    - 完了モードでのサブエージェントの配信は、紐づけられたスレッドまたは会話ルートが存在する場合、それを優先します。
    - 完了元の情報にチャネルしか含まれない場合、OpenClawは依頼元セッションに保存されたルート（`lastChannel` / `lastTo` / `lastAccountId`）にフォールバックし、直接配信を引き続き可能にします。
    - 紐づけられたルートも利用可能な保存済みルートもない場合：直接配信が失敗することがあり、結果は即時投稿ではなく、キュー経由のセッション配信にフォールバックします。
    - 配信先が無効または古い場合も、キューへのフォールバックや最終的な配信失敗が発生することがあります。
    - 完了が必須の子エージェントでは、`NO_REPLY` または空の出力は成果物の欠落として扱われ、可視的な対処や再試行のために `(no output)` として親に渡されます。記録済みの完了および配信元での配信の事実により、重複配信が抑制されます。この義務を満たすのは完了済みの最終結果であり、以前の古い進捗ではありません。

    依頼元の会話から `/subagents list`、続いて `/subagents info <id|#>` と `/subagents log <id|#>` を使用してデバッグします。ゲートウェイログで配信失敗を確認してください。実行が終了しただけでは、完了通知が配信されたことは確認できません。

    ドキュメント：[サブエージェント](/ja-JP/tools/subagents)、[セッションツール](/ja-JP/concepts/session-tool)。

  </Accordion>

  <Accordion title="Cronやリマインダーが発動しません。何を確認すればよいですか？">
    Cronはゲートウェイプロセス内で実行されます。ゲートウェイが継続的に稼働していない場合は発動しません。

    - cronが有効（`cron.enabled`）であり、`OPENCLAW_SKIP_CRON` が設定されていないことを確認します。
    - ゲートウェイが 24/7 稼働していることを確認します（スリープ/再起動なし）。
    - ジョブのタイムゾーンを確認します（`--tz` とホストのタイムゾーン）。

    デバッグ：
    ```bash
    openclaw automations run <jobId>
    openclaw automations runs <jobId> --limit 50
    ```

    ドキュメント：[Cronジョブ](/ja-JP/automation/cron-jobs)、[自動化](/ja-JP/automation)。

  </Accordion>

  <Accordion title="Cronは発動しましたが、チャネルに何も送信されませんでした。なぜですか？">
    配信モードを確認します：

    - `--no-deliver` / `delivery.mode: "none"`：ランナーによるフォールバック送信は行われない想定です。
    - 通知先が未指定または無効（`channel` / `to`）：ランナーが外部への配信をスキップしました。
    - チャネルの認証失敗（`unauthorized`、`Forbidden`）：ランナーは配信を試みましたが、認証情報の問題により阻止されました。
    - 完了済みの分離実行の最終結果で、テキスト全体の前後の空白を除去すると大文字の `NO_REPLY` になる場合、意図的に配信対象外となるため、キュー経由のフォールバック配信も抑制されます。小文字、他の文字で囲まれた形式、末尾にトークンがある場合は、引き続き表示されます。

    分離cronジョブでは、チャットルートが利用可能な場合、エージェントは `message` ツールで直接送信できます。`--announce` が制御するのは、エージェント自身がまだ送信していない最終テキストに対する、ランナーのフォールバック配信だけです。

    デバッグ：
    ```bash
    openclaw automations runs <jobId> --limit 50
    ```

    ドキュメント：[Cronジョブ](/ja-JP/automation/cron-jobs)。

  </Accordion>

  <Accordion title="分離cron実行でモデルが切り替わったり、1回再試行されたりしたのはなぜですか？">
    これは実行中のモデル切り替え処理であり、スケジュールの重複ではありません。分離cronは、実行中に `LiveSessionModelSwitchError` がスローされると、実行時のモデル引き継ぎを永続化し、切り替え後のプロバイダー/モデル（および切り替えられた認証プロファイルのオーバーライド）を保持してから再試行します。

    モデル選択の優先順位は高い順に、Gmailフックのモデルオーバーライド（`hooks.gmail.model`）、ジョブごとの `model`、保存済みのcronセッションのモデルオーバーライド、通常のエージェント/デフォルトモデル選択です。

    再試行ループは、初回の試行とモデル切り替えによる2回の再試行に制限されています。その後は無限にループせず、cronが中止します。

    デバッグ：
    ```bash
    openclaw automations runs <jobId> --limit 50
    ```

    ドキュメント：[Cronジョブ](/ja-JP/automation/cron-jobs)、[cron CLI](/ja-JP/cli/cron)。

  </Accordion>

  <Accordion title="Linuxにスキルをインストールするにはどうすればよいですか？">
    ネイティブの `openclaw skills` コマンドを使用するか、ワークスペースにスキルを配置します。macOSのスキルUIはLinuxでは利用できません。[https://clawhub.ai](https://clawhub.ai)でスキルを探せます。

    ```bash
    openclaw skills search "calendar"
    openclaw skills search --limit 20
    openclaw skills install @owner/<skill-slug>
    openclaw skills install @owner/<skill-slug> --version <version>
    openclaw skills install @owner/<skill-slug> --force
    openclaw skills install @owner/<skill-slug> --global
    openclaw skills update --all
    openclaw skills update --all --global
    openclaw skills list --eligible
    openclaw skills check
    ```

    ネイティブの `openclaw skills install` は、デフォルトでアクティブなワークスペースの `skills/` ディレクトリに書き込みます。すべてのローカルエージェント向けの共有管理対象スキルディレクトリにインストールするには、`--global` を追加します。別途提供される `clawhub` CLIをインストールするのは、独自のスキルを公開または同期する場合だけです。共有スキルを公開するエージェントを絞り込むには、`agents.defaults.skills` または `agents.entries.*.skills` を使用します。

  </Accordion>

  <Accordion title="OpenClawはスケジュールに従って、またはバックグラウンドで継続的にタスクを実行できますか？">
    はい。ゲートウェイのスケジューラーで実行できます：

    - **Cronジョブ**：スケジュール済みのタスクや繰り返しタスク向けです（再起動後も保持されます）。
    - **ハートビート**：メインセッションでの定期チェック向けです。
    - **分離ジョブ**：要約を投稿したり、チャットに配信したりする自律エージェント向けです。

    ドキュメント：[Cronジョブ](/ja-JP/automation/cron-jobs)、[自動化](/ja-JP/automation)、[ハートビート](/ja-JP/gateway/heartbeat)。

  </Accordion>

  <Accordion title="Apple macOS専用のスキルをLinuxから実行できますか？">
    直接は実行できません。macOSスキルは `metadata.openclaw.os` と必要なバイナリによって利用が制限され、**ゲートウェイホスト**で利用条件を満たす場合にのみ読み込まれます。Linuxでは、この制限をオーバーライドしない限り、`darwin` 専用のスキル（`apple-notes`、`apple-reminders`、`things-mac`）は読み込まれません。

    サポートされている3つのパターン：

    **方法A - Macでゲートウェイを実行する（最も簡単）**。macOSのバイナリが存在する環境でゲートウェイを実行し、Linuxから[リモートモード](/ja-JP/help/faq/gateway-ports-and-remote-mode#gateway-ports-already-running-and-remote-mode)またはTailscale経由で接続します。ゲートウェイホストがmacOSなので、スキルは通常どおり読み込まれます。

    **方法B - macOSノードを使用する（SSH不要）**。Linuxでゲートウェイを実行し、macOSノード（メニューバーアプリ）をペアリングして、Macの**ノードのコマンド実行**を「毎回確認」または「常に許可」に設定します。必要なバイナリがノード上に存在する場合、OpenClawはmacOS専用スキルを利用可能と判断し、エージェントは `nodes` ツール経由で実行します。「毎回確認」の場合、確認画面で「常に許可」を承認すると、そのコマンドが許可リストに追加されます。

    **方法C - SSH経由でmacOSバイナリをプロキシする（上級者向け）**。ゲートウェイはLinux上で稼働させたまま、必要なCLIバイナリがMac上で実行するSSHラッパーに解決されるようにし、スキルをオーバーライドしてLinuxを許可することで、利用条件を満たし続けるようにします。

    1. バイナリ用のSSHラッパーを作成します（例：Apple Notesの場合は`memo`）。
       ```bash
       #!/usr/bin/env bash
       set -euo pipefail
       exec ssh -T user@mac-host /opt/homebrew/bin/memo "$@"
       ```
    2. Linuxホストの`PATH`にラッパーを配置します（例：`~/bin/memo`）。
    3. スキルのメタデータ（ワークスペース内または`~/.openclaw/skills`）を上書きして、Linuxを許可します。
       ```markdown
       ---
       name: apple-notes
       description: macOSでmemo CLIを使用してApple Notesを管理します。
       metadata: { "openclaw": { "os": ["darwin", "linux"], "requires": { "bins": ["memo"] } } }
       ---
       ```
    4. 新しいセッションを開始して、スキルのスナップショットを更新します。

  </Accordion>

  <Accordion title="NotionやHeyGenとの連携機能はありますか？">
    現時点では組み込まれていません。次の方法があります。

    - **カスタムスキル / プラグイン**：信頼性の高いAPIアクセスに最適です（どちらもAPIを提供しています）。
    - **ブラウザー自動化**：コードを書かずに利用できますが、速度が遅く、動作が不安定になりやすい方法です。

    代理店のようにクライアントごとのコンテキストを扱う場合は、クライアントごとにNotionページを1つ用意し（コンテキスト + 設定や好み + 進行中の作業）、セッションの開始時にそのページを取得するようエージェントに依頼します。

    ネイティブ連携を希望する場合は、機能リクエストを提出するか、それらのAPIを利用するスキルを作成してください。

    ```bash
    openclaw skills install @owner/<skill-slug>
    openclaw skills update --all
    ```

    ネイティブインストールの配置先は、アクティブなワークスペースの`skills/`ディレクトリです。すべてのローカルエージェントで利用するには`--global`を使用し、参照できる範囲を制限するには`agents.defaults.skills` / `agents.entries.*.skills`を設定します。一部のスキルはHomebrewでインストールされたバイナリを前提としています。LinuxではLinuxbrewを使用します。

    [スキル](/ja-JP/tools/skills)、[スキル設定](/ja-JP/tools/skills-config)、[ClawHub](/ja-JP/clawhub)を参照してください。

  </Accordion>

  <Accordion title="ログイン済みの既存のChromeをOpenClawで使用するにはどうすればよいですか？">
    Chrome DevTools MCP経由で接続する、組み込みの`user`ブラウザープロファイルを使用します。

    ```bash
    openclaw browser --browser-profile user tabs
    openclaw browser --browser-profile user snapshot
    ```

    カスタム名を使用するには、MCPプロファイルを明示的に作成します。

    ```bash
    openclaw browser create-profile --name chrome-live --driver existing-session
    openclaw browser --browser-profile chrome-live tabs
    ```

    ローカルホストのブラウザーまたは接続済みのブラウザーノードを使用できます。Gatewayが別の場所で実行されている場合は、ブラウザーがあるマシン上でノードホストを実行するか、代わりにリモートCDPを使用します。

    管理対象の`openclaw`プロファイルと比較した、`existing-session` / `user`プロファイルの現在の制限：

    - `click`、`type`、`hover`、`scrollIntoView`、`drag`、`select`には、CSSセレクターではなくスナップショット参照が必要です。
    - アップロードフックには`ref`または`inputRef`が必要です。扱えるのは一度に1ファイルで、CSSの`element`は使用できません。
    - `responsebody`、PDFエクスポート、ダウンロードのインターセプト、バッチ操作には、引き続き管理対象ブラウザーを使用する方式が必要です。

    詳細な比較は[ブラウザー](/tools/browser/existing-session#existing-session-via-chrome-devtools-mcp)を参照してください。

  </Accordion>
</AccordionGroup>
