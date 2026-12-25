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
| `index.html` 和 `projects.html` | 仅在需要更新近作、项目或个人站搜索时改。两页各有自己的 JSON 数据块 `#data` |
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

## 四、发布前后验收

- 在 main 根目录运行 `python3 tools/check_blog.py`。它只读 HTML，对正文页、讨论锚点或已有评论容器的页面检查五个挂载项和脚本先后。不能检测前端运行时错误、数据库可写性或整篇文章丢失。
- 用手机宽度和桌面宽度分别检查。正文底部有且只有一个输入框和提交入口。通过右栏“参与讨论”和直接打开带 `#comments` 的地址，都能到评论区。检查浅色和深色的输入框、占位文字和发送按钮。
- 在主页走一次开场、抽屉、页尾转场，进入博客后点开文章、返回，再直接从 `/blog/` 打开。确认没有透明遮挡、侧栏误开或跳回个人首页。
- 检查 `git diff --stat`、`git diff --check` 和暂存文件列表。只增量提交目标文件，记录发布前后的提交号。若有并行改动，重新对照最新版本。
- 发布后检查 [主站](https://kangjs.cc/blog/)、[备用域名](https://www.ggpqq.cn/blog/) 和 [GitHub Pages](https://kangjunshu.github.io/blog/)。先检查真实 URL，再带新查询参数对照资源内容，区分缓存和部署问题。共享脚本更新后核对引用版本。
- 回滚时，只撤销对应改动。独立提交可在干净工作树中用 `git revert <提交号>`。混合提交先比较差异，再逐段恢复。不要靠回滚整站来修单篇文章，也不要联动删除评论数据。

每次交接留下目标页面、变更文件、来源分支、线上提交、已完成的测试和仍有差异的地方。注明是否真的测试了写入和真机，方便下一位按证据继续。
