# 杨远秋的游戏策划作品集

[在线浏览](https://wsyyq.github.io/YYQPortfolioWebsite/) · [设计与交互约定](.agents/skills/yyq-portfolio/references/design.md) · [项目工作说明](AGENTS.md)

## 换机继续工作

```sh
git clone https://github.com/wsyyq/YYQPortfolioWebsite.git
cd YYQPortfolioWebsite
```

在 Codex 中打开这个仓库的根目录，保留 `.agents` 文件夹。点击笔记本亮屏拉近镜头。进入站点后，右下箭头拉远并保留当前画面。推荐用本地 HTTP 预览，避免文件预览器拦截屏幕里的嵌入页面。无需构建。

```sh
node desk/serve.cjs
```

用浏览器打开 [本地 3D 桌面](http://127.0.0.1:4173/YYQPortfolioWebsite/)。直接打开 `portfolio.html` 可预览旧版数字开场。

- [`$yyq-portfolio`](.agents/skills/yyq-portfolio/SKILL.md) 用于维护内容、地图、音乐、交互、离线版和发布流程。
- [`$ui-design-system`](.agents/skills/ui-design-system/SKILL.md) 是随仓库保存的 UI 设计技能，包含布局、色彩、组件与动效参考。
- [`$yyq-experience-fix`](.agents/skills/yyq-experience-fix/SKILL.md) 是体验测试专用技能，记录编号编排（编号代表网站版本，V1.0 → 1.1 → 1.2 随网站更新递增）、分辨率测试方法和历次结论；测试信息存 [`experience-fix`](experience-fix/README.md)，只记录问题与建议、不执行修复。测不同分辨率把网页视口拉伸到对应尺寸即可。
- 若客户端未识别技能，可直接让助手先读 `AGENTS.md` 和对应的 `SKILL.md`。新机器上的 GitHub 登录需要在本机完成。

## [新版回溯档案](archive/index.html)

深夜工作室是默认入口，屏幕初始显示《回溯档案》。点击屏幕后穿过瞳孔，选择线索、沿时间线浏览、在亮色总结页归档。集齐六条可查看个人总结。左上角可双向切换，右下角拉远不重置页面。切至旧站时保留原栏目，并重新播放 001–100 数字入场。工作室先显示轻量原画，高清准备好后切换，慢网仍显示同一张原画。点击水杯、手柄、书页、键盘和鼠标可以操作场景物件。可通过 [旧站桌面](index.html?site=portfolio) 直接选择水面作品集。两站共用根目录 content.js、art 和 fonts。维护参见 [桌面校准](.agents/skills/yyq-portfolio/references/desk.md) 和 [yyq-signal-archive](.agents/skills/yyq-signal-archive/SKILL.md)。

## 新版网页参考

[侦探网站概念图](_references/detective-website-concepts/) 共 10 张，均为 2688 × 1536 的 PNG 原图。普通克隆即可获取，无需 Git LFS。换机后可按编号或名称调用。当前网站和离线版均不加载这些图片。

[01 轨道入口](_references/detective-website-concepts/01_轨道入口.png) · [02 折叠网膜](_references/detective-website-concepts/02_折叠网膜.png) · [03 失真索引](_references/detective-website-concepts/03_失真索引.png) · [04 放射线索](_references/detective-website-concepts/04_放射线索.png) · [05 悬浮档案](_references/detective-website-concepts/05_悬浮档案.png)

[06 折面线索](_references/detective-website-concepts/06_折面线索.png) · [07 时间剖面](_references/detective-website-concepts/07_时间剖面.png) · [08 站台重建](_references/detective-website-concepts/08_站台重建.png) · [09 情报侧栏](_references/detective-website-concepts/09_情报侧栏.png) · [10 情报聚焦](_references/detective-website-concepts/10_情报聚焦.png)

## 本地验证

单文件离线版只需 Node.js。输出路径应尚未存在。

```sh
node .agents/skills/yyq-portfolio/scripts/offline.cjs ../preview.html
```

自动测试另需 Playwright 和 Chromium 浏览器。下面的命令安装本地测试依赖，分别验证仓库和离线版。

```sh
npm install --no-save --package-lock=false playwright@1.58.2
npx playwright install chromium
node .agents/skills/yyq-portfolio/scripts/desk.cjs
node .agents/skills/yyq-portfolio/scripts/check.cjs
node .agents/skills/yyq-signal-archive/scripts/check.cjs
node .agents/skills/yyq-portfolio/scripts/studio-lines.cjs
node .agents/skills/yyq-signal-archive/scripts/studio-passage.cjs
node .agents/skills/yyq-signal-archive/scripts/studio-depth.cjs
node .agents/skills/yyq-portfolio/scripts/check.cjs ../preview.html
```

测试脚本可通过环境变量 `YYQ_BROWSER` 指定浏览器路径。Windows 上会优先使用已安装的 Edge。网站由 GitHub Pages 从 `main` 根目录发布。
