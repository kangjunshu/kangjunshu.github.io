# YUYE 裕野 · 个人主页与博客

[主页](https://kangjs.cc/) · [选集](https://kangjs.cc/selected.html) · [项目](https://kangjs.cc/projects.html) · [近作](https://kangjs.cc/writing.html) · [博客](https://kangjs.cc/blog/) · [留言板](https://kangjs.cc/about/#comments)

个人主页、Hexo 博客、独立作品与留言接口共仓发布。**勿用 Hexo 生成的首页覆盖根路径 `index.html`。**

## 维护入口

- [AGENTS.md](AGENTS.md)：修改边界、常见误操作与交付标准
- [设计规范](docs/design-spec.md)：审美基线、已定稿禁改边界、文风与最小范围修改约束
- [博客维护手册](docs/blog-maintenance.md)：增量发版、评论排障与回滚
- [check_blog.py](tools/check_blog.py)：评论容器与依赖顺序只读检查
- [Hexo 源码分支](https://github.com/kangjunshu/kangjunshu.github.io/tree/hexo-stellar-2-source/hexo-blog)：`hexo-stellar-2-source`（与 `main` 未逐文件同步）

## 文件映射（`main`）

| 范围 | 文件 | 说明 |
| --- | --- | --- |
| 个人站与二级页 | `index.html`、`selected.html`、`projects.html`、`writing.html`、`yuye.css`、`yuye.js` | 四页共用 `v=coast27`；顶栏 `#studio` 相机图标对齐其他图标尺寸，选集 1:1 移植 `yuye-studio` 的可见环境色光晕与速度斜切滑动，过渡采用抽象虹光光谱云 |
| 媒体与校徽 | `beiyi.webp`、`sangao.webp`、`shizhong.webp`、`yixiao.webp`、`media/film-01~06.webp` | 4 枚透明底圆形校徽 + 6 张 1280px 16:9 短片封面（43–139 KB，均 <1 MB） |
| 博客列表与栏目 | `blog/`、`categories/`、`tags/`、`wiki/`、`archives/` | 沿用 Stellar 主题规范；右栏 `海边来信` 无外链，左侧 `欢迎` 已精简 |
| 博客共用脚本样式 | `dial.js`、`extras.css` | `v=2512f`；电台、五栏指示器、右栏 `索引` 单层高度动画与三段 `海边来信` |
| 正文与检索 | 各文章路径、`search.json` | 仅改文章时须保留 `</article>` 后评论区 |
| 评论与部署 | `guestbook.js`、`waline.js`、`waline.css`、`api/comment.js`、`vercel.json`、`package.json` | PostgreSQL `yuye_messages`，勿传密钥到前端 |

## 短片作品集（6 部）

已接入首页轮播、`selected.html` 与四页 `#data` 搜索（均指向抖音原视频）：`《在场》`（北艺记者节）、`《循光》`、`《求索》`（驻马店三高）、`《循光而来，如约相见》第 1–3 期`（三高报到 / 入班 / 北艺航拍）。

## 主页和博客侧栏维护（coast19 / 2512f）

- 开场两幕保留现有画布、色彩与时长。到达主页后，向下滚动直接进入正常阅读，惯性事件不能不断延长锁定。验证时鼠标停在同一处连续滚动两幕，继续下滚。页尾仍须重新起手并越过阈值才能进入博客。
- 只在 `#hero h1` 恢复上一版 DM / Body 的中文排印，英文沿用 Tall。勿用全局字重修正一个字标。
- 求学、工具、影像、采编共用 `summary + .inside`，收起只显示标题。不要在动画中切换预览行或改为绝对定位。检查两个方向、移动端堆叠和收起前后的实际边界。
- 首页与二级页共用 `coast27`。顶栏深浅色按钮左侧 `#studio` 圆形器材入口图标统一为 `19px / stroke-width: 1.5`，使用独立 `#studio-veil-canvas` 实现白转黑/黑转黑平滑色桥与抽象虹光光谱云过渡，并在从 `yuye-studio` 返回时（`?from=studio#portfolio`）直达 `#portfolio` 接续虹光散开；`pageshow` 仅在 `e.persisted` 时重置入场状态。六部短片轮播 1:1 移植副页水平光圈快门动画、主题自适应 `.reel-amb` 环境色光晕（浅色 `.18` / 深色 `.24`，收束贴合主片）、速度驱动斜切滑动（`skewX` ±6.5°）与片内视差；字体、抽屉、开场两幕与博客过渡均维持原状。
- 博客首页「欢迎」及电台出处用纯文字，保留调频和换台。右侧索引只对外层内容高度做动画，反向时取当前高度。边框沿用 Stellar 中性色，键盘焦点要可见。共用资源的查询版本须在所有引用它们的页面同步更新，文章正文不变。
- 回归时在桌面、手机连续切换创作和往来，核对末帧、快速反向、减少动态效果、返回定位。不要向线上评论区写测试数据。

## 本地检查与预览

```sh
python3 tools/check_blog.py
git diff --check
node --check yuye.js && node --check dial.js && node --check guestbook.js && node --check api/comment.js
python3 -m http.server 8080 --bind 127.0.0.1
```

静态预览仅服务 HTTP 根路径文件，不含 Vercel `/api/comment` 函数；发布前逐项确认目标域名响应。
