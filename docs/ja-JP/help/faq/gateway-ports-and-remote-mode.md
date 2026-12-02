---
read_when:
    - ゲートウェイがバインドできない、またはすでに実行中と報告される
    - 別の場所にあるゲートウェイにクライアントを接続しています
summary: Gatewayのポート、リモートモードのクライアント、バインドアドレス、複数のGatewayの実行
title: Gatewayのポート、すでに実行中の場合、リモートモード
x-i18n:
    generated_at: "2026-11-29T17:09:29Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Gateway: ports, \"already running\", and remote mode"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","what-port-does-the-gateway-use"],["accordionOpen","why-does-openclaw-gateway-status-report-a-running-process-but-a-failed-connection"],["accordionOpen","why-does-openclaw-gateway-status-show-config-cli-and-config-service-different"],["accordionOpen","what-does-another-gateway-instance-is-already-listening-mean"],["accordionOpen","how-do-i-run-openclaw-in-remote-mode-client-connects-to-a-gateway-elsewhere"],["accordionOpen","the-control-ui-says-unauthorized-or-keeps-reconnecting-what-now"],["accordionOpen","i-set-gateway-bind-tailnet-but-it-listens-only-on-loopback"],["accordionOpen","can-i-run-multiple-gateways-on-the-same-host"],["accordionOpen","what-does-invalid-handshake-code-1008-mean"]]
    source_hash: d90857d3dfc1edb3bcf003d623d0a360edd68c19f8855f5fe447ed7cc15b4cf3
    source_path: help/faq/gateway-ports-and-remote-mode.md
    workflow: 17
---

## ゲートウェイ：ポート、「すでに実行中」、リモートモード

<AccordionGroup>
  <Accordion title="ゲートウェイはどのポートを使用しますか？">
    `gateway.port`は、WebSocket + HTTP（制御UI、フックなど）を多重化する単一のポートを制御します。優先順位：

    ```text
    --port > OPENCLAW_GATEWAY_PORT > gateway.port > 名前付きプロファイルの既定値 > 18789
    ```

    名前付きプロファイルの既定値は、`dev`の場合は`19001`、その他の名前付きプロファイルの場合はプロファイル名から導出されるポート（`--profile <name>`または`OPENCLAW_PROFILE`）です。`--profile dev`でプロファイルを選択し、`OPENCLAW_GATEWAY_PORT`が未設定の場合、CLIが`OPENCLAW_GATEWAY_PORT=19001`を設定するため、`19001`、`gateway.port`の順に優先されます。

  </Accordion>

  <a id="why-does-openclaw-gateway-status-say-runtime-running-but-connectivity-probe-failed" />

  <Accordion title='openclaw gateway statusでプロセスが実行中と表示されるのに接続が失敗するのはなぜですか？'>
    「実行中」は**スーパーバイザー**（launchd/systemd/schtasks）から見た状態です。一方、接続確認ではCLIが実際にゲートウェイのWebSocketに接続します。`openclaw gateway status`で接続先URLと`Listening:`（実際にそのポートにバインドされているもの）を比較し、プロセスは稼働しているのにポートが待ち受けていない場合は、`Last gateway error:`で失敗の原因を確認してください。
  </Accordion>

  <Accordion title='openclaw gateway statusで「設定 (cli)」と「設定 (service)」が異なるのはなぜですか？'>
    編集している設定ファイルと、サービスが使用している設定ファイルが異なります（多くの場合、`--profile` / `OPENCLAW_STATE_DIR`の不一致です）。

    修正するには、サービスに使用させたいものと同じ`--profile` / 環境で、次を実行してください：

    ```bash
    openclaw gateway install --force
    ```

  </Accordion>

  <Accordion title='「別のゲートウェイインスタンスがすでに待ち受けています」とはどういう意味ですか？'>
    OpenClawは起動直後にWebSocketリスナーをバインドすることで、実行時ロックを適用します（既定値は`ws://127.0.0.1:18789`）。バインドが`EADDRINUSE`で失敗すると、`GatewayLockError`（「別のゲートウェイインスタンスがすでに待ち受けています」）をスローします。

    修正方法：別のインスタンスを停止するか、ポートを解放するか、`openclaw gateway --port <port>`を指定して実行してください。

  </Accordion>

  <Accordion title="OpenClawをリモートモード（クライアントが別の場所にあるゲートウェイに接続するモード）で実行するにはどうすればよいですか？">
    `gateway.mode: "remote"`を設定し、リモートのWebSocket URLを指定します。必要に応じて、共有シークレットによるリモート認証情報も指定します：

    ```json5
    {
      gateway: {
        mode: "remote",
        remote: {
          url: "ws://gateway.tailnet:18789",
          token: "your-token",
          password: "your-password",
        },
      },
    }
    ```

    - `openclaw gateway`は、`gateway.mode`が`local`の場合にのみ起動します（または、上書きフラグを指定した場合）。
    - macOSアプリは設定ファイルを監視し、これらの値が変更されると、実行中にモードを切り替えます。
    - `gateway.remote.token` / `.password`はクライアント側のリモート認証情報にすぎず、それだけではローカルゲートウェイの認証は有効になりません。

  </Accordion>

  <Accordion title='制御UIに「認証されていません」と表示される（または再接続を繰り返す）場合はどうすればよいですか？'>
    ゲートウェイの認証経路とUIの認証方式が一致していません。

    コードに基づく事実：

    - 制御UIは、現在のブラウザータブと選択したゲートウェイURLに範囲を限定して、トークンを`sessionStorage`に保持します。このため、localStorageにトークンを長期間永続化しなくても、同じタブで再読み込みした際に動作を継続できます。
    - `AUTH_TOKEN_MISMATCH`では、ゲートウェイが再試行のヒント（`canRetryWithDeviceToken=true`、`recommendedNextStep=retry_with_device_token`）を返した場合、信頼されたクライアントはキャッシュされたデバイストークンを使って1回に限り再試行できます。
    - このキャッシュされたトークンによる再試行では、デバイストークンとともに保存された、キャッシュ内の承認済みスコープを再利用します。`deviceToken` / `scopes`を明示的に指定した呼び出し元は、キャッシュされたスコープを継承せず、要求したスコープの集合を維持します。
    - この再試行経路以外では、接続認証の優先順位は、高い順に、明示的な共有トークン/パスワード、明示的な`deviceToken`、保存済みデバイストークン、ブートストラップトークンです。
    - 組み込みのセットアップコードによるブートストラップは、`scopes: []`を持つノードデバイストークンと、信頼されたモバイル端末の初期設定用に制限を設けたオペレーター引き継ぎトークンを返します。このオペレーター引き継ぎではセットアップ時のネイティブ設定を読み取れますが、ペアリングを変更するスコープや`operator.admin`は付与されません。

    修正方法：

    - 最も手早い方法：`openclaw dashboard`（ダッシュボードURLを表示してコピーし、開こうとします。ヘッドレス環境ではSSHのヒントを表示します）。
    - まだトークンがない場合：`openclaw doctor --generate-gateway-token`。
    - リモートの場合：まず`ssh -N -L 18789:127.0.0.1:18789 user@host`でトンネルを確立し、次に`http://127.0.0.1:18789/`を開きます。
    - 共有シークレットモード：`gateway.auth.token` / `OPENCLAW_GATEWAY_TOKEN`、または`gateway.auth.password` / `OPENCLAW_GATEWAY_PASSWORD`を設定し、対応するシークレットを制御UIの設定に貼り付けます。
    - Tailscale Serveモード：`gateway.auth.allowTailscale`が有効であり、Tailscaleのアイデンティティヘッダーを経由しない直接のループバック/tailnet URLではなく、Serve URLを開いていることを確認します。
    - 信頼されたプロキシモード：設定済みのアイデンティティ対応プロキシを経由していることを確認します。同一ホスト上のループバックプロキシには、`gateway.auth.trustedProxy.allowLoopback = true`も必要です。
    - 1回の再試行後も不一致が続く場合：ペアリング済みデバイスのトークンをローテーション/再承認します：
      ```bash
      openclaw devices list
      openclaw devices rotate --device <id> --role operator
      ```
    - ローテーションが拒否された場合：ペアリング済みデバイスのセッションは、`operator.admin`も持っていない限り、**自身の**デバイスのトークンのみをローテーションできます。また、明示的に指定した`--scope`の値は、呼び出し元の現在のオペレータースコープを超えることはできません。
    - それでも解決しない場合：`openclaw status --all`と[トラブルシューティング](/ja-JP/gateway/troubleshooting)を参照してください。認証の詳細は[ダッシュボード](/ja-JP/web/dashboard)を参照してください。

  </Accordion>

  <Accordion title="gateway.bind tailnetを設定したのに、ループバックでしか待ち受けません">
    `tailnet`によるバインドは、ネットワークインターフェースからTailscale IP（100.64.0.0/10）を選択します。マシンがTailscaleに接続されていない場合（またはインターフェースが停止している場合）、ゲートウェイは別のネットワークインターフェースを公開せず、ループバックにフォールバックします。

    修正方法：そのホストでTailscaleを起動してゲートウェイを再起動するか、`gateway.bind: "loopback"` / `"lan"`に明示的に切り替えてください。

    `tailnet`は明示的な指定であり、`auto`はループバックを優先します。必要な同一ホスト上の`127.0.0.1`リスナーを維持しながら、ループバック以外への公開をTailnetに限定するには、`gateway.bind: "tailnet"`を使用してください。

  </Accordion>

  <Accordion title="同じホストで複数のゲートウェイを実行できますか？">
    通常はできません。1つのゲートウェイで複数のメッセージングチャネルとエージェントを実行できます。複数のゲートウェイを使用するのは冗長化（復旧用ボットなど）または厳密な分離が必要な場合のみにし、それぞれ固有の`OPENCLAW_CONFIG_PATH`、`OPENCLAW_STATE_DIR`、`agents.defaults.workspace`、および一意の`gateway.port`で分離してください。通常の派生ポート範囲に対応するため、ベースポートは少なくとも120ずつ離してください。サンドボックス/ブラウザー/CDPポートの明示的な上書きや、高いベースポートに対するフォールバックでは、それでもポートが重複する可能性があるため、それらのポートは個別に確認してください。

    推奨：インスタンスごとに`openclaw --profile <name> ...`（`~/.openclaw-<name>`を自動作成）、プロファイル設定ごとに一意の`gateway.port`（手動実行では`--port`）、そして`openclaw --profile <name> gateway install`を使ったプロファイルごとのサービスを使用してください。

    プロファイルはサービス名にもサフィックスを追加します：launchdは`ai.openclaw.<profile>`、systemdは`openclaw-gateway-<profile>.service`、Windowsは`OpenClaw Gateway (<profile>)`です。修飾のない`openclaw-gateway` systemdユニットは既定のプロファイルにのみ存在します。名前変更前の旧systemdユニット名`clawdbot-gateway`は自動的に移行されます。

    詳細ガイド：[複数のゲートウェイ](/ja-JP/gateway/multiple-gateways)。

  </Accordion>

  <Accordion title='「無効なハンドシェイク」/ コード1008とはどういう意味ですか？'>
    ゲートウェイは**WebSocketサーバー**であり、最初のメッセージとして`connect`フレームを想定しています。それ以外の場合は、**コード1008**（ポリシー違反）で接続を閉じます。

    よくある原因：WSクライアントではなくブラウザーで**HTTP** URLを開いた、ポート/パスが間違っている、またはプロキシ/トンネルが認証ヘッダーを削除したり、ゲートウェイ向けではないリクエストを送信したりした場合です。

    修正方法：WS URL（`ws://<host>:18789`、HTTPS経由の場合は`wss://...`）を使用し、通常のブラウザータブでWSポートを開かないでください。認証が有効な場合は、`connect`フレームにトークン/パスワードを含めてください。CLI/TUIの例：

    ```bash
    openclaw tui --url ws://<host>:18789 --token <token>
    ```

    プロトコルの詳細：[ゲートウェイプロトコル](/ja-JP/gateway/protocol)。

  </Accordion>
</AccordionGroup>
