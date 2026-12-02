---
read_when:
    - 技能生成了文件，但未发送任何内容
summary: 为什么生成的图片或 PDF 未发送到聊天中
title: 媒体和附件
x-i18n:
    generated_at: "2026-11-29T10:23:28Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Media and attachments"]
    prompt_version: 32
    source_component_anchors: [["accordionOpen","my-skill-generated-an-image-pdf-but-nothing-was-sent"]]
    source_hash: 3f4cba95ee31590140990697f624fb7d87c9f37990a4bb293f73951a45d92df1
    source_path: help/faq/media-and-attachments.md
    workflow: 17
---

## 媒体和附件

<AccordionGroup>
  <Accordion title="我的技能生成了图片/PDF，但没有发送任何内容">
    智能体发送附件时必须使用结构化媒体字段，例如 `media`、`mediaUrl`、`path` 或 `filePath`。参见 [OpenClaw 助手设置](/zh-CN/start/openclaw)和[智能体发送](/zh-CN/tools/agent-send)。

    ```bash
    openclaw message send --target +15555550123 --message "Here you go" --media /path/to/file.png
    ```

    还需检查：目标频道支持发送媒体，且未被允许列表阻止；文件未超出提供商的大小限制（图片会调整大小，使最长边不超过 2048px）；`tools.fs.workspaceOnly=true` 将通过本地路径发送的文件限制为工作区、temp/media-store 中的文件，以及通过沙箱验证的文件；`tools.fs.workspaceOnly=false`（默认值）允许结构化本地媒体发送使用智能体已经能够读取的主机本地文件，支持媒体及安全的文档类型（图片、音频、视频、PDF、Office 文档，以及经过验证的文本文档，如 Markdown/MD、TXT、JSON、YAML/YML）。这不是机密信息扫描器——只要扩展名和内容符合验证要求，智能体可读取的 `secret.txt` 或 `config.json` 就可以作为附件发送。请将敏感文件保存在智能体可读取的路径之外，或保留 `tools.fs.workspaceOnly=true`，以更严格地限制通过本地路径发送文件。

    参见[图片](/zh-CN/nodes/images)。

  </Accordion>
</AccordionGroup>
