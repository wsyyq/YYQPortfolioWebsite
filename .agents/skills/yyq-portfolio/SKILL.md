---
name: yyq-portfolio
agent_created: true
description: 维护 wsyyq/YYQPortfolioWebsite 杨远秋的游戏策划作品集。适用于个人经历、游戏分类、岗位点阵地图、菜单交互、美术、离线 HTML 和 GitHub Pages 更新；不用于其他站点。
---

# 杨远秋作品集

从含有 `index.html`、`app.js` 的仓库根目录工作。先检查分支、状态和当前文件，保留用户的未提交改动。下列是项目现有约定，用户的新选择优先。

## 跨机器使用

仓库随附站点维护与 UI 技能。维护本站时调用 `$yyq-portfolio`，设计或审查界面时再读取 [UI 设计技能](../ui-design-system/SKILL.md)，可直接调用 `$ui-design-system`。在其他机器克隆后从仓库根打开项目。若客户端未自动发现技能，可直接读取上述两份 SKILL.md。网页运行不依赖技能文件。

换机使用说明见[仓库首页](../../../README.md)。用户说「新版网页参考图」「侦探网站概念图」时，直接查看[侦探网站概念图目录](../../../_references/detective-website-concepts/)下编号 01 至 10 的 PNG 原图，按用户指定的编号或名称选取。当前作品集不加载这些图片，左上角「切换新网站」进入 archive/index.html，返回旧站时保留栏目并播放数字入场。维护新版时另读 ../yyq-signal-archive/SKILL.md。

## 修改入口

- 维护 `index.html` 的深夜工作室时先读 [桌面交互](references/desk.md)。桌面原画沿用同源 WebP 两档。手机 B01-B 和平板／展开折叠屏 B02 使用不同位置和原画，由 `desk/compact.js` 校准各自的屏幕和五个道具。`desk/desk.js` 管四角投影和页面生命周期，`desk/bridge.js` 管新旧站通信。默认嵌入 `archive/index.html`，旧站独立入口为 `portfolio.html`。拉远镜头复用同一个 iframe，只有切站才重建。用 `node desk/serve.cjs` 预览，验证嵌入被拒绝时的独立入口。

- 简历与游戏：改 `content.js` 的数据，不在模板里复制内容。核对首页摘要、城市、二级列表、详情、搜索与页脚是否同步；按用户提供的事实写，不推测职责、在职状态或新学校。只做要求的修改，特别是「改标题」不等于重写正文。游戏移类按完整标题比对增删前后的多重集，保持端游与手游分开。
- 入口与导航：`app.js` 管哈希路由、地图坐标、菜单、搜索和键鼠；`effects.js` 管原地淡出、整页过渡及声音；`water.js` 管手写数字入场、光丝、水面折射、点阵与城市标记的联动、分块文字和框线浮动、作品图透视、鼠标与触摸划水、按钮鱼眼与反光；`style.css` 管布局与光效；`portfolio.html` 管旧站加载顺序和弹窗。无构建步骤，路径相对仓库根，需兼容 Pages 子目录及离线文件。
- 内容映射、图标、素材或新增城市前读 [交互与美术](references/design.md)。用户请求网页动效时，再读取 [Motion.Lab 动效库](../motion-lab/SKILL.md)，结合本站现有效果与无障碍约定选用。当前落地条目：`canvas-snow` 风偏移、`fade-in-up` / `blur-in` 开场字幕、`flip-y` 缓动、`button-press` 手感（见 [桌面交互](references/desk.md)），以及 `hover-glow` / `click-shockwave` 的眼睛首次点亮（见 [新版设计记录](../yyq-signal-archive/references/design.md)）；只取技法与节奏，不取库里的紫色和彩色发光。保留原有可达性、地点与数据关系。不要把聊天附件、整份简历、临时路径或凭证放进公开仓库。
- 详情页搜索、放大、切换与返回需要实际操作验证，特别留意光标不动但滚动触发误选、移动端标签遮挡、淡出后旧内容回写和第三方资源失败。

## 同步维护规则

V1.8 的腾讯内容在共享 jobs[0]，同时检查旧站 #experience/1、联系我和新版的实习总结、身份档案。深夜工作室为默认首页，笔记本默认显示新版；显式指定 `?site=portfolio` 才显示旧站。使用 `scripts/studio-lines.cjs` 回归画布折叠恢复和跨层线束。切换新版只传当前栏目哈希；切站会重建 iframe，等同重新打开（0%），不可继承旧收集度，但同一 iframe 内返回入口再进入保留线索进度。跨站变更同步维护 yyq-signal-archive 并执行两套验证。

每次修改网站内容或交互后，都在本技能内同步本次修改和后续注意事项：更新 references/design.md 的现行约定，替换过期说明；涉及联动行为、离线资源或测试预期时，一并更新 scripts/ 并执行验证。将对应技能变更与网站同批交付。只读检查不需要写入。

## 验证与交付

从仓库根运行。可先执行 `node --check app.js` 等语法检查。脚本路径相对于本技能目录：

- `node .agents/skills/yyq-portfolio/scripts/desk.cjs` 验证桌面进入与返回、视差、高清失败时的低清原画、物件交互与屏幕唤醒、跨站数字入场与路由、画面与线索聚焦保留、键盘和减少动态。
- `node .agents/skills/yyq-portfolio/scripts/compact.cjs` 验证 B01-B 和 B02 的 11 种尺寸、屏幕四角、六处交互、触控平移以及离开屏幕后回溯档案的选中线索和旧站滚动位置。可设置 `YYQ_DESK_URL` 检查线上地址。
- `node .agents/skills/yyq-portfolio/scripts/check.cjs` 用 Playwright 检查三位数字与入场拦截、划水和全屏水波、按钮鱼眼、触屏滚动及点击、点阵及标记位移、各层信息与分隔线浮动、主图双向倾斜与回正、网页切换、点阵覆盖、音乐解码与切换、城市岗位标签、跨城镜头、缩放过程中的连线定位、快捷入口、菜单与滚动返回。需要可加载的 playwright 和 Chromium，必要时用 `YYQ_BROWSER` 指向本机浏览器。若依赖不可用，在浏览器手动做同等验证。改交互规则时同步更新测试的预期。
- 需要单文件时用 `node .agents/skills/yyq-portfolio/scripts/offline.cjs ../preview.html`，指定尚不存在的输出路径。再将生成的路径作为参数传给 check.cjs。离线版要断网可开、含图标、字体和全部 OGG 曲目、可看作品原页。脚本基于当前文件结构；改资源或标签后要更新打包逻辑。不要把产物、依赖或调试截图提交到网站。
- 发布前检查 `git diff --check` 和实际暂存的资源大小。本仓库默认多种格式使用 Git LFS；公开静态资源必须是实际文件，按需给具体路径加 .gitattributes 例外，验证暂存内容不是 LFS 指针。变更有依赖的脚本或 CSS 时一起更新入口查询版本以避免旧缓存混用。
- 只有当前任务包含发布授权时才推送。核对 origin 为 wsyyq/YYQPortfolioWebsite，确认 Pages 仍在 main 根目录；若分支分叉、需覆盖他人修改或权限不足就停止并说明，禁止强推。上线后从 https://wsyyq.github.io/YYQPortfolioWebsite/ 回读修改的资源，核对内容与状态码；部署延迟只做有限重查，未核实时说明情况。仅审阅或分析任务不要发布。
