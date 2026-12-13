# 首页留档 v1（2026-12-13）

这是 2026-12-13 本地当前首页状态的一次完整快照，直接双击 index.html 即可独立运行（全部相对路径，无外链依赖）。

## 这一版的特征

- **风景轮换**：4 张照片（雪山 snow / 高山湖泊 lake / 日出 sunrise / 山谷 valley），每 7 秒切一次，1.2 秒淡入淡出；清单在 `assets/hero-shots.js`，逻辑在 `assets/hero-rotate.js`。
- **固定背景层**：`body::before` 壁纸与 `.hero-scene` 照片层都是 `position: fixed; inset: 0; height: 100vh/100dvh` 的真 fixed 元素，滚动时不动；不使用 `background-attachment: fixed`。
- **首屏**：只有壁纸与标题「御城兮黎」，其余挂件随页面滚入。
- **页眉**：固定在视口顶部，下滑收起（`translateY(-100%)`）、上滑立刻回来、到顶常显；外壳完全透明，只保留中间那颗胶囊药丸（999 圆角、1px 白描边、inset 上缘高光）。
- **已清掉的白蒙层**：`body main > *:not(.hero)` 的纸色渐变、`.page-hero` / `.site-footer` 的整宽底色与磨砂均已移除，任何滚动位置只看到壁纸。
- **卡片**：半透明玻璃 `rgba(252,252,250,.58)` + `backdrop-filter: blur(14px) saturate(1.22)`，滚动后不会切回实色。
- **六页可用**：index / anime / notes / links / about / projects 均 200，日历、时钟、统计、追番快照、友链、moments 的元素 id 与引用全部保留。

## 已知限制 / 与规范版的差距

- 玻璃是**纯磨砂降级**：只有半透明底 + blur，**尚未实现 SVG 位移折射**（没有 `feDisplacementMap` / `backdrop-filter: url(#…)`），也没有色散与按压弹性实验。
- 风景只有 4 张，第 5–6 张因图源取链 404 未补。
- 环境无浏览器，渲染效果未经自动化验证，仅供人工回退与对照。

## 回退方式

把本目录的 6 个 HTML 和 `assets/` 覆盖回上层项目根目录即可；`scripts/`、`.github/`、`.pages.yml` 为构建/部署辅助，回退时可一并覆盖。