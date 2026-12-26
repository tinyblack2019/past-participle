# Verb Quest · PU4 学习乐园（主页 + 三套学习页面 + 共用积分/宠物）

给学 Power Up 4 和剑桥少儿英语的小朋友用的学习网站：**一个主页 + 三个学习模块 + 一套共用的积分、宠物、积分商城系统**。页面内容全部为英文（包括两个词汇模块的释义、例句和题目，页面里没有任何中文字符），这份说明是写给家长看的中文。

**不需要联网、不需要安装**。本地双击根目录的 `index.html` 即可；放到 GitHub Pages 后访问 `https://<用户名>.github.io/<仓库名>/`。

## 目录结构

```
index.html                 主页（Hub）：三张可点击的图片卡片，进入三个学习模块；显示积分、今日积分进度、当前宠物
pu4-past-tense/index.html  模块 1：过去式 & 过去分词（108 个动词，4 种练习）
starters-movers/index.html 模块 2：剑少一二级词汇（715 词，28 个主题分类）
  └ words.js               词库数据
flyers/index.html          模块 3：剑少三级词汇（431 词，17 个主题分类）
  └ words.js               词库数据
shared/
  ├ game-data.js           共用数据 + 经济系统：16 只 3D 宠物图片、宠物/粮食/心愿数据、存档读写、积分结算规则
  ├ game.js / game.css     共用界面：积分商城、宠物乐园、家长设置、弹窗、Toast、音效/朗读（主页和词汇页使用）
  └ vocab.js / vocab.css   词汇模块的共用程序（两个词汇页共用同一套代码，只是词库和标题不同）
.nojekyll                  GitHub Pages 用空文件，别删
README.md                  本说明
（两个 PDF 是词库原稿；Siyue2026 是无关文件夹，上传 GitHub 时不要一起推）
```

三个模块的所有入口都能在主页图片上点到；各模块右上角也有 **🏠 Hub** 回到主页，模块内的 **All Modules** 卡片同样可以回主页。

## 一、三个学习模块

### 1. 过去式 & 过去分词（pu4-past-tense）
- **Learn**：3 张规律卡 + 108 张动词卡（原形 / 过去式 / 过去分词 + 英文释义），可按类型筛选、搜索、点 🔊 听发音。
- **Choose**（每题 +2）、**Write**（+3）、**Fill In**（句子填空，+3）、**Mistake Book**（错题复习，答对“毕业”）。
- **Challenge Test（挑战测试）**：15 题试卷（A 写出缺失的动词形式 3 题、B 根据句子写出缺失的词 4 题、C 选正确形式填进句子 4 题、D 四选一 4 题），每题 1 分，满分 15。考试过程中**不显示对错**，全部答完才出成绩单（A/B/C/D 各部分得分）；**15 题全对才得奖**（+50，连续全对每次 +10，最高 +100），错一题 0 分；**挑战奖金不受每日 150 分上限限制**。答错的动词照常进错题本。
- 规则不变，只是积分结算换成了下面的新规则，并显示“今日积分”。

### 2. Starters & Movers Words（剑少一二级，715 词）
- 来源：`剑少一、二级大纲词汇表.pdf`（Combined Starters and Movers Thematic Vocabulary List）。
- **Learn Words（升级版单词卡）**：每张卡片包含
  - 英文单词 + 音标（IPA）+ 🔊 发音按钮、词性标签（n. / v. / adj. …）、主题标签（28 个主题，如 Animals、Food & Drink、Verbs…）；**点卡片任意位置或 🔊 都会朗读单词**（点 “I know this word” 只做标记不朗读）
  - **简单英文释义**（儿童友好、控制在十来词以内）
  - **英文例句**，例句里的目标单词用黄色高亮
  - **“☆ I know this word / ✓ Learned” 按钮**：孩子会的词点一下即标记为已学会（卡片变绿），进度显示 `Learned x / 715`，可一键 “Hide words I know” 只显示还没掌握的词
  - 可按主题筛选；搜索框同时搜索单词、释义、例句和主题；默认先显示 24 张，点 “Show more words” 每次多加载 24 张
- **Find the Meaning**：看英文单词，4 选 1 选正确的**英文释义**（每题 +2）。
- **Find the Word**：读英文释义和挖空例句，4 选 1 选正确的英文单词（每题 +2）。
- **Spell It**：读英文释义和挖空例句，可点 🔊 听单词发音，带首字母 + 字母数 + 遮罩提示，拼写英文单词（每题 +3；只抽拼写简单的单词，不含空格、斜杠等）。
- **Write It**（参考 `Siyue2026` 知识清单/能力手册的 “Look and read. Choose the correct words and write them on the line.”）：看英文释义 + 6 个词的 Word box（1 个正确 + 5 个同主题干扰词），从词框里选词并拼写出来（每题 +2），带完整反馈、朗读和错题本。
- **Pick One**（参考能力手册的 “Read and circle the correct words.”）：读挖空例句，从两个单词里点选正确的那个（每题 +2）。干扰词优先取**不同主题、同词性**的词（例如 story / fries、giraffe / motorbike），保证句子里只有一个词说得通；疑问词、介词、代词、限定词、连词、情态动词、数字等功能词不参与出题，避免 “How / Where do you go to school?” 这类两个都对的歧义。
- **Sort It**（参考能力手册的 “Sort the words.” / “Write the words in the correct box.”）：8 个单词 + 4 个主题框（如 Animals / Toys / Home / Places & Directions，每个主题 2 个词）。先点一个单词，再点它的主题框：放对 +2，放错不扣分但这个单词不再得分，并记入错题本；8 个单词全部放完后按正确率结算（规则同普通练习，受每日 150 分上限约束）。
- 答题反馈统一显示单词卡片：单词 + 音标 + 词性 + 英文释义 + 高亮例句；答错再给出 “Remember: …” 提示。
- **Mistake Book**：本模块做错的词自动收录，复习答对就移除；清空需二次确认。
- **Daily 20（每天学 20 个新单词）**：从**还没标记为已学会**的词里每天抽 20 个（同一天刷新/重开不变，存于 `saved.vocabDaily`，第二天自动换一批）。一张一张卡片学：点卡片听发音，点 **“✓ I know it! Next →”** 这个词就在总词汇表里自动标成 **✓ Learned**（和单词卡上的按钮是同一份 `vocabLearned` 数据）；点 **“🤔 Still learning →”** 则不算学会，之后还会再出现。中途退出会记住进度，回来接着学；学完显示总结，可一键 “Practise the skipped” 重学跳过的词。Daily 20 本身不发积分（避免刷卡片）。
- **Challenge Test（挑战测试，仿照课前测的 15 分试卷）**：A. 看英文释义 + 词框写出缺失的单词 3 题；B. 看英文释义 + 挖空原句 + 词框写出缺失的单词或短语 4 题；C. 用词框里的词填空 4 题（词框 4 个词，每词只用一次）；D. 选择正确答案 4 题。每题 1 分（Score x / 15），**答题过程中只给中性高亮、不显示对错**，全部答完才出成绩单和各部分得分；**15 题全对才得奖**（+50，连续全对 +60、+70…最高 +100），错一题 0 分；**挑战奖金不计入每日 150 分上限**。答错的词照常进本模块错题本。

### 3. Flyers Words（剑少三级，431 词）
- 来源：`剑少三级词汇手册.pdf`（Flyers Thematic Vocabulary List）。
- 玩法、单词卡和三种练习与上面完全一样；17 个主题（Preposition、Animals、Clothes and Accessories、Food and Drinks、Weather…）。

**词库与英文内容说明**
- 同一个词在不同主题出现时（如 watch、fly、park），合并成一张卡，保留多个主题；释义用一句简单英文覆盖主要意思。
- **英文释义、例句和词性**是为这个网站逐词编写的（961 个不重复词条，两个模块共用其中 186 个重叠词），例句都包含目标单词原形（方便挖空和高亮）；**音标**来自 CMU 发音词典（ARPAbet 转 IPA，短语和带斜杠的条目没有音标，卡片上隐藏音标行）。
- 英文释义与例句已通过脚本校验：覆盖全部 715 + 431 个词条、重复/空格/字段格式检查、每个例句必须包含对应单词。
- 跳过了原 PDF 中的姓名表、疑问词表、形容词比较级/最高级表、动词-ing 规则、动词过去式表、机构介绍页、DVD/CD，以及一条 PDF 解析残片（thunder stormy，所以 Flyers 为 431 词）。
- 想增删单词直接改 `starters-movers/words.js` 或 `flyers/words.js`（格式：`{w:英文, k:唯一键(小写), def:英文释义, ex:例句, ipa:音标, pos:词性, cat:主题(多个用 " / " 分隔), note:备注}`）。例句尽量使用单词原形，方便题目自动挖空。
- 已学会标记存于同一份本地存档的 `vocabLearned` 字段（按模块分开），不会影响积分/宠物。

## 二、共用的积分、宠物与商城

- 所有页面读写**同一个浏览器本地存档**（`localStorage` 键名 `pu4-past-tense-v1`），所以在任何模块赚的积分、养的宠物、换的心愿券、改过的家长确认码，在其他模块和主页都通用。之前的旧存档会自动兼容（旧数据不会丢）。
- 主页和词汇页里，点顶栏的 💎 积分或 Pet Park / Points Shop 卡片会打开全屏的 **Pet Park / Points Shop**；右上角 **⚙️ Parent Settings** 可以设置积分（Set Points）和修改家长确认码（Change Parent PIN）。
- 宠物系统与之前一致：16 只 3D 宠物、4 大类别（Mecha Warriors / Ultra Heroes / Transformers / Ancient Beasts）、Lv.1–10、喂食（Energy Cookie +20 XP / Power Meal +60 XP / Mystic Fruit +150 XP）、积分直接升级（40–200 分）、当前伙伴（Buddy）。

## 三、防刷分规则（重点，本次新增）

之前“只要一直刷题就能加积分、不看正确率”的问题，现在用两条规则在所有模块（过去式 + 两个词汇模块）统一解决；另外每个模块新增的 **Challenge Test** 是一个“全对才有奖”的额外激励（见第 3 条）：

1. **正确率门槛与加成**（每轮结束时按本轮正确率计算）

   | 本轮正确率 | 答对题积分倍率 | 星级 |
   | --- | --- | --- |
   | 100% | × 1.0 | 3 星 |
   | 80% – 89% | × 0.85 | 2 星（≥90% 为 3 星） |
   | 70% – 79% | × 0.7 | 2 星 |
   | 60% – 69% | × 0.5 | 1 星 |
   | **低于 60%** | **× 0（整轮 0 积分，连星星奖励/全对/连对奖励也没有）** | 0–1 星 |

   - 例：10 题全对 → 答对分拿满，再得星星奖励（每星 +3）、全对奖励 +5、连对 ≥5 再 +5；10 题对 8 题 → 答对分只拿 85%。
   - 结算页（Points earned this round）会明确写出 `Correct answers · accuracy 80% × 0.85`，低于 60% 会显示红字提示 “Accuracy under 60%: no points this round. Slow down and check each answer!”

2. **每日积分上限 150 分**（三个模块共用）
   - 每天（按设备本地日期）通过练习最多获得 150 积分，大约相当于 3–4 轮高质量练习；达到上限后再练习，答对题分/星星奖励会被 “Daily limit · 150 points a day” 一行扣掉（本轮 **+0**），并提示 “You have reached today's limit of 150 points. Practice still counts for stars — points start again tomorrow!”
   - 上限只限制“积分”：**星星、错题本、错题复习毕业**照常有效；错题复习同样受 60% 门槛和 150 分/日上限约束，所以反复刷简单复习也拿不到额外积分。
   - 主页、各模块首页和商城都显示 `Today's points x / 150` 和进度条；第二天自动清零。
   - 家长用 Parent Settings 手动设置的积分（Set Points）**不计入**每日上限，也不受上限限制。

3. **Challenge Test（挑战测试，全对才有奖、不占每日上限）**
   - 每个模块（过去式、Starters & Movers、Flyers）都有一张 15 题、每题 1 分的试卷（形式仿照机构课前测：A 写缺失的词 / B 写缺失的词或短语 / C 用词框填空 / D 选择正确答案）。
   - 答题过程中**不显示对错、不给每题小分**，15 题全部答完才出成绩单（总分 x / 15 + 各部分得分）。
   - **15 题全对**才得挑战奖金：第一次 **+50**，连续全对（perfect streak）每次 +10：+60、+70、+80、+90，最高 **+100**；中间只要错一题就 0 分，并且连续全对记录清零（下次从 +50 重新开始）。
   - 挑战奖金**不计入每日 150 分上限**（`settleChallenge` 直接加到 `saved.points` 和 `pointsEarned`，不写进 `saved.daily.earned`），所以当天练习分拿满了仍然可以靠全对挑战拿奖。
   - 答对的题照常计入 `totalCorrect / bestStreak`，答错的题照常进错题本，挑战本身不限次数。满分时给 3 星并计入 `totalStars`（挑战不发“星星奖励分”，只有全对奖金）。
   - 想调难度/奖金：改 `shared/game-data.js` 里的 `CHALLENGE = { size:15, basePrize:50, step:10, maxPrize:100 }`；各模块题型数量在各页的 `CH_PARTS`。

**为什么这样定**：正确率低于 60% 一分不得，直接消除“乱点刷题”；60%–89% 的折扣让“认真做对”比“刷题数量”更划算；每日 150 分封顶把每天的收益和练习量控制在合理范围（约 10–15 分钟好质量练习），同时不影响孩子继续为了星星和错题本而练。挑战测试则用“全对才发 +50 以上、不占每日上限”来鼓励孩子认真检查每一题。若想调整强度，改 `shared/game-data.js` 里的 `DAILY_CAP`（每日上限）和 `ACC_TIERS`（正确率档位），以及 `Q_POINTS`（每题基础分：过去式 Choose 2 / Write 3 / Fill In 3；词汇 Find the Meaning 2 / Find the Word 2 / Write It 2 / Pick One 2 / Sort It 2（每个单词）/ Spell It 3）。

**星星（⭐ Stars）现在有什么用？**
- 每轮普通练习结束按正确率给 1–3 星（≥90% 3 星、≥70% 2 星、≥50% 1 星），**每颗星在当轮结算时折算成 +3 积分**（算在 150 分/日的练习上限里，低正确率时没有）；累计的 `totalStars` 会显示在主页和各模块首页，是一个荣誉统计。
- 目前**星星不能消费、也不能解锁东西**（宠物、粮食、升级、心愿都用积分）；挑战测试满分同样给 3 星并计入累计。如果想让星星更有用（例如在积分商城用星星换粮食、或挑战报名需要星星），可以再扩展。

## 四、家长确认码（Parent PIN）与设置积分

- 兑换 Toy Wishes / Dream Trips、确认心愿兑现、以及在 Parent Settings 里改积分和改 PIN，都需要输入 4 位 **Parent PIN**；**初始是 `1234`**，建议到 Points Shop 右上角 **⚙️ Parent Settings → 🔑 Change Parent PIN** 改成自己的 4 位数字。
- **💎 Set Points**：显示当前余额，可直接输入新余额（0–999999 的整数）或点 +100 / +500 / +1000 / −100 调整，输入 Current PIN 后点 Save Points。用来补回此前丢失的积分；只会改积分，不影响宠物、错题本、心愿券和 PIN。
- 在 Wish Tickets 里点 **Parent: Confirm Done** 并输入 PIN 可把待兑现心愿标为 Done。
- PIN 只存在本设备的浏览器里；忘记 PIN 只能清除本站浏览器数据重来。

## 五、数据保存与换设备提醒

- 所有进度存在当前浏览器的 `localStorage`（键名 `pu4-past-tense-v1`），按“网址来源”隔离：同一台 iPad 上同一浏览器里，主页、三个模块共享同一份数据；更新 GitHub 上的文件**不会**清掉积分。
- 清除网站数据、无痕浏览、换浏览器/设备、换 GitHub 用户名或自定义域名都会变成一份新的空存档。Safari 超过 7 天不访问也可能清理本地存储，建议每周至少打开一次；尽量固定用普通浏览模式（或固定从主屏幕图标打开，不要两种混用）。
- 想全部重来：浏览器开发者工具执行 `localStorage.removeItem('pu4-past-tense-v1')` 后刷新。

### 朗读没有声音？（Windows 电脑常见）

- 单词卡、🔊 按钮用的是浏览器自带的语音朗读（`speechSynthesis`），**不是**网站里自带的音频文件，所以取决于这台设备装了什么英文语音。
- **优先用本地语音**：代码会按 “本地英文语音 → 本地其他语音（例如中文 Huihui，也能把英文单词读出来）→ 在线英文语音 → 系统默认语音” 的顺序依次尝试，某个语音播报失败（`synthesis-failed` / 卡住）会自动换下一个，并把坏掉的语音记下来，下次点击直接跳过。
- Edge 浏览器里的 “Microsoft … Online (Natural)” 英文语音需要连上微软的在线朗读服务，**连不上时点了会没声音**（本机就属于这种情况：只有 3 个本地中文语音 + 若干在线语音，在线英文语音全部报 `synthesis-failed`）。现在会自动退回到本地中文语音把英文读出来，能听见，但带一点中文口音。
- 想要更标准的英文发音，给 Windows 装一个本地英文语音包：**设置 → 时间和语言 → 语言 → 添加语言 → English (United States)**，安装时勾选 **Speech（语音）**；装好后重启浏览器，卡片朗读会自动优先选 “Microsoft Zira/David Desktop” 这类本地英文语音（完全离线可用）。
- 如果连音效（答对/答错的叮咚声）也没有：检查 Windows 右下角音量、音量合成器里浏览器是否被静音、浏览器标签页是否被静音（标签右键 → 取消静音网站），以及页面右上角的 🔊 Sound / 🔇 Sound off 开关。

## 六、部署到 GitHub Pages

把 `G:\TinyBlack\Claude` 作为站点根目录，只把网站文件推上去即可（**不要**把 PDF 原稿和无关的 `Siyue2026` 文件夹推上去）：

```bash
cd /d G:\TinyBlack\Claude
git init -b main
git config user.name "你的名字"
git config user.email "你的GitHub邮箱"
git add index.html README.md .nojekyll shared pu4-past-tense starters-movers flyers
git commit -m "Add Verb Quest hub with past tense + Starters/Movers + Flyers modules"
git remote add origin https://github.com/<用户名>/<仓库名>.git
git push -u origin main
```

然后到仓库 **Settings → Pages**：Source 选 **Deploy from a branch**，Branch 选 **main**、目录选 **/ (root)**，保存。1–2 分钟后访问 `https://<用户名>.github.io/<仓库名>/` 进入主页；各模块地址是 `.../pu4-past-tense/`、`.../starters-movers/`、`.../flyers/`。

> 如果之前线上是 `https://<用户名>.github.io/<仓库名>/pu4-past-tense/`，现在主页在 `https://<用户名>.github.io/<仓库名>/`，两者同源，浏览器里的旧积分/宠物会直接沿用（前提是同一个 GitHub 用户名和同一个浏览器）。
