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

两个引擎执行同一组 JavaScript 断言。七种视口分别检查 230 个布局状态，包含星邦建设选择的接入前后对照和八道练习的初始、重试与答对状态。覆盖角色分工、中场交接、工作台实操五步、交稿验收、四岗判断、个人任务单、同桌互评和总结。另检查前后导航、演示操作、72 张打印页、讲解索引、图内文字以及 PNG 和 SVG 导出。默认把 `check<宽度>.json` 放在 `qa/`，可用 `sh qa/run.sh --report-dir /tmp/training-reports` 另存。

如果受管的 Chromium 不允许打开本地文件，可在运行构建前设置 `export QA_LOCAL_HTTP=1`。布局验收会在浏览器内用本次生成的 `site.html` 响应本地 HTTP 请求。断言和交付文件保持一致。

## 发布后的浏览器检查

使用刚发布的同一版本构建 `site.html`，装好上述 Chromium 依赖。在未传入域名时，命令会在本机临时端口提供当前构建。

```sh
node qa/smoke.cjs
node qa/smoke.cjs https://test.bondtechdigital.com/
```

「AI 做游戏」检查需要浏览器支持 WebGL 2。电脑和手机模拟均从首页打开侧栏，先核对制作工具、模型、截图原始字节和放大操作，再核对独立游戏下载。启动游戏后使用键盘或触控飞行和暂停，退出后检查游戏已移除及课件地址已恢复。专项复核还可从填写中的任务单打开侧栏，通过浏览器返回，检查草稿与原来的步骤。

桌面和手机从首页检查角色分工、演示分工、两次同事演示后的翻页、课后探索与返回原来的练习。中场后在 `#intro/2/why` 切换同一助手接入前后的三项答复，核对主讲提示、分工跳转、上一页回中场交接进度、下一页去取片、刷新和返回底座图。再走完七个现场问题，试用自写句子和“我想”的不同含义。用键盘调期末权重，再核对模型两次调整后总评从 80 到 76 再到 72，换同学得到 88。看猫狗耳朵、鼻子、全脸和边缘示意，交换位置再猜。接着切换影院和火车站，逐段检查续写。切到课后探索，检查综合、数学和科学三种成绩，核对量化刻度、参与计算的分组、新题反馈和每条成本。核对刷新、前后翻页、75 元预算下的两个选择和改时间时的超支停步，再进入“跟着做”，每道练习先试完错误选项，再答对。检查配时从缺两秒变成 3、6、6 秒，实读 B 稿文件，跨两部分前后翻页并刷新，最后填写并下载一张新任务单。另查“重练两部分”、课程目录和回开场，确认表单内容没有写入本地存储。

验收脚本分别使用桌面和触屏手机视口，核对 HTTP 响应内容的 SHA-256。在电影票实验里按 2022 至 2026 年实点五个看电影的案例，再展开函数调用、Tool、MCP、Skill 的查票分工。核对三个出门时间的场次、余座、总价、集合时间和无合适场次时的停步；换场后需要重新确认。实际下载模拟票根 TXT 和集合日历 ICS 并核对内容。另检验早期写稿案例、旧 coding 直达、刷新、前进后退和焦点。本地检查在原图和课程主体传输完成前先改出门时间、确认订票，恢复下载后核对状态。测试还会点开 OpenClaw 架构并返回，展开、放大能力原图。从首页和课程目录进入两个主体，检查前后翻页、补充资料和星邦接入路径。在通用 Agent 全景图点 Skill 和 MCP，测试三种郊游条件、切换目的地清空旧预报、查询失败、带着结果回到清单、剪辑三题，以及原技能包和工具调用的进阶链接。核对练习翻页和翻页笔会进入两段同事演示。打开两轮演示，模拟编导批准 B 稿，实际下载 B 稿分镜 CSV 和字幕 SRT，核对 0–3、3–9、9–15 秒的配时。12 个课后业务例子逐个检查换条件后的反馈。星邦练习先选动作再看模拟记录。补测取片详情和课后探索返回演示、成绩滑块和模拟出票后的 PageDown、刷新后保留预算并重新确认。核对交稿四项依据、每个岗位答错及答对、设计题刷新、投放对比数字。任务单检查五项输入、保留手填内容、互评后返回、刷新清除、TXT 内容和五问卡 PNG 尺寸。最后下载示例 Skill ZIP，其内容须与仓库的 `.layers-work/v2/commute-ad.zip` 逐字节相同。失败时会打印原因并返回非零退出码。使用系统 Chrome 时，前述两个浏览器环境变量同样适用。
