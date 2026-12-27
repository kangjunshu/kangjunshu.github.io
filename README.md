# YUYE 裕野 · 个人主页与博客

[主页](https://kangjs.cc/) · [选集](https://kangjs.cc/selected.html) · [项目](https://kangjs.cc/projects.html) · [近作](https://kangjs.cc/writing.html) · [博客](https://kangjs.cc/blog/) · [留言板](https://kangjs.cc/about/#comments)

个人主页、Hexo 博客、独立作品与留言接口共仓发布。**勿用 Hexo 生成的首页覆盖根路径 `index.html`。**

## 2026-12-27 排印与选集
- 首页、项目、近作、选集和校园群档案共用 coast62。字标用 Tall，手机开场保留 500，桌面开场用 400。手机工具框可独立滚动。暗色第二幕与首页共用不透明画布，扫光在到达峰值后减速淡出。
- `editions.js` 中的 books 按显示顺序排列。每项依次为标题、副题、首图和其余图的文件名。使用 `folio/` 下的 WebP 预览。2026 折页先展示第 5 页，旧报由后向前。原 PDF、桌面截图、私人文件不要入库。器材站在作品与调色间引用同一组件，桌面必设吸附点，修改组件时同步检查。
- `campus.html` 由项目的采编分类进入。统计按历史运营口径，未接实时接口。项目截图宽高比为 16:9。
- 博客共用 `extras.css`，正文使用 `fonts/reading-*.woff2` 普惠体四档静态子集。增补字形时按所有文章正文重建，特殊字体保持局部覆盖。检查 `/encounter/` 歌词、正文、评论区和目录。不重建旧 Hexo 分支。
- 回退前逐文件比较主站 3afa6ec、器材站 0c021c7、培训手册 41e5aaa，避免覆盖后续文章。

## 发文时同步近作

每次发布或改名，更新博客列表后运行 `python3 tools/sync_writing.py`，再运行 `python3 tools/check_blog.py`。把首页和菜单里的独立近作页与文章一起提交。分类维护及验收见[博客维护手册](docs/blog-maintenance.md#同步近作)。

## 维护入口

- [AGENTS.md](AGENTS.md)：修改边界、常见误操作与交付标准
- [设计规范](docs/design-spec.md)：审美基线、已定稿禁改边界、文风与最小范围修改约束
- [博客维护手册](docs/blog-maintenance.md)：增量发版、评论排障与回滚
- [check_blog.py](tools/check_blog.py)：评论容器与依赖顺序只读检查
- [Hexo 源码分支](https://github.com/kangjunshu/kangjunshu.github.io/tree/hexo-stellar-2-source/hexo-blog)：`hexo-stellar-2-source`（与 `main` 未逐文件同步）

## 文件映射（`main`）

| 范围 | 文件 | 说明 |
| --- | --- | --- |
| 个人站与二级页 | `index.html`、`selected.html`、`projects.html`、`projects.css`、`writing.html`、`yuye.css`、`yuye.js` | 四页共用 `coast37`；`projects.html` 独立挂 `projects.css?v=proj7`（顶部标题、分类栏与首卡起始高度完全对齐 `writing.html`，卡片统一舒展高度 `168px`/`142px` 与间距 `28px`/`20px`，配朦胧毛玻璃封面过渡与左侧中长宋；不改首页，回退提交 `c2dd6e1` / `08bfa95`）；其余延续 `coast37` 小传/工具/二级页定稿 |
| 媒体与校徽 | `beiyi.webp`、`sangao.webp`、`shizhong.webp`、`yixiao.webp`、`media/film-01~06.webp` | 4 枚透明底圆形校徽 + 6 张 1280px 16:9 短片封面（43–139 KB，均 <1 MB） |
| 博客列表与栏目 | `blog/`、`categories/`、`tags/`、`wiki/`、`archives/` | 沿用 Stellar 主题规范；右栏 `海边来信` 无外链，左侧 `欢迎` 已精简 |
| 博客共用脚本样式 | `dial.js`、`extras.css` | 博客全部 HTML 已同步 `extras.css?v=2512j`；左侧品牌字标 `YUYE裕野` 改用阿里巴巴普惠体 3.0（`Reading` 600）；保留《无相人》封面/配图与 `/wiki/` 桌面 `24px` 原生圆角、电台、右栏 `索引` 单层高度动画与三段 `海边来信` |
| 正文与检索 | 各文章路径、`search.json` | 仅改文章时须保留 `</article>` 后评论区 |
| 评论与部署 | `guestbook.js`、`waline.js`、`waline.css`、`api/comment.js`、`vercel.json`、`package.json` | PostgreSQL `yuye_messages`，勿传密钥到前端 |

## 短片作品集（6 部）

已接入首页轮播、`selected.html` 与四页 `#data` 搜索（均指向抖音原视频）：`《在场》`（北艺记者节）、`《循光》`、`《求索》`（驻马店三高）、`《循光而来，如约相见》第 1–3 期`（三高报到 / 入班 / 北艺航拍）。

## 主页和博客侧栏维护（coast19 / 2512f）

- Safari 从第二幕切到主页时，仅在开场尚未结束且 #silk 后紧跟 GPU 画布时，将透明的开场文字层置于画布上方，避免提前遮住“良夜已来临”。逐字淡出仍由原动画控制。
- 首页 coast76 的 WebGL 顶点依次为 xy、uv、rgba、mode，透明度在 i+7。交接到约 640 毫秒时检查圆环字符是否已经淡出。仅首页 compact 选集使用抽屉尺寸。页尾点阵按指针位置变化，关闭动态效果后保持静态。
- 首页 coast75 将放大中的环境字符保留为顶点，按屏幕分辨率栅格化，切勿重新烘进低分辨率光圈。WebKit 滚出首屏后暂停绘制，返回复用画布。页尾 #contact 的光效仅在可见时运行，#enter 点击和底部下拉共用 beginTurn(gate)，保留博客直接链接。
- 首页 coast74 只缓存第二幕的光圈和环境字符。触摸或鼠标引起的字符在放大后按屏幕坐标单独绘制，仅更新指针附近，并随主页接管而淡出。测试时在交接途中移动手指，确认旧位置不残留放大的字符。
- 首页 coast72 保留 WebKit 开场的 GPU 画布，第二幕交接时缓存圆环，原地缩放并叠加主页流光。主页首屏滚出后释放，WebGL 2 不可用时沿用 Canvas 2D。切勿在转场刚开始时销毁画布。检查手机和桌面的明暗模式、滑动手势、返回、扫光尾部及降级路径。
- 开场两幕保留现有画布、色彩与时长。到达主页后，向下滚动直接进入正常阅读，惯性事件不能不断延长锁定。验证时鼠标停在同一处连续滚动两幕，继续下滚。页尾仍须重新起手并越过阈值才能进入博客。
- 只在 `#hero h1` 恢复上一版 DM / Body 的中文排印，英文沿用 Tall。勿用全局字重修正一个字标。
- 求学、工具、影像、采编共用 `summary + .inside`，收起只显示标题。不要在动画中切换预览行或改为绝对定位。检查两个方向、移动端堆叠和收起前后的实际边界。
- 相机与选集入口对应独立仓库 `yuye-studio`。主站 coast37 与器材页 v18 共享纯色块（`#0a0c10`）自下而上的 S 曲线扫掠（`0.62s` 覆盖 / `0.68s` 揭幕、`cubic-bezier(.76,0,.24,1)`）。`选集`与`全部选集`直达 `yuye-studio/?from=home#works`，返回地址 `?from=studio#portfolio` 入场后清理参数。手势阈值不动，减少动态效果时直达。修改时同时核对两个源站和浏览器返回。
- 博客灯箱现有 15 张图，新增的 `blog/banner-05~07.webp` 分别为铁路、教室与篮球场，插在 01、03、04 后。器材手记只润色正文并更新检索偏移，四张截图与代码保持原样。
- 博客首页灯箱 `#coast-album` 在保留原 8 张图片与样式脚本不变前提下，补充 4 张 `3:1` 水豚/铁轨插画（`blog/banner-01~04.webp`）。新增器材页技术手记 `/studio-notes/`（`给器材单独腾了一间房`，含 4 张 `v18` 实拍截图），已同步 `blog/`、`categories/`、`tags/随笔/`、`archives/`、`writing.html`、`homepage-update/`、`search.json` 与四页 `#data`。
- 首页已移除选集轮播，短片作品集保留在 `yuye-studio/#works` 与 `selected.html`；`求学`（无校徽）与`工具`改为上下常展卡片，影像抽屉仅保留缩略图、标题与右对齐`全部选集`。
- 博客欢迎与关于页分别按站主提供的十九岁、十八岁两个文本维护。修改自序要同步 search.json。电台出处与换台按钮共用网格底行。主页改版手记的四级标题保留中文 id，目录 href 按 Stellar 的 encodeURI 规则编码。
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
