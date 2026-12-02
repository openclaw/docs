---
read_when:
    - スキルがファイルを生成したのに何も送信されなかった
summary: 生成された画像またはPDFがチャットに配信されなかった理由
title: メディアと添付ファイル
x-i18n:
    generated_at: "2026-11-29T18:48:05Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Media and attachments"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","my-skill-generated-an-image-pdf-but-nothing-was-sent"]]
    source_hash: 3f4cba95ee31590140990697f624fb7d87c9f37990a4bb293f73951a45d92df1
    source_path: help/faq/media-and-attachments.md
    workflow: 17
---

## メディアと添付ファイル

<AccordionGroup>
  <Accordion title="スキルで画像/PDFを生成したのに、何も送信されません">
    エージェントから添付ファイルを送信するには、`media`、`mediaUrl`、`path`、または`filePath`などの構造化メディアフィールドを使用する必要があります。[OpenClawアシスタントのセットアップ](/ja-JP/start/openclaw)と[エージェント送信](/ja-JP/tools/agent-send)を参照してください。

    ```bash
    openclaw message send --target +15555550123 --message "Here you go" --media /path/to/file.png
    ```

    次の点も確認してください。送信先のチャネルがメディア送信に対応しており、許可リストによってブロックされていないこと。ファイルがプロバイダーのサイズ制限内であること（画像は長辺が最大2048pxになるようにリサイズされます）。`tools.fs.workspaceOnly=true`は、ローカルパスからの送信をワークスペース、temp/media-store、およびサンドボックスで検証済みのファイルに制限します。`tools.fs.workspaceOnly=false`（デフォルト）では、メディアおよび安全な文書形式（画像、音声、動画、PDF、Office文書、Markdown/MD、TXT、JSON、YAML/YMLなどの検証済みテキスト文書）について、エージェントがすでに読み取れるホスト上のローカルファイルを、構造化されたローカルメディア送信に使用できます。これはシークレットスキャナーではありません。エージェントが読み取れる`secret.txt`や`config.json`は、拡張子と内容が検証条件に一致すると添付できます。機密ファイルはエージェントが読み取れるパスの外に置くか、`tools.fs.workspaceOnly=true`を維持してローカルパスからの送信をより厳しく制限してください。

    [画像](/ja-JP/nodes/images)を参照してください。

  </Accordion>
</AccordionGroup>
