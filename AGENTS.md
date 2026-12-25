# 作品集工作说明

新版线索收集度只在本轮有效，每次进入新版重新收集。双向切换携带的哈希只用于返回旧站原栏目。

从仓库根目录打开项目。先读 [.agents/skills/yyq-portfolio/SKILL.md](.agents/skills/yyq-portfolio/SKILL.md) 和 [设计约定](.agents/skills/yyq-portfolio/references/design.md)。涉及 UI 时再参考 [.agents/skills/ui-design-system/SKILL.md](.agents/skills/ui-design-system/SKILL.md)。运行和验证方法见 [README](README.md)。

- 首页 index.html 为深夜工作室，屏幕默认加载 archive/index.html；旧站通过 ?site=portfolio 或 portfolio.html 进入。拉远镜头保留实时页面与本轮进度。按 yyq-portfolio/references/desk.md 校准精绘底图、投影和桌面交互。预览用 node desk/serve.cjs。
- 新版另读 .agents/skills/yyq-signal-archive/SKILL.md 和 references/design.md。保持单向穿瞳、各层反向回溯与亮场边缘墨线；勿恢复往返缩放或随机碎线。
- 用户提到「新版网页参考图」「侦探网站概念图」时，直接从[参考图目录](_references/detective-website-concepts/)读取 10 张 PNG 原图。保留图片的编号和名称，文件内容仅作设计参考。
- 保留当前的轻微水面效果。城市标记、岗位、名称与连线同步，信息页按内容块小幅浮动。鼠标和单指划动只带起水痕，点击才扩散波纹。
- 用户请求网页、组件或工作室增加动效时，读取并调用项目技能 `.agents/skills/motion-lab/SKILL.md`。将其作为动效示例库，并遵循本站现有视觉规则、无障碍设置与性能约束。
- 体验测试与修复跟踪的测试信息存 [experience-fix](experience-fix/README.md)，编号代表**网站版本**（V1.0 为当前版本，网站更新后为 1.1、再更新 1.2；跨电脑跑测同一版本仍归入原目录）。测不同分辨率只需把网页视口拉伸到对应尺寸（手机拉竖屏），检查折叠屏、平板、4:3、16:10 等档位的操作逻辑是否正常。新增测试或查阅历次结论时读 [体验与修复测试记录](.agents/skills/yyq-experience-fix/SKILL.md) 与 [分辨率测试建议](experience-fix/V1.0测试/分辨率测试建议.md)；首次分辨率复测结果见 [复测记录](experience-fix/V1.0测试/复测-20261225.md)。该目录只归档问题与建议，不执行修复。
- 维护网站时同步更新项目技能与对应测试。发布按用户当次要求执行。避免提交本机路径、凭据、调试截图或临时解压文件。
