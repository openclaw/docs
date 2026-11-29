---
read_when:
    - 安装 OpenClaw 前，你需要先安装 Node.js
    - 你安装了 OpenClaw，但系统提示 `openclaw`：找不到命令
    - npm install -g 因权限或 PATH 问题而失败
summary: 为 OpenClaw 安装和配置 Node.js——版本要求、安装选项和 PATH 故障排除
title: Node.js
x-i18n:
    generated_at: "2026-11-29T18:24:02Z"
    postprocess_version: locale-links-v2
    source_headings: ["## Check your version","### Update from the CLI","### Node requirements during an update","## Install Node","## Troubleshooting","### Homebrew upgrades while the Gateway is running","### `openclaw: command not found`","### Permission errors on `npm install -g` (Linux)","## Related"]
    prompt_version: 32
    source_hash: 68c3051e6e1fb39edd32c8b970ad551336c811369ed6b628951a112ec9e7a5d1
    source_path: install/node.md
    workflow: 17
---

OpenClaw 要求使用 **24.x 系列的 Node 24.16.0+，或 Node 26.1.0+**，并链接可安全重置 WAL 的 SQLite 库。**推荐使用 Node 26 运行时**——与 Node 24 相比，它启动 Gateway 的速度明显更快，内存占用也更低。当缺少 Node 时，安装程序会在 macOS 上配置 Node 26，并在 Linux 上配置受支持的 Node 24 LTS 系列；CI 和发布工作流也固定使用 Node 24。在基于 RPM 的 Linux 上，如果由发行版维护且受支持的 Node 软件包链接了不安全的 SQLite，安装程序会保留该软件包，改用用户空间 Node 运行时来运行 OpenClaw。不支持 Node 22、23 和 25。[安装程序脚本](/zh-CN/install#recommended-installer-script)会自动检测并安装 Node——如果你想自行设置 Node（版本、PATH、全局安装），请使用本页面。

## 检查版本

```bash
node -v
```

建议默认使用 `v26.12.1` 或更高版本。也支持 `v24.22.1` 或更高版本的 24.x，这是 CI 使用的 LTS 系列。这些版本会拒绝在 2026 年 10 月 eMudhra 事件中泄露的密钥。低于这些建议安全补丁级别、但兼容的 Node 24.16.0+ 和 26.1.0+ 版本仍可使用。启动时会优先使用已安装且已修补的 Node；否则，它会向 stderr 输出一次安全警告并继续运行，不会仅为满足此建议而下载运行时。Doctor、更新和安全审计也会报告此风险。不支持 Node 22、23、25、早于 24.16.0 的 Node 24，以及早于 26.1.0 的 Node 26。如果缺少 Node 或版本不在此范围内，请从下方选择一种安装方式。

Node 27 可使用，包括格式正确的开发版标签，例如
`v27.0.0-head` 和 `27.0.0-nightly20261018f88a1d25e9`。主版本高于 Node 26 的预发布版
会使用其数字版本执行安装和更新检查；
Node 24 和 26 的预发布版仍不受支持。开发构建必须通过
与正式版本相同的 SQLite 安全检查。Node 26 仍是建议的默认版本。

请先升级 Node，再更新 OpenClaw，以避免 SQLite TEXT 截断。有关 SQLite 安全版本下限以及 macOS/ARMv7 支持限制，请参阅 [Node.js 兼容性](/install/node-compatibility)。

### 从 CLI 更新

如果你使用不兼容的 Node.js 运行 `openclaw`，启动时会先检查
是否已有兼容的运行时可用，依次检查：OpenClaw 私有运行时、托管 Gateway 服务中
记录的 Node、PATH 中的 Node，然后是 nvm、fnm、Volta 和
Homebrew 默认位置。每个候选项都必须通过与正常启动相同的 SQLite 能力检查。
首个通过检查的运行时会在不提示的情况下重试原命令，
包括由旧版更新程序启动的非交互式 Doctor 命令。
参数、工作目录、标准流和退出状态都会保留。
所选 Node 目录会添加到子进程 PATH 的开头，以便软件包
管理器和生命周期脚本也使用兼容的运行时。其他环境
设置（包括 `npm_config_node`）会保留。对进程身份有严格
一致性要求的命令无法使用此恢复机制。

运行时发现使用 CLI 启动时继承的环境，并在
OpenClaw 加载任何 `.env` 文件之前进行。在 shell 环境中配置版本管理器根目录；
工作区中的 `.env` 值无法为恢复流程选择 Node 可执行文件。

在 Windows 上，Node 发现功能接受用双引号括起的绝对 PATH 目录，例如
`"C:\Program Files\nodejs"`，包括末尾的分号。在 Bun 下运行时，无需
移除这些引号即可恢复 CLI 或发现 Node。

相对于主目录的服务路径和版本管理器路径会使用继承的
`HOME` 或 `USERPROFILE` 展开 `~`。即使 `OPENCLAW_HOME`
选择了不同的私有运行时主目录，服务路径仍会使用该主目录。系统会拒绝纯相对路径，以及
当前工作目录中的服务或管理器元数据。

恢复流程会忽略相对 PATH 条目，以及解析到
当前工作目录中的运行时，除非某个绝对 PATH 条目明确指定了其
目录。OpenClaw 自己的私有恢复目录也允许使用，因此当你从主
目录启动时，可以复用缓存的运行时，也可以使用安装选项。
此例外不适用于主目录中的其他可执行文件或管理器
根目录。launchd 作业和系统服务通常从 POSIX 根目录
（`/`）启动，该目录不会被视为工作区。Windows 驱动器根目录和共享根目录仍会
执行工作区检查。在 Windows 上，服务读取器遵循已记录的代码页
和 Unicode 字节顺序标记。如果当前 Node 构建无法安全解码服务脚本，
OpenClaw 会输出代码页，并继续搜索其他来源。不支持的
OEM 代码页（例如 CP850）会被跳过，而不会进行猜测。CP949 也会被跳过：
Node 的 ICU `euc-kr` 解码器会无提示地错误解码 UHC 扩展字符。这两种
情况都不会检查服务可执行文件；恢复流程会继续检查 PATH 和其他
可用的运行时来源。

如果没有可用的运行时且你正在使用交互式终端，CLI 会提示：

```text
更新 NodeJS：Y/N [N]：
```

输入 **Y** 可为 OpenClaw 下载兼容的 Node.js，并重试同一命令。下载内容会经过校验和验证，并存储在 `~/.openclaw/tools/cli-node` 下（或 `OPENCLAW_HOME` 所选择的主目录中）。Node.js 安装不会替换系统 Node.js、修改 shell 设置、重新安装 OpenClaw，也不会修复或重启 Gateway 服务。重试的命令会保持其正常行为。

以后调用 CLI 时，如果当前 Node.js 不兼容，会复用该运行时。受支持的当前 Node.js 仍具有更高优先级。输入 **N**、按 Enter 或取消，可保持安装不变并查看手动升级说明。

自动安装支持 macOS、Windows，以及 x64/ARM64 上基于 glibc 的 Linux。Alpine/musl 和其他架构需要手动安装。在非交互式、CI、JSON 和 `--yes` 调用中，启动恢复绝不会提示或安装 Node.js。要求进程身份严格一致的命令（例如 `hooks relay` 和 `webhooks gmail run`）也要求其现有执行路径中存在兼容的 Node.js。

### 更新期间的 Node 要求

`openclaw update` 启动后，会在替换软件包前检查所请求版本的 Node 要求。
如果当前运行时无法运行该版本，更新程序会选择已安装的兼容 Node，或在上述
受支持的平台上静默配置经过验证的私有运行时。这种面向目标版本的恢复机制也
适用于 `--yes` 和 `--json`；它不会更改系统 Node 或 shell 设置。
只有在更新程序确认原始请求和安装所有权仍然有效后，
安装程序才会启动。在该检查之前撤销的请求
不会安装私有运行时。

版本管理器切换后，正在重启的更新仍会将调用方的 OpenClaw
安装作为目标，并将其拥有的 Gateway 服务重新绑定到该
安装。即使 CLI 软件包已经与所请求的
版本一致，也是如此。在 Windows 上，或者当托管服务定义无法更改，或
包含无法还原的运维人员覆盖项时，更新程序会改为将现有
服务安装作为目标；它不会将
服务重新绑定到调用方 CLI。在此回退路径上成功更新
不会对齐不同的 CLI 和 Gateway 安装前缀。`--no-restart` 也不会
重新绑定服务。
外部调度程序和固定的 crontab 路径仍由运维人员管理。

## 安装 Node

<Tabs>
  <Tab title="macOS">
    **Homebrew**（推荐）：

    ```bash
    brew install node
    ```

    或从 [nodejs.org](https://nodejs.org/) 下载 macOS 安装程序。

  </Tab>
  <Tab title="Linux">
    **Ubuntu / Debian：**

    ```bash
    curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
    sudo apt-get install -y nodejs
    ```

    **Fedora / RHEL：**

    ```bash
    sudo dnf install nodejs
    ```

    某些发行版的 Node 软件包会链接系统 SQLite 库。推荐的 OpenClaw 安装程序会检查实际使用的 Node 与 SQLite 组合；如果发行版构建不安全，它会自动改用用户空间 Node 运行时，而不会移除发行版软件包。

    或使用版本管理器（见下文）。

  </Tab>
  <Tab title="Windows">
    **winget**（推荐）：

    ```powershell
    winget install OpenJS.NodeJS.LTS
    ```

    **Chocolatey：**

    ```powershell
    choco install nodejs-lts
    ```

    或从 [nodejs.org](https://nodejs.org/) 下载 Windows 安装程序。

  </Tab>
</Tabs>

<Accordion title="使用版本管理器（nvm、fnm、mise、asdf）">
  版本管理器可让你轻松切换 Node 版本。常用选项：

- [**fnm**](https://github.com/Schniz/fnm) - 快速、跨平台
- [**nvm**](https://github.com/nvm-sh/nvm) - 在 macOS/Linux 上广泛使用
- [**mise**](https://mise.jdx.dev/) - 多语言支持（Node、Python、Ruby 等）

使用 fnm 的示例：

```bash
fnm install 26
fnm use 26
```

  <Warning>
  请在 shell 启动文件中初始化版本管理器（zsh 使用 `${ZDOTDIR:-$HOME}/.zshrc`，Bash 使用 `~/.bashrc`）。如果跳过此步骤，新终端会话中可能找不到 `openclaw`，因为 PATH 不包含 Node 的 bin 目录。
  </Warning>
</Accordion>

## 故障排除

### Gateway 运行时升级 Homebrew

如果 Homebrew 移除了正在运行的 Gateway 所使用的 Node 可执行文件，命令中继、
其进程组锚点和托管的 Codex JavaScript 启动器会使用
该 formula 可用且稳定的 Homebrew 路径启动新进程，而不会搜索
`PATH`。只要原始可执行文件仍然存在，它们就会继续使用该文件。
由 Gateway 生成的智能体 CLI 启动器会在稳定的 Homebrew 路径
存在时记录该路径，因此升级 Node 不会导致智能体通过 Gateway 本地
`PATH` 条目解析到的 `openclaw` 命令失效。共享原生模块或 V8 消息的
工作进程（包括生成代理）会继续使用完全相同的运行时，并在该运行时消失时
报告重启操作。升级 Node 后重启 Gateway，以便 Gateway 本身
切换到新的运行时。

### `openclaw: command not found`

这几乎总是表示 npm 的全局 bin 目录不在你的 PATH 中。

<Steps>
  <Step title="查找全局 npm 前缀">
    ```bash
    npm prefix -g
    ```
  </Step>
  <Step title="检查它是否在 PATH 中">
    ```bash
    echo "$PATH"
    ```

    在输出中查找 `<npm-prefix>/bin`（macOS/Linux）或 `<npm-prefix>`（Windows）。

  </Step>
  <Step title="将其添加到 shell 启动文件">
    <Tabs>
      <Tab title="macOS / Linux">
        zsh 请添加到 `${ZDOTDIR:-$HOME}/.zshrc`，Bash 请添加到 `~/.bashrc`：

        ```bash
        export PATH="$(npm prefix -g)/bin:$PATH"
        ```

        然后打开一个新终端（或在 zsh 中运行 `rehash`，在 bash 中运行 `hash -r`）。
      </Tab>
      <Tab title="Windows">
        通过 Settings → System → Environment Variables 将 `npm prefix -g` 的输出添加到系统 PATH。
      </Tab>
    </Tabs>

  </Step>
</Steps>

### `npm install -g` 的权限错误（Linux）

如果出现 `EACCES` 错误，请将 npm 的全局前缀切换到用户可写目录：

```bash
mkdir -p "$HOME/.npm-global"
npm config set prefix "$HOME/.npm-global"
export PATH="$HOME/.npm-global/bin:$PATH"
```

将 `export PATH=...` 行添加到 Bash 的 `~/.bashrc` 或 zsh 的 `${ZDOTDIR:-$HOME}/.zshrc` 中，使其永久生效。

## 相关内容

- [安装概览](/zh-CN/install) - 所有安装方式
- [更新](/zh-CN/install/updating) - 使 OpenClaw 保持最新
- [入门指南](/zh-CN/start/getting-started) - 安装后的初始步骤
