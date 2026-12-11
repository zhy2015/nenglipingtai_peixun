# 课程浏览器验收

从仓库根目录进入当前课件源码目录，先生成本轮 HTML。

```sh
cd .layers-work/v7
python3 figures.py
python3 build.py
```

## macOS

本机 WebKit 使用 Xcode Command Line Tools 自带的 clang、Cocoa 和 WebKit。首次安装工具可用 `xcode-select --install`。每次验收都会用当前 Mac 的架构在临时目录编译 `qa/wkqa.m`。

```sh
sh qa/run.sh
```

## Linux 或 macOS 上的 Chromium

需要 Python 3、Node.js 20 或更高版本，以及 npm。在带桌面依赖的 Linux CI 中也可用无头模式执行。以下命令均在 `.layers-work/v7` 运行。

```sh
npm --prefix qa ci
node qa/node_modules/playwright-core/cli.js install --with-deps --only-shell chromium
sh qa/run.sh --browser chromium
```

Linux 默认运行 Chromium。Ubuntu 或 Debian 上请为投影文字安装可显示简体中文的字体，例如 `sudo apt-get install fonts-noto-cjk`。安装浏览器的系统依赖可能需要管理员权限。

已装 Google Chrome 的环境可以跳过下载 Chromium，使用 `QA_CHROME_CHANNEL=chrome sh qa/run.sh --browser chromium`。其他系统 Chromium 安装可用 `QA_CHROMIUM_EXECUTABLE=/usr/bin/chromium` 指定浏览器。两种方式都需要先运行上面的 `npm --prefix qa ci`。

两个引擎执行同一组 JavaScript 断言。七种视口分别检查 168 个布局状态，还检查前后导航、演示操作、打印页、讲解索引、图内文字以及 PNG 和 SVG 导出。默认把 `check<宽度>.json` 放在 `qa/`；可用 `sh qa/run.sh --report-dir /tmp/training-reports` 另存。

## 发布后的浏览器检查

使用刚发布的同一版本构建 `site.html`，装好上述 Chromium 依赖。在未传入域名时，命令会在本机临时端口提供当前构建。

```sh
node qa/smoke.cjs
node qa/smoke.cjs https://test.bondtechdigital.com/
```

验收脚本分别使用桌面和触屏手机视口，核对 HTTP 响应内容的 SHA-256。开场实点八个节点，检查三张主案例在展开前就能读到结果。前三项通过弹窗阅读，后五项在首页原位展开。检查冷链接、浏览器前进后退、收起后的焦点和一手出处。本地检查在传输原图和课程主体前暂停响应，先实点开场案例、确认发群，再恢复下载并核对状态。OpenClaw 案例确认后能下载改期通知 TXT 和换稿清单 CSV，检查内容及三位负责人，再点架构图并回到原案例，展开、放大能力原图。从首页和课程目录进入两个主体，检查前后翻页、补充资料和星邦接入路径。在通用 Agent 全景图打开两轮演示，模拟编导批准 B 稿，实际下载 B 稿分镜 CSV 和字幕 SRT，核对 0–3、3–9、9–15 秒的配时。最后下载示例 Skill ZIP，其内容须与仓库的 `.layers-work/v2/commute-ad.zip` 逐字节相同。失败时会打印原因并返回非零退出码。使用系统 Chrome 时，前述两个浏览器环境变量同样适用。
