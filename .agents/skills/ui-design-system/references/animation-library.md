# 界面动效参考

这份仓库补充文档提供可独立复用的片段。本站的具体交互约定见[作品集设计说明](../../yyq-portfolio/references/design.md)。

## 分层入场

先显示标题，再显示导航和内容。限制总延迟，避免长列表逐行等待。将动画应用到独立的容器，保留子元素的悬停和定位变换。重复切换前取消上一次入场。

~~~js
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const arrivals = new WeakMap()
function reveal(layers, direction = 1) {
  layers.forEach((node, i) => {
    arrivals.get(node)?.cancel()
    if (reduced.matches || !node.animate) return
    const animation = node.animate([
      { opacity: 0, transform: 'translateY(' + 18 * direction + 'px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], {
      duration: 460, delay: Math.min(i, 3) * 55,
      easing: 'cubic-bezier(.18,.75,.24,1)', fill: 'backwards'
    })
    arrivals.set(node, animation)
  })
}
~~~

离场副本要设为 inert，移除重复的 id，禁用指针事件。Canvas 深拷贝后需要单独绘制原帧。快速折返时清理旧副本和待执行的回调，保持焦点在当前页。

## 惯性与水面

指针移动只更新目标坐标，在绘制帧中按实际时间追随。下列函数的时间单位是毫秒。用最近数百毫秒的轨迹画渐细的曲线，停止时淡出。点击单独触发波峰，传播半径覆盖视口最远角。

~~~js
function follow(current, target, dt, lag = 70) {
  return current + (target - current) * (1 - Math.exp(-Math.min(dt, 80) / lag))
}
function reach(x, y, width, height) {
  return Math.hypot(Math.max(x, width - x), Math.max(y, height - y))
}
~~~

- 背景、光丝、地图共用同一时间和屏幕坐标下的位移场。低分辨率网格配合双线性采样能减少逐像素计算。高光强度随坡度和朝向变化，避免亮线闭合成圈。
- 保持正文、标签和点击区域稳定。城市锚点附近的位移平滑衰减，缩放时用实时地图边界换算位置。
- 手写进度可使用 SVG 路径。用同一视框绘制十个数字，固定每位的间距，保留可读的文本值与按钮名称。对进度对应的速度逐帧积分，以免切换数字时位置跳变。
- 页面隐藏时暂停绘制。开启减少动态效果时直接呈现静态终态，仍保留用户确认。操作不应依赖动画结束事件。

## 验收

验证鼠标快速折返和停止、边角点击、触摸滚动、键盘确认、后台恢复及窗口缩放。检查高光经过正文时的对比度，确保低帧率或关闭动画后仍能完成操作。
