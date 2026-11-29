---
read_when:
    - OpenClaw をインストールする前に Node.js をインストールする必要があります
    - OpenClaw をインストールしたものの、`openclaw` コマンドが見つからない
    - 権限または PATH の問題により `npm install -g` が失敗する
summary: OpenClaw 用の Node.js のインストールと設定 — バージョン要件、インストールオプション、PATH のトラブルシューティング
title: Node.js
x-i18n:
    generated_at: "2026-11-29T18:24:03Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Check your version","### Update from the CLI","### Node requirements during an update","## Install Node","## Troubleshooting","### Homebrew upgrades while the Gateway is running","### `openclaw: command not found`","### Permission errors on `npm install -g` (Linux)","## Related"]
    prompt_version: 32
    source_hash: 68c3051e6e1fb39edd32c8b970ad551336c811369ed6b628951a112ec9e7a5d1
    source_path: install/node.md
    workflow: 17
---

OpenClaw には、WAL リセットに対して安全なリンク済み SQLite ライブラリを備えた **24.x 系の Node 24.16.0 以降、または Node 26.1.0 以降**が必要です。**推奨ランタイムは Node 26** です。Node 24 よりも Gateway の起動が明らかに速く、使用メモリも少なくなります。Node がない場合、インストーラーは macOS では Node 26、Linux ではサポート対象の Node 24 LTS 系をセットアップします。CI とリリースワークフローでも Node 24 に固定されています。RPM ベースの Linux では、安全でない SQLite にリンクする、サポート対象のディストリビューション管理 Node パッケージをインストーラーが維持し、代わりに OpenClaw 用のユーザー空間 Node ランタイムを使用します。Node 22、23、25 はサポートされていません。[インストーラースクリプト](/ja-JP/install#recommended-installer-script)は Node を自動的に検出してインストールします。Node を自分でセットアップする場合（バージョン、PATH、グローバルインストール）は、このページを使用してください。

## バージョンを確認する

```bash
node -v
```

推奨されるデフォルトは `v26.12.1` 以降です。`v24.22.1` 以降の 24.x もサポートされており、CI で使用される LTS 系です。これらのリリースでは、2026 年 10 月の eMudhra インシデントで侵害された鍵が拒否されます。これらの推奨セキュリティパッチレベルを下回る、互換性のある Node 24.16.0 以降および 26.1.0 以降のリリースも引き続き使用できます。起動時には、すでにインストールされているパッチ適用済みの Node が優先されます。それ以外の場合は、この推奨事項のためだけにランタイムをダウンロードせず、stderr にセキュリティ警告を 1 回出力して処理を続行します。Doctor、更新、セキュリティ監査でもリスクが報告されます。Node 22、23、25、24.16.0 より前の Node 24、および 26.1.0 より前の Node 26 はサポートされていません。Node がない場合、またはこの範囲外の場合は、以下のインストール方法を選択してください。

Node 27 は、`v27.0.0-head` や `27.0.0-nightly20261018f88a1d25e9` のような正しい形式の開発ラベルを含めて使用できます。Node 26 より新しいメジャーバージョンのプレリリースでは、インストールと更新の確認に数値バージョンが使用されます。Node 24 と 26 のプレリリースは引き続きサポートされません。開発ビルドは、リリースと同じ SQLite 安全性チェックに合格する必要があります。推奨されるデフォルトは引き続き Node 26 です。

SQLite の TEXT 切り捨てを避けるため、OpenClaw を更新する前に Node をアップグレードしてください。SQLite の安全性に関する最低バージョンと macOS/ARMv7 のサポート制限については、[Node.js の互換性](/install/node-compatibility)を参照してください。

### CLI から更新する

互換性のない Node.js で `openclaw` を実行すると、起動時にまず、使用可能な互換性のあるランタイムが次の順序で確認されます。OpenClaw のプライベートランタイム、管理対象 Gateway サービスに記録された Node、PATH 上の Node、続いて nvm、fnm、Volta、Homebrew のデフォルトです。各候補は、通常の起動時と同じ SQLite 機能チェックに合格する必要があります。最初に合格したランタイムで、元のコマンドが確認なしで再試行されます。これには、古いアップデーターによって起動された非対話型の Doctor コマンドも含まれます。引数、作業ディレクトリ、標準ストリーム、終了ステータスは維持されます。選択した Node ディレクトリが子プロセスの PATH の先頭に追加されるため、パッケージマネージャーとライフサイクルスクリプトも互換性のあるランタイムを使用します。`npm_config_node` を含むその他の環境設定も維持されます。プロセス ID の厳密な維持が必要なコマンドでは、この復旧を使用できません。

ランタイムの検出には、OpenClaw が `.env` ファイルを読み込む前の、CLI 起動時に継承された環境が使用されます。バージョンマネージャーのルートはシェル環境で設定してください。ワークスペースの `.env` 値では、復旧に使用する Node 実行ファイルを選択できません。

Windows では、Node の検出時に `"C:\Program Files\nodejs"` のような二重引用符で囲まれた絶対 PATH ディレクトリが受け入れられます。末尾にセミコロンがある場合も対象です。Bun 上で実行している場合も、CLI の復旧や Node の検出のために引用符を削除する必要はありません。

ホーム相対のサービスパスとバージョンマネージャーのパスでは、継承された `HOME` または `USERPROFILE` に基づいて `~` が展開されます。`OPENCLAW_HOME` で別のプライベートランタイム用ホームが選択されていても、サービスパスにはそのホームが使用されます。単独の相対パス、および現在の作業ディレクトリ内にあるサービスまたはマネージャーのメタデータは拒否されます。

絶対 PATH エントリでディレクトリが明示的に指定されていない限り、復旧では相対 PATH エントリと、現在の作業ディレクトリ内に解決されるランタイムが無視されます。OpenClaw 自身のプライベート復旧ディレクトリも許可されるため、ホームディレクトリから起動した場合でも、キャッシュ済みランタイムの再利用とインストールの提案が機能します。この例外は、ホーム内にあるその他の実行ファイルやマネージャーのルートには適用されません。launchd ジョブやシステムサービスの一般的な起動場所である POSIX ルートディレクトリ（`/`）は、ワークスペースとして扱われません。Windows のドライブルートと共有ルートには、ワークスペースのチェックが引き続き適用されます。Windows では、サービスリーダーが記録済みのコードページと Unicode バイトオーダーマークを尊重します。現在の Node ビルドでサービススクリプトを安全にデコードできない場合、OpenClaw はコードページを出力し、他のソースの検索を続行します。CP850 のようなサポート対象外の OEM ページは、推測されずにスキップされます。CP949 もスキップされます。Node の ICU `euc-kr` デコーダーが UHC 拡張文字を気付かれないまま誤ってデコードするためです。どちらの場合もサービス実行ファイルは確認されず、PATH とその他の使用可能なランタイムソースを使用して復旧が続行されます。

使用可能なものがなく、対話型ターミナルを使用している場合、CLI に次のメッセージが表示されます。

```text
NodeJS を更新: Y/N [N]:
```

**Y** を入力すると、OpenClaw 用の互換性のある Node.js がダウンロードされ、同じコマンドが再試行されます。ダウンロードはチェックサムで検証され、`~/.openclaw/tools/cli-node`（または `OPENCLAW_HOME` で選択されたホーム）に保存されます。この Node.js のインストールでは、システムの Node.js の置き換え、シェル設定の変更、OpenClaw の再インストール、Gateway サービスの修復や再起動は行われません。再試行されたコマンドは通常どおりに動作します。

以降の CLI 呼び出しでは、アクティブな Node.js に互換性がない場合にそのランタイムが再利用されます。サポート対象のアクティブな Node.js がある場合は、引き続きそちらが優先されます。インストールを変更せず、手動アップグレードの手順を表示するには、**N** を入力するか、Enter キーを押すか、キャンセルしてください。

自動インストールは、macOS、Windows、および x64/ARM64 の glibc ベース Linux をサポートします。Alpine/musl およびその他のアーキテクチャでは、手動インストールが必要です。非対話型、CI、JSON、および `--yes` の呼び出しでの起動時復旧では、確認や Node.js のインストールは行われません。`hooks relay` や `webhooks gmail run` のようにプロセス ID の厳密な維持が必要なコマンドでも、既存の実行パス上に互換性のある Node.js が必要です。

### 更新中の Node 要件

`openclaw update` が起動すると、パッケージを置き換える前に、要求されたリリースの Node 要件が確認されます。現在のランタイムでそのリリースを実行できない場合、アップデーターはインストール済みの互換性のある Node を選択するか、上記のサポート対象プラットフォームで検証済みのプライベートランタイムを通知なしでセットアップします。この対象バージョンを考慮した復旧は、`--yes` および `--json` でも機能し、システムの Node やシェル設定は変更しません。アップデーターが元の要求とインストールの所有権が引き続き有効であることを確認した後でのみ、インストーラーが起動します。その確認前に取り消された要求では、プライベートランタイムはインストールされません。

バージョンマネージャーを切り替えた後、再起動中の更新では、呼び出し元の OpenClaw インストールが対象として維持され、所有する Gateway サービスがそのインストールに再関連付けされます。これは、CLI パッケージが要求されたバージョンとすでに一致している場合にも適用されます。Windows の場合、管理対象サービス定義を変更できない場合、または復元できないオペレーターによるオーバーライドがある場合は、代わりに既存のサービスインストールが更新対象として維持され、呼び出し元の CLI にサービスが再関連付けされることはありません。このフォールバック経路で更新に成功しても、異なる CLI と Gateway のインストールプレフィックスは揃えられません。`--no-restart` でもサービスは再関連付けされません。
外部スケジューラーと固定された crontab パスは、引き続きオペレーターが管理します。

## Node をインストールする

<Tabs>
  <Tab title="macOS">
    **Homebrew**（推奨）:

    ```bash
    brew install node
    ```

    または、[nodejs.org](https://nodejs.org/) から macOS インストーラーをダウンロードします。

  </Tab>
  <Tab title="Linux">
    **Ubuntu / Debian:**

    ```bash
    curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
    sudo apt-get install -y nodejs
    ```

    **Fedora / RHEL:**

    ```bash
    sudo dnf install nodejs
    ```

    一部のディストリビューションの Node パッケージは、システムの SQLite ライブラリにリンクします。推奨される OpenClaw インストーラーは、実際に使用される Node と SQLite の組み合わせを確認し、ディストリビューションのビルドが安全でない場合はユーザー空間の Node ランタイムを自動的に使用します。ディストリビューションのパッケージは削除しません。

    または、バージョンマネージャーを使用します（以下を参照）。

  </Tab>
  <Tab title="Windows">
    **winget**（推奨）:

    ```powershell
    winget install OpenJS.NodeJS.LTS
    ```

    **Chocolatey:**

    ```powershell
    choco install nodejs-lts
    ```

    または、[nodejs.org](https://nodejs.org/) から Windows インストーラーをダウンロードします。

  </Tab>
</Tabs>

<Accordion title="バージョンマネージャーを使用する（nvm、fnm、mise、asdf）">
  バージョンマネージャーを使用すると、Node のバージョンを簡単に切り替えられます。一般的な選択肢は次のとおりです。

- [**fnm**](https://github.com/Schniz/fnm) - 高速、クロスプラットフォーム
- [**nvm**](https://github.com/nvm-sh/nvm) - macOS/Linux で広く使用
- [**mise**](https://mise.jdx.dev/) - 多言語対応（Node、Python、Ruby など）

fnm の例:

```bash
fnm install 26
fnm use 26
```

  <Warning>
  シェルの起動ファイル（zsh の場合は `${ZDOTDIR:-$HOME}/.zshrc`、Bash の場合は `~/.bashrc`）でバージョンマネージャーを初期化してください。これを省略すると、PATH に Node の bin ディレクトリが含まれないため、新しいターミナルセッションで `openclaw` が見つからないことがあります。
  </Warning>
</Accordion>

## トラブルシューティング

### Gateway の実行中に Homebrew をアップグレードする場合

Homebrew によって実行中の Gateway の Node 実行ファイルが削除された場合、コマンドリレー、そのプロセスグループのアンカー、および管理対象の Codex JavaScript ランチャーは、`PATH` を検索せず、新しい起動に formula の使用可能な安定した Homebrew パスを使用します。元の実行ファイルが存在する間は、それを引き続き使用します。Gateway によって生成されるエージェント CLI ランチャーは、安定した Homebrew パスが存在する場合は常にそれを記録します。そのため、Node のアップグレードによって、エージェントが Gateway ローカルの `PATH` エントリを介して解決する `openclaw` コマンドが使用不能になることはありません。spawn broker を含め、ネイティブモジュールまたは V8 メッセージを共有するワーカーは、同一のランタイムを維持し、それがなくなった場合は再起動操作を報告します。Node のアップグレード後に Gateway を再起動し、Gateway 自体を新しいランタイムへ移行してください。

### `openclaw: command not found`

これは、ほとんどの場合、npm のグローバル bin ディレクトリが PATH に含まれていないことを意味します。

<Steps>
  <Step title="グローバル npm プレフィックスを確認する">
    ```bash
    npm prefix -g
    ```
  </Step>
  <Step title="PATH に含まれているか確認する">
    ```bash
    echo "$PATH"
    ```

    出力内に `<npm-prefix>/bin`（macOS/Linux）または `<npm-prefix>`（Windows）があるか確認します。

  </Step>
  <Step title="シェルの起動ファイルに追加する">
    <Tabs>
      <Tab title="macOS / Linux">
        zsh の場合は `${ZDOTDIR:-$HOME}/.zshrc`、Bash の場合は `~/.bashrc` に追加します。

        ```bash
        export PATH="$(npm prefix -g)/bin:$PATH"
        ```

        その後、新しいターミナルを開きます（または zsh では `rehash`、bash では `hash -r` を実行します）。
      </Tab>
      <Tab title="Windows">
        Settings → System → Environment Variables から、`npm prefix -g` の出力をシステム PATH に追加します。
      </Tab>
    </Tabs>

  </Step>
</Steps>

### `npm install -g` での権限エラー（Linux）

`EACCES` エラーが表示される場合は、npm のグローバルプレフィックスをユーザーが書き込み可能なディレクトリに変更します。

```bash
mkdir -p "$HOME/.npm-global"
npm config set prefix "$HOME/.npm-global"
export PATH="$HOME/.npm-global/bin:$PATH"
```

永続化するには、`export PATH=...` の行を Bash の場合は `~/.bashrc`、zsh の場合は `${ZDOTDIR:-$HOME}/.zshrc` に追加します。

## 関連項目

- [インストールの概要](/ja-JP/install) - すべてのインストール方法
- [更新](/ja-JP/install/updating) - OpenClaw を最新の状態に保つ
- [はじめに](/ja-JP/start/getting-started) - インストール後の最初の手順
