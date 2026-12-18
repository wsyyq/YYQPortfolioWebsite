# 杨远秋的游戏策划作品集

[在线浏览](https://wsyyq.github.io/YYQPortfolioWebsite/) · [设计与交互约定](.agents/skills/yyq-portfolio/references/design.md) · [项目工作说明](AGENTS.md)

## 换机继续工作

```sh
git clone https://github.com/wsyyq/YYQPortfolioWebsite.git
cd YYQPortfolioWebsite
```

在 Codex 中打开这个仓库的根目录，保留 `.agents` 文件夹。直接打开 `index.html` 就能预览，无需构建。开场显示 100 后点击或按 Enter 进入。

- [`$yyq-portfolio`](.agents/skills/yyq-portfolio/SKILL.md) 用于维护内容、地图、音乐、交互、离线版和发布流程。
- [`$ui-design-system`](.agents/skills/ui-design-system/SKILL.md) 是随仓库保存的 UI 设计技能，包含布局、色彩、组件与动效参考。
- 若客户端未识别技能，可直接让助手先读 `AGENTS.md` 和对应的 `SKILL.md`。新机器上的 GitHub 登录需要在本机完成。

## 新版网页参考

[侦探网站概念图原始压缩包](_references/detective-website-concepts.zip) 与项目一同克隆，无需 Git LFS。之后在本仓库的会话里说「调用新版网页的侦探网站参考图」即可指明这份素材。当前网站和离线版均不加载它，左上角切换后仍显示「网页施工中」。

文件大小为 40,502,888 字节，SHA-256 为 `0e509718970a9d82f23a879c20c2539b95e0417b631d9391a78acd0b8c1208ce`。

## 本地验证

单文件离线版只需 Node.js。输出路径应尚未存在。

```sh
node .agents/skills/yyq-portfolio/scripts/offline.cjs ../preview.html
```

自动测试另需 Playwright 和 Chromium 浏览器。下面的命令安装本地测试依赖，分别验证仓库和离线版。

```sh
npm install --no-save --package-lock=false playwright@1.58.2
npx playwright install chromium
node .agents/skills/yyq-portfolio/scripts/check.cjs
node .agents/skills/yyq-portfolio/scripts/check.cjs ../preview.html
```

测试脚本可通过环境变量 `YYQ_BROWSER` 指定浏览器路径。Windows 上会优先使用已安装的 Edge。网站由 GitHub Pages 从 `main` 根目录发布。
