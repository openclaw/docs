---
read_when:
    - セッション、リセット、またはコンテキストの上限を管理する場合
    - 複数のチャット、グループ、またはボットを運用している
summary: 新しいセッション、コンテキストの切り詰め、完全リセット、グループ、マルチエージェント構成
title: セッションと複数のチャット
x-i18n:
    generated_at: "2026-11-29T17:04:20Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Sessions and multiple chats"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","how-do-i-start-a-fresh-conversation"],["accordionOpen","do-sessions-reset-automatically-if-i-never-send-new"],["accordionOpen","is-there-a-way-to-make-a-team-of-openclaw-instances-one-ceo-and-many-agents"],["accordionOpen","why-did-context-get-truncated-mid-task-how-do-i-prevent-it"],["accordionOpen","how-do-i-completely-reset-openclaw-but-keep-it-installed"],["accordionOpen","i-am-getting-context-too-large-errors-how-do-i-reset-or-compact"],["accordionOpen","why-am-i-seeing-llm-request-rejected-messages-content-tool-use-input-field-required"],["accordionOpen","why-am-i-getting-heartbeat-messages-every-30-minutes"],["accordionOpen","do-i-need-to-add-a-bot-account-to-a-whatsapp-group"],["accordionOpen","how-do-i-get-the-jid-of-a-whatsapp-group"],["accordionOpen","why-does-openclaw-not-reply-in-a-group"],["accordionOpen","do-groups-threads-share-context-with-dms"],["accordionOpen","how-many-workspaces-and-agents-can-i-create"],["accordionOpen","can-i-run-multiple-bots-or-chats-at-the-same-time-slack-and-how-should-i-set-that-up"]]
    source_hash: 0d729a6f1f8297272b34b64b2329dcf721b6f55b47e202ccca86f9ee13315b3e
    source_path: help/faq/sessions-and-chats.md
    workflow: 17
---

## セッションと複数のチャット

<AccordionGroup>
  <Accordion title="新しい会話を始めるにはどうすればよいですか？">
    `/new` または `/reset` を単独のメッセージとして送信します。[セッション管理](/ja-JP/concepts/session)を参照してください。
  </Accordion>

  <Accordion title="/new を一度も送信しない場合、セッションは自動的にリセットされますか？">
    いいえ、デフォルトではリセットされません。セッションは同じ `sessionId` を維持し、会話が長くなるとコンパクションによってモデルが使用するコンテキストのサイズが制限されます。`/new` と `/reset` は引き続き使用でき、`mode: "daily"` または `mode: "idle"` で自動リセットを有効にすることもできます。日次モードでは、ゲートウェイホスト上の `session.reset.atHour`（デフォルトは `4`、0-23）にセッションが切り替わります。アイドルモードでは、ハートビート/cron/exec のシステムイベントではなく、最後の実際のやり取りからの `session.reset.idleMinutes` を使用します。

    ```json5
    {
      session: {
        reset: { mode: "daily", atHour: 4 },
        resetByType: {
          group: { mode: "idle", idleMinutes: 120 },
          thread: { mode: "daily", atHour: 6 },
        },
        resetByChannel: {
          discord: { mode: "idle", idleMinutes: 10080 },
        },
      },
    }
    ```

    `resetByType` は `direct`、`group`、`thread` をサポートします。Doctor は従来の `dm` エントリを `direct` に移行します。スキーマは `dm` を拒否します。従来のトップレベルの `session.idleMinutes` は、`session.reset`/`resetByType` ブロックが設定されていない場合、アイドルモードのデフォルト設定に対する互換エイリアスとして引き続き機能します。ライフサイクル全体については、[セッション管理](/ja-JP/concepts/session)を参照してください。

  </Accordion>

  <Accordion title="OpenClaw インスタンスのチーム（CEO が1つと多数のエージェント）を作る方法はありますか？">
    はい、**マルチエージェントルーティング**と**サブエージェント**を使用できます。1つの調整役エージェントと、それぞれ独自のワークスペースとモデルを持つ複数の作業エージェントで構成します。

    これは楽しみながら試す実験と捉えるのが適切です。トークン消費量が多く、セッションを分けた1つのボットよりも効率が悪くなることがよくあります。一般的な構成は、対話するボットを1つにし、並行作業には別々のセッションを使い、必要に応じてサブエージェントを起動するものです。

    ドキュメント：[マルチエージェントルーティング](/ja-JP/concepts/multi-agent)、[サブエージェント](/ja-JP/tools/subagents)、[エージェント CLI](/ja-JP/cli/agents)。

  </Accordion>

  <Accordion title="タスクの途中でコンテキストが切り詰められたのはなぜですか？どうすれば防げますか？">
    セッションのコンテキストは、モデルのコンテキストウィンドウによって制限されます。長いチャット、大量のツール出力、多数のファイルによって、コンパクションや切り詰めが発生することがあります。

    - 現在の状態を要約してファイルに書き込むようボットに依頼します。
    - 長いタスクの前には `/compact`、話題を切り替えるときには `/new` を使用します。
    - 重要なコンテキストをワークスペースに保存し、ボットに読み直すよう依頼します。
    - 長い作業や並行作業にはサブエージェントを使用して、メインチャットのサイズを小さく保ちます。
    - 頻繁に発生する場合は、コンテキストウィンドウがより大きいモデルを選びます。

  </Accordion>

  <Accordion title="インストールしたまま OpenClaw を完全にリセットするにはどうすればよいですか？">
    ```bash
    openclaw reset
    ```

    非対話型の完全リセット：

    ```bash
    openclaw reset --scope full --yes --non-interactive
    ```

    その後、セットアップを再実行します：

    ```bash
    openclaw onboard --install-daemon
    ```

    リセットしてすぐにオンボーディングを再実行するには、`openclaw onboard --reset` を指定します。リセットはコマンドのフラグであり、**セットアップモード**メニューの選択肢ではありません。[オンボーディング（CLI）](/ja-JP/start/wizard)を参照してください。プロファイル（`--profile` / `OPENCLAW_PROFILE`）を使用していた場合は、各状態ディレクトリ（デフォルトは `~/.openclaw-<profile>`）をリセットします。開発環境のみのリセット：`openclaw gateway --dev --reset` は開発用の設定、認証情報、セッション、ワークスペースを消去します。

  </Accordion>

  <Accordion title='「コンテキストが大きすぎる」エラーが発生します。リセットまたはコンパクションを行うにはどうすればよいですか？'>
    - **コンパクション**（会話を保持し、古いターンを要約します）：`/compact`、または要約の方針を指定するには `/compact <instructions>` を使用します。
    - **リセット**（同じチャットキーに対して新しいセッション ID を作成します）：`/new` または `/reset` を使用します。

    繰り返し発生する場合は、**セッションプルーニング**（`agents.defaults.contextPruning`）を調整して古いツール出力を削減するか、コンテキストウィンドウがより大きいモデルを使用します。

    ドキュメント：[コンパクション](/ja-JP/concepts/compaction)、[セッションプルーニング](/ja-JP/concepts/session-pruning)、[セッション管理](/ja-JP/concepts/session)。

  </Accordion>

  <Accordion title='「LLM リクエストが拒否されました: messages.content.tool_use.input フィールドが必要です」と表示されるのはなぜですか？'>
    プロバイダーの検証エラーです。モデルが必須の `input` を含まない `tool_use` ブロックを出力しました。通常は、セッション履歴が古くなっているか破損していることを意味します（長いスレッドや、ツール/スキーマの変更後によく発生します）。

    対処方法：`/new`（単独のメッセージ）で新しいセッションを開始します。

  </Accordion>

  <Accordion title="30分ごとにハートビートメッセージが届くのはなぜですか？">
    定期的な確認は現在、通常の**自動化ジョブ**として実行されます。
    **自動化**を開いて、ジョブのスケジュール、配信、作業用チェックリストを変更するか、
    ジョブを無効にします。CLI から操作する場合：

    ```bash
    openclaw cron list --all
    openclaw cron edit <job-id> --every 2h
    openclaw cron disable <job-id>
    ```

    設定にまだ `agents.defaults.heartbeat` または
    `agents.entries.*.heartbeat` がある場合は、`openclaw doctor --fix` を実行して、サポートされている
    2026年7月以降の設定を移行し、それらのブロックを削除します。変換されたジョブは
    スケジュール、セッション、稼働時間帯、配信、作業用チェックリストを保持します。
    以降はジョブへの編集が正式な設定として扱われます。ジョブを削除しても
    再び作成されることはありません。無効にしても、バックグラウンドの
    exec 完了ターンなど、イベントに起因する後続処理は停止しません。

    ドキュメント：[ハートビートの移行](/ja-JP/gateway/heartbeat)、[Cron ジョブ](/ja-JP/automation/cron-jobs)。

  </Accordion>

  <Accordion title='WhatsApp グループに「ボットアカウント」を追加する必要がありますか？'>
    いいえ。OpenClaw は**自分のアカウント**で動作するため、そのアカウントがグループに参加していれば、OpenClaw はそのグループを見ることができます。デフォルトでは、送信者を許可する（`groupPolicy: "allowlist"`）までグループへの返信はブロックされます。

    グループ内で自分のメッセージだけに OpenClaw が反応するように設定します。返信はグループ全員に表示されます。

    ```json5
    {
      channels: {
        whatsapp: {
          groupPolicy: "allowlist",
          groupAllowFrom: ["+15551234567"],
        },
      },
    }
    ```

  </Accordion>

  <Accordion title="WhatsApp グループの JID を取得するにはどうすればよいですか？">
    最も早い方法は、ログを追跡しながらグループにテストメッセージを送信することです。

    ```bash
    openclaw logs --follow --json
    ```

    `1234567890-1234567890@g.us` のように `@g.us` で終わる `chatId`（または `from`）を探します。

    設定済み、または許可リストに登録済みの場合は、設定からグループを一覧表示します：

    ```bash
    openclaw directory groups list --channel whatsapp
    ```

    ドキュメント：[WhatsApp](/ja-JP/channels/whatsapp)、[ディレクトリ](/ja-JP/cli/directory)、[ログ](/ja-JP/cli/logs)。

  </Accordion>

  <Accordion title="OpenClaw がグループで返信しないのはなぜですか？">
    よくある原因は2つです。デフォルトでメンションによる制限が有効になっている（ボットを @メンションするか、`mentionPatterns` に一致する必要があります）、または `"*"` を指定せずに `channels.whatsapp.groups` を設定していて、グループが許可リストに登録されていないことです。

    [グループ](/ja-JP/channels/groups)と[グループメッセージ](/ja-JP/channels/group-messages)を参照してください。

  </Accordion>

  <Accordion title="グループ/スレッドは DM とコンテキストを共有しますか？">
    ダイレクトチャットは、デフォルトでメインセッションに統合されます。グループ/チャンネルには独自のセッションキーが割り当てられます。ただし、ルートのバインディングで `session.groupScope: "main"` を設定し、そのルームをメインセッションに統合した場合は例外です。Telegram のトピック / Discord のスレッドは別々のセッションです。[グループ](/ja-JP/channels/groups)と[グループメッセージ](/ja-JP/channels/group-messages)を参照してください。
  </Accordion>

  <Accordion title="ワークスペースとエージェントはいくつ作成できますか？">
    固定の上限はありません。数十、あるいは数百でも問題ありませんが、次の点に注意してください：

    - **ディスク使用量の増加**：アクティブなセッションとトランスクリプトは、エージェントごとの SQLite データベースに保存されます。従来の成果物やアーカイブの成果物は、引き続き `~/.openclaw/agents/<agentId>/sessions/` 配下に蓄積される場合があります。
    - **トークンコスト**：エージェントが増えるほど、モデルの同時使用量も増えます。
    - **運用の負担**：エージェントごとの認証プロファイル、ワークスペース、チャンネルルーティングの管理が必要です。

    エージェントごとに**アクティブな**ワークスペースを1つ（`agents.defaults.workspace`）維持し、ディスク使用量が増えたら `openclaw sessions cleanup` で古いセッションを削除します（稼働中の SQLite の状態を手動で編集しないでください）。また、`openclaw doctor` を使用して、不要になったワークスペースやプロファイルの不一致を見つけます。

  </Accordion>

  <Accordion title="複数のボットやチャットを同時に実行できますか（Slack）？どのように設定すればよいですか？">
    はい、**マルチエージェントルーティング**を使用します。独立した複数のエージェントを実行し、受信メッセージをチャンネル/アカウント/相手別に振り分けます。Slack はチャンネルとしてサポートされており、特定のエージェントに紐付けることができます。

    ブラウザへのアクセスは強力ですが、「人間ができることを何でもできる」わけではありません。ボット対策、CAPTCHA、MFA によって自動化が妨げられることがあります。最も確実に制御するには、ホスト上のローカル Chrome MCP、または実際にブラウザを実行するマシン上の CDP を使用します。

    推奨構成：常時稼働の Gateway ホスト（VPS/Mac mini）、役割ごとに1つのエージェント（バインディング）、それらのエージェントに紐付けた1つ以上の Slack チャンネル、必要に応じて Chrome MCP またはノード経由で利用するローカルブラウザ。

    ドキュメント：[マルチエージェントルーティング](/ja-JP/concepts/multi-agent)、[Slack](/ja-JP/channels/slack)、[ブラウザ](/ja-JP/tools/browser)、[ノード](/ja-JP/nodes)。

  </Accordion>
</AccordionGroup>
