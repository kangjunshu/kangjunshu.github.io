# YUYE 裕野 · 个人主页与博客

[主页](https://kangjs.cc/) · [选集](https://kangjs.cc/selected.html) · [项目](https://kangjs.cc/projects.html) · [近作](https://kangjs.cc/writing.html) · [博客](https://kangjs.cc/blog/) · [留言板](https://kangjs.cc/about/#comments)

个人主页、Hexo 博客、独立作品与留言接口共仓发布。**勿用 Hexo 生成的首页覆盖根路径 `index.html`。**

## 维护入口

- [AGENTS.md](AGENTS.md)：修改边界、常见误操作与交付标准
- [博客维护手册](docs/blog-maintenance.md)：增量发版、评论排障与回滚
- [check_blog.py](tools/check_blog.py)：评论容器与依赖顺序只读检查
- [Hexo 源码分支](https://github.com/kangjunshu/kangjunshu.github.io/tree/hexo-stellar-2-source/hexo-blog)：`hexo-stellar-2-source`（与 `main` 未逐文件同步）

## 文件映射（`main`）

| 范围 | 文件 | 说明 |
| --- | --- | --- |
| 个人站与二级页 | `index.html`、`selected.html`、`projects.html`、`writing.html`、`yuye.css`、`yuye.js` | `v=coast18`；统一系统中文无衬线、滑过英雄区后启用的紧凑 2 层高透毛玻璃顶栏、统一卡片底色与等高无跳动抽屉、原色透明底校徽、全宽视差短片轮播（雾感渐变底部）、`#contact` |
| 媒体与校徽 | `beiyi.webp`、`sangao.webp`、`shizhong.webp`、`yixiao.webp`、`media/film-01~06.webp` | 4 枚透明底圆形校徽 + 6 张 1280px 16:9 短片封面（43–139 KB，均 <1 MB） |
| 博客列表与栏目 | `blog/`、`categories/`、`tags/`、`wiki/`、`archives/` | 沿用 Stellar 主题规范；右栏 `海边来信` 无外链，左侧 `欢迎` 已精简 |
| 博客共用脚本样式 | `dial.js`、`extras.css` | `v=2512e`；电台、五栏指示器、右栏 `索引` 无跳动手风琴与三段 `海边来信` |
| 正文与检索 | 各文章路径、`search.json` | 仅改文章时须保留 `</article>` 后评论区 |
| 评论与部署 | `guestbook.js`、`waline.js`、`waline.css`、`api/comment.js`、`vercel.json`、`package.json` | PostgreSQL `yuye_messages`，勿传密钥到前端 |

## 短片作品集（6 部）

已接入首页轮播、`selected.html` 与四页 `#data` 搜索（均指向抖音原视频）：`《在场》`（北艺记者节）、`《循光》`、`《求索》`（驻马店三高）、`《循光而来，如约相见》第 1–3 期`（三高报到 / 入班 / 北艺航拍）。

## 本地检查与预览

```sh
python3 tools/check_blog.py
git diff --check
node --check yuye.js && node --check dial.js && node --check guestbook.js && node --check api/comment.js
python3 -m http.server 8080 --bind 127.0.0.1
```

静态预览仅服务 HTTP 根路径文件，不含 Vercel `/api/comment` 函数；发布前逐项确认目标域名响应。
