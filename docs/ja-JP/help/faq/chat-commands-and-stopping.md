---
read_when:
    - タスクが停止しない、またはボットが短時間に連続して送信されたメッセージを無視する
    - スラッシュコマンドやキューを調整しています
summary: システムメッセージの非表示、実行のキャンセル、コンテキスト間のメッセージ送信、ステアリングキュー
title: チャットコマンド、タスクの中止、実行の停止
x-i18n:
    generated_at: "2026-11-29T15:42:11Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Chat commands, aborting tasks, and \"it will not stop\""]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","how-do-i-stop-internal-system-messages-from-showing-in-chat"],["accordionOpen","how-do-i-stop-cancel-a-running-task"],["accordionOpen","how-do-i-send-a-discord-message-from-telegram-cross-context-messaging-denied"],["accordionOpen","why-does-it-feel-like-the-bot-ignores-rapid-fire-messages"]]
    source_hash: b660557067e25f4bcda5e29f233ed6669099d7f927a710086f308ef3ebf86348
    source_path: help/faq/chat-commands-and-stopping.md
    workflow: 17
---

## チャットコマンド、タスクの中止、「止まらない」場合

<AccordionGroup>
  <Accordion title="内部システムメッセージがチャットに表示されないようにするにはどうすればよいですか？">
    ほとんどの内部メッセージやツールメッセージは、そのセッションで**詳細出力**、**トレース**、または**推論**が有効になっている場合にのみ表示されます。

    メッセージが表示されるチャットで次を実行します。

    ```text
    /verbose off
    /trace off
    /reasoning off
    ```

    それでも不要なメッセージが表示される場合は、コントロール UI のセッション設定を確認し、詳細出力を**継承**に設定します。また、設定に `verboseDefault: "on"` が含まれるボットプロファイルを使用していないことを確認します。

    ドキュメント：[思考と詳細出力](/ja-JP/tools/thinking)、[セキュリティ](https://docs.openclaw.ai/gateway/security#reasoning-and-verbose-output-in-groups)。

  </Accordion>

  <Accordion title="実行中のタスクを停止またはキャンセルするにはどうすればよいですか？">
    次のいずれかを**単独のメッセージとして**（スラッシュなしで）送信すると、中止できます：`stop`、`stop action`、`stop current action`、`stop run`、`stop current run`、`stop agent`、`stop the agent`、`stop openclaw`、`openclaw stop`、`stop don't do anything`、`stop do not do anything`、`stop doing anything`、`do not do that`、`please stop`、`stop please`、`abort`、`esc`、`exit`、`interrupt`、`halt`。英語以外の言語（フランス語、ドイツ語、スペイン語、中国語、日本語、ヒンディー語、アラビア語、ロシア語）の一般的なトリガーも使用できます。

    exec ツールで開始したバックグラウンドプロセスについては、エージェントに次の実行を依頼します。

    ```text
    process action:kill sessionId:<sessionId>
    ```

    スラッシュコマンドのメッセージは、先頭の空白やチャンネル固有のボット宛て指定の後に、`/` で始まる必要があります。ほとんどのコマンドは単独で送信する必要がありますが、許可リストに登録された送信者は、`/status` などのショートカットをタスクのテキストと一緒に送信できます。[スラッシュコマンド](/ja-JP/tools/slash-commands)を参照してください。

  </Accordion>

  <Accordion title='Telegram から Discord にメッセージを送信するにはどうすればよいですか？（「コンテキスト間のメッセージ送信が拒否されました」）'>
    OpenClaw は、デフォルトで**プロバイダー間**のメッセージ送信を許可しています。送信先が設定され、ツールとチャンネルのポリシーで許可されていれば、Telegram または WebChat のエージェントから Discord に送信できます。

    「コンテキスト間のメッセージ送信が拒否されました」と表示される場合は、グローバル設定またはエージェントの設定に `tools.message.crossContext.allowAcrossProviders: false` がないか確認してください。その制限を削除するか、プロバイダー間のメッセージ送信を明示的に許可します。この変更は Gateway を再起動せずに反映されます。

    ```json5
    {
      tools: {
        message: {
          crossContext: {
            allowAcrossProviders: true,
            marker: { enabled: true, prefix: "[from {channel}] " },
          },
        },
      },
    }
    ```

    プロバイダー間のメッセージ送信をブロックするには、`allowAcrossProviders: false` を設定します。`agents.entries.<id>.tools.message.crossContext` 内のエージェントごとの値は、グローバル設定より優先されます。アップグレード後、この設定を省略している構成では新しいデフォルトが使用されます。既存の明示的な値は引き続き有効です。設定の移行は必要ありません。

    再起動後の復旧時やサブエージェントの処理継続時など、現在の会話の送信先が利用できない場合でも、明示的な制限は引き続き適用されます。送信元のプロバイダー情報だけで、この制限を適用できます。

  </Accordion>

  <Accordion title='立て続けに送ったメッセージをボットが「無視」しているように感じるのはなぜですか？'>
    実行中に届いたプロンプトは、デフォルトで進行中の実行への指示として取り込まれます。`/queue` を使用して、実行中の動作を選択します。

    - `steer`（デフォルト）- 次のモデル処理の区切りで、進行中の実行に指示を反映します。
    - `followup` - メッセージをキューに入れ、現在の実行が終了してから 1 件ずつ実行します。
    - `collect` - キュー内の互換性のあるメッセージをまとめ、現在の実行が終了してから 1 つのターンとして処理します。受信時に個別に永続化して受け付けられたメッセージ（Discord や Telegram のメッセージを含む）は、引き続き 1 件ずつ実行されます。
    - `interrupt` - 現在の実行を中止し、新しく開始します。

    キューを使用するモードには、`debounce:0.5s cap:25 drop:summarize` のようなオプションを追加できます。[コマンドキュー](/ja-JP/concepts/queue)と[実行中の指示キュー](/ja-JP/concepts/queue-steering)を参照してください。

  </Accordion>
</AccordionGroup>
