---
title: "Safari 里，开场只有两帧"
date: "2026-12-27T19:05:00+08:00"
permalink: safari-opening/
categories: ["Notes"]
tags: ["技术手记"]
excerpt: "同一段开场，Chrome 里六十帧，Safari 里只有两帧。读了四个提交，在 Safari 里各跑三遍，把数记下来。"
---

主页的开场在 Chrome 里一直很顺，在 Safari 里点开却像幻灯片。以前只当是苹果上慢一点，没量过。这次量了：什么都不动，开场每秒两帧，一帧 490 毫秒。改完是六十帧。

代码是 GPT 改的，一天里四个提交，脚本版本号从 coast66 走到 coast72。四个提交改的是同一件事：把开场每帧的重绘从 Canvas 2D 挪到 WebGL2，再把画布留住。

先说人话。开场这一屏，一秒钟要重画六十次，每次画的是九层飘动的丝带、几段圆弧和一片随光流动的字。Chrome 有显卡帮着画，所以快；Safari 这边不知道哪根筋不对，把显卡的忙帮到一半就撤了，剩下的全交给处理器自己算。处理器算别的东西还行，一秒钟画六十次这么重的东西就垮了，于是变成一秒两帧。

改法也不复杂。既然它不肯好好用显卡，那就换一个肯用的画法。同一幅画原来是一笔一笔叠出来的，现在改成先把线条的位置算好，一次全交给显卡，让显卡自己叠。字也不再一张一张往画面上贴，直接让它写出来。

## 为什么只有两帧

开场画在两块画布上。九层丝带，三段圆弧，每段十六道描边，上面再铺一片随光流动的字符。画布按屏幕的像素密度放大，桌面端上限 1.5 倍。1512×912 的窗口，画布实际是 2268×1368。

慢在画布的一个设置上。这两块画布创建时带了一个选项。

```js
const webkitIntro=/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium|Android/.test(navigator.userAgent)
const openingContext={alpha:false,colorSpace:'srgb',colorType:'unorm8',willReadFrequently:webkitIntro}
```

willReadFrequently 的意思是，这块画布我要经常读。浏览器一听你要经常读，索性把显卡加速关了，全交给处理器。读是快了，画就慢了。开场这种每帧要重画几千个字符、几十道描边的场景，正好撞在最坏的那一侧。

有人专门写过一篇文章讲这个选项，说开了以后写入明显变慢，处理器占用升高，交互发滞，用到滤镜时尤其明显。Safari 的内核 WebKit 对画布也有门槛，Bugzilla 上有一份 2022 年的报告，画布超过 3840×3840 就不再走显卡加速，帧率从 60 掉到 2 到 25；同一份报告里还写着，在旁边的画布上画完再贴回屏幕，比直接画在主画布上慢得多。我们这块画布没到那个尺寸，但意思是一样的：Safari 的 2D 画布不是不能画，是不适合每帧重画这么重的东西。

## 改了什么

先削。那层柔光本来就是糊的，那就画小一点，最长边压到 576 像素，再放大贴回去，字和线条还按原来的清晰度画。九层丝带原来是九次重新起笔，现在改成一次起笔、九次描边。字符不再从预先画好的图集里一张张贴，直接让浏览器把字写出来。屏幕外的、算出来透明度不到 0.046 的字符直接跳过不画。这一步只在 Safari 上生效，Chrome 一行都不走。

再换。新建一块 WebGL2 画布，这块画布是显卡直接管的，再配一小段着色器程序和一个装数据的缓冲。每帧把丝带、圆弧和字符的位置全写进一个数组，每个点九个数字，一次交给显卡。原来在 2D 画布里叠九次半透明描边的事，挪进那段着色器里算。

```glsl
float light=1.;
for(int i=1;i<=9;i++){
 float width=.0015+.008*float(i);
 light*=1.-strength*clamp(.5+(width-d)/edge,0.,1.);
}
opacity=1.-light;
```

九道线各自保留宽度，叠在一起的透光率用连乘算，和一笔一笔叠出来的结果一致。绘制分两趟，柔光先画进一块上限 900 像素的小画面，放大回全尺寸，再按原分辨率画字符；手机上合成一趟。拿不到 WebGL2、着色器编译失败、显卡中途掉线，都退回原来那套 2D 画法。

最后是留住这块画布。退场那一帧存成一张图，圆环放大、主页揭示和扫光都在同一张图上完成，滚出首屏才放掉。显卡画布不透明，交接时会把退场的标题盖住，于是补了四行 CSS，用 :has(#silk + canvas) 守着，意思是只有当丝带后面紧跟着一块画布时才生效；Chrome 没有这块画布，一行都不会命中。

```css
.home.intro-running:has(#silk + canvas) #opening{z-index:1}
.home.intro-running:has(#silk + canvas) .scene{background:transparent}
.home.intro-running:has(#silk + canvas) #breeze{visibility:hidden}
```

## 实测数据

把仓库里改之前和现在两个版本各起一个本地只读服务，在 Safari 里各打开三遍。每遍十七秒，前六秒不动，第六、第八秒各发一次滚动手势推进两幕，之后进首屏。记每帧的间隔和每帧脚本的耗时。Safari 27.4，窗口 1512×912，屏幕像素密度 2。

| 阶段 | 改之前 | 现在 |
| --- | --- | --- |
| 开场静止 | 2.0–2.1 帧/秒 | 60 帧/秒 |
| 每帧脚本耗时 | 约 490 毫秒 | 0.5–1.3 毫秒 |
| 两幕转场 | 13.8–15.5 帧/秒 | 59.8 帧/秒 |
| 转场最长一帧 | 543–549 毫秒 | 47–54 毫秒 |
| 首屏 | 23.4–25.8 帧/秒 | 59.8–60 帧/秒 |
| 第一帧出现的时间 | 约 1.1 秒 | 0.19–0.25 秒 |

三遍的数几乎一样。显卡画布三次都成功带进了首屏，没有触发回退。代价是显存，一张全屏的图约 12 MB，退场那张再加一张，合计二十多兆，滚出首屏就释放。着色器只编译一次，加载那三秒里最长的一帧是 23 毫秒，没造成卡顿。

没测的也说清楚。三步是一起测的，没分开量，说不清哪一步贡献了多少。iOS 上所有浏览器的内核都是 WebKit，那行按浏览器标识认 Safari 的判断，会把 iPhone 上的 Chrome 也算进来。滚动手势是脚本合成的，不是真实触控板。Chrome 和 iOS 真机这次都没测。

改之前我查了一圈别人的记录。Construct 引擎的作者 Ashley Gullen 在 2023 年报过 Safari 里画布帧间隔不规则，WebKit 今年 2 月回复说 Safari 26.2 之后已经流畅了。还有一份今年的报告，说把 2D 画布的内容传给 WebGL 当贴图在 Safari 里很慢，4K 画布只有 20 帧。我们的做法正好避开了这条路，丝带和字符不再经过 2D 画布。

参考：[《Slow HTML Canvas Performance? Understanding Chrome's willReadFrequently Attribute》](https://www.schiener.io/2024-08-02/canvas-willreadfrequently)、[WebKit Bugzilla 236173](https://bugs.webkit.org/show_bug.cgi?id=236173)、[WebKit Bugzilla 265038](https://bugs.webkit.org/show_bug.cgi?id=265038)、[WebKit Bugzilla 315417](https://bugs.webkit.org/show_bug.cgi?id=315417)。

改完之后再打开 Safari，开场和 Chrome 一样，一口气就过去了。

传奇太遥远，良夜已来临。
