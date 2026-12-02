---
read_when:
    - ログまたはGatewayサービスの再起動が必要です
    - Gatewayは起動しているが返信が届かない
summary: ログの場所、サービスの起動と再起動、返信がまったく届かない場合の確認事項
title: ログ記録とデバッグ
x-i18n:
    generated_at: "2026-11-29T18:44:37Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Logging and debugging"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","where-are-logs"],["accordionOpen","how-do-i-start-stop-restart-the-gateway-service"],["accordionOpen","i-closed-my-terminal-on-windows-how-do-i-restart-openclaw"],["accordionOpen","the-gateway-is-up-but-replies-never-arrive-what-should-i-check"],["accordionOpen","disconnected-from-gateway-no-reason-what-now"],["accordionOpen","telegram-setmycommands-fails-what-should-i-check"],["accordionOpen","tui-shows-no-output-what-should-i-check"],["accordionOpen","how-do-i-completely-stop-then-start-the-gateway"],["accordionOpen","eli5-openclaw-gateway-restart-vs-openclaw-gateway"],["accordionOpen","fastest-way-to-get-more-details-when-something-fails"]]
    source_hash: 460ef3377da5056a406a6929e457c521807d0f3e4fdcebf1fdfde49f5e5172b1
    source_path: help/faq/logging-and-debugging.md
    workflow: 17
---

## ログとデバッグ

<AccordionGroup>
  <Accordion title="ログはどこにありますか？">
    ファイルログ（構造化）：選択した状態ディレクトリ内の `logs/openclaw-YYYY-MM-DD.log`、または名前付きプロファイルの場合は `logs/openclaw-<profile>-YYYY-MM-DD.log` にあります。フォールバック先については[ログの保存場所](https://docs.openclaw.ai/logging#where-logs-live)を参照してください。固定パスは `logging.file`、ファイルログのレベルは `logging.level`、コンソール出力の詳細度は `--verbose` と `logging.consoleLevel` で設定します。

    手早くログを追跡する方法：

    ```bash
    openclaw logs --follow
    ```

    サービス／スーパーバイザーのログ（Gateway を launchd/systemd 経由で実行している場合）：

    - macOS launchd の標準出力と標準エラー出力：`~/Library/Logs/openclaw/gateway.log`（プロファイルでは `gateway-<profile>.log` を使用します。両ストリームがこのファイルを共有するため、ロガーの起動前に発生した起動失敗もここに記録されます）。
    - Linux：`journalctl --user -u openclaw-gateway[-<profile>].service -n 200 --no-pager`。
    - Windows：`schtasks /Query /TN "OpenClaw Gateway (<profile>)" /V /FO LIST`。

    詳細は[トラブルシューティング](/ja-JP/gateway/troubleshooting)を参照してください。

  </Accordion>

  <Accordion title="Gateway サービスを起動／停止／再起動するにはどうすればよいですか？">
    ```bash
    openclaw gateway status
    openclaw gateway restart
    ```

    Gateway を手動で実行している場合は、`openclaw gateway --force` でポートを再確保できます。[Gateway](/ja-JP/gateway)を参照してください。

  </Accordion>

  <Accordion title="Windows でターミナルを閉じてしまいました。OpenClaw を再起動するにはどうすればよいですか？">
    Windows には 3 つのインストール方式があります：

    **1) Windows Hub のローカルセットアップ**：ネイティブアプリが、アプリ所有のローカル WSL Gateway を管理します。スタートメニューまたはトレイから **OpenClaw Companion** を開き、**Gateway セットアップ**または接続タブを使用します。

    **2) 手動でセットアップした WSL2 Gateway**：Gateway は Linux 内で動作します。
    ```powershell
    wsl
    openclaw gateway status
    openclaw gateway restart
    ```
    サービスをまだインストールしていない場合は、フォアグラウンドで起動します：`openclaw gateway run`。

    **3) ネイティブ Windows CLI/Gateway**：Windows 上で直接動作します。
    ```powershell
    openclaw gateway status
    openclaw gateway restart
    ```
    手動で実行する場合（サービスなし）：`openclaw gateway run`。

    ドキュメント：[Windows](/ja-JP/platforms/windows)、[Gateway サービス運用手順](/ja-JP/gateway)。

  </Accordion>

  <Accordion title="Gateway は稼働していますが、返信が届きません。何を確認すればよいですか？">
    簡単な稼働状態の確認：

    ```bash
    openclaw status
    openclaw models status
    openclaw channels status
    openclaw logs --follow
    ```

    よくある原因は、**Gateway ホスト**でモデルの認証情報が読み込まれていない（`models status` を確認）、チャネルのペアリング／許可リストが返信をブロックしている（チャネル設定とログを確認）、または正しいトークンなしで WebChat／ダッシュボードを開いていることです。リモートの場合は、トンネル／Tailscale 接続が確立されており、Gateway の WebSocket に到達できることを確認してください。

    ドキュメント：[チャネル](/ja-JP/channels)、[トラブルシューティング](/ja-JP/gateway/troubleshooting)、[リモートアクセス](/ja-JP/gateway/remote)。

  </Accordion>

  <Accordion title='「Gateway から切断されました：理由なし」と表示されたらどうすればよいですか？'>
    通常は、UI が WebSocket 接続を失ったことを意味します。Gateway が動作しているか（`openclaw gateway status`）、正常な状態か（`openclaw status`）、UI に正しいトークンが設定されているか（`openclaw dashboard`）を確認してください。リモートの場合は、トンネル／Tailscale 接続が確立されているかも確認してください。

    次にログを追跡します：

    ```bash
    openclaw logs --follow
    ```

    ドキュメント：[ダッシュボード](/ja-JP/web/dashboard)、[リモートアクセス](/ja-JP/gateway/remote)、[トラブルシューティング](/ja-JP/gateway/troubleshooting)。

  </Accordion>

  <Accordion title="Telegram の setMyCommands が失敗します。何を確認すればよいですか？">
    ```bash
    openclaw channels status
    openclaw channels logs --channel telegram
    ```

    次に、該当するエラーを確認します：

    - `BOT_COMMANDS_TOO_MUCH`：Telegram メニューの項目が多すぎます。OpenClaw はすでに Telegram の上限に収まるよう項目を削減し、コマンド数を減らして再試行しますが、それでも一部のメニュー項目が除外される場合があります。プラグイン／スキル／カスタムコマンドを減らすか、メニューが不要なら `channels.telegram.commands.native` を無効にしてください。
    - `TypeError: fetch failed`、`Network request for 'setMyCommands' failed!`、または同様のネットワークエラー：VPS 上やプロキシ経由の場合は、外向きの HTTPS 通信が許可され、`api.telegram.org` の DNS 名前解決が機能していることを確認してください。

    Gateway がリモートにある場合は、Gateway ホスト上のログを確認してください。

    ドキュメント：[Telegram](/ja-JP/channels/telegram)、[チャネルのトラブルシューティング](/ja-JP/channels/troubleshooting)。

  </Accordion>

  <Accordion title="TUI に何も出力されません。何を確認すればよいですか？">
    ```bash
    openclaw status
    openclaw models status
    openclaw logs --follow
    ```

    TUI で `/status` を使用して現在の状態を確認します。チャットチャネルへの返信を期待している場合は、配信が有効になっていることを確認してください（`/deliver on`）。

    ドキュメント：[TUI](/ja-JP/web/tui)、[スラッシュコマンド](/ja-JP/tools/slash-commands)。

  </Accordion>

  <Accordion title="Gateway を完全に停止してから起動するにはどうすればよいですか？">
    サービスをインストールしている場合（macOS では launchd、Linux では systemd）：

    ```bash
    openclaw gateway stop
    openclaw gateway start
    ```

    フォアグラウンドで実行している場合は、Ctrl-C で停止してから `openclaw gateway run` を実行します。

    ドキュメント：[Gateway サービス運用手順](/ja-JP/gateway)。

  </Accordion>

  <Accordion title="やさしく解説：openclaw gateway restart と openclaw gateway の違い">
    `openclaw gateway restart` は**バックグラウンドサービス**（launchd/systemd）を再起動します。`openclaw gateway` は、このターミナルセッションの**フォアグラウンド**で Gateway を実行します。サービスをインストールしている場合は gateway のサブコマンドを使用し、一時的な実行にはサブコマンドなしでフォアグラウンド実行を使用してください。
  </Accordion>

  <Accordion title="失敗時に手早く詳細を確認する方法">
    `--verbose` を指定して Gateway を起動すると、コンソールにより詳しい情報が表示されます。その後、ログファイルでチャネル認証、モデルルーティング、RPC のエラーを確認してください。
  </Accordion>
</AccordionGroup>
