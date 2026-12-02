---
read_when:
    - セットアップ、インストール、オンボーディング、実行時のサポートに関するよくある質問への回答
    - 詳細なデバッグに進む前に、ユーザーから報告された問題をトリアージする
summary: OpenClawのセットアップ、設定、使用方法に関するよくある質問
title: よくある質問
x-i18n:
    generated_at: "2026-11-29T17:03:15Z"
    postprocess_version: locale-links-v2
    source_headings: ["## First 60 seconds if something is broken","## Quick start and first-run setup","## Models, failover, and auth profiles","## Miscellaneous","## Where each section moved","## Related"]
    prompt_version: 32
    source_component_anchors: [["stepOpen","quick-status"],["stepOpen","pasteable-report-safe-to-share"],["stepOpen","daemon-%2B-port-state"],["stepOpen","deep-checks"],["stepOpen","tail-the-latest-log"],["stepOpen","run-the-doctor-repairs"],["stepOpen","gateway-snapshot-ws-only"],["accordionOpen","what-is-the-default-model-for-anthropic-with-an-api-key"]]
    source_hash: 557e4e7acc6314500ec2c19204464e6f5437adb157e817bd71fbb73c8b658db4
    source_path: help/faq.md
    workflow: 17
---

実際の構成（ローカル開発、VPS、マルチエージェント、OAuth/APIキー、モデルのフェイルオーバー）に関する簡潔な回答と詳しいトラブルシューティングをまとめています。ランタイムの診断については[トラブルシューティング](/ja-JP/gateway/troubleshooting)を参照してください。設定の完全なリファレンスについては[設定](/ja-JP/gateway/configuration)を参照してください。

このページは索引です。日常的な疑問に答えるFAQは、トピックごとに
13ページに分かれています。トリアージ手順はこのページにあります。質問に合ったページを開いてください。

| ページ                                                                                       | 参照する場面                                                                    |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| [OpenClawとは？](/ja-JP/help/faq/what-is-openclaw)                                            | OpenClawを評価している場合や、その概要や資金提供者について説明する場合。         |
| [スキルと自動化](/ja-JP/help/faq/skills-and-automation)                                   | スキルをカスタマイズしている場合や、cronジョブ、リマインダー、サブエージェントが期待どおりに動作しなかった場合。    |
| [サンドボックス化とメモリ](/ja-JP/help/faq/sandboxing-and-memory)                                   | サンドボックスを調整している場合や、メモリが永続化されない場合。                        |
| [ディスク上の保存場所](/ja-JP/help/faq/where-things-live-on-disk)                           | OpenClawのデータを探す、バックアップする、移動する、削除する必要がある場合。                       |
| [設定の基本](/ja-JP/help/faq/config-basics)                                                   | 設定を編集している場合、ウェブ検索を有効にする場合、`config.apply`から復旧する場合。 |
| [リモートゲートウェイとノード](/ja-JP/help/faq/remote-gateways-and-nodes)                           | VPSや別のマシンでゲートウェイを実行している場合や、ノードを追加する場合。      |
| [環境変数と.envの読み込み](/ja-JP/help/faq/env-vars)                                            | 環境変数や`.env`でキーを設定している場合や、サービスがそれらを失った場合。           |
| [セッションと複数のチャット](/ja-JP/help/faq/sessions-and-chats)                                | セッション、リセット、コンテキストの上限、グループ、複数のボットを管理している場合。     |
| [ゲートウェイのポート、実行中の状態、リモートモード](/ja-JP/help/faq/gateway-ports-and-remote-mode) | ゲートウェイがバインドできない場合、すでに実行中と表示される場合、リモートモードを使いたい場合。 |
| [ログとデバッグ](/ja-JP/help/faq/logging-and-debugging)                                   | ログやサービスの再起動が必要な場合や、返信がまったく届かない場合。                    |
| [メディアと添付ファイル](/ja-JP/help/faq/media-and-attachments)                                   | スキルが画像やPDFを生成したのに、何も送信されなかった場合。                          |
| [セキュリティとアクセス制御](/ja-JP/help/faq/security-and-access-control)                       | OpenClawが外部からのメッセージを受信できるようにする場合や、プラグインのリスクを判断する場合。           |
| [チャットコマンド、タスクの中断、実行の停止](/ja-JP/help/faq/chat-commands-and-stopping)  | タスクが停止しない場合や、スラッシュコマンドとキューを調整している場合。           |

## 不具合が起きたときの最初の60秒

<Steps>
  <Step title="ステータスの簡易確認">
    ```bash
    openclaw status
    ```
    ローカル環境の概要をすばやく確認します。OSと更新、ゲートウェイ/サービスの到達性、エージェント/セッション、プロバイダーの設定とランタイムの問題（ゲートウェイに到達できる場合）を表示します。
  </Step>
  <Step title="貼り付け可能なレポート（安全に共有可能）">
    ```bash
    openclaw status --all
    ```
    ログの末尾を含む読み取り専用の診断です（トークンは伏せられます）。
  </Step>
  <Step title="デーモンとポートの状態">
    ```bash
    openclaw gateway status
    ```
    スーパーバイザーの稼働状態とRPCの到達性、確認対象のURL、サービスが使用したと考えられる設定を表示します。
  </Step>
  <a id="deep-probes" />

  <Step title="詳細なチェック">
    ```bash
    openclaw status --deep
    ```
    稼働中のゲートウェイのヘルスチェックを実行します。対応している場合はチャネルのチェックも含まれます（ゲートウェイに到達できる必要があります）。[ヘルスチェック](/ja-JP/gateway/health)を参照してください。
  </Step>
  <Step title="最新ログの末尾を追跡">
    ```bash
    openclaw logs --follow
    ```
    RPCが停止している場合は、代わりに次を使用します。
    ```bash
    tail -f "${OPENCLAW_STATE_DIR:-$HOME/.openclaw}/logs/openclaw-$(date +%F).log"
    # Named profile example:
    tail -f "${OPENCLAW_STATE_DIR:-$HOME/.openclaw-dev}/logs/openclaw-dev-$(date +%F).log"
    ```
    ファイルログはサービスログとは別です。[ログ](/ja-JP/logging)と[トラブルシューティング](/ja-JP/gateway/troubleshooting)を参照してください。
  </Step>
  <Step title="診断ツールの実行（修復）">
    ```bash
    openclaw doctor
    ```
    設定と状態を修復・移行してから、ヘルスチェックを実行します。[診断ツール](/ja-JP/gateway/doctor)を参照してください。
  </Step>
  <Step title="ゲートウェイのスナップショット（WSのみ）">
    ```bash
    openclaw health --json
    openclaw health --verbose   # shows the target URL + config path on errors
    ```
    実行中のゲートウェイに完全なスナップショットを要求します。[ヘルスチェック](/ja-JP/gateway/health)を参照してください。
  </Step>
</Steps>

## クイックスタートと初回セットアップ

初回実行に関するQ&A（インストール、オンボーディング、認証経路、サブスクリプション、初期段階の不具合）は、[初回実行FAQ](/ja-JP/help/faq-first-run)にあります。

## モデル、フェイルオーバー、認証プロファイル

モデルに関するQ&A（デフォルト、選択、エイリアス、切り替え、フェイルオーバー、認証プロファイル）は、[モデルFAQ](/ja-JP/help/faq-models)にあります。

## その他

<AccordionGroup>
  <Accordion title='APIキーを使用する場合、Anthropicのデフォルトモデルは何ですか？'>
    認証情報とモデルの選択は別です。`ANTHROPIC_API_KEY`を設定する（または認証プロファイルにAnthropic APIキーを保存する）と認証が有効になりますが、実際のデフォルトモデルは`agents.defaults.model.primary`で設定したモデルです（たとえば`anthropic/claude-sonnet-4-6`や`anthropic/claude-opus-4-6`）。`No credentials found for profile "anthropic:default"`は、実行中のエージェントが利用できるSQLite認証ストアで、ゲートウェイがAnthropicの認証情報を見つけられなかったことを意味します。
  </Accordion>
</AccordionGroup>

---

まだ解決しませんか？OpenClawの公式サポートについては、[community.openclaw.ai](https://community.openclaw.ai/)にアクセスしてください。再現可能な製品やドキュメントの不具合については、[GitHubのIssue選択ページ](https://github.com/openclaw/openclaw/issues/new/choose)を使用してください。セキュリティの脆弱性は、[セキュリティポリシー](https://github.com/openclaw/openclaw/blob/main/SECURITY.md)に従って非公開で報告してください。

## 各セクションの移動先

以前の単一ページ版にあったすべての質問見出しのアンカーを
ここに残しているため、`/help/faq#where-things-live-on-disk`などの既存のリンクは引き続き
機能します。各項目は、現在その回答が掲載されているページを指しています。

- <a id="what-is-openclaw%3F" /><a id="what-is-openclaw" />[OpenClawとは何ですか？](/ja-JP/help/faq/what-is-openclaw#what-is-openclaw)
- <a id="what-is-openclaw-in-one-paragraph" />[OpenClawを1段落で説明すると？](/ja-JP/help/faq/what-is-openclaw#what-is-openclaw-in-one-paragraph)
- <a id="can-my-team-share-one-openclaw" />[チームで1つのOpenClawを共有できますか？](/ja-JP/help/faq/what-is-openclaw#can-my-team-share-one-openclaw)
- <a id="value-proposition" />[提供する価値](/ja-JP/help/faq/what-is-openclaw#value-proposition)
- <a id="i-just-set-it-up-what-should-i-do-first" />[セットアップが完了しました。まず何をすればよいですか？](/ja-JP/help/faq/what-is-openclaw#i-just-set-it-up-what-should-i-do-first)
- <a id="what-are-the-top-five-everyday-use-cases-for-openclaw" />[OpenClawの日常的な活用例の上位5つは何ですか？](/ja-JP/help/faq/what-is-openclaw#what-are-the-top-five-everyday-use-cases-for-openclaw)
- <a id="can-openclaw-help-with-lead-gen-outreach-ads-and-blogs-for-a-saas" />[OpenClawはSaaSの見込み客獲得、営業アプローチ、広告、ブログに役立ちますか？](/ja-JP/help/faq/what-is-openclaw#can-openclaw-help-with-lead-gen-outreach-ads-and-blogs-for-a-saas)
- <a id="is-openclaw-owned-by-openai" />[OpenClawはOpenAIが所有していますか？](/ja-JP/help/faq/what-is-openclaw#is-openclaw-owned-by-openai)
- <a id="what-does-openclaw-send-to-the-foundation" />[OpenClawは財団に何を送信しますか？](/ja-JP/help/faq/what-is-openclaw#what-does-openclaw-send-to-the-foundation)
- <a id="how-is-openclaw-funded-and-how-does-that-compare" />[OpenClawはどのように資金を調達しており、他と比べてどうですか？](/ja-JP/help/faq/what-is-openclaw#how-is-openclaw-funded-and-how-does-that-compare)
- <a id="what-are-the-advantages-vs-claude-code-for-web-development" />[ウェブ開発でClaude Codeと比べてどのような利点がありますか？](/ja-JP/help/faq/what-is-openclaw#what-are-the-advantages-vs-claude-code-for-web-development)
- <a id="skills-and-automation" />[スキルと自動化](/ja-JP/help/faq/skills-and-automation#skills-and-automation)
- <a id="how-do-i-customize-skills-without-keeping-the-repo-dirty" />[リポジトリに未コミットの変更を残さずにスキルをカスタマイズするにはどうすればよいですか？](/ja-JP/help/faq/skills-and-automation#how-do-i-customize-skills-without-keeping-the-repo-dirty)
- <a id="can-i-load-skills-from-a-custom-folder" />[任意のフォルダーからスキルを読み込めますか？](/ja-JP/help/faq/skills-and-automation#can-i-load-skills-from-a-custom-folder)
- <a id="how-can-i-use-different-models-or-settings-for-different-tasks" />[タスクごとに異なるモデルや設定を使うにはどうすればよいですか？](/ja-JP/help/faq/skills-and-automation#how-can-i-use-different-models-or-settings-for-different-tasks)
- <a id="the-bot-freezes-while-doing-heavy-work-how-do-i-offload-that" />[負荷の高い処理中にボットが応答しなくなります。その処理を別に任せるにはどうすればよいですか？](/ja-JP/help/faq/skills-and-automation#the-bot-freezes-while-doing-heavy-work-how-do-i-offload-that)
- <a id="how-do-thread-bound-subagent-sessions-work-on-discord" />[Discordでスレッドに紐づくサブエージェントのセッションはどのように動作しますか？](/ja-JP/help/faq/skills-and-automation#how-do-thread-bound-subagent-sessions-work-on-discord)
- <a id="a-subagent-finished-but-the-completion-update-went-to-the-wrong-place-or-never-posted-what-should-i-check" />[サブエージェントが完了しましたが、完了通知が誤った場所に投稿されたか、まったく投稿されませんでした。何を確認すればよいですか？](/ja-JP/help/faq/skills-and-automation#a-subagent-finished-but-the-completion-update-went-to-the-wrong-place-or-never-posted-what-should-i-check)
- <a id="cron-or-reminders-do-not-fire-what-should-i-check" />[cronやリマインダーが実行されません。何を確認すればよいですか？](/ja-JP/help/faq/skills-and-automation#cron-or-reminders-do-not-fire-what-should-i-check)
- <a id="cron-fired-but-nothing-was-sent-to-the-channel-why" />[cronは実行されましたが、チャンネルに何も送信されませんでした。なぜですか？](/ja-JP/help/faq/skills-and-automation#cron-fired-but-nothing-was-sent-to-the-channel-why)
- <a id="why-did-an-isolated-cron-run-switch-models-or-retry-once" />[分離されたcronの実行で、モデルが切り替わったり1回再試行されたりしたのはなぜですか？](/ja-JP/help/faq/skills-and-automation#why-did-an-isolated-cron-run-switch-models-or-retry-once)
- <a id="how-do-i-install-skills-on-linux" />[Linuxにスキルをインストールするにはどうすればよいですか？](/ja-JP/help/faq/skills-and-automation#how-do-i-install-skills-on-linux)
- <a id="can-openclaw-run-tasks-on-a-schedule-or-continuously-in-the-background" />[OpenClawはスケジュールに従って、またはバックグラウンドで継続的にタスクを実行できますか？](/ja-JP/help/faq/skills-and-automation#can-openclaw-run-tasks-on-a-schedule-or-continuously-in-the-background)
- <a id="can-i-run-apple-macos-only-skills-from-linux" />[Apple macOS専用のスキルをLinuxから実行できますか？](/ja-JP/help/faq/skills-and-automation#can-i-run-apple-macos-only-skills-from-linux)
- <a id="do-you-have-a-notion-or-heygen-integration" />[NotionやHeyGenとの連携機能はありますか？](/ja-JP/help/faq/skills-and-automation#do-you-have-a-notion-or-heygen-integration)
- <a id="how-do-i-use-my-existing-signed-in-chrome-with-openclaw" />[既存のログイン済みChromeをOpenClawで使うにはどうすればよいですか？](/ja-JP/help/faq/skills-and-automation#how-do-i-use-my-existing-signed-in-chrome-with-openclaw)
- <a id="sandboxing-and-memory" />[サンドボックス化とメモリ](/ja-JP/help/faq/sandboxing-and-memory#sandboxing-and-memory)
- <a id="is-there-a-dedicated-sandboxing-doc" />[サンドボックス化に関する専用ドキュメントはありますか？](/ja-JP/help/faq/sandboxing-and-memory#is-there-a-dedicated-sandboxing-doc)
- <a id="docker-feels-limited-how-do-i-enable-full-features" />[Dockerでは機能が制限されているように感じます。すべての機能を有効にするにはどうすればよいですか？](/ja-JP/help/faq/sandboxing-and-memory#docker-feels-limited-how-do-i-enable-full-features)
- <a id="can-i-keep-dms-personal-but-make-groups-public-sandboxed-with-one-agent" />[1つのエージェントで、DMを個人用に保ちつつグループを公開／サンドボックス化できますか？](/ja-JP/help/faq/sandboxing-and-memory#can-i-keep-dms-personal-but-make-groups-public-sandboxed-with-one-agent)
- <a id="how-do-i-bind-a-host-folder-into-the-sandbox" />[ホストのフォルダーをサンドボックスにバインドするにはどうすればよいですか？](/ja-JP/help/faq/sandboxing-and-memory#how-do-i-bind-a-host-folder-into-the-sandbox)
- <a id="how-does-memory-work" />[メモリはどのように機能しますか？](/ja-JP/help/faq/sandboxing-and-memory#how-does-memory-work)
- <a id="memory-keeps-forgetting-things-how-do-i-make-it-stick" />[メモリが情報を何度も忘れてしまいます。記憶を定着させるにはどうすればよいですか？](/ja-JP/help/faq/sandboxing-and-memory#memory-keeps-forgetting-things-how-do-i-make-it-stick)
- <a id="does-memory-persist-forever-what-are-the-limits" />[メモリは永久に保持されますか？どのような制限がありますか？](/ja-JP/help/faq/sandboxing-and-memory#does-memory-persist-forever-what-are-the-limits)
- <a id="does-semantic-memory-search-require-an-openai-api-key" />[メモリの意味検索にはOpenAI APIキーが必要ですか？](/ja-JP/help/faq/sandboxing-and-memory#does-semantic-memory-search-require-an-openai-api-key)
- <a id="where-things-live-on-disk" />[ディスク上の保存場所](/ja-JP/help/faq/where-things-live-on-disk#where-things-live-on-disk)
- <a id="is-all-data-used-with-openclaw-saved-locally" />[OpenClawで使用するすべてのデータはローカルに保存されますか？](/ja-JP/help/faq/where-things-live-on-disk#is-all-data-used-with-openclaw-saved-locally)
- <a id="where-does-openclaw-store-its-data" />[OpenClawはデータをどこに保存しますか？](/ja-JP/help/faq/where-things-live-on-disk#where-does-openclaw-store-its-data)
- <a id="where-should-agents-md-soul-md-user-md-memory-md-live" />[AGENTS.md / SOUL.md / USER.md / MEMORY.mdはどこに配置すればよいですか？](/ja-JP/help/faq/where-things-live-on-disk#where-should-agents-md-soul-md-user-md-memory-md-live)
- <a id="can-i-make-soul-md-bigger" />[SOUL.mdのサイズを大きくできますか？](/ja-JP/help/faq/where-things-live-on-disk#can-i-make-soul-md-bigger)
- <a id="recommended-backup-strategy" />[推奨されるバックアップ方針](/ja-JP/help/faq/where-things-live-on-disk#recommended-backup-strategy)
- <a id="how-do-i-completely-uninstall-openclaw" />[OpenClawを完全にアンインストールするにはどうすればよいですか？](/ja-JP/help/faq/where-things-live-on-disk#how-do-i-completely-uninstall-openclaw)
- <a id="can-agents-work-outside-the-workspace" />[エージェントはワークスペースの外で作業できますか？](/ja-JP/help/faq/where-things-live-on-disk#can-agents-work-outside-the-workspace)
- <a id="remote-mode-where-is-the-session-store" />[リモートモード：セッションストアはどこにありますか？](/ja-JP/help/faq/where-things-live-on-disk#remote-mode-where-is-the-session-store)
- <a id="config-basics" />[設定の基本](/ja-JP/help/faq/config-basics#config-basics)
- <a id="what-format-is-the-config-where-is-it" />[設定はどの形式ですか？どこにありますか？](/ja-JP/help/faq/config-basics#what-format-is-the-config-where-is-it)
- <a id="i-set-gateway-bind-lan-or-tailnet-and-now-nothing-listens-the-ui-says-unauthorized" />[gateway.bind: "lan"（または"tailnet"）を設定したら、何も待ち受けなくなりました／UIに権限がないと表示されます](/ja-JP/help/faq/config-basics#i-set-gateway-bind-lan-or-tailnet-and-now-nothing-listens-the-ui-says-unauthorized)
- <a id="why-do-i-need-a-token-on-localhost-now" />[localhostでトークンが必要になったのはなぜですか？](/ja-JP/help/faq/config-basics#why-do-i-need-a-token-on-localhost-now)
- <a id="do-i-have-to-restart-after-changing-config" />[設定を変更した後に再起動する必要がありますか？](/ja-JP/help/faq/config-basics#do-i-have-to-restart-after-changing-config)
- <a id="how-do-i-enable-web-search-and-web-fetch" />[ウェブ検索（およびウェブ取得）を有効にするにはどうすればよいですか？](/ja-JP/help/faq/config-basics#how-do-i-enable-web-search-and-web-fetch)
- <a id="config-apply-wiped-my-config-how-do-i-recover-and-avoid-this" />[config.applyによって設定が消えてしまいました。復元し、再発を防ぐにはどうすればよいですか？](/ja-JP/help/faq/config-basics#config-apply-wiped-my-config-how-do-i-recover-and-avoid-this)
- <a id="how-do-i-run-a-central-gateway-with-specialized-workers-across-devices" />[複数のデバイスに配置した専門ワーカーと中央ゲートウェイを運用するにはどうすればよいですか？](/ja-JP/help/faq/config-basics#how-do-i-run-a-central-gateway-with-specialized-workers-across-devices)
- <a id="can-the-openclaw-browser-run-headless" />[OpenClawのブラウザーはヘッドレスで実行できますか？](/ja-JP/help/faq/config-basics#can-the-openclaw-browser-run-headless)
- <a id="how-do-i-use-brave-for-browser-control" />[ブラウザー制御にBraveを使うにはどうすればよいですか？](/ja-JP/help/faq/config-basics#how-do-i-use-brave-for-browser-control)
- <a id="remote-gateways-and-nodes" />[リモートゲートウェイとノード](/ja-JP/help/faq/remote-gateways-and-nodes#remote-gateways-and-nodes)
- <a id="how-do-commands-propagate-between-telegram-the-gateway-and-nodes" />[Telegram、ゲートウェイ、ノードの間でコマンドはどのように伝達されますか？](/ja-JP/help/faq/remote-gateways-and-nodes#how-do-commands-propagate-between-telegram-the-gateway-and-nodes)
- <a id="how-can-my-agent-access-my-computer-if-the-gateway-is-hosted-remotely" />[ゲートウェイがリモートでホストされている場合、エージェントは自分のコンピューターにどのようにアクセスできますか？](/ja-JP/help/faq/remote-gateways-and-nodes#how-can-my-agent-access-my-computer-if-the-gateway-is-hosted-remotely)
- <a id="tailscale-is-connected-but-i-get-no-replies-what-now" />[Tailscaleは接続されていますが、応答がありません。どうすればよいですか？](/ja-JP/help/faq/remote-gateways-and-nodes#tailscale-is-connected-but-i-get-no-replies-what-now)
- <a id="can-two-openclaw-instances-talk-to-each-other-local-vps" />[2つのOpenClawインスタンスは互いに通信できますか（ローカル + VPS）？](/ja-JP/help/faq/remote-gateways-and-nodes#can-two-openclaw-instances-talk-to-each-other-local-vps)
- <a id="do-i-need-separate-vpses-for-multiple-agents" />[複数のエージェントには個別のVPSが必要ですか？](/ja-JP/help/faq/remote-gateways-and-nodes#do-i-need-separate-vpses-for-multiple-agents)
- <a id="is-there-a-benefit-to-using-a-node-on-my-personal-laptop-instead-of-ssh-from-a-vps" />[VPSからSSHを使う代わりに、個人用ノートパソコンでノードを使うメリットはありますか？](/ja-JP/help/faq/remote-gateways-and-nodes#is-there-a-benefit-to-using-a-node-on-my-personal-laptop-instead-of-ssh-from-a-vps)
- <a id="do-nodes-run-a-gateway-service" />[ノードはゲートウェイサービスを実行しますか？](/ja-JP/help/faq/remote-gateways-and-nodes#do-nodes-run-a-gateway-service)
- <a id="is-there-an-api-rpc-way-to-apply-config" />[API / RPCで設定を適用する方法はありますか？](/ja-JP/help/faq/remote-gateways-and-nodes#is-there-an-api-rpc-way-to-apply-config)
- <a id="minimal-sane-config-for-a-first-install" />[初回インストールに適した最小限の設定](/ja-JP/help/faq/remote-gateways-and-nodes#minimal-sane-config-for-a-first-install)
- <a id="how-do-i-set-up-tailscale-on-a-vps-and-connect-from-my-mac" />[VPSにTailscaleをセットアップし、Macから接続するにはどうすればよいですか？](/ja-JP/help/faq/remote-gateways-and-nodes#how-do-i-set-up-tailscale-on-a-vps-and-connect-from-my-mac)
- <a id="how-do-i-connect-a-mac-node-to-a-remote-gateway-tailscale-serve" />[Macノードをリモートゲートウェイ（Tailscale Serve）に接続するにはどうすればよいですか？](/ja-JP/help/faq/remote-gateways-and-nodes#how-do-i-connect-a-mac-node-to-a-remote-gateway-tailscale-serve)
- <a id="should-i-install-on-a-second-laptop-or-just-add-a-node" />[2台目のノートパソコンにインストールすべきですか、それともノードを追加するだけでよいですか？](/ja-JP/help/faq/remote-gateways-and-nodes#should-i-install-on-a-second-laptop-or-just-add-a-node)
- <a id="env-vars-and-.env-loading" /><a id="env-vars-and-env-loading" />[環境変数と.envの読み込み](/ja-JP/help/faq/env-vars#env-vars-and-env-loading)
- <a id="how-does-openclaw-load-environment-variables" />[OpenClawは環境変数をどのように読み込みますか？](/ja-JP/help/faq/env-vars#how-does-openclaw-load-environment-variables)
- <a id="i-started-the-gateway-via-the-service-and-my-env-vars-disappeared-what-now" />[サービス経由でゲートウェイを起動したら環境変数が消えました。どうすればよいですか？](/ja-JP/help/faq/env-vars#i-started-the-gateway-via-the-service-and-my-env-vars-disappeared-what-now)
- <a id="i-set-copilot-github-token-but-models-status-shows-shell-env-off-why" />[COPILOT_GITHUB_TOKENを設定しましたが、models statusに「シェル環境: オフ。」と表示されます。なぜですか？](/ja-JP/help/faq/env-vars#i-set-copilot-github-token-but-models-status-shows-shell-env-off-why)
- <a id="sessions-and-multiple-chats" />[セッションと複数のチャット](/ja-JP/help/faq/sessions-and-chats#sessions-and-multiple-chats)
- <a id="how-do-i-start-a-fresh-conversation" />[新しい会話を始めるにはどうすればよいですか？](/ja-JP/help/faq/sessions-and-chats#how-do-i-start-a-fresh-conversation)
- <a id="do-sessions-reset-automatically-if-i-never-send-new" />[/newを一度も送信しなくても、セッションは自動的にリセットされますか？](/ja-JP/help/faq/sessions-and-chats#do-sessions-reset-automatically-if-i-never-send-new)
- <a id="is-there-a-way-to-make-a-team-of-openclaw-instances-one-ceo-and-many-agents" />[OpenClawインスタンスのチーム（1人のCEOと多数のエージェント）を作る方法はありますか？](/ja-JP/help/faq/sessions-and-chats#is-there-a-way-to-make-a-team-of-openclaw-instances-one-ceo-and-many-agents)
- <a id="why-did-context-get-truncated-mid-task-how-do-i-prevent-it" />[タスクの途中でコンテキストが切り詰められたのはなぜですか？どうすれば防げますか？](/ja-JP/help/faq/sessions-and-chats#why-did-context-get-truncated-mid-task-how-do-i-prevent-it)
- <a id="how-do-i-completely-reset-openclaw-but-keep-it-installed" />[OpenClawをインストールしたまま完全にリセットするにはどうすればよいですか？](/ja-JP/help/faq/sessions-and-chats#how-do-i-completely-reset-openclaw-but-keep-it-installed)
- <a id="i-am-getting-context-too-large-errors-how-do-i-reset-or-compact" />[「コンテキストが大きすぎます」というエラーが発生しています。リセットまたは圧縮するにはどうすればよいですか？](/ja-JP/help/faq/sessions-and-chats#i-am-getting-context-too-large-errors-how-do-i-reset-or-compact)
- <a id="why-am-i-seeing-llm-request-rejected-messages-content-tool-use-input-field-required" />[「LLMリクエストが拒否されました: messages.content.tool_use.inputフィールドが必要です」と表示されるのはなぜですか？](/ja-JP/help/faq/sessions-and-chats#why-am-i-seeing-llm-request-rejected-messages-content-tool-use-input-field-required)
- <a id="why-am-i-getting-heartbeat-messages-every-30-minutes" />[30分ごとにハートビートメッセージが届くのはなぜですか？](/ja-JP/help/faq/sessions-and-chats#why-am-i-getting-heartbeat-messages-every-30-minutes)
- <a id="do-i-need-to-add-a-bot-account-to-a-whatsapp-group" />[WhatsAppグループに「ボットアカウント」を追加する必要はありますか？](/ja-JP/help/faq/sessions-and-chats#do-i-need-to-add-a-bot-account-to-a-whatsapp-group)
- <a id="how-do-i-get-the-jid-of-a-whatsapp-group" />[WhatsAppグループのJIDを取得するにはどうすればよいですか？](/ja-JP/help/faq/sessions-and-chats#how-do-i-get-the-jid-of-a-whatsapp-group)
- <a id="why-does-openclaw-not-reply-in-a-group" />[OpenClawがグループで返信しないのはなぜですか？](/ja-JP/help/faq/sessions-and-chats#why-does-openclaw-not-reply-in-a-group)
- <a id="do-groups-threads-share-context-with-dms" />[グループ/スレッドはDMとコンテキストを共有しますか？](/ja-JP/help/faq/sessions-and-chats#do-groups-threads-share-context-with-dms)
- <a id="how-many-workspaces-and-agents-can-i-create" />[ワークスペースとエージェントはいくつ作成できますか？](/ja-JP/help/faq/sessions-and-chats#how-many-workspaces-and-agents-can-i-create)
- <a id="can-i-run-multiple-bots-or-chats-at-the-same-time-slack-and-how-should-i-set-that-up" />[複数のボットやチャットを同時に実行できますか（Slack）？その場合、どのように設定すればよいですか？](/ja-JP/help/faq/sessions-and-chats#can-i-run-multiple-bots-or-chats-at-the-same-time-slack-and-how-should-i-set-that-up)
- <a id="gateway%3A-ports%2C-%22already-running%22%2C-and-remote-mode" /><a id="gateway-ports-already-running-and-remote-mode" />[ゲートウェイ: ポート、「すでに実行中」、リモートモード](/ja-JP/help/faq/gateway-ports-and-remote-mode#gateway-ports-already-running-and-remote-mode)
- <a id="what-port-does-the-gateway-use" />[ゲートウェイはどのポートを使用しますか？](/ja-JP/help/faq/gateway-ports-and-remote-mode#what-port-does-the-gateway-use)
- <a id="why-does-openclaw-gateway-status-say-runtime-running-but-connectivity-probe-failed" />[openclaw gateway statusでプロセスは実行中と報告されるのに、接続は失敗と報告されるのはなぜですか？](/ja-JP/help/faq/gateway-ports-and-remote-mode#why-does-openclaw-gateway-status-say-runtime-running-but-connectivity-probe-failed)
- <a id="why-does-openclaw-gateway-status-show-config-cli-and-config-service-different" />[openclaw gateway statusで「設定 (cli)」と「設定 (service)」が異なって表示されるのはなぜですか？](/ja-JP/help/faq/gateway-ports-and-remote-mode#why-does-openclaw-gateway-status-show-config-cli-and-config-service-different)
- <a id="what-does-another-gateway-instance-is-already-listening-mean" />[「別のゲートウェイインスタンスがすでに待ち受けています」とはどういう意味ですか？](/ja-JP/help/faq/gateway-ports-and-remote-mode#what-does-another-gateway-instance-is-already-listening-mean)
- <a id="how-do-i-run-openclaw-in-remote-mode-client-connects-to-a-gateway-elsewhere" />[OpenClawをリモートモード（クライアントが別の場所にあるゲートウェイに接続するモード）で実行するにはどうすればよいですか？](/ja-JP/help/faq/gateway-ports-and-remote-mode#how-do-i-run-openclaw-in-remote-mode-client-connects-to-a-gateway-elsewhere)
- <a id="the-control-ui-says-unauthorized-or-keeps-reconnecting-what-now" />[コントロールUIに「権限がありません」と表示されます（または再接続を繰り返します）。どうすればよいですか？](/ja-JP/help/faq/gateway-ports-and-remote-mode#the-control-ui-says-unauthorized-or-keeps-reconnecting-what-now)
- <a id="i-set-gateway-bind-tailnet-but-it-listens-only-on-loopback" />[gateway.bindをtailnetに設定しましたが、ループバックでしか待ち受けません](/ja-JP/help/faq/gateway-ports-and-remote-mode#i-set-gateway-bind-tailnet-but-it-listens-only-on-loopback)
- <a id="can-i-run-multiple-gateways-on-the-same-host" />[同じホストで複数のゲートウェイを実行できますか？](/ja-JP/help/faq/gateway-ports-and-remote-mode#can-i-run-multiple-gateways-on-the-same-host)
- <a id="what-does-invalid-handshake-code-1008-mean" />[「無効なハンドシェイク」/ コード1008とはどういう意味ですか？](/ja-JP/help/faq/gateway-ports-and-remote-mode#what-does-invalid-handshake-code-1008-mean)
- <a id="logging-and-debugging" />[ログ記録とデバッグ](/ja-JP/help/faq/logging-and-debugging#logging-and-debugging)
- <a id="where-are-logs" />[ログはどこにありますか？](/ja-JP/help/faq/logging-and-debugging#where-are-logs)
- <a id="how-do-i-start-stop-restart-the-gateway-service" />[ゲートウェイサービスを起動/停止/再起動するにはどうすればよいですか？](/ja-JP/help/faq/logging-and-debugging#how-do-i-start-stop-restart-the-gateway-service)
- <a id="i-closed-my-terminal-on-windows-how-do-i-restart-openclaw" />[Windowsでターミナルを閉じてしまいました。OpenClawを再起動するにはどうすればよいですか？](/ja-JP/help/faq/logging-and-debugging#i-closed-my-terminal-on-windows-how-do-i-restart-openclaw)
- <a id="the-gateway-is-up-but-replies-never-arrive-what-should-i-check" />[ゲートウェイは稼働していますが、返信がまったく届きません。何を確認すればよいですか？](/ja-JP/help/faq/logging-and-debugging#the-gateway-is-up-but-replies-never-arrive-what-should-i-check)
- <a id="disconnected-from-gateway-no-reason-what-now" />[「ゲートウェイから切断されました: 理由なし」と表示されます。どうすればよいですか？](/ja-JP/help/faq/logging-and-debugging#disconnected-from-gateway-no-reason-what-now)
- <a id="telegram-setmycommands-fails-what-should-i-check" />[TelegramのsetMyCommandsが失敗します。何を確認すればよいですか？](/ja-JP/help/faq/logging-and-debugging#telegram-setmycommands-fails-what-should-i-check)
- <a id="tui-shows-no-output-what-should-i-check" />[TUIに何も出力されません。何を確認すればよいですか？](/ja-JP/help/faq/logging-and-debugging#tui-shows-no-output-what-should-i-check)
- <a id="how-do-i-completely-stop-then-start-the-gateway" />[ゲートウェイを完全に停止してから起動するにはどうすればよいですか？](/ja-JP/help/faq/logging-and-debugging#how-do-i-completely-stop-then-start-the-gateway)
- <a id="eli5-openclaw-gateway-restart-vs-openclaw-gateway" />[やさしく解説: openclaw gateway restartとopenclaw gatewayの違い](/ja-JP/help/faq/logging-and-debugging#eli5-openclaw-gateway-restart-vs-openclaw-gateway)
- <a id="fastest-way-to-get-more-details-when-something-fails" />[何かが失敗したときに詳細情報を得る最も速い方法](/ja-JP/help/faq/logging-and-debugging#fastest-way-to-get-more-details-when-something-fails)
- <a id="media-and-attachments" />[メディアと添付ファイル](/ja-JP/help/faq/media-and-attachments#media-and-attachments)
- <a id="my-skill-generated-an-image-pdf-but-nothing-was-sent" />[スキルが画像/PDFを生成しましたが、何も送信されませんでした](/ja-JP/help/faq/media-and-attachments#my-skill-generated-an-image-pdf-but-nothing-was-sent)
- <a id="security-and-access-control" />[セキュリティとアクセス制御](/ja-JP/help/faq/security-and-access-control#security-and-access-control)
- <a id="is-it-safe-to-expose-openclaw-to-inbound-dms" />[受信DMをOpenClawで受け付けるのは安全ですか？](/ja-JP/help/faq/security-and-access-control#is-it-safe-to-expose-openclaw-to-inbound-dms)
- <a id="is-prompt-injection-only-a-concern-for-public-bots" />[プロンプトインジェクションが問題になるのは公開ボットだけですか？](/ja-JP/help/faq/security-and-access-control#is-prompt-injection-only-a-concern-for-public-bots)
- <a id="is-openclaw-less-safe-because-it-uses-typescript-node-instead-of-rust-wasm" />[OpenClawはRust/WASMではなくTypeScript/Nodeを使っているため、安全性が低いのですか？](/ja-JP/help/faq/security-and-access-control#is-openclaw-less-safe-because-it-uses-typescript-node-instead-of-rust-wasm)
- <a id="i-saw-reports-about-exposed-openclaw-instances-what-should-i-check" />[OpenClawインスタンスが外部に公開されているという報告を見ました。何を確認すべきですか？](/ja-JP/help/faq/security-and-access-control#i-saw-reports-about-exposed-openclaw-instances-what-should-i-check)
- <a id="are-clawhub-skills-and-third-party-plugins-safe-to-install" />[ClawHubのスキルやサードパーティ製プラグインをインストールしても安全ですか？](/ja-JP/help/faq/security-and-access-control#are-clawhub-skills-and-third-party-plugins-safe-to-install)
- <a id="should-my-bot-have-its-own-email-github-account-or-phone-number" />[ボット専用のメールアドレス、GitHubアカウント、電話番号を用意すべきですか？](/ja-JP/help/faq/security-and-access-control#should-my-bot-have-its-own-email-github-account-or-phone-number)
- <a id="can-i-give-it-autonomy-over-my-text-messages-and-is-that-safe" />[自分のテキストメッセージの処理を自律的に任せることはできますか？また、それは安全ですか？](/ja-JP/help/faq/security-and-access-control#can-i-give-it-autonomy-over-my-text-messages-and-is-that-safe)
- <a id="can-i-use-cheaper-models-for-personal-assistant-tasks" />[パーソナルアシスタントのタスクに、より安価なモデルを使えますか？](/ja-JP/help/faq/security-and-access-control#can-i-use-cheaper-models-for-personal-assistant-tasks)
- <a id="i-ran-start-in-telegram-but-did-not-get-a-pairing-code" />[Telegramで/startを実行しましたが、ペアリングコードが届きませんでした](/ja-JP/help/faq/security-and-access-control#i-ran-start-in-telegram-but-did-not-get-a-pairing-code)
- <a id="whatsapp-will-it-message-my-contacts-how-does-pairing-work" />[WhatsApp：連絡先にメッセージを送信しますか？ペアリングはどのように機能しますか？](/ja-JP/help/faq/security-and-access-control#whatsapp-will-it-message-my-contacts-how-does-pairing-work)
- <a id="chat-commands%2C-aborting-tasks%2C-and-%22it-will-not-stop%22" /><a id="chat-commands-aborting-tasks-and-it-will-not-stop" />[チャットコマンド、タスクの中止、「停止しない」場合の対処](/ja-JP/help/faq/chat-commands-and-stopping#chat-commands-aborting-tasks-and-it-will-not-stop)
- <a id="how-do-i-stop-internal-system-messages-from-showing-in-chat" />[内部システムメッセージがチャットに表示されないようにするにはどうすればよいですか？](/ja-JP/help/faq/chat-commands-and-stopping#how-do-i-stop-internal-system-messages-from-showing-in-chat)
- <a id="how-do-i-stop-cancel-a-running-task" />[実行中のタスクを停止・キャンセルするにはどうすればよいですか？](/ja-JP/help/faq/chat-commands-and-stopping#how-do-i-stop-cancel-a-running-task)
- <a id="how-do-i-send-a-discord-message-from-telegram-cross-context-messaging-denied" />[TelegramからDiscordにメッセージを送信するにはどうすればよいですか？（「コンテキストをまたぐメッセージ送信が拒否されました」）](/ja-JP/help/faq/chat-commands-and-stopping#how-do-i-send-a-discord-message-from-telegram-cross-context-messaging-denied)
- <a id="why-does-it-feel-like-the-bot-ignores-rapid-fire-messages" />[短時間に連続して送ったメッセージをボットが「無視」しているように感じるのはなぜですか？](/ja-JP/help/faq/chat-commands-and-stopping#why-does-it-feel-like-the-bot-ignores-rapid-fire-messages)

## 関連情報

- [初回起動のFAQ](/ja-JP/help/faq-first-run) - インストール、初期設定、認証、サブスクリプション、初期段階の障害
- [モデルのFAQ](/ja-JP/help/faq-models) - モデルの選択、フェイルオーバー、認証プロファイル
- [トラブルシューティング](/ja-JP/help/troubleshooting) - 症状に基づく問題の切り分け
