# 首屏风景照片

把照片放在这个目录，文件名用英文短名（如 `snow.jpg`、`coast.jpg`），然后在
`assets/hero-shots.js` 的 `window.HERO_SHOTS` 里登记一行：

```js
window.HERO_SHOTS = [
  { src: "assets/landscapes/snow.jpg", title: "雪山", credit: "作者名 / CC BY-SA 4.0 / Wikimedia Commons" },
];
```

## 取图要求

- 只能用许可可核实的免费图源：Unsplash、Pexels、Wikimedia Commons（或公有领域）。
- 不热链外部地址，一律下载到本地这个目录。
- Wikimedia Commons 多为 CC BY-SA，需要可见署名；`credit` 会写进 `<img title>`，
  同时请把作者/许可/原始页面 URL 记到下面表格。Unsplash/Pexels 许可不强制署名。

## 署名台账

| 本地文件 | 题材 | 作者 | 许可 | 原始页面 |
|---|---|---|---|---|
| （待补） |  |  |  |  |

## 下载与校验

```
curl.exe --disable --fail --silent --show-error --max-time 30 --max-filesize 5242880 -o assets/landscapes/snow.jpg "<图片直链>"
```

下载后校验：文件 > 50KB 且头两字节为 FF D8（JPEG）。

## 降级

- 清单为空或只有 1 张：脚本直接返回，首屏用 `assets/wallpaper.svg` 底图，不白屏。
- 系统开启「减少动态效果」：只显第一张，不轮换。