# 裕野博客 · Hexo 源码维护

此目录属于 `hexo-stellar-2-source`。线上发布快照在同仓库的 `main`，两个分支独立维护。第一次接手从下面三个入口开始。

- [发布版说明](https://github.com/kangjunshu/kangjunshu.github.io/blob/main/README.md)
- [给后续 AI 的接手约定](https://github.com/kangjunshu/kangjunshu.github.io/blob/main/AGENTS.md)
- [文章、评论、发布与回滚手册](https://github.com/kangjunshu/kangjunshu.github.io/blob/main/docs/blog-maintenance.md)

## 构建前先核对版本

2026 年 12 月 25 日核对时，线上改版手记已经有四组页面截图，本分支的 `source/_posts/homepage-update.md` 仍是旧稿。线上还有 `/paper/` 等需要核对的内容。不要用一次全量生成替换 main。先读目标文章在 main 中的最新 HTML 和搜索条目，确认内容一致再修改。发布版的导航、电台、评论接口及主页独立更新，目录之间也要比较差异。

## 目录

| 文件 | 用途 |
| --- | --- |
| `_config.yml` | 站点网址、时区、语言、固定链接 |
| `_config.stellar.yml` | Stellar 主题配置、菜单和左右栏 |
| `source/_posts/` | 文章 Markdown，保留原 permalink、日期、标签和摘要 |
| `source/_data/widgets.yml` | 博客组件内容 |
| `source/about/`、`source/friends/`、`source/picks.md` | 留言与个人介绍、友邻、拾句 |
| `source/extras.css`、`source/dial.js` | 博客局部样式与交互，先与发布版比较 |
| `winter/` | 季节条幅、《浮游》和锡伯族研究页面所需片段及资源 |
| `build.sh`、`finish.py` | 依赖安装、Hexo 渲染、页面后处理 |

## 构建与预览

在单独的干净工作树中操作。使用 Node 22 和 Python 3，从本目录运行。源码依赖仓库根目录的图片及 Waline 静态资源，因此要检出整个分支。

```sh
node --version
python3 --version
bash build.sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

构建脚本先执行 npm ci，复制图片，再清理和生成 Hexo 内容。随后把评论资源放进 public，由 finish.py 输出 dist。只运行 hexo generate 会漏掉后处理。dist 合并写入，排查残留文件时建议换干净工作树构建。临时关闭节日条幅可用 `NOEL=0 bash build.sh`。

预览只检查生成的页面和文章内容。本地 dist 的首页是博客列表，发布后应该映射到 `/blog/`。线上 `/` 属于个人主页。在本地验证跨站跳转和返回时要用 main 结构的临时副本。

## 评论区容易遗漏的原因

阅读导航中的“参与讨论”只指向 `#comments`。真正的组件由 finish.py 在正文后加入，依赖正文标记、评论容器和三份资源。手工生成、跳过后处理或改动主题正文类名时都可能漏掉。主题升级后若已原生输出评论，还要检查是否重复。

把 main 放在另一个工作目录中，再用其中的检查工具扫描本次产物。下例假定两个仓库工作目录并排，main 的目录名为 yuye-main。

```sh
python3 ../../yuye-main/tools/check_blog.py dist
```

检查文章底部只有一个评论组件，加载 `/waline.css`、`/waline.js` 和 `/guestbook.js`，且客户端先执行。核对浏览器中的请求路径，免登录评论必须与同一篇旧文章共用原路径。生产数据库配置仅保存在服务端。

## 交付

仅将比较确认过的文件增量同步到 main。新文章还要检查列表、归档、标签、分类、站内搜索及资源。保留线上根目录个人主页、API、域名验证、媒体与独立项目。提交源码不会自动证明线上已更新，交付时分别记录两边的提交和实际验证过的 URL。
