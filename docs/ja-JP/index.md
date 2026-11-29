---
read_when:
    - 初心者向けOpenClaw入門
summary: OpenClaw は、自分のハードウェア上で動作し、普段使っているあらゆるチャットアプリで利用できるオープンソースの AI アシスタントです。
title: OpenClaw
x-i18n:
    generated_at: "2026-11-29T18:23:57Z"
    postprocess_version: locale-links-v2
    source_headings: ["# OpenClaw 🦞","## Browse docs","## What is OpenClaw?","## How it works","## Key capabilities","## Quick start","## Dashboard","## Configuration (optional)","## Start here","## Learn more"]
    prompt_version: 32
    source_hash: 3e6b89afa8f8e80e75cd641615fb68507a133d5485e8efc840527fb153e4b301
    source_path: index.md
    workflow: 17
---

# OpenClaw 🦞

<p align="center">
    <img
        src="/assets/openclaw-hero-light.png"
        alt="OpenClaw"
        width="500"
        class="dark:hidden"
    />
    <img
        src="/assets/openclaw-hero-dark.png"
        alt="OpenClaw"
        width="500"
        class="hidden dark:block"
    />
</p>

> _「脱皮せよ！脱皮せよ！」_ — おそらく宇宙のロブスター

<p align="center">
  <strong>自分のハードウェア上で動作し、普段使っているすべてのチャットアプリから利用できる AI アシスタント。</strong><br />
  1 つの Gateway。あらゆるモデル。あらゆるデバイス。仲介するホスティングサービスはありません。<br />
  独立した 501(c)(3) 団体である <a href="https://openclaw.org">OpenClaw Foundation</a> がオープンに開発しています。有料プランはなく、無効化できる<a href="/gateway/telemetry">バージョン確認</a>を除き、デフォルトではテレメトリもありません。特定の研究所が所有するものでもありません。
</p>

<Columns>
  <Card title="はじめる" href="/ja-JP/start/getting-started" icon="rocket">
    OpenClaw をインストールし、数分で Gateway を起動します。
  </Card>
  <Card title="オンボーディングを実行" href="/ja-JP/start/wizard" icon="list-checks">
    `openclaw onboard` とペアリングフローを使用したガイド付きセットアップです。
  </Card>
  <Card title="チャネルを接続" href="/ja-JP/channels" icon="message-circle">
    Discord、Signal、Telegram、WhatsApp などを連携し、どこからでもチャットできます。
  </Card>
  <Card title="Control UI を開く" href="/web/control-ui" icon="layout-dashboard">
    チャット、設定、セッション用のブラウザダッシュボードを起動します。
  </Card>
</Columns>

## ドキュメントを見る

モバイルブラウザでは、デスクトップ用の完全なタブバーが表示されず、セクションメニューだけが表示される場合があります。
ページ本文から同じ最上位のドキュメント領域に移動するには、以下のハブリンクを使用してください。

<Columns>
  <Card title="はじめる" href="/ja-JP/start/getting-started" icon="rocket">
    概要、最初の手順、セットアップガイドです。
  </Card>
  <Card title="インストール" href="/ja-JP/install" icon="download">
    インストール方法、更新、コンテナ、ホスティング、高度なセットアップです。
  </Card>
  <Card title="チャネル" href="/ja-JP/channels" icon="messages-square">
    メッセージングチャネル、ペアリング、ルーティング、アクセスグループ、チャネル QA です。
  </Card>
  <Card title="エージェント" href="/ja-JP/concepts/architecture" icon="bot">
    アーキテクチャ、セッション、コンテキスト、メモリ、マルチエージェントルーティングです。
  </Card>
  <Card title="機能" href="/ja-JP/tools" icon="wand-sparkles">
    ツール、スキル、cron、Webhook、自動化機能です。
  </Card>
  <Card title="ClawHub" href="/ja-JP/clawhub" icon="store">
    プラグインマーケットプレイス、公開、キュレーション、信頼性に関するガイダンスです。
  </Card>
  <Card title="モデル" href="/ja-JP/providers" icon="brain">
    プロバイダー、モデル設定、フェイルオーバー、ローカルモデルサービスです。
  </Card>
  <Card title="プラットフォーム" href="/ja-JP/platforms" icon="monitor-smartphone">
    macOS、Windows、iOS、Android、ノード、Web サーフェスです。
  </Card>
  <Card title="Gateway と運用" href="/ja-JP/gateway" icon="server">
    Gateway の設定、セキュリティ、診断、運用です。
  </Card>
  <Card title="リファレンス" href="/ja-JP/cli" icon="terminal">
    CLI リファレンス、スキーマ、RPC、テンプレートです。
  </Card>
  <Card title="リリース" href="/ja-JP/releases" icon="tag">
    各バージョンのリリースノート、主な変更点、ソースリンクです。
  </Card>
  <Card title="ヘルプ" href="/ja-JP/help" icon="life-buoy">
    トラブルシューティング、FAQ、テスト、診断、環境チェックです。
  </Card>
</Columns>

## OpenClaw とは？

OpenClaw は、Discord、Google Chat、iMessage、Matrix、Microsoft Teams、Signal、Slack、Telegram、WhatsApp、Zalo などのお気に入りのチャットアプリを、チャネルプラグイン経由で AI コーディングエージェントに接続する**セルフホスト型 Gateway**です。自分のマシン（またはサーバー）上で単一の Gateway プロセスを実行すると、メッセージングアプリと常時利用可能な AI アシスタントをつなぐ橋渡しになります。

**対象となるユーザーは？** データの管理権を手放したり、ホスティングサービスに依存したりせず、どこからでもメッセージを送れる AI アシスタントを求める開発者、パワーユーザー、チームです。同じ Gateway を、1 台のノート PC 上の個人用 claw としても、共有の[マルチプレイヤー claw](/start/multiplayer) としても実行できます。違いは設定だけです。

**何が違うのですか？**

- **セルフホスト型**：自分のハードウェア上で、自分のルールに従って動作
- **マルチチャネル**：1 つの Gateway で、設定済みのすべてのチャネルプラグインを同時に提供
- **エージェントネイティブ**：ツールの使用、セッション、メモリ、マルチエージェントルーティングを備えたコーディングエージェント向けの設計
- **オープンソース**：MIT ライセンス、コミュニティ主導

信頼された Gateway、信頼されていない実行環境、コードによるポリシーの適用、そして 1 つの製品で個人利用とチーム利用の両方に対応する仕組みを含む、アーキテクチャの全体像については、[OpenClaw を選ぶ理由](/start/why-openclaw)を参照してください。

**必要なものは？** Node 26（推奨）、またはサポート対象の別のリリース（Node 24.22.1+ または Node 26.12.1+）が必要です。選択したプロバイダーの API キーと 5 分の時間も必要です。最高の品質とセキュリティを得るには、利用可能な最新世代の中で最も高性能なモデルを使用してください。

## 仕組み

```mermaid
flowchart LR
  A["チャットアプリ + プラグイン"] --> B["Gateway"]
  B --> C["OpenClaw エージェント"]
  B --> D["CLI"]
  B --> E["Web Control UI"]
  B --> F["macOS アプリ"]
  B --> G["iOS および Android ノード"]
```

Gateway は、セッション、ルーティング、チャネル接続に関する唯一の信頼できる情報源です。

## 主な機能

<Columns>
  <Card title="マルチチャネル Gateway" icon="network" href="/ja-JP/channels">
    1 つの Gateway プロセスで、Discord、iMessage、Signal、Slack、Telegram、WhatsApp、WebChat などに対応します。
  </Card>
  <Card title="プラグインチャネル" icon="plug" href="/ja-JP/tools/plugin">
    チャネルプラグインによって Matrix、Nostr、Twitch、Zalo などを追加できます。公式プラグインは必要に応じてインストールされます。
  </Card>
  <Card title="マルチエージェントルーティング" icon="route" href="/ja-JP/concepts/multi-agent">
    エージェント、ワークスペース、送信者ごとに分離されたセッションです。
  </Card>
  <Card title="メディア対応" icon="image" href="/ja-JP/nodes/images">
    画像、音声、ドキュメントを送受信できます。
  </Card>
  <Card title="Web Control UI" icon="monitor" href="/web/control-ui">
    チャット、設定、セッション、ノード用のブラウザダッシュボードです。
  </Card>
  <Card title="モバイルノード" icon="smartphone" href="/ja-JP/nodes">
    iOS および Android ノードをペアリングし、カメラ、画面、音声対応のワークフローを利用できます。
  </Card>
  <Card title="スキル" icon="graduation-cap" href="/ja-JP/tools/skills">
    必要に応じて読み込む、繰り返し利用可能な手順をエージェントに教えます。
  </Card>
  <Card title="自動化" icon="clock" href="/ja-JP/automation">
    cron ジョブ、フック、Webhook を使用して、スケジュールに従って処理を実行します。
  </Card>
  <Card title="プラグインを構築" icon="hammer" href="/ja-JP/plugins/building-plugins">
    プラグイン SDK を使用して、独自のチャネル、プロバイダー、ツールのプラグインを作成します。
  </Card>
</Columns>

## クイックスタート

<Steps>
  <Step title="OpenClaw をインストール">
    <Tabs>
      <Tab title="macOS / Linux / WSL2">
        ```bash
        curl -fsSL https://openclaw.ai/install.sh | bash
        ```
      </Tab>
      <Tab title="Windows (PowerShell)">
        ```powershell
        iwr -useb https://openclaw.ai/install.ps1 | iex
        ```
      </Tab>
    </Tabs>

    インストーラーは OS を検出し、必要に応じて Node をインストールしてから OpenClaw をインストールし、
    オンボーディングを開始します。その他のインストール方法（npm、pnpm、bun、Docker、
    Nix、ソースからのビルド）については、[インストール](/ja-JP/install)ページを参照してください。

  </Step>
  <Step title="オンボーディングを完了">
    オンボーディングでは、**クイックスタート**と**カスタムセットアップ**を選択できます。クイックスタートでは、
    検出された AI アクセスを再利用し、実際の補完処理で検証し、
    Gateway をバックグラウンドで実行し続けるかを選択でき、Web ダッシュボードを開きます。カスタムセットアップでは、
    ガイド付きフロー全体を順に進めます。代わりに `openclaw onboard --classic` を使用すると、従来のステップ形式の
    ウィザードが開きます。

  </Step>
  <Step title="Gateway サービスをインストール">
    クイックスタートのバックグラウンド実行に関する質問を承認した場合は、この手順をスキップしてください。それ以外の場合は、
    **Ctrl+C** を押してからバックグラウンドサービスをインストールし、準備が
    完了するまで待ちます。

    ```bash
    openclaw gateway install
    openclaw gateway start
    ```

  </Step>
  <Step title="チャット">
    ブラウザで Control UI を開き、メッセージを送信します。

    ```bash
    openclaw dashboard
    ```

    または、チャネル（[Telegram](/ja-JP/channels/telegram) が最速です）を接続し、スマートフォンからチャットします。

  </Step>
</Steps>

インストールと開発環境のセットアップ全体が必要ですか？[はじめる](/ja-JP/start/getting-started)を参照してください。

## ダッシュボード

Gateway の起動後、ブラウザの Control UI を開きます。

- ローカルのデフォルト：[http://127.0.0.1:18789/](http://127.0.0.1:18789/)
- リモートアクセス：[Web サーフェス](/ja-JP/web)と[Tailscale](/ja-JP/gateway/tailscale)

<p align="center">
  <img src="/whatsapp-openclaw.jpg" alt="OpenClaw" width="420" />
</p>

## 設定（任意）

設定は `~/.openclaw/openclaw.json` にあります。

- **何も設定しない**場合、OpenClaw は同梱の OpenClaw エージェントランタイムを使用します。DM はエージェントのメインセッションを共有し、各グループチャットには独自のセッションが割り当てられます。
- アクセスを制限する場合は、`channels.whatsapp.allowFrom` から始め、グループについてはメンションルールも設定してください。

例：

```json5
{
  channels: {
    whatsapp: {
      allowFrom: ["+15555550123"],
      groups: { "*": { requireMention: true } },
    },
  },
  messages: { groupChat: { mentionPatterns: ["@openclaw"] } },
}
```

## まずはこちら

<Columns>
  <Card title="ドキュメントハブ" href="/ja-JP/start/hubs" icon="book-open">
    ユースケース別に整理された、すべてのドキュメントとガイドです。
  </Card>
  <Card title="設定" href="/ja-JP/gateway/configuration" icon="settings">
    Gateway の主要設定、トークン、プロバイダー設定です。
  </Card>
  <Card title="リモートアクセス" href="/ja-JP/gateway/remote" icon="globe">
    SSH および tailnet のアクセスパターンです。
  </Card>
  <Card title="チャネル" href="/ja-JP/channels" icon="message-square">
    Discord、Feishu、Microsoft Teams、Telegram、WhatsApp などのチャネル固有のセットアップです。
  </Card>
  <Card title="ノード" href="/ja-JP/nodes" icon="smartphone">
    ペアリング、カメラ、画面、デバイス操作に対応する iOS および Android ノードです。
  </Card>
  <Card title="ヘルプ" href="/ja-JP/help" icon="life-buoy">
    一般的な修正方法とトラブルシューティングの入口です。
  </Card>
</Columns>

## さらに詳しく

<Columns>
  <Card title="全機能一覧" href="/ja-JP/concepts/features" icon="list">
    チャネル、ルーティング、メディア機能の完全な一覧です。
  </Card>
  <Card title="マルチエージェントルーティング" href="/ja-JP/concepts/multi-agent" icon="route">
    ワークスペースの分離とエージェントごとのセッションです。
  </Card>
  <Card title="セキュリティ" href="/ja-JP/gateway/security" icon="shield">
    トークン、許可リスト、安全性の制御です。
  </Card>
  <Card title="トラブルシューティング" href="/ja-JP/gateway/troubleshooting" icon="wrench">
    Gateway の診断と一般的なエラーです。
  </Card>
  <Card title="概要とクレジット" href="/ja-JP/reference/credits" icon="info">
    プロジェクトの起源、コントリビューター、ライセンスです。
  </Card>
</Columns>
