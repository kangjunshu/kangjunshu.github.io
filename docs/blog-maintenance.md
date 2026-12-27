# 裕野博客维护手册

适用于 `kangjunshu/kangjunshu.github.io`。最近一次核对是 2026 年 12 月 25 日。下面的路径都相对于各自分支根目录。

## 一、先看发布边界

| 位置 | 作用 | 最容易踩的坑 |
| --- | --- | --- |
| main | 线上静态文件、作品、Vercel 接口 | 覆盖根目录会把个人主页、API 或验证文件删掉 |
| hexo-stellar-2-source 下的 hexo-blog | Hexo 8、Stellar 2、文章源稿、构建后处理 | 旧模板生成的首页仍叫 index.html，不能直接铺到 main |
| `hexo-blog/public/` | Hexo 中间输出 | 少了 finish.py 注入的评论等定制内容 |
| `hexo-blog/dist/` | 后处理结果，供选取文件 | 构建脚本会合并旧文件，输出不等于线上完整快照 |

检查时，源码分支的 `source/_posts/homepage-update.md` 仍为早期短稿，线上版本有四组截图和改版说明。还发现 main 上的 `/paper/` 在该分支没有同名的 `source/_posts/paper.md`。做整站构建前先逐篇对照线上路径与正文，补齐缺稿。不能用旧输出把线上新文章、导航、评论配置或新图片覆盖掉。

### 并排查看两份代码

在干净的 main 工作区运行。下例会新建一个单独的工作目录，已存在时改用空路径。

```sh
git fetch origin main hexo-stellar-2-source
git status --short --branch
git log -1 --oneline origin/main
git log -1 --oneline origin/hexo-stellar-2-source
git worktree add --detach ../yuye-source origin/hexo-stellar-2-source
git diff origin/hexo-stellar-2-source origin/main -- guestbook.js dial.js extras.css
```

要提交源稿时在新工作树创建任务分支，避免把修改留在分离的 HEAD。源码目录推荐 Node 22 和 Python 3。只在新建的源码工作树中运行以下命令，构建脚本包含 Hexo 清理步骤。

```sh
(cd ../yuye-source/hexo-blog && bash build.sh)
python3 tools/check_blog.py ../yuye-source/hexo-blog/dist
git diff --no-index -- homepage-update/index.html ../yuye-source/hexo-blog/dist/homepage-update/index.html
```

`git diff --no-index` 发现差异会返回 1。阅读差异后再决定取哪几段。不要用 `rsync --delete`、清空 main 或整目录覆盖。主域名的 HTTPS 跳转和微信验证例外由 `vercel.json` 管理，保持文件与根目录验证资源配套。

## 二、写一篇文章

1. 先选稳定路径，查重，并查看相邻文章。中文旧路径、目录路径和 .html 路径都在使用。改标题一般不需要改地址。
2. 在源码工程 `hexo-blog/source/_posts/` 新建 Markdown。站点配置使用上海时区。下面只示范字段，标题、时间、路径和摘要换成真实内容。

```yaml
---
title: "文章标题"
date: "2026-12-25T09:00:00+08:00"
permalink: example-post/
categories: ["Notes"]
tags: ["随笔"]
excerpt: "一句可以单独读懂的摘要。"
---
```

3. 图片按路径放入站内静态资源目录。比如文章引用 `/example-post/detail.webp`，确认发布目录有 `example-post/detail.webp`。带宽高和简短 alt。不要用仅本机可访问的路径、临时下载链接或过期图床。保留原图已有署名。
4. 先在源码目录构建。比对相同类型的线上成品，例如 `paper/index.html`。确认实际文章标题、摘要、时间、canonical、社交元数据、正文、目录链接、评论、标签、分享和站点脚本均齐全。
5. 如果直接修发布版 HTML，只动目标片段。同步记录源码与线上差异。不能用一次跨标签的大范围替换吞掉正文外面的区块。
6. 检查下面的联动清单。新发文章和仅修样式的改动范围不同，没变的文件不用提交。

| 发布位置 | 检查内容 |
| --- | --- |
| `blog/index.html` 及分页 | 最新文章排序、标题、摘要、封面和跳转。生成的博客首页需映射至这里 |
| `categories/`、`tags/`、`archives/` | 分类标签页、年/月归档、数量与分页，按实际变动同步 |
| `search.json` | 一篇文章一个规范路径。更新正文摘要、标签、分类与 anchors，标题 id 和偏移量与新的纯文本一致 |
| `index.html`、`selected.html`、`projects.html`、`writing.html` | 个人站四页共用 `yuye.css?v=coast18`、`yuye.js?v=coast18`、全屏菜单 `#links` 与站内搜索 `#data`。改栏目、短片、项目或文章入口时需同步四页 `#data` |
| `about/index.html` | 个人自序与公共留言板 `#comments`。改文案时同步 `<meta name="description">`、`og:description`、JSON-LD、`article:modified_time`、`更新于` 及 `search.json` 对应条目 |
| 博客共用资源引用 | 改 `extras.css` 或 `dial.js` 后，同步全部 49 个引用页面中的查询版本号（当前为 `v=2512e`） |
| 文章正文 | 比较直接访问和站内跳转。面包屑“主页”“文章”回 `/blog/`，目录锚点必须能定位 |

根目录的 `/galgame.html`、`/sea.html`、`/rail.html`、`/eaves.html` 有历史路径映射。保留对旧链接的兼容。站点根路径和博客首页都能让读者进入文章，测试时两条路线都要走。

## 三、评论和留言板

`/about/#comments` 是公共留言板。每篇文章另外按路径分区。评论数据保存在 PostgreSQL 的 `yuye_messages`，浏览器里看到的昵称记忆或偏好设置不是留言存储。

### 页面如何接上服务

1. `hexo-blog/finish.py` 处理正文页，在正文结束和标签之间加入下面的结构。手工发页也要检查这一段。若主题已输出，避免重复注入。
2. 浏览器先加载站内 Waline 客户端，再由 `/guestbook.js` 初始化。它设置免登录、昵称、字数和页面路径。评论区应沿用博客主题变量。
3. 客户端的 serverURL 是 `https://www.ggpqq.cn/api`，实际评论请求为 `/api/comment`。Vercel 执行 `api/comment.js`，使用根目录的 pg 依赖和服务端的 `DATABASE_URL` 或 `POSTGRES_URL`。GitHub Pages 只托管静态文件。不要向前端传数据库配置。

```html
<div id="comments" class="related-wrap">
  <h3>快来参与讨论吧</h3>
  <div class="cmt-body waline"><div id="waline_container"></div></div>
</div>
<link rel="stylesheet" href="/waline.css">
<script defer src="/waline.js"></script>
<script defer src="/guestbook.js"></script>
```

### 先判断故障发生在哪一层

| 症状 | 先检查 | 处理方向 |
| --- | --- | --- |
| 只看见“参与讨论”，点了没反应 | 查看页面源码中的 `id="comments"` 和 `id="waline_container"` | 链接不是容器。参照修复提交 `21f85b4`，检查是否跳过了后处理 |
| 有标题但没有输入框 | Network 中 CSS 和两份 JS 的状态、类型、顺序及控制台 | 排除 404 返回 HTML、旧缓存、重复初始化以及客户端先后次序错误 |
| 手机和电脑记录不同 | 对比请求的主机、GET 的 path 和 POST 的 url | 两端必须指向同一服务和同一路径。不要直接改旧路径，否则旧评论看起来会消失 |
| 请求返回 403 | 核对 Origin、预检和服务端白名单 | 目前允许 kangjs.cc、www.ggpqq.cn、ggpqq.cn、kangjunshu.github.io 的 HTTPS 来源。不要为本地测试开放任意来源 |
| 400 或 429 | 查看接口返回的提示 | 纯文字，昵称最多 30 字，正文最多 1000 字，禁止链接，连续提交间隔 20 秒 |
| 503 | 核对 Vercel 环境变量是否存在、连接池和数据库可用性 | 仅记录脱敏错误和状态码，不打印连接串，不重置留言表 |

路径示例：`/homepage-update/index.html` 应归入 `/homepage-update/`。`/about/` 是独立留言区。切换域名不会自动合并不同的路径。不要为了排错往公开站点写入虚假留言。

### 只读联调

```sh
curl -fsS -D - -o /dev/null \
  -H 'Origin: https://kangjs.cc' \
  'https://www.ggpqq.cn/api/comment?path=%2Fhomepage-update%2F&page=1&pageSize=5'
```

期望 HTTP 200，允许来源与请求一致。浏览器里还要确认响应为 JSON、errno 为 0，允许记录为空。GET 成功只说明可读。需要测试提交时优先使用隔离测试环境，明确区分模拟写入与线上真实发布。

### 同步近作

每次发文、撤稿、改标题、改日期或换文章地址，都要在同一次发布中同步两处近作。使用 main 的最终静态文件。不要用 Hexo 的首页覆盖个人主页。

1. 先准备正文并更新 `blog/index.html` 的文章列表。以实际文章卡片为准，轮播、置顶文案和年表不参与排序。普通卡片取标题和发布时间，图片卡片缺少时间时读正文页的 `article:published_time`。
2. 默认归为「随笔」。技术与制作手记、研究文章按完整站内路径加入 `tools/sync_writing.py` 的 `SECTIONS`，保留末尾斜杠或 .html。改地址时一并清理旧路径和旧搜索项。
3. 在 main 根目录依次运行以下命令。第一条生成静态列表，后两条只检查。网页不会在访客打开时额外请求博客。

```sh
python3 tools/sync_writing.py
python3 tools/check_blog.py
git diff --check
```

4. 按北京时间倒序，首页 `index.html#journal` 显示前四篇。菜单「近作」进入 `writing.html`，收录博客列表里 2026 年起的文章。旧文保留在博客。两页搜索与独立页的分类计数一起生成。如果以后博客分页，需要先扩展脚本读取后续页，检查往期文章是否齐全。
5. 对照 `git diff`，确认最新标题可点、分类数字对应可见篇数、手机长标题换行正常。将两页和博客改动一同提交。只核对近作可运行 `python3 tools/sync_writing.py --check`，未同步时退出码非零。若提示结构变化，先核对主题生成的卡片与正文日期，不要清空列表。

## 四、发布前后验收

- 在 main 根目录运行 `python3 tools/check_blog.py`。它只读 HTML，对正文页、讨论锚点或已有评论容器的页面检查五个挂载项和脚本先后。不能检测前端运行时错误、数据库可写性或整篇文章丢失。
- 用手机宽度和桌面宽度分别检查。正文底部有且只有一个输入框和提交入口。通过右栏“参与讨论”和直接打开带 `#comments` 的地址，都能到评论区。检查浅色和深色的输入框、占位文字和发送按钮。
- 在主页走一次开场、抽屉、页尾转场，进入博客后点开文章、返回，再直接从 `/blog/` 打开。确认没有透明遮挡、侧栏误开或跳回个人首页。
- 检查 `git diff --stat`、`git diff --check` 和暂存文件列表。只增量提交目标文件，记录发布前后的提交号。若有并行改动，重新对照最新版本。
- 发布后检查 [主站](https://kangjs.cc/blog/)、[备用域名](https://www.ggpqq.cn/blog/) 和 [GitHub Pages](https://kangjunshu.github.io/blog/)。先检查真实 URL，再带新查询参数对照资源内容，区分缓存和部署问题。共享脚本更新后核对引用版本。
- 回滚时，只撤销对应改动。独立提交可在干净工作树中用 `git revert <提交号>`。混合提交先比较差异，再逐段恢复。不要靠回滚整站来修单篇文章，也不要联动删除评论数据。

每次交接留下目标页面、变更文件、来源分支、线上提交、已完成的测试和仍有差异的地方。注明是否真的测试了写入和真机，方便下一位按证据继续。

## 五、2026-12-25 改版记录与现状说明

以下变动均在 `main` 本地维护（尚未回写 `hexo-stellar-2-source`，整站构建前须先对照避免覆盖）：

### 5.1 个人站（`yuye.css?v=coast17`、`yuye.js?v=coast17`）

| 模块 | 当前实现 | 后续维护要点 |
| --- | --- | --- |
| 顶栏渐进毛玻璃 | 对照 `hhan.me` 的紧凑 2 层递增 `backdrop-filter`（`2px` + `20px` + 极淡 `18% → 0%` 底色，总高约 `82px` / 手机 `68px`），且在 `yuye.js` 中延迟至滑过 `#hero` 约 65% 后再启用 | 英雄区首屏保持完全干净；勿再拉高或加大不透明度遮住毛玻璃折射 |
| 卡片底色与等高 | 统一使用 `--surface: color-mix(in srgb, var(--soft) 62%, var(--paper))` 覆盖抽屉、近作、联系、writing 卡片；桌面 `.files:not(.expanded)` `stretch` + `.sum-preview { min-height: 44px }` 保证 `求学` 与 `工具` 等高 | 改动底色时只调整 `--surface`，确保全站各区一致 |
| 单色校徽 | 四枚校徽原图保持不变，通过 CSS `grayscale(1)`（深色模式下 `brightness(1.18)`）统一为克制单色 | 勿覆盖原始透明底 `.webp` 文件 |
| 字体统一 | `--cjk` 使用完整多字重系统中文无衬线（`PingFang SC` / `Hiragino Sans GB` / `Noto Sans SC` / `Microsoft YaHei`），弃用仅含 447 字的 `river.woff` 子集；`Tall` 仅保留给 `YUYE` 英文标识 | 避免新加汉字回退到不同字重字体导致粗细混杂；标题使用真实字重 `500`，去掉 `-webkit-text-stroke` |
| 小传与校徽 | 新版两句文案；`求学` / `工具` 抽屉收起时默认显示单行预览（`.has-preview`） | 四枚透明底圆形校徽：`beiyi.webp`、`sangao.webp`、`shizhong.webp`、`yixiao.webp`（均位于根目录） |
| 工具徽章 | 17 项单色 `currentColor` 线性 SVG 胶囊（参考 `hhan.me`，含 Adobe 系列、Final Cut Pro、达芬奇、可画、剪映、反重力、Codex、豆包、Muse、WorkBuddy、DeepSeek Harness） | 无需维护双套彩图；新增工具时保持 `14px` 描边图标与 `white-space: nowrap` |
| 分类抽屉图标 | 6 只抽屉各用独立线性图标（`.cat-icon`） | 展开时只旋转 `.down` 下拉箭头，禁止旋转 `.cat-icon` 或工具图标 |
| 短片全宽轮播 | `#film` 下 `.reel-stage`（借鉴 `davidguba.com` 中心放大透镜曲线，纯 JS + RAF 无限循环） | 兼容竖向滚动、横滑触控板、拖拽惯性、按钮切换与 `prefers-reduced-motion`；不新增 `<canvas>` |
| 紧凑影像抽屉 | `#print` 改为 `84×56`（手机 `72×48`）缩略图单行列表，收纳《向海而生》《放学以后》《檐下有山海》 | 覆盖旧 `#print img` / `#print a` 需保持 `#portfolio #print .media-row` 选择器优先级 |
| 联系区 `#contact` | 近作之下、页尾之上；2×2 卡片（手机单列），统一圆底单色图标 | GitHub `@kangjunshu`、`mailto:aqua-seven@foxmail.com`、QQ 链接、抖音主页 |
| 二级目录页 | 新增 `selected.html`（`全部 9` / `短片 6` / `摄影 3`）与 `writing.html`（数量由同步脚本生成），与 `projects.html` 同规范 | 个人站主页 `选集` / `项目` / `近作` 标题右上角均带斜箭头跳转对应二级页；四页 `#links` 与 `#data` 保持同步 |

**短片作品集（6 部，均已上线至本地，封面 `media/film-01~06.webp`，1280px 16:9，单张 43–139 KB）**：
1. 《在场》— 北海艺术设计学院 · 第27个中国记者节短片（`03:40`）· `https://www.douyin.com/video/7704967754818647801`
2. 《循光》— 驻马店市第三高级中学 · 2026 校园宣传短片（`05:53`）· `https://www.douyin.com/video/7643778874521931043`
3. 《求索》— 驻马店市第三高级中学 · 2025 校园宣传短片（`04:55`）· `https://www.douyin.com/video/7507226054604360995`
4. 《循光而来，如约相见》第 1 期 — 驻马店市第三高级中学 · 新生注册报到记录（`01:42`）· `https://www.douyin.com/video/7666091699336236338`
5. 《循光而来，如约相见》第 2 期 — 驻马店市第三高级中学 · 新生入班报道纪实（`01:15`）· `https://www.douyin.com/video/7677157239023891131`
6. 《循光而来，如约相见》第 3 期 — 星川Yori · 北海艺术设计学院航拍篇（`01:13`）· `https://www.douyin.com/video/7681310667651898033`

### 5.2 博客侧栏与自序页（`extras.css?v=2512d`、`dial.js?v=2512d`）

- **左侧 `欢迎`**（仅 `blog/index.html`）：精简为两段，保留 `<div class="dial">` 电台滑块与 `/galgame.html` 链接。
- **右侧 `海边来信`（`.coastnote`）**：批量同步全部 24 个列表页（`blog/`、`categories/`、`tags/`、`archives/`、`wiki/`），改为两句纯文字短句，**移除超链接**；样式沿用 `--block` 与 `--block-border`。
- **右侧 `索引` 折叠栏**：`dial.js` 为 `创作`（4）、`往来`（2）增加数量角标 `.harbour-count`，并使用 Web Animations API 实现高度 + 透明度手风琴展开/收起动画（自动尊重 `prefers-reduced-motion`）；箭头旋转状态由 `.is-open` 控制，收起动画期间不抢跑。
- **关于 / 自序页（`about/index.html`）**：正文改写为文风化版本（引用段落 + 自述，保留顶部头像、末尾 `.tag-plugin.navbar` 与 `</article>` 后的 Waline 评论区），`meta description`、`og:description`、JSON-LD、`更新于` 及 `search.json` 已同步更新。
- **查询版本号一致性**：所有 49 个引用 `/extras.css` 和 `/dial.js` 的博客 HTML 已统一升级至 `?v=2512d`；后续调整共用样式或脚本时需同步升级避免浏览器命中旧缓存。
