# YUYE 裕野 · 个人主页与博客

[个人主页](https://kangjs.cc/)　[项目](https://kangjs.cc/projects.html)　[博客](https://kangjs.cc/blog/)　[留言板](https://kangjs.cc/about/#comments)

这个仓库同时发布个人主页、Hexo 博客、独立作品和留言接口。它们共用域名，各自有独立入口。改博客时最重要的一件事，是保住根目录的个人主页。

## 接手先读

- [AGENTS.md](AGENTS.md) 记录修改边界、常见误操作和交付要求。
- [博客维护手册](docs/blog-maintenance.md) 说明源码位置、新文章、评论、页面联动和回滚。
- [评论检查工具](tools/check_blog.py) 用 Python 标准库检查漏挂、重复挂载和依赖顺序。
- [Hexo 源码目录](https://github.com/kangjunshu/kangjunshu.github.io/tree/hexo-stellar-2-source/hexo-blog) 在另一个分支。源码与当前发布文件有差异，参见维护手册。

## 从哪里改

| 目标 | main 上的入口 | 注意 |
| --- | --- | --- |
| 个人主页、项目 | `index.html`、`projects.html`、`yuye.css`、`yuye.js` | 首页最后一段会加载真实的 `/blog/` |
| 近作、分卷、题签、拾句、年表 | `blog/`、`categories/`、`tags/`、`wiki/`、`archives/` | 保持 Stellar 的导航和响应式布局 |
| 博客共用交互 | `dial.js`、`extras.css` | 电台、侧栏、列表切换和局部样式 |
| 正文与检索 | 各文章路径、`search.json` | 文章不都在 blog 文件夹里 |
| 评论 | `guestbook.js`、`waline.js`、`waline.css`、`api/comment.js` | 浏览器按文章路径读写同一数据库 |
| 部署 | `vercel.json`、根目录 `package.json` | 保留域名验证文件、重定向和服务端依赖 |

## 本地预览发布版

在 main 的仓库根目录运行，使用 Python 3.9 或更高版本。

```sh
python3 tools/check_blog.py
python3 -m http.server 8080 --bind 127.0.0.1
```

从 [博客首页](http://127.0.0.1:8080/blog/) 和 [改版手记](http://127.0.0.1:8080/homepage-update/#comments) 开始检查。使用 HTTP 根路径，直接打开本地 HTML 会丢失根路径资源。这个服务器只提供静态文件，本地请求线上留言接口可能被来源检查拒绝。

## 发布原则

先核对分支和最新提交。用源码构建时只取经过比较的文件，逐项映射到发布路径。根目录的 `package.json` 只有留言接口所需的依赖。不要在这里执行 Hexo 全量部署，也不要用生成目录镜像覆盖仓库。推送后从实际域名读取变更文件，再确认页面交互。
