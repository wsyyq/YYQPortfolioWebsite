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

指针移动只更新目标坐标，在绘制帧中按实际时间追随。下列函数的时间单位是毫秒。水面效果可沿最近数百毫秒的轨迹分段，按切线推动水体，沿法线抬起两侧反光，松手后随原有水流弯曲消退。点击单独触发波峰，传播半径覆盖视口最远角。

~~~js
function follow(current, target, dt, lag = 70) {
  return current + (target - current) * (1 - Math.exp(-Math.min(dt, 80) / lag))
}
function reach(x, y, width, height) {
  return Math.hypot(Math.max(x, width - x), Math.max(y, height - y))
}
~~~

- 背景、光丝、地图共用同一时间和屏幕坐标下的位移场。低分辨率网格配合双线性采样能减少逐像素计算。高光强度随坡度和朝向变化，避免亮线闭合成圈。
- 文字按可读段落成组移动，限制位移并保留字形与点击区域的相对位置。城市锚点和周围点阵共用位移，连线两端随锚点更新。缩放时用实时地图边界换算位置。
- 手写进度可使用 SVG 路径。用同一视框绘制十个数字，固定每位的间距，保留可读的文本值与按钮名称。对进度对应的速度逐帧积分，以免切换数字时位置跳变。
- 页面隐藏时暂停绘制。开启减少动态效果时直接呈现静态终态，仍保留用户确认。操作不应依赖动画结束事件。

## 水面上的控件与触摸

- 在按钮上沿宽度采样下方水面的斜率、划痕和波峰。将反光限制在轮廓内，保持标签对比度。局部鱼眼适合应用在背景伪元素，文字和图标分层轻微缩放，避免栅格位移撕裂笔画。点击范围保持稳定。
- 移动端可在空闲时用一次短扫展示交互。用户介入立即停止演示。单指划动用被动触摸监听器追踪，多指缩放和取消时清除跟随状态。避免同一次触摸被指针和触摸两套事件重复处理。区分自然滚动和确认点击。
- 触摸结束时仅沿释放方向短暂滑行。根据最后移动时间丢弃过期速度，避免长按后突然滑动。开启减少动态效果时保留按钮选中状态和焦点反馈。

## 验收

验证鼠标快速折返和停止、边角点击、触摸滚动、键盘确认、后台恢复及窗口缩放。检查高光经过正文时的对比度，确保低帧率或关闭动画后仍能完成操作。
