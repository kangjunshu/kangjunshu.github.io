---
title: "Safari 里，开场只有两帧"
date: "2026-12-27T19:05:00+08:00"
permalink: safari-opening/
categories: ["Notes"]
tags: ["技术手记"]
excerpt: "同一段开场，Chrome 里六十帧，Safari 里只有两帧。读了四个提交，在 Safari 里各跑三遍，把数记下来。"
---

主页的开场在 Chrome 里一直很顺，在 Safari 里点开却像幻灯片。以前只当是苹果上慢一点，没量过。这次量了：什么都不动，开场每秒两帧，一帧 490 毫秒。改完是六十帧。

代码是 GPT 改的，一天里四个提交，脚本版本号从 coast66 走到 coast72。我做的是把这四次改动读明白，再在 Safari 里把改前改后各跑三遍，把数记下来。

## 半秒钟一帧

开场画在两块 Canvas 上。九层丝带，三段圆弧，每段十六道描边，上面再铺一片随光流动的字符。画布按设备像素比放大，桌面端上限 1.5 倍。1512×912 的窗口，画布是 2268×1368。

慢在画布的上下文上。这两块画布创建时带了一个选项。

```js
const webkitIntro=/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium|Android/.test(navigator.userAgent)
const openingContext={alpha:false,colorSpace:'srgb',colorType:'unorm8',willReadFrequently:webkitIntro}
```

willReadFrequently 的意思是，这块画布会被频繁读取。浏览器一听要频繁读，索性把 GPU 加速关了，全交给 CPU。读是快了，写就慢。开场这种每帧要重画几千个字符、几十道描边的场景，正好撞在最坏的那一侧。

有人专门写过一篇文章讲这个选项，说开了以后写入明显变慢，CPU 占用升高，交互发滞，用到滤镜时尤其明显。WebKit 自己对画布也有门槛，Bugzilla 上有一份 2022 年的报告，画布超过 3840×3840 就不再走 GPU 加速，帧率从 60 掉到 2 到 25；同一份报告里还写着，离屏画布画完再贴回屏幕，比直接在主画布上画慢得多。我们这块画布没到那个尺寸，但意思是一样的：WebKit 的 2D 画布不是不能画，是不适合每帧重画这么重的东西。

## 先削，再换，最后留住

先削。那层柔光本来就是糊的，降到最长边 576 像素画进离屏画布，再放大贴回，字和字符仍按原分辨率画。九层丝带原来是九次 beginPath，改成一次路径、九次描边。字符不再从图集里 drawImage，直接 fillText。屏外的、算出来透明度不到 0.046 的字符跳过。这一步只在 WebKit 上生效，Chrome 一行都不走。

再换。新建一块 WebGL2 离屏画布，一个着色器程序，一个顶点缓冲。每帧把丝带、圆弧和字符全写进一个 Float32Array，每个顶点九个 float，一次 bufferData 提交。原来在 Canvas 2D 里叠九次半透明描边的事，挪进片元着色器里算。

```glsl
float light=1.;
for(int i=1;i<=9;i++){
 float width=.0015+.008*float(i);
 light*=1.-strength*clamp(.5+(width-d)/edge,0.,1.);
}
opacity=1.-light;
```

九道线各自保留宽度，叠在一起的透光率用连乘算，和一笔一笔叠出来的结果一致。绘制分两趟，柔光先画进一块上限 900 像素的帧缓冲，放大回全尺寸，再按原分辨率画字符；手机上合成一趟。拿不到 webgl2、着色器链接失败、上下文丢失，都退回 Canvas 2D。

最后是留住这块画布。退场那一帧缓存成纹理，圆环放大、主页揭示和扫光都在同一块表面上完成，滚出首屏才释放。GPU 画布不透明，交接时会把退场的标题盖住，于是补了四行 CSS，用 :has(#silk + canvas) 守着，Chrome 没有这块画布，一行都不会命中。

```css
.home.intro-running:has(#silk + canvas) #opening{z-index:1}
.home.intro-running:has(#silk + canvas) .scene{background:transparent}
.home.intro-running:has(#silk + canvas) #breeze{visibility:hidden}
```

## 量了三遍

把仓库里改之前和现在两个快照各起一个本地只读服务，在 Safari 里各打开三遍。每遍十七秒，前六秒不动，第六、第八秒各发一次滚动手势推进两幕，之后进首屏。记每帧间隔和每帧 JS 回调耗时。Safari 27.4，窗口 1512×912，设备像素比 2。

| 阶段 | 改之前 | 现在 |
| --- | --- | --- |
| 开场静止 | 2.0–2.1 帧/秒 | 60 帧/秒 |
| 每帧 JS 耗时 | 约 490 毫秒 | 0.5–1.3 毫秒 |
| 两幕转场 | 13.8–15.5 帧/秒 | 59.8 帧/秒 |
| 转场最长单帧 | 543–549 毫秒 | 47–54 毫秒 |
| 首屏 | 23.4–25.8 帧/秒 | 59.8–60 帧/秒 |
| 第一次 rAF 回调 | 约 1.1 秒 | 0.19–0.25 秒 |

三遍的数几乎一样。GPU 画布三次都成功带进了首屏，没有触发回退。代价是显存，一张全屏纹理约 12 MB，退场缓存再加一张，合计二十多兆，滚出首屏就释放。着色器只编译一次，加载那三秒里最长的一帧是 23 毫秒，没造成卡顿。

没测的也说清楚。三步是一起测的，没分开量，说不清哪一步贡献了多少。iOS 上所有浏览器的内核都是 WebKit，那条 UA 判定会把 iPhone 上的 Chrome 也算进来。滚动手势是脚本合成的，不是真实触控板。Chrome 和 iOS 真机这次都没测。

改之前我查了一圈别人的记录。Construct 引擎的作者 Ashley Gullen 在 2023 年报过 Safari 里 canvas 帧间隔不规则，WebKit 今年 2 月回复说 Safari 26.2 之后已经流畅了。还有一份今年的报告，说把 2D 画布传给 WebGL 纹理在 Safari 里很慢，4K 画布只有 20 帧。我们的做法正好避开了这条路，丝带和字符不再经过 2D 画布。

参考：[《Slow HTML Canvas Performance? Understanding Chrome's willReadFrequently Attribute》](https://www.schiener.io/2024-08-02/canvas-willreadfrequently)、[WebKit Bugzilla 236173](https://bugs.webkit.org/show_bug.cgi?id=236173)、[WebKit Bugzilla 265038](https://bugs.webkit.org/show_bug.cgi?id=265038)、[WebKit Bugzilla 315417](https://bugs.webkit.org/show_bug.cgi?id=315417)。

改完那天，我把开场在 Safari 里又看了好几遍。以前得盯着它一帧一帧往前挪，现在和 Chrome 一样，一口气就过去了。

传奇太遥远，良夜已来临。
