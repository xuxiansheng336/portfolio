# 发一条新动态 · 操作说明（2026-12-12）

## 整条链路长什么样

```
moments/<一条>.json  ──合并──▶  assets/moments.js  +  assets/moments.json  ──▶  notes.html 显示
```

合并由仓库里的 GitHub Actions（workflow：build-moments）在 push 后自动跑；本地也有一份 PowerShell 版可以手动跑。
**你只需要写 `moments/` 下的 JSON，其余都是自动的，不要去手改 `assets/moments.json` / `assets/moments.js`。**

## 方式 A：GitHub 网页上直接写（推荐，手机也能用）

1. 打开 https://github.com/xuxiansheng336/portfolio/tree/main/moments
2. 右上角 **Add file → Create new file**
3. 文件名：`2026-12-12-first-note.json`（日期 + 英文或拼音短名，比中文名稳）
4. 把模板粘进去，改成你的内容：

```json
{
  "date": "2026-12-12",
  "tag": "随想",
  "title": "标题，可以不填",
  "body": "正文写在这里，换行会保留。",
  "image": "assets/uploads/example.jpg"
}
```

   - `date` 只写 `YYYY-MM-DD`
   - `title` 可留空（留空就不显示标题行）
   - `tag` 建议一个：随想 / 折腾记录 / 网站想法
   - `image` 没有图就把这一行整行删掉（注意别把上一行末尾的逗号留下）
5. 页面底部 **Commit changes**（保持 “Commit directly to main”）→ Commit
6. 打开 https://github.com/xuxiansheng336/portfolio/actions 看 **build-moments** 变绿；它会自动提交一次 `chore: rebuild moments data`，随后 Pages 重新构建
7. 刷新线上 https://xuxiansheng336.github.io/portfolio/notes.html

## 配图怎么传

1. 图片先传进仓库：https://github.com/xuxiansheng336/portfolio/tree/main/assets/uploads → **Add file → Upload files** → 拖图 → Commit
2. JSON 里写相对路径：`"image": "assets/uploads/你的文件名.jpg"`
3. 多张图：`"images": ["assets/uploads/a.jpg", "assets/uploads/b.jpg"]`（两列小图画廊）
4. 建议单张 ≤ 1MB、宽度 ≤ 1600px；路径用 `assets/...` 开头，别写 `D:\` 本地路径，也别写 https 全链接
5. 图片点一下会新窗口打开原图

## 方式 B：本地写完再推（这台电脑）

1. 在 `D:\Desk\portfolio\moments\` 新建 `xxx.json`（记事本另存为 UTF-8，或 VS Code）
2. 双击 `scripts\merge-moments.bat` → 生成 `assets\moments.js` 和 `assets\moments.json`
3. 双击 `notes.html` 就能直接看到新动态（不用起服务器，数据是 script 引入的）
4. 满意后双击 `publish.bat` 推送；线上 Actions 会再合并一次，结果与本地一致

> 本机没有 Python，所以本地用 PowerShell 版合并；GitHub 上跑的是 `scripts/build_moments.py`，两者规则一致。

## 权限

- **网页写**：你自己的 GitHub 账号对仓库有写权限即可（仓库 owner），不需要 token、不需要装东西
- **Actions 提交**：workflow 里已声明 `permissions: contents: write`，用默认的 `GITHUB_TOKEN`
- **本地推**：SSH key 已配好（`origin git@github.com:xuxiansheng336/portfolio.git`），`publish.bat` 直接用
- **/admin/ 后台**：要用得先在 GitHub 建 OAuth App、把 Client ID 填进 `admin/config.yml` 的 `app_id`，目前没启用

## 生效时间（实测）

push 之后 `build-moments` 大约 10–40 秒跑完，随后 Pages 构建 45 秒–1 分钟；一般 **1–2 分钟**线上就能看到，偶尔排队会到 3 分钟。Actions 里 build-moments 和 pages build 都变绿才算成功。

## 规则与排错

- **草稿**：文件名以 `_` 开头（如 `_draft.json`）合并时会跳过，不会出现在页面上
- **JSON 写错**（少逗号、少引号、中文引号）：build-moments 会失败变红、页面不更新；点进日志会写明是哪个文件哪一行
- **改/删**：编辑 `moments/` 里对应 JSON 再提交；删掉文件就是删除那条动态
- **顺序**：按 `date` 倒序，新的在上面
- **日期带时间**：也能显示，但日历、热力图只取前十位（YYYY-MM-DD）

## 这条链路上的文件

| 文件 | 作用 |
| --- | --- |
| `moments/*.json` | 单条动态，**内容只改这里** |
| `assets/moments.js` | 自动生成，页面直接引用（本地双击也能看） |
| `assets/moments.json` | 自动生成，只给需要 fetch 的场景兜底 |
| `scripts/build_moments.py` | GitHub Actions 里跑的合并脚本 |
| `scripts/build-moments.ps1` | 本地 PowerShell 版合并（本机没 Python） |
| `scripts/merge-moments.bat` | 双击入口 |
| `.github/workflows/build-moments.yml` | push `moments/**` 后自动合并并提交 |
