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
  ├ game-data.js           共用数据 + 经济系统：3 个宠物系列（各 25 级形态）、宠物/粮食/心愿数据、存档读写、积分结算规则
  ├ pets/                  3 个宠物系列 × 25 级形态图片（WebP 480×617）：robot/ 机器人 Nova（robot-pet-25 原稿）、dino/ 机甲恐龙 Rex（机甲恐龙 原稿）、dragon/ 元素幼龙 Aura（元素幼龙 原稿）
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
- **Challenge Test（挑战测试）**：15 题试卷（A 写出缺失的动词形式 3 题、B 根据句子写出缺失的词 4 题、C 选正确形式填进句子 4 题、D 四选一 4 题），每题 1 分，满分 15。考试过程中**不显示对错**，全部答完才出成绩单（A/B/C/D 各部分得分）；**15 题全对才得奖**（+50，连续全对每次 +10，最高 +100），错一题 0 分；**挑战奖金不受“每项每天前 3 轮才计分”的限制，也不占用这 3 轮名额**。答错的动词照常进错题本。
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
- **Sort It**（参考能力手册的 “Sort the words.” / “Write the words in the correct box.”）：8 个单词 + 4 个主题框（如 Animals / Toys / Home / Places & Directions，每个主题 2 个词）。先点一个单词，再点它的主题框：放对 +2，放错不扣分但这个单词不再得分，并记入错题本；8 个单词全部放完后按正确率结算，算作本模块当天 3 次计分机会之一（规则同普通练习）。
- 答题反馈统一显示单词卡片：单词 + 音标 + 词性 + 英文释义 + 高亮例句；答错再给出 “Remember: …” 提示。
- **Mistake Book**：本模块做错的词自动收录，复习答对就移除；清空需二次确认。
- **Daily 20（每天学 20 个新单词）**：从**还没标记为已学会**的词里每天抽 20 个（同一天刷新/重开不变，存于 `saved.vocabDaily`，第二天自动换一批）。一张一张卡片学：点卡片听发音，点 **“✓ I know it! Next →”** 这个词就在总词汇表里自动标成 **✓ Learned**（和单词卡上的按钮是同一份 `vocabLearned` 数据）；点 **“🤔 Still learning →”** 则不算学会，之后还会再出现。中途退出会记住进度，回来接着学；学完显示总结，可一键 “Practise the skipped” 重学跳过的词。Daily 20 本身不发积分（避免刷卡片）。
- **Challenge Test（挑战测试，仿照课前测的 15 分试卷）**：A. 看英文释义 + 词框写出缺失的单词 3 题；B. 看英文释义 + 挖空原句 + 词框写出缺失的单词或短语 4 题；C. 用词框里的词填空 4 题（词框 4 个词，每词只用一次）；D. 选择正确答案 4 题——**融合多种题型**：Find the Meaning（看词选义，4 选 1）、Find the Word（看义+例句选词，4 选 1）和 Pick One（看句选词，2 选 1）随机混合。每题 1 分（Score x / 15），**答题过程中只给中性高亮、不显示对错**，全部答完才出成绩单和各部分得分；**15 题全对才得奖**（+50，连续全对 +60、+70…最高 +100），错一题 0 分；**挑战奖金不受“每项每天前 3 轮才计分”的限制，也不占用这 3 轮名额**。答错的词照常进本模块错题本。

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
- **宠物系统（已改版：仅保留机器人系列，并新增两个男孩喜欢的系列）**：现在是 **3 个宠物系列，每个系列 1 只宠物、25 个等级、每一级都有独立形象图**（480×617 竖版 WebP，存放在 `shared/pets/<系列>/lv01.webp … lv25.webp`，由 `VQ_DATA.petImg(系列, 等级)` 引用，按脚本自身路径解析，file:// 和 GitHub Pages 都能用）：
  | 系列 | 宠物 | 解锁 | 25 级形态 |
  | --- | --- | --- | --- |
  | Robot Series（机器人系列） | Nova | 初始赠送（免费） | 用 `robot-pet-25/src/lv01–lv25.jpg` 原图（幼体 Baby Bot → … → 创世 Genesis）压缩成 WebP |
  | Mecha Dino Series（机甲恐龙系列） | Rex | 300 积分 | 用 `机甲恐龙/lv01–lv25.jpg` 25 张原图：Baby Rex（爬行幼体）→ 站立/装甲 → 喷气翼 → 火焰核心 → 龙翼/星光翼 → 黄金创世 Genesis Rex |
  | Elemental Dragon Series（元素幼龙系列） | Aura | 600 积分 | 用 `元素幼龙/lv01–lv25.jpg` 25 张原图：Egg Hatch（破壳）→ 白色幼龙 → 火焰 → 紫色闪电 → 冰霜 → 光/双元素 → 星空 → 黄金创世 Genesis Dragon |
  - 等级上限 `MAX_PET_LEVEL = 25`；升级所需 XP：`expNeed(level) = 30 + (level-1)×10`（Lv.1→2 需 30，Lv.24→25 需 260，从 Lv.1 升满共 3480 XP）；积分直接升级的费用等于当前等级所需 XP。
  - 喂食与之前一致：Energy Cookie +20 XP（15 分）/ Power Meal +60 XP（40 分）/ Mystic Fruit +150 XP（90 分）；一次喂食可能连升多级。
  - 每级有英文形态名和一句描述（`PET_STAGES`），宠物卡、首页伙伴条、宠物弹窗、商城都会显示 “Lv.x / 25 · 形态名” 以及 “下一形态” 预览（弹窗里带下一级缩略图）。升级时弹窗里的立绘立即换成新等级的图片。
  - 伙伴条头像改为用当前等级图片圆形裁切；宠物卡 / 弹窗 / 欢迎礼物 / 新伙伴弹窗用 3:4 竖版立绘。猫头鹰/狐狸等旧宠物与旧表情图标已移除。
  - **旧存档自动迁移**：旧版 16 只宠物（m1–m4、u1–u4、t1–t4、b1–b4）会合并成机器人 Nova，等级取旧宠物里最高的那一只（沿用数字，最高 25），经验沿用该宠物；积分、星星、错题本、心愿券、粮食等全部保留。新存档里只会出现 robot / dino / dragon 三个 id。
  - 主页三张任务卡**不再使用宠物图片**，改用居中的大图标（📖 过去式 / 🔤 剑少一二级 / 🚀 剑少三级）+ 卡片配色；剑少一二级首页吉祥物用 Rex Lv.12（机甲恐龙），剑少三级首页用 Aura Lv.12（元素幼龙）。
  - 想换图：直接替换 `shared/pets/<robot|dino|dragon>/lvNN.webp`（建议同样 480×617 或同比例竖图）；`robot-pet-25/`、`机甲恐龙/`、`元素幼龙/` 是原始素材文件夹（共 200MB+），不用推到 GitHub。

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

2. **每个模块的每个题型每天仅前 3 次可增加积分**（替代原来的每日 150 分上限）
   - **每个网页（模块）下，每个题型各算各的 3 次**（按本地日历日期，存于 `saved.daily.rounds[模块][题型]`，刷新/换页面保持，第二天自动清零）：
     - 过去式（pu4-past-tense）：**Choose 3 次、Write 3 次、Fill In 3 次、Mistake Review 3 次**（合计每天最多 12 轮计分）。
     - Starters & Movers / Flyers：**Find the Meaning 3 次、Find the Word 3 次、Spell It 3 次、Write It 3 次、Pick One 3 次、Sort It 3 次、Mistake Review 3 次**（每个词汇页每天最多 21 轮计分）。
     - 各题型互不影响：Choose 用完 3 次，同一页的 Write、Fill In 仍是满的 3 次；不同网页（三个模块）也互不影响。
   - 某个题型第 1–3 轮按正确率正常结算；**同一题型第 4 轮起本轮 +0**：结算页显示 `Daily scoring rounds · only the first 3 rounds of each mission type a day earn points  −X`，并提示 “You have already used all 3 scoring rounds for Choose today. Other missions still earn points — and practice still earns stars and works on your Mistake Book! Points start again tomorrow!”
   - **认真答题很重要**：只要答完一轮（包括正确率低于 60% 的轮次）就会用掉该题型 1 次机会——低于 60% 的轮次本来 0 分，机会也照样消耗，结算页会提醒 “Careful — this round still uses 1 of today's 3 scoring rounds for Choose!”。
   - 某题型机会用完后仍可继续练：**星星、错题本、错题复习毕业**照常有效，只是这个题型不再加积分。
   - 界面显示：各模块首页每个题型卡片下显示 `Today's scoring rounds: x / 3`（用完变灰 `Today 3 / 3 · no more points today`）；模块首页顶部 `Scoring rounds today x / 12`（过去式）或 `x / 21`（词汇页）；主页显示三项合计 `x / 54` 和三个模块小标签（Past Tense x / 12、Starters & Movers x / 21、Flyers x / 21）；商城顶部也显示三项进度。
   - 家长用 Parent Settings 手动设置的积分不受该限制，也不算次数。

3. **Challenge Test（挑战测试，全对才有奖、不占每日计分次数）**
   - 每个模块（过去式、Starters & Movers、Flyers）都有一张 15 题、每题 1 分的试卷（形式仿照机构课前测：A 写缺失的词 / B 写缺失的词或短语 / C 用词框填空 / D 选择正确答案）。
   - 答题过程中**不显示对错、不给每题小分**，15 题全部答完才出成绩单（总分 x / 15 + 各部分得分）。
   - **15 题全对**才得挑战奖金：第一次 **+50**，连续全对（perfect streak）每次 +10：+60、+70、+80、+90，最高 **+100**；中间只要错一题就 0 分，并且连续全对记录清零（下次从 +50 重新开始）。
   - 挑战奖金**不占用也不受“每个题型每天前 3 次计分”限制**（`settleChallenge` 直接加到 `saved.points` 和 `pointsEarned`，不改 `saved.daily.rounds`），所以当天各题型机会都用完后仍然可以靠全对挑战拿奖。
   - 题型融合：词汇挑战的 D 部分混合了 Find the Meaning / Find the Word / Pick One（二选一）三种题型；加上 A 词框写词、B 句子写词、C 词框填空，共 6 种题型；过去式挑战 A–D 分别覆盖“写形式、句子写词、句子选形式、四选一”4 种题型。
   - 答对的题照常计入 `totalCorrect / bestStreak`，答错的题照常进错题本，挑战本身不限次数。满分时给 3 星并计入 `totalStars`（挑战不发“星星奖励分”，只有全对奖金）。
   - 想调难度/奖金：改 `shared/game-data.js` 里的 `CHALLENGE = { size:15, basePrize:50, step:10, maxPrize:100 }`；各模块题型数量在各页的 `CH_PARTS`。

**为什么这样定**：正确率低于 60% 一分不得，直接消除“乱点刷题”；60%–89% 的折扣让“认真做对”比“刷题数量”更划算；“每个题型每天前 3 次计分”让每个练习模式都能拿到积分，但每个模式只计前 3 轮，而且低正确率的轮次也会消耗该题型的一次机会，促使用心答题；机会用完后仍然可以为了星星和错题本继续练。挑战测试则用“全对才发 +50 以上、不占任何题型的 3 次机会”来鼓励孩子认真检查每一题。若想调整强度，改 `shared/game-data.js` 里的 `DAILY_ROUNDS = 3`（每个题型每天计分轮数）、`ROUND_TYPES`（各模块的题型列表）和 `ACC_TIERS`（正确率档位），以及 `Q_POINTS`（每题基础分：过去式 Choose 2 / Write 3 / Fill In 3；词汇 Find the Meaning 2 / Find the Word 2 / Write It 2 / Pick One 2 / Sort It 2（每个单词）/ Spell It 3）。旧存档（`daily.earned` 或旧的 `rounds: { past, sm, fl }` 数字格式）会自动迁移成新的 `daily.rounds[模块][题型]` 格式（当天从 0 开始），积分、宠物等不受影响。

**星星（⭐ Stars）现在有什么用？**
- 每轮普通练习结束按正确率给 1–3 星（≥90% 3 星、≥70% 2 星、≥50% 1 星），**每颗星在当轮结算时折算成 +3 积分**（只有在本模块当天的计分轮次里才折算，机会用完或正确率低于 60% 时没有）；累计的 `totalStars` 会显示在主页和各模块首页，是一个荣誉统计。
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
