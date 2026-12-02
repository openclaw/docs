---
read_when:
    - VPS または別のマシンで Gateway を実行している
    - ノードを追加する、またはTailscaleを接続する場合
summary: コマンドの伝播、Tailscaleのセットアップ、マルチデバイスノード、リモートでの設定適用
title: リモートゲートウェイとノード
x-i18n:
    generated_at: "2026-11-29T18:47:23Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Remote gateways and nodes"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","how-do-commands-propagate-between-telegram-the-gateway-and-nodes"],["accordionOpen","how-can-my-agent-access-my-computer-if-the-gateway-is-hosted-remotely"],["accordionOpen","tailscale-is-connected-but-i-get-no-replies-what-now"],["accordionOpen","can-two-openclaw-instances-talk-to-each-other-local-vps"],["accordionOpen","do-i-need-separate-vpses-for-multiple-agents"],["accordionOpen","is-there-a-benefit-to-using-a-node-on-my-personal-laptop-instead-of-ssh-from-a-vps"],["accordionOpen","do-nodes-run-a-gateway-service"],["accordionOpen","is-there-an-api-rpc-way-to-apply-config"],["accordionOpen","minimal-sane-config-for-a-first-install"],["accordionOpen","how-do-i-set-up-tailscale-on-a-vps-and-connect-from-my-mac"],["accordionOpen","how-do-i-connect-a-mac-node-to-a-remote-gateway-tailscale-serve"],["accordionOpen","should-i-install-on-a-second-laptop-or-just-add-a-node"]]
    source_hash: 1071e3e90290f4152302ad99c3b230410f53148d897cf7356e92fc5e83da8482
    source_path: help/faq/remote-gateways-and-nodes.md
    workflow: 17
---

## リモートゲートウェイとノード

<AccordionGroup>
  <Accordion title="コマンドはTelegram、ゲートウェイ、ノードの間でどのように伝達されますか？">
    Telegramのメッセージは**ゲートウェイ**が処理します。ゲートウェイはエージェントを実行し、その後、ノードツールが必要な場合にのみ**ゲートウェイWebSocket**経由でノードを呼び出します。

    Telegram -> ゲートウェイ -> エージェント -> `node.*` -> ノード -> ゲートウェイ -> Telegram

    ノードにはプロバイダーからの受信トラフィックは届きません。受け取るのはノードRPC呼び出しのみです。

  </Accordion>

  <Accordion title="ゲートウェイをリモートでホストしている場合、エージェントは自分のコンピューターにどのようにアクセスできますか？">
    コンピューターを**ノード**としてペアリングします。ゲートウェイは別の場所で実行されますが、ゲートウェイWebSocket経由でローカルマシンの`node.*`ツール（画面、カメラ、システム）を呼び出せます。

    1. 常時稼働するホスト（VPS/ホームサーバー）でゲートウェイを実行します。
    2. ゲートウェイのホストとコンピューターを同じtailnetに参加させます。
    3. ゲートウェイWSに到達できることを確認します（tailnetへのバインドまたはSSHトンネル）。
    4. ローカルでmacOSアプリを開き、**SSH経由のリモート**モード（またはtailnetへの直接接続）で接続して、ノードとして登録します。
    5. ノードを承認します。
       ```bash
       openclaw devices list
       openclaw devices approve <requestId>
       ```

    別途TCPブリッジは必要ありません。ノードはゲートウェイWebSocket経由で接続します。

    セキュリティ上の注意: macOSノードをペアリングすると、そのマシンで`system.run`が可能になります。信頼できるデバイスのみをペアリングしてください。[セキュリティ](/ja-JP/gateway/security)を確認してください。

    ドキュメント: [ノード](/ja-JP/nodes)、[ゲートウェイプロトコル](/ja-JP/gateway/protocol)、[macOSリモートモード](/ja-JP/platforms/mac/remote)、[セキュリティ](/ja-JP/gateway/security)。

  </Accordion>

  <Accordion title="Tailscaleは接続されていますが、返信がありません。どうすればよいですか？">
    基本的な状態を確認します。

    ```bash
    openclaw gateway status
    openclaw status
    openclaw channels status
    ```

    次に、認証とルーティングを確認します。Tailscale Serveを使用している場合は、`gateway.auth.allowTailscale`が正しく設定されていることを確認します。SSHトンネル経由で接続している場合は、トンネルが稼働していて、正しいポートを指していることを確認します。DM/グループの許可リストに自分のアカウントが含まれていることも確認します。

    ドキュメント: [Tailscale](/ja-JP/gateway/tailscale)、[リモートアクセス](/ja-JP/gateway/remote)、[チャンネル](/ja-JP/channels)。

  </Accordion>

  <Accordion title="2つのOpenClawインスタンス間で通信できますか（ローカル + VPS）？">
    はい。ただし、ボット間ブリッジは組み込まれていません。

    **最も簡単な方法**: 両方のボットがアクセスできる通常のチャットチャンネル（Slack/Telegram/WhatsApp）を使用します。ボットAからボットBにメッセージを送り、ボットBに通常どおり返信させます。

    **CLIブリッジ（汎用）**: `openclaw agent --message ... --deliver`で相手のゲートウェイを呼び出すスクリプトを実行し、相手のボットが待ち受けているチャットを対象に指定します。一方のボットがリモートVPS上にある場合は、SSH/Tailscale経由でCLIの接続先をそのリモートゲートウェイに設定します（[リモートアクセス](/ja-JP/gateway/remote)を参照）。

    ```bash
    openclaw agent --message "Hello from local bot" --deliver --channel telegram --reply-to <chat-id>
    ```

    2つのボットが無限に応答を繰り返さないように、安全策を追加します（メンション時のみの応答、チャンネルの許可リスト、または「ボットのメッセージには返信しない」というルール）。

    ドキュメント: [リモートアクセス](/ja-JP/gateway/remote)、[エージェントCLI](/ja-JP/cli/agent)、[エージェント送信](/ja-JP/tools/agent-send)。

  </Accordion>

  <Accordion title="複数のエージェントには個別のVPSが必要ですか？">
    いいえ。1つのゲートウェイで、それぞれ独自のワークスペース、モデルのデフォルト設定、ルーティングを持つ複数のエージェントをホストできます。これが通常の構成であり、エージェントごとにVPSを用意するよりも大幅に安価で簡単です。個別のVPSを使用するのは、厳密な分離（セキュリティ境界）が必要な場合、または共有したくない大きく異なる設定がある場合に限ります。
  </Accordion>

  <Accordion title="VPSからSSHを使う代わりに、個人のノートパソコンでノードを使う利点はありますか？">
    はい。ノードは、リモートゲートウェイからノートパソコンにアクセスするための主要な手段としてサポートされており、シェルアクセス以上の機能を利用できます。ゲートウェイはmacOS、Linux、Windows（ネイティブまたはWSL2）で動作し、軽量です（小規模なVPSやRaspberry Piクラスのマシンで問題なく、4 GBのRAMがあれば十分です）。そのため、常時稼働するホストと、ノードとして動作するノートパソコンを組み合わせる構成が一般的です。

    - **受信SSH接続は不要** - ノードはデバイスのペアリングを通じてゲートウェイWebSocketに発信接続します。
    - **より安全な実行制御** - `system.run`は、そのノートパソコンのノード許可リスト/承認によって制御されます。
    - **より多くのデバイスツール** - ノードは`system.run`に加えて、`camera`と`screen`を提供します。Macではウィジェットパネルも提供します。
    - **ローカルブラウザーの自動化** - ゲートウェイをVPS上に置いたまま、ノードホスト経由でChromeをローカル実行するか、Chrome MCP経由でローカルのChromeに接続します。

    一時的なシェルアクセスにはSSHで十分です。継続的なエージェントワークフローやデバイスの自動化にはノードのほうが簡単です。

    ドキュメント: [ノード](/ja-JP/nodes)、[ノードCLI](/ja-JP/cli/nodes)、[ブラウザー](/ja-JP/tools/browser)。

  </Accordion>

  <Accordion title="ノードはゲートウェイサービスを実行しますか？">
    いいえ。意図的に分離したプロファイルを実行する場合を除き、ホストごとに実行する**ゲートウェイは1つだけ**にしてください（[複数のゲートウェイ](/ja-JP/gateway/multiple-gateways)を参照）。ノードは、ゲートウェイに接続する周辺デバイスです（iOS/Androidノード、またはメニューバーアプリのmacOS「ノードモード」）。ヘッドレスのノードホストとCLIによる制御については、[ノードホストCLI](/ja-JP/cli/node)を参照してください。

    ゲートウェイのバインド、ポート、その他の起動設定には完全な再起動が必要です。
    ホストされているプラグインのインターフェースは、プラグインのホットリロードで更新できます。設定ごとのルールについては、
    [設定のホットリロード](/gateway/configuration/hot-reload)を参照してください。

  </Accordion>

  <Accordion title="API / RPCで設定を適用する方法はありますか？">
    はい。

    - `config.schema.lookup`: 書き込み前に、設定の1つのサブツリーを、浅い階層のスキーマノード、対応するUIヒント、直下の子要素の概要とともに確認します。
    - `config.get`: 現在のスナップショットとハッシュを取得します。
    - `config.patch`: 安全な部分更新です（ほとんどのRPC編集で推奨）。可能な場合はホットリロードし、必要な場合は再起動します。
    - `config.apply`: 設定全体を検証して置き換えます。可能な場合はホットリロードし、必要な場合は再起動します。
    - エージェント向けの`gateway`ランタイムツールは、引き続き`tools.exec.ask` / `tools.exec.security`の書き換えを拒否します。従来の`tools.bash.*`エイリアスも、同じ保護対象パスに正規化されます。

  </Accordion>

  <Accordion title="初回インストール向けの適切な最小構成">
    ```json5
    {
      agents: { defaults: { workspace: "~/.openclaw/workspace" } },
      channels: { whatsapp: { allowFrom: ["+15555550123"] } },
    }
    ```

    ワークスペースを設定し、ボットを起動できるユーザーを制限します。

  </Accordion>

  <Accordion title="VPSでTailscaleを設定し、Macから接続するにはどうすればよいですか？">
    1. **VPSにインストールしてログインします**:
       ```bash
       curl -fsSL https://tailscale.com/install.sh | sh
       sudo tailscale up
       ```
    2. Tailscaleアプリを使用して**Macにインストールし、ログインします**。同じtailnetを使用します。
    3. Tailscale管理コンソールで**MagicDNSを有効にして**、VPSが安定した名前を持つようにします。
    4. **tailnetのホスト名を使用します**: SSH `ssh user@your-vps.tailnet-xxxx.ts.net`; ゲートウェイWS `ws://your-vps.tailnet-xxxx.ts.net:18789`。

    SSHを使わずにコントロールUIを利用するには、VPSでTailscale Serveを使用します。

    ```bash
    openclaw gateway --tailscale serve
    ```

    これにより、ゲートウェイをループバックにバインドしたまま、Tailscale経由でHTTPSを公開します。[Tailscale](/ja-JP/gateway/tailscale)を参照してください。

  </Accordion>

  <Accordion title="Macノードをリモートゲートウェイに接続するにはどうすればよいですか（Tailscale Serve）？">
    Serveは**ゲートウェイのコントロールUI + WS**を公開します。ノードは同じゲートウェイWSエンドポイント経由で接続します。

    1. VPSとMacが同じtailnetに参加していることを確認します。
    2. macOSアプリをリモートモードで使用します（SSHの接続先にはtailnetのホスト名を指定できます）。アプリはゲートウェイのポートをトンネリングし、ノードとして接続します。
    3. ノードを承認します。
       ```bash
       openclaw devices list
       openclaw devices approve <requestId>
       ```

    ドキュメント: [ゲートウェイプロトコル](/ja-JP/gateway/protocol)、[検出](/ja-JP/gateway/discovery)、[macOSリモートモード](/ja-JP/platforms/mac/remote)。

  </Accordion>

  <Accordion title="2台目のノートパソコンにもインストールすべきですか、それともノードを追加するだけでよいですか？">
    2台目のノートパソコンで**ローカルツールのみ**（画面/カメラ/exec）を使う場合は、**ノード**として追加します。ゲートウェイは1つで済み、設定の重複もありません。ノードが提供するローカルツールは、そのプラットフォームによって異なります。プラットフォームごとのデフォルトについては、[ノード](/ja-JP/nodes)を参照してください。2つ目のゲートウェイをインストールするのは、**厳密な分離**または完全に独立した2つのボットが必要な場合に限ります。

    ドキュメント: [ノード](/ja-JP/nodes)、[ノードCLI](/ja-JP/cli/nodes)、[複数のゲートウェイ](/ja-JP/gateway/multiple-gateways)。

  </Accordion>
</AccordionGroup>
