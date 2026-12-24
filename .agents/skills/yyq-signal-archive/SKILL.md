---
name: yyq-signal-archive
agent_created: true
description: 维护杨远秋的个人网站《回溯档案》（SignalArchive）。用户提出修改眼睛入口、线索场、黑白线束、连续隧穿时间线、个人履历、作品图、音乐、解锁奖励或离线交付时使用；不用于旧地图站。
---

# 回溯档案

维护 V4 时，先读 [美术与交互记录](references/design.md)。默认从深夜工作室进入新版。保持眼睛左侧「Zachary」和右侧「GameDesigner」的 Bodoni Moda Italic 标题、YYQ 虹膜标志、字形拆线与乱码、单向穿瞳、各层可逆隧穿和亮场两侧的连续墨线。由 `archive.js` 驱动层级与播放时钟，`field.js` 负责绘制，`signal.css` 在 `style.css` 后覆盖视觉样式。不要把进退都实现为往返缩放。

修改镜头后运行本目录 `scripts/studio-depth.cjs`（穿瞳、亮度、详情、归档与奖励）和 `scripts/studio-passage.cjs`（标志、时钟、暂停及回溯）。按设计记录一并执行基础流程和嵌入测试。

收尾：回溯全程加速。首次集齐六条后，六组字形化线汇入顶部「线索」，放大模糊为「查看个人总结」后自动展开。返回保留进度，点击高亮的「线索」直接重看。验收要覆盖两条入口和减少动态模式。

V1.8：对照腾讯 AI NPC、进攻型 AI 策划案和两项 COD23 拆解。入口标题也能点击；验证「待揭示」字形拆线与重组、隧穿增亮、亮底墨线及逆向归档，细则见设计记录。

进度只在当前一轮有效。每次打开、刷新、从旧站切入或从眼睛入口重新开始均为 0%；同一轮内归档、查看奖励和返回线索场须保留进度。禁止从存储或网址恢复收集度。测试要模拟已有满进度的访客。

以本技能上三级目录为仓库根，新版源码在 archive/，共用根目录 content.js、art/ 和 fonts/。先读 references/design.md，检查 index.html、style.css、signal.css、field.js、archive.js、sound.js、content.js 和用户的本地改动。左上「切换旧网站」通往 portfolio.html，使用固定目标并只传递路由哈希。若嵌入桌面，宿主负责切站。右下「返回桌面」只拉远镜头，保留本轮的页面和线索，不等同于重新开局。不要套用城市、FF 菜单或地图缩放规则。只在新版目录修改，除非明确授权，不提交、推送或发布。

1. 修改履历时先核对用户提供的资料。改 content.js，并同步 archive.js 中的短标签、问题、时间排序、关联作品和最终档案；避免错位引用。素材只用获准的本地文件。仅将可信静态文本写入 HTML，外来数据用 textContent。
2. 修改美术或动作时依据设计记录中的坐标和分层，自绘网膜与虹膜。只用黑白线流串联信息、控件和转场；不要恢复实体卡、镜面碎片或锁定整数站点。音效与音乐独立合成。跨页面切换复用一套纵深参数。不要把静态参考截图直接铺作背景。
3. 使用经典脚本、相对路径、零运行时依赖，双击 archive/index.html 验证。开发机有 Playwright 和 Edge 时从站点根运行 node .agents/skills/yyq-signal-archive/scripts/check.cjs；可用 EDGE_PATH 指定浏览器，PREVIEW 指定已存在的截图目录。测试用临时浏览器上下文，勿清理用户存档。
4. 跨站修改时也运行 node .agents/skills/yyq-portfolio/scripts/check.cjs，检查切至旧站播放数字入口后恢复原路由，拉远后重新靠近同一 iframe 不重播。不要提交独立版产物。
5. 每轮修改后同步维护本技能与设计记录中的实际行为、风险和新增验证。反馈本地入口、已验证范围和遗留限制。
