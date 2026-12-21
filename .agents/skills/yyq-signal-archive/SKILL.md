---
name: yyq-signal-archive
description: 维护杨远秋的个人网站《回溯档案》（SignalArchive）。用户提出修改眼睛入口、线索场、黑白线束、连续隧穿时间线、个人履历、作品图、音乐、解锁奖励或离线交付时使用；不用于旧地图站。
---

# 回溯档案

进度只在当前一轮有效。每次打开、刷新、从旧站切入或从眼睛入口重新开始均为 0%；同一轮内归档、查看奖励和返回线索场须保留进度。禁止从存储或网址恢复收集度。测试要模拟已有满进度的访客。

以本技能上三级目录为仓库根，新版源码在 archive/，共用根目录 content.js、art/ 和 fonts/。先读 references/design.md，检查 index.html、style.css、field.js、archive.js、sound.js、content.js 和用户的本地改动。左上「切换旧网站」通往前一站点，使用固定网址并只传递路由哈希。不要套用城市、FF 菜单或地图缩放规则。只在新版目录修改，除非明确授权，不提交、推送或发布。

1. 修改履历时先核对用户提供的资料。改 content.js，并同步 archive.js 中的短标签、问题、时间排序、关联作品和最终档案；避免错位引用。素材只用获准的本地文件。仅将可信静态文本写入 HTML，外来数据用 textContent。
2. 修改美术或动作时依据设计记录中的坐标和分层，自绘网膜与虹膜。只用黑白线流串联信息、控件和转场；不要恢复实体卡、镜面碎片或锁定整数站点。音效与音乐独立合成。跨页面切换复用一套纵深参数。不要把静态参考截图直接铺作背景。
3. 使用经典脚本、相对路径、零运行时依赖，双击 archive/index.html 验证。开发机有 Playwright 和 Edge 时从站点根运行 node .agents/skills/yyq-signal-archive/scripts/check.cjs；可用 EDGE_PATH 指定浏览器，PREVIEW 指定已存在的截图目录。测试用临时浏览器上下文，勿清理用户存档。
4. 跨站修改时也运行 node .agents/skills/yyq-portfolio/scripts/check.cjs，检查返回原路由与入口不重播。不要提交独立版产物。
5. 每轮修改后同步维护本技能与设计记录中的实际行为、风险和新增验证。反馈本地入口、已验证范围和遗留限制。
