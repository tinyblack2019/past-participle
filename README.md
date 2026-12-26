# PU4 过去式 & 过去分词 · 闯关乐园

给正在学 Power Up 4 的小朋友用的英语动词变形学习网页。**单个 HTML 文件，无需联网、无需安装**，双击 `index.html` 用浏览器（推荐 Edge / Chrome）打开即可。

## 里面有什么

| 板块 | 说明 |
| --- | --- |
| 📖 学一学 | 3 张规律小卡（过去式 vs 过去分词、规则动词加 -ed、不规则动词分类）+ 108 个动词卡片。按类型筛选、搜索英文或中文；点 🔊 听发音；变化的字母会用颜色标出来 |
| 🎯 选一选 | 每轮 10 题，4 个选项，专门混入 `goed / buyed / stoped / playd` 这类常见错法 |
| ✏️ 写一写 | 每轮 10 题，自己拼写，有“首字母 + 字母数”提示；`learnt/learned`、`got/gotten`、`was / were` 等等价答案都算对 |
| 🧩 句子填空 | 每轮 10 题，从 32 个常用动词、64 个句子里抽题；训练区分“过去式（yesterday / last… / …ago）”和“过去分词（have / has / had）” |
| 📕 错题本 | 做错的动词自动收进来；复习时答对就能“毕业”移出；清空需要二次确认 |

- **颜色暗号**：绿色 = 原形，橙色 = 过去式，紫色 = 过去分词（全站统一）。
- **激励**：答对音效、连对提示、每轮 1–3 颗星、彩带庆祝、累计星星 / 答对题数 / 最高连对。
- **进度保存**：星星、错题本等存在浏览器本地（`localStorage`），换浏览器或清除浏览器数据会重置。
- 手机、平板、电脑都能用（自适应布局）。

## 词库说明

- 共 **108 个动词**：规则动词 33 个（-ed 四种情况）、AAA 7 个、ABB 33 个、ABC 30 个、ABA 3 个（become / come / run）、AAB 1 个（beat）、be 动词 1 个。
- 采用英式拼写习惯（如 `learned / learnt` 都收、`got` 为过去分词并注明美式 `gotten`）。
- `read` 的过去式、过去分词朗读时读作 `/red/`。

## 想自己加词、改句子？

用记事本或 VS Code 打开 `index.html`，在 `<script>` 里找到 `/* ===== DATA_START ===== */` 和 `/* ===== DATA_END ===== */` 两块：

```js
// 加一个不规则动词（ABB）
{ b:'buy', past:'bought', pp:'bought', zh:'买', pat:'ABB' },

// 加一个规则动词
{ b:'play', past:'played', pp:'played', zh:'玩', pat:'reg', rule:'直接加 -ed' },

// 加一个句子（kind 为 'past' 或 'pp'，form 必须和上面动词表的过去式/过去分词一致，用 ___ 表示空格）
{ v:'go', kind:'past', form:'went', en:"Yesterday I ___ to the park.", zh:'昨天我去了公园。' },
```

- 句子填空题库要求每个动词 `past` 和 `pp` 各有一句，且 `past` 句里不能出现 have / has / had。
- 改完后刷新页面即可生效；如果加了新词，筛选按钮上的数量会自动更新。

## 发音说明

- 单词和句子的朗读使用浏览器自带的语音合成（优先英式发音 en-GB），需要系统装有英文语音包；没有语音包时只是不发声，不影响其他功能。
- 右上角“声音开 / 声音关”同时控制朗读和音效。

## 部署到 GitHub Pages

整个网站就是 `index.html` 一个文件，放在仓库根目录即可，不依赖任何外部资源或路径，所以放在 `https://<用户名>.github.io/<仓库名>/` 这样的子路径下也能正常运行。

1. 在 GitHub 新建一个公开仓库，例如 `pu4-past-tense`（不要勾选自动生成 README）。
2. 在本文件夹里执行（把 `<用户名>` 换成你的 GitHub 用户名）：

   ```bash
   git init -b main
   git add .
   git commit -m "Add PU4 past tense and past participle learning page"
   git remote add origin https://github.com/<用户名>/pu4-past-tense.git
   git push -u origin main
   ```

3. 打开仓库的 **Settings → Pages**：Source 选 **Deploy from a branch**，Branch 选 **main**、目录选 **/ (root)**，点 Save。
4. 等 1–2 分钟，访问 `https://<用户名>.github.io/pu4-past-tense/` 即可（手机也能直接打开）。

仓库里的 `.nojekyll` 是给 GitHub Pages 用的空文件，作用是让 Pages 原样发布静态文件，不要删。
