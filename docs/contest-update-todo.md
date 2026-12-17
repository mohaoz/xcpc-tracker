# 比赛补录与 QOJ 更新待办

本表维护 2025／2026 参考表的 49 条记录（24＋25），以及后续补录任务。最初对照基线是 2026-09-07 的 `104036c`；未勾选条目的题数、来源和日期可能仍反映该批次，应以[正式目录](../catalog/default-catalog.min.json)复核，不能直接据此覆盖现有数据。本次文档清理没有重新核验所有上游链接。

操作步骤统一见[数据维护说明](../scripts/README.md)；本页只记录候选、问题和完成证据。无完整题单的赛程候选另见[待补题单](2026-contests-pending-problem-lists.md)。日常 `catalog:refresh` 是离线校验与资产生成，不是联网抓取、导入或目录重建。

## 已完成批次

- 2026-12-17 通过多源 CI 自动同步补入 2026 ICPC 沈阳区域赛（11 月 15 日，13 题，Universal Cup 公开页 `contest.ucup.ac/contest/4926?v=1` → `QOJ 4926?v=1`），银牌边界第 120、121 名同为 4 题 327 分钟，牌线暂留空；目录累计 268 场、3308 题。同批按上游 SRK `6fb76ce2` 解除 2026 东北地区赛与 2023 广东省赛阻塞，补齐原赛日期、RankLand 榜单及明确牌线（东北 5/4/3、广东 7/5/3）；为 2026 福州邀请赛补入经 SRK 与 XCPC Rating 核验的 QOJ 3784 镜像、13 题标签与 Rating，为 2026 上海市赛、沈阳邀请赛等补挂原赛 RankLand / XCPCIO Board 榜单，并同步 XCPC Rating `BlendRating v2`（+39 新 Rating、刷新 1768 题，自动隔离东北/广东两场未修复的错位标题）。见[本批次回执](../fixtures/imports/auto-sync/2026-12-17-sync-receipt.json)与[QOJ 核验题单](../fixtures/imports/qoj/2026-12-17-shenyang-fuzhou-reviewed.json)。

- 2026-12-02 继续按本赛季比赛逐场对账，为 2026 ICPC 成都站补入 [Gym 106799](https://codeforces.com/gym/106799) 的 13 题镜像，并按用户提供的 [QOJ 4931](https://qoj.ac/contest/4931) 补录 2019 ICPC 沈阳站 13 题。历史沈阳题单已与原始 DOMjudge 榜单逐题核对，牌线和 Rating 待核验。目录累计 267 场、3295 题。见[本批次回执](../fixtures/imports/catalog-completion/2026-12-02-season-followup.json)与[赛季待补题单](2026-contests-pending-problem-lists.md)。

- 2026-12-02 补入 ICPC 武汉站（11 月 1 日，13 题）和第七届辽宁省赛（11 月 14 日，14 题），目录累计 266 场、3282 题。辽宁采用省内正式组，Au/Ag/Cu 为 9/6/3。武汉银牌边界第 111、112 名同为 4 题、546 分钟，牌线待核验；两场 XCPC Rating 均缺逐题标题和 CF/QOJ 链接，Rating 暂留空。见[本批次回执](../fixtures/imports/catalog-completion/2026-12-02-wuhan-liaoning.json)和[榜单审核](../fixtures/imports/rankland/2026-12-02-wuhan-liaoning.json)。

- 2026-11-09：新增 ICPC 成都站（2026-10-25，13 题）、CCPC 女生赛（2026-11-01，12 题）和第 22 届湖南省赛（2026-10-25，11 题），共 36 题及 36 个 Rating。完整 QOJ/CF 浏览器题单与固定 SRK、原赛 RankLand 页面逐题核对，累计 264 场、3255 题。成都明确牌线为 6/5/3，湖南为 5/3/1；女生赛的 `submitted` 奖项分母规则尚未支持，保留缺口，不套用估算。见[本批次回执](../fixtures/imports/catalog-completion/2026-11-09-additions.json)和[榜单审核](../fixtures/imports/rankland/2026-11-09-additions.json)。此前待补表中的成都、女生赛日期来自赛程线索，本次以已核验原赛日期为准。

- 2026-11-02：新增 CCPC 长春站、ICPC 西安站，各 13 题，共 26 个 Rating。两场原赛日期均为 2026-10-18，已核验独立 RankLand 页面和逐题 QOJ 映射；当前累计 261 场、3219 题。长春明确牌线为 7/6/4；用户确认西安边界韶关获奖后，补西安明确牌线 4/4/3，见[本批次记录](#2026-11-02-长春西安补录)。

- 2026-10-01 后续：用户QOJ12场150题新增3场37题及113个镜像映射；全部公开RankLand152场／Board143场重新获取，Rating既有数值与标签重审。累计258场3180题，1706个Rating，123场明确奖项／28场估算。全目录QOJ204导出、CF需认证题单及品题完整榜单仍单独标为未完成，见[当前覆盖与回执](catalog-completion-2026-10-01.md#后续-qojrating-与全来源刷新当前结果)。

- 2026-10-01：补入 2023／2024／2025 广西三场 38 题、2018 World Finals 的 11 题 CF 映射；补 14 条榜源、127 个原赛时间、62 个 Rating，并更新 682 题标签。8 场补牌线、8 条估算替换为明确奖项、31 条估算校正；12 条资格／终榜／并列无法证明的估算撤下并保留旧值。完整口径、来源及剩余阻塞见[本轮结论](catalog-completion-2026-10-01.md)。
- 2026-09-08：黑龙江、福建邀请赛、重庆，3 场／39 题，见 [CF 审核题单](../fixtures/imports/codeforces/2026-xcpc-problem-lists.json)。
- 2026-09-09：网络赛 I、深圳、浙江、西安、武汉、山东、上海、沈阳，8 场／103 题，见 [QOJ 审核题单](../fixtures/imports/qoj/2026-xcpc-problem-lists.json)。带 `?v=` 的重试及空题单错误已修复；原始导出保存在同目录。
- 2026-09-14：网络赛 II，QOJ 4113 A–L 共 12 题，见 [用户保存页面的审核结果](../fixtures/imports/qoj/2026-online-ii-problem-list.json)。未导入保存页面中的个人状态。
- RankLand 榜单迁移及南昌错配修正见 [审核结论](../fixtures/imports/rankland/2026-09-audit.json)，后续 XCPCIO 补录及阻塞组别见 [补录证据](../fixtures/imports/xcpcio-2026-gap-awards.json)。版本变更见 [CHANGELOG](../CHANGELOG.md)。

西安保留 QOJ 3766 默认 Universal Cup 镜像题单，未替换为 `?v=1`。黑龙江参考表与 Gym 日期不同，现场日期仍待核验；重庆只记录已知日期，未推断开赛时刻。

## 当前牌线缺口（2026-09-17）

本节保留 9 月 17 日的历史审计说明；10 月 1 日全量复核后当前为 36 场有榜源但无可发布牌线、71 场尚无已核实独立原赛榜源，详见[最新结论](catalog-completion-2026-10-01.md)。不能将下列旧计数当作当前完整状态。

已补南昌、2025 CCPC 女生赛的官方比例规则；2025 东北邀请赛采用最高邀请赛组的官方名额；2018 焦作、沈阳改用原赛正式队估算。结果见[规则补录](../fixtures/imports/rankland/2026-09-17-official-ratios.json)、[可信替换](../fixtures/imports/rankland/2026-09-17-verified-replacements.json)。

当前有榜单来源但没有可发布牌线的比赛共 **24 场**，不能把“存在榜单”直接等同于“奖项可推断”：

| 原因 | 比赛 |
| --- | --- |
| 边界同解题数、同罚时，尚未审核并列奖牌规则（12 场） | 2018–2019 EC Final、2018–2019 徐州、2019 EC Final、2022 第六届河北省赛、2021 CCPC 哈尔滨、2023 ICPC 网络赛 I、2024 长春邀请赛／吉林第17届、2024 东北邀请赛／东北第18届、2024 CCPC 网络赛、2024 ICPC 网络赛 I、2024 ICPC 网络赛 II、2026 ICPC 网络赛 I |
| 逐题通过结果与总解题数冲突（1 场） | 2025 福建邀请赛／第12届福建省赛 |
| 缺少明确正式队资格标记（2 场） | 第15届吉林省赛、第18届吉林省赛；不能沿用全榜估算 |
| 最高组／资格映射不明确（2 场） | 第14届陕西省赛、2026 GBA |
| 旧估算混合高低组或未证明最高组（6 场） | 2023 第七届河北省赛、2020 第17届浙江省赛、2021 第18届浙江省赛、2022 第19届浙江省赛、2024 浙江省赛、2025 四川省赛；已有 SRK 镜像没有足够组别映射，不能用它重新生成全榜估算 |
| 当前只有未接入的 Pintia 榜单（1 场） | 2026 福州邀请赛／第13届福建省赛 |

此外，2018–2019 南京、2018–2019 China Multi-Provincial、2022 上海大学生赛、CCPC 2016–2017 Finals、2019 CCPC 哈尔滨这 5 场没有独立原赛榜单映射，其 CF Gym 估算也已撤下，不计入上述 24 场。Gym 的 CONTESTANT 不能证明原现场正式队身份。

首轮正式资格核验 77 条旧估算，撤下 13 条、其中 3 场获可靠替换；[最高组复核](../fixtures/imports/rankland/2026-09-17-highest-group-audit.json) 再撤下 7 条，其中 [2025 浙江替换为本科组官方牌线](../fixtures/imports/rankland/2026-09-17-highest-group-replacement.json)。当前保留 59 条正式队／组别核验后的比例估算。旧值与资格证据保存在[首轮审计附件](../fixtures/imports/rankland/2026-09-17-estimate-eligibility.json)及最高组复核附件中，不删除比赛、题目或个人记录。

## 参考与完成标准

- `26-行号` 对应 `/Users/mohao/Downloads/26赛季省赛邀请赛训练补题汇总.xlsx`，工作表 `工作表1`，数据范围 `A3:E26`。
- `25-行号` 对应 `/Users/mohao/Downloads/25赛季省赛邀请赛训练补题汇总.xlsx`，工作表 `工作表1`，数据范围 `A3:D27`。
- 原表 A 列为简称，B 列为官方名称及榜单超链接，C 列为日期，D 列为补题入口；下文日期按原表 Excel 日期转换，保留原始链接中的版本和分组参数。
- **新增候选**：参考链接尚未匹配到正确的已收录比赛，补录前仍需按标题、年份、别名排重。**已收录待复核**：已匹配到 catalog 记录，待核对题单、来源及尚缺的 QOJ 映射。**链接冲突待核验**：参考入口与比赛身份不一致。
- 复选框表示该条目的核验／补录工作完成；已收录的条目也须复核后再勾选。表格只提供比赛与补题入口，没有逐题列表。
- 新增比赛须连同复核后的题号、标题、题目链接及来源映射一起进入 catalog；已有比赛保留内部 ID，补充来源与别名。未取得完整题单的条目继续留在文档。
- 表中写着 `Gym / QOJ` 的单元格实际只包含一个 Gym 超链接，QOJ 入口另待核验。仅有牛客／PTA 的条目先保留候选与人工参考，不据此扩展运行时同步平台。
- 两个 Codeforces 邀请入口保留原表单元格位置，后续在有权限的账号下确认比赛 ID。

## 优先处理

- [x] **2026-09-28 目录更新**：补录 CCPC 网络赛、北京、秦皇岛/河北、ICPC 贵州、香港联合赛五场共 62 题；补充南昌官方 CF 和网络赛 II CF 镜像。审核题单见 [本批次记录](../fixtures/imports/codeforces/2026-09-28-problem-lists.json)。QOJ 新映射与新比赛牌线另待审核，未将 72 场 Rating 元数据变化批量应用。

- [x] **QOJ 4071：2026 ICPC 网络赛第一场**。比赛日期 2026-09-06，标题为 The 2026 ICPC Asia East Continent Online Contest (I)，入口为 [QOJ 4071](https://qoj.ac/contest/4071)。此前已从[公开分类](https://qoj.ac/category/763)确认 A–N 共 14 题；已按用户导出补录全部 14 题。
- [x] **复核原表疑似错链**。`26-07`（CCPC 河南）和 `26-15`（东北地区赛）D 列错误指向 Gym 106551，属于 ICPC 南昌。2026-10-01 已从公开 QOJ 列表／题页核实正确入口分别为 [3935](https://qoj.ac/contest/3935) 和 [3934](https://qoj.ac/contest/3934)；两场完整题单已由用户浏览器导出并审核入库；东北原赛榜单存在题目映射冲突，仍单独阻塞。
- [x] **修正 2025 南昌两场比赛的榜单错配**。CCPC 南昌已移除误挂的 ICPC 榜单，使用独立 RankLand 来源；审核证据见 [RankLand 审核目录](../fixtures/imports/rankland/)。不要重新挂回旧来源。

## 2026 赛季：24 条

- [x] **26-03 深圳邀请赛**（2026-04-11；已补录）
  名称／榜单：[2026 年 ICPC 国际大学生程序设计竞赛全国邀请赛（深圳）](https://board.xcpcio.com/icpc/51st/shenzhen-invitational?group=official)。补题：[QOJ 3588?v=1](https://qoj.ac/contest/3588?v=1)。已补录 13 题，内部 ID 为 `fca291f3-d017-5cd3-9298-63a1b624b39e`。

- [x] **26-04 浙江省赛**（2026-04-25；已补录）
  名称／榜单：[「睿琪杯」浙江省第 23 届大学生程序设计竞赛](https://board.xcpcio.com/provincial-contest/2026/zhejiang?group=undergraduate)。补题：[QOJ 3749?v=1](https://qoj.ac/contest/3749?v=1)。已补录 13 题，内部 ID 为 `a9098c59-44d3-5586-8b15-837d828f90b4`。

- [x] **26-05 西安邀请赛**（2026-05-02；已补录）
  名称／榜单：[第 51 届 ICPC 国际大学生程序设计竞赛邀请赛西安站](https://board.xcpcio.com/icpc/51st/xian-invitational?group=official)。补题：[QOJ 3766](https://qoj.ac/contest/3766)。已补录 14 题，内部 ID 为 `b6069f69-bc27-5966-a6e1-467028aebdcd`。

- [x] **26-06 北京市赛**（2026-05-10；已补录）
  名称／榜单：[2026年北京市大学生程序设计竞赛](https://pintia.cn/rankings/2048682058783719424)。已按 [Gym 106694](https://codeforces.com/gym/106694) 补录 12 题（2026-09-28）；QOJ 映射另待用户浏览器导出。

- [x] **26-07 CCPC河南省赛**（2026-05-10；12题、原赛榜单与明确奖项已核验）
  名称／榜单：[第 8 届 CCPC 河南省大学生程序设计竞赛](https://board.xcpcio.com/provincial-contest/2026/henan)。原表 Gym 106551 属于 ICPC 南昌；正确入口已核实为 [QOJ 3935](https://qoj.ac/contest/3935)。待用户浏览器完整比赛页导出后审核 A–L，不直接使用列表页候选导入。

- [ ] **26-08 黑龙江省赛**（原表日期 2026-05-10；已补录，日期／QOJ 待核验）
  名称／榜单：[第二十一届黑龙江省大学生程序设计竞赛](https://pintia.cn/rankings/2049414294076952576)。补题：[Gym 106534](https://codeforces.com/gym/106534)（原表标 `Gym / QOJ`）。2026-09-08 已补录 A–M 共 13 题及 PTA 榜单，内部 ID 为 `411cc95d-3733-5a0b-8806-ab17b43f8838`；因参考表与 Gym 日期不同，`startAt` 暂留空，待核验现场日期并补查 QOJ 来源。

- [ ] **26-09 陕西省赛**（2026-05-16；已收录待复核）
  名称／榜单：[第 14 届陕西省国际大学生程序设计竞赛](https://board.xcpcio.com/provincial-contest/2026/shaanxi)。补题：[Gym 106532](https://codeforces.com/gym/106532)（原表标 `Gym / QOJ`）。catalog 已有 13 题；复核题单并补查 QOJ 映射。

- [ ] **26-10 ICPC南昌邀请赛**（2026-05-17；已收录待复核）
  名称／榜单：[2026 年 ICPC 国际大学生程序设计竞赛全国邀请赛（南昌）暨江西省赛](https://board.xcpcio.com/icpc/51st/jiangxi-invitational)。补题：[Gym 106551](https://codeforces.com/gym/106551)。catalog 已有 13 题；复核来源，避免与 `26-07`、`26-15` 错配。

- [x] **26-11 武汉邀请赛**（2026-05-17；已补录）
  名称／榜单：[2026 年 ICPC 国际大学生程序设计竞赛全国邀请赛（武汉）暨湖北省赛](https://board.xcpcio.com/icpc/51st/wuhan-invitational)。补题：[QOJ 3799?v=1](https://qoj.ac/contest/3799?v=1)。已补录 13 题，内部 ID 为 `b9a24afb-e623-5fd8-b97f-d7c71de3f8b6`。

- [ ] **26-12 江苏省赛/广东省赛**（2026-05-17；已收录待复核）
  名称／榜单：[2026 年江苏省大学生程序设计竞赛 / 广东省第二十三届大学生程序设计竞赛](https://board.xcpcio.com/provincial-contest/2026/jiangsu?group=official)。补题：[Gym 106550](https://codeforces.com/gym/106550)（原表标 `Gym / QOJ`）。catalog 分为江苏、广东两场，各 12 题；复核共用题单及各自榜单，并补查 QOJ 映射。

- [ ] **26-13 吉林省赛**（2026-05-23；已收录待复核）
  名称／榜单：[第 19 届吉林省大学生程序设计竞赛](https://board.xcpcio.com/provincial-contest/2026/jilin)。补题：[Gym 106567](https://codeforces.com/gym/106567)（原表标 `Gym / QOJ`）。catalog 已有 13 题；复核题单并补查 QOJ 映射。

- [x] **26-14 秦皇岛邀请赛**（2026-05-24；已补录）
  名称／榜单：[CCPC2026-秦皇岛全国邀请赛暨河北省赛](https://cpc.csgrandeur.cn/outrank/rank?outrank_uuid=88998553-ce66-46ec-a062-1beb357d774c)。已按 [Gym 106695](https://codeforces.com/gym/106695) 补录 13 题（2026-09-28）；尚未审核组别牌线。

- [x] **26-15 东北地区赛**（2026-05-24；12 题、原赛时间、RankLand 榜单及明确牌线 5/4/3 已核验）
  名称／榜单：[第二十届东北地区大学生程序设计竞赛](https://rl.algoux.cn/collection/official?rankId=northeastcpc20th)。原表 Gym 106551 属于 ICPC 南昌；正确入口为 [QOJ 3934](https://qoj.ac/contest/3934)。2026-12-07 上游 SRK（`6fb76ce2`）修复题号后已逐题核验一致，2026-12-17 补齐原赛时间、RankLand 榜单与明确牌线；XCPC Rating 错位标题继续隔离。

- [ ] **26-16 CCPC南昌邀请赛**（2026-05-24；已收录待复核）
  名称／榜单：[2026 CCPC 中国大学生程序设计竞赛全国邀请赛（南昌）](https://board.xcpcio.com/ccpc/12th/nanchang-invitational)。原表补题入口待补充；2026-09-28 已核对并同时保留官方 [Gym 106696](https://codeforces.com/gym/106696) 和民间 [Gym 106554](https://codeforces.com/gym/106554)，两套 A–M 逐题映射共用原内部 ID；QOJ 来源仍待核验。

- [ ] **26-17 ICPC河南省赛**（2026-05-24；新增候选）
  名称／榜单：[第 17 届 ICPC 河南省大学生程序设计竞赛](https://board.xcpcio.com/provincial-contest/2026/henan-icpc?group=official)。原表补题入口待补充；待查找可靠题单，注意与 CCPC 河南分开。

- [x] **26-18 山东省赛**（2026-05-24；已补录）
  名称／榜单：[2026 年山东省大学生程序设计竞赛](https://board.xcpcio.com/provincial-contest/2026/shandong?group=official)。补题：[QOJ 3767](https://qoj.ac/contest/3767)。已补录 13 题，内部 ID 为 `965d670a-c551-5dda-a280-33fc2229feaf`。

- [x] **26-19 福州邀请赛**（2026-05-30；已补全 CF/QOJ 双源、13 题标签与 Rating）
  名称／榜单：[第十三届福建省大学生程序设计竞赛 暨2026年CCPC全国邀请赛（福州）](https://rl.algoux.cn/collection/official?rankId=ccpc2026invitational-fuzhou)。补题：[Gym 106565](https://codeforces.com/gym/106565)、[QOJ 3784](https://qoj.ac/contest/3784)。2026-09-08 已补录 A–M 共 13 题，2026-12-17 核对 SRK 与 XCPC Rating 补入 QOJ 3784 映射、I 题中文别名「限号出行」及 13 题标签与 Rating。

- [ ] **26-20 四川省赛**（2026-05-31；已收录待复核）
  名称／榜单：[第十八届四川省大学生程序设计竞赛](https://board.xcpcio.com/provincial-contest/2026/sichuan?group=official)。补题：[Gym 106570](https://codeforces.com/gym/106570)（原表标 `Gym / QOJ`）。catalog 已有 12 题；复核题单并补查 QOJ 映射。

- [ ] **26-21 广西邀请赛**（2026-05-31；新增候选）
  名称／榜单：[第九届广西大学生程序设计大赛暨2026邀请赛](https://ac.nowcoder.com/acm/contest/136164#rank)。补题：[牛客 136164](https://ac.nowcoder.com/acm/contest/136164#question)。先保留参考，查找 CF／QOJ 镜像或可人工核验的完整题单。

- [ ] **26-22 内蒙古区赛**（2026-05-31；新增候选）
  名称／榜单：[“绿盟杯”内蒙古自治区第十九届大学生程序设计竞赛](https://pintia.cn/rankings/2057393074358124544)。补题：[PTA 题集入口](https://pintia.cn/market/item/2061646727891632128)。先保留参考，查找 CF／QOJ 镜像或可人工核验的完整题单。

- [ ] **26-23 贵州邀请赛**（2026-06-07；新增候选）
  名称／榜单：[2026 CCPC 中国大学生程序设计竞赛全国邀请赛（贵州）暨贵州省赛](https://board.xcpcio.com/ccpc/12th/guizhou-invitational?group=official)。D23 为 Gym 邀请入口，待确认比赛 ID 与可访问题单。第三方文章指向的 695551 在 2026-10-02 用户 API 导出中返回 target_unavailable，仅保留未核实线索，不要求重复尝试。原表 E23 备注“题目质量较差且有错题”，作为未核实反馈保留，待核验具体题目及修正情况。

- [x] **26-24 重庆市赛**（2026-06-14；已补录）
  名称／榜单：[重庆市第十四届大学生程序设计大赛](https://pintia.cn/rankings/2064240000901931008)。补题：[Gym 106589](https://codeforces.com/gym/106589)。2026-09-08 已补录 A–M 共 13 题及 PTA 榜单，内部 ID 为 `a218c192-1ca0-50e3-886c-95286d773f1d`；仅记录参考表提供的日期，没有推断开赛时刻。

- [x] **26-25 上海市赛**（2026-07-26；已补录）
  名称／榜单：[“华为智联杯”无线程序设计大赛暨2026年上海市大学生程序设计竞赛](https://board.xcpcio.com/provincial-contest/2026/shanghai)。补题：[QOJ 3944](https://qoj.ac/contest/3944)。已补录 10 题，内部 ID 为 `e7f754fb-7c45-5a17-8549-5fc0c7bde688`。

- [x] **26-26 沈阳邀请赛**（2026-07-29；已补录）
  名称／榜单：[2026 年 ICPC 国际大学生程序设计竞赛全国邀请赛（沈阳）](https://board.xcpcio.com/icpc/51st/shenyang-invitational?group=official)。补题：[QOJ 3945](https://qoj.ac/contest/3945)。已补录 13 题，内部 ID 为 `f6802fb9-74a6-5029-9a19-e0f5cfaf7645`。

## 2025 赛季：25 条

- [ ] **25-03 北京市赛/小米邀请赛**（2025-04-20；已收录待复核）
  名称／榜单：[2025年北京市大学生程序设计竞赛暨“小米杯”全国邀请赛](https://pintia.cn/rankings/1911705434392723456)。补题：[Gym 105851](https://codeforces.com/gym/105851)。catalog 已有 11 题及 QOJ 1986 来源；复核来源映射与榜单。

- [ ] **25-04 浙江省赛**（2025-04-26；已收录待复核）
  名称／榜单：[「睿琪杯」浙江省第 22 届大学生程序设计竞赛](https://board.xcpcio.com/provincial-contest%2F2025%2Fzhejiang?group=official)。补题：[QOJ 2021?v=1](https://qoj.ac/contest/2021?v=1)。catalog 已有 13 题；复核版本及逐题映射。

- [ ] **25-05 武汉邀请赛**（2025-04-27；已收录待复核）
  名称／榜单：[第 50 届 ICPC 国际大学生程序设计竞赛邀请赛武汉站](https://board.xcpcio.com/icpc%2F50th%2Fwuhan-invitational?group=official)。补题：[Gym 105901](https://codeforces.com/gym/105901)。catalog 已有 13 题及 QOJ 2025?v=1 来源；复核逐题映射。

- [ ] **25-06 西安邀请赛**（2025-05-04；新增候选）
  名称／榜单：[第 50 届 ICPC 国际大学生程序设计竞赛邀请赛西安站](https://rl.algoux.cn/collection/official?rankId=icpc2025invitational-xi_an)。原表补题入口待补充；待查找可靠题单。

- [ ] **25-07 重庆市赛**（2025-05-10；已收录待复核）
  名称／榜单：[第十三届重庆市大学生程序设计竞赛](https://pintia.cn/rankings/1917126683478355968)。补题：[Gym 105887](https://codeforces.com/gym/105887)。catalog 已有 12 题；复核题单与榜单，并补查 QOJ 来源。

- [ ] **25-08 陕西省赛**（2025-05-10；已收录待复核）
  名称／榜单：[第十三届陕西省国际大学生程序设计竞赛](https://board.xcpcio.com/provincial-contest%2F2025%2Fshaanxi?group=official)。补题：[Gym 105891](https://codeforces.com/gym/105891)。catalog 已有 13 题；复核题单并补查 QOJ 来源。

- [ ] **25-09 河南省赛**（2025-05-10；新增候选）
  名称／榜单：[2025 ICPC 河南省大学生程序设计竞赛](https://board.xcpcio.com/provincial-contest%2F2025%2Fhenan?group=official)。补题：[牛客 110308](https://ac.nowcoder.com/acm/contest/110308)。查找 CF／QOJ 镜像或可人工核验的完整题单，注意与 CCPC 河南分开。

- [ ] **25-10 黑龙江省赛**（2025-05-11；新增候选）
  名称／榜单：[第二十届黑龙江省大学生程序设计竞赛](https://pintia.cn/rankings/1915280742287147008)。补题：[PTA 题集入口](https://pintia.cn/market/item/1939947583086477312)。先保留参考，查找 CF／QOJ 镜像或可人工核验的完整题单。

- [ ] **25-11 河北省赛**（2025-05-17；已收录待复核）
  名称／榜单：[第九届河北省大学生程序设计竞赛](https://board.xcpcio.com/provincial-contest%2F2025%2Fhebei?group=official)。补题：[Gym 105909](https://codeforces.com/gym/105909)。catalog 已有 13 题及 QOJ 2629 来源；复核逐题映射。

- [ ] **25-12 新疆省赛**（2025-05-17；新增候选）
  名称／榜单：[2025年ICPC新疆维吾尔自治区大学生程序设计竞赛](https://ac.nowcoder.com/acm/contest/109791#rank)。补题：[牛客 109791](https://ac.nowcoder.com/acm/contest/109791#question)。先保留参考，查找 CF／QOJ 镜像或可人工核验的完整题单。

- [ ] **25-13 南昌邀请赛/江西省赛**（2025-05-18；已收录待复核，榜单映射冲突）
  名称／榜单：[第 50 届 ICPC 国际大学生程序设计竞赛邀请赛南昌站暨 ICPC 江西省大学生程序设计竞赛](https://board.xcpcio.com/icpc%2F50th%2Fnanchang-invitational?group=icpc)。补题：[Gym 105911](https://codeforces.com/gym/105911)。ICPC 记录已有 13 题；与 `25-25` 一起核验榜单归属，不合并两场比赛。

- [ ] **25-14 吉林省赛**（2025-05-24；已收录待复核）
  名称／榜单：[第 18 届吉林省大学生程序设计竞赛](https://board.xcpcio.com/provincial-contest%2F2025%2Fjilin?group=A)。补题：[Gym 105922](https://codeforces.com/gym/105922)。catalog 已有 12 题及 QOJ 2033 来源；复核逐题映射。

- [ ] **25-15 东北邀请赛/东北省赛**（2025-05-25；已收录待复核）
  名称／榜单：[2025 年 CCPC 全国邀请赛（东北）暨第十九届 CCPC 东北地区大学生程序设计竞赛](https://board.xcpcio.com/ccpc/11th/northeastern?group=NE-A)。补题：[Gym 105924](https://codeforces.com/gym/105924)。catalog 已有 12 题；复核题单并补查 QOJ 来源。

- [ ] **25-16 山东省赛**（2025-05-25；已收录待复核）
  名称／榜单：[2025年山东省大学生程序设计竞赛](https://board.xcpcio.com/provincial-contest%2F2025%2Fshandong?group=official)。补题：[Gym 105930](https://codeforces.com/gym/105930)。catalog 已有 13 题及 QOJ 2040 来源；复核逐题映射。

- [x] **25-17 广西邀请赛暨省赛**（2025-05-25；已补录）
  2026-10-01 按 [Gym 106707](https://codeforces.com/gym/106707) 和原始比赛 PDF 补 A–L 共 12 题、核实比赛时间及原赛榜单。B 题现名 Metronome for Corgi，保留原名 Beats 为已核实别名。QOJ 4120 仅列入待导出候选，未猜测 QOJ 题目映射。原 [牛客 110811](https://ac.nowcoder.com/acm/contest/110811) 保留为赛程／名称证据。

- [ ] **25-18 江苏省赛/广东省赛**（2025-06-02；已收录待复核）
  名称／榜单：[「华为杯」2025 年江苏省大学生程序设计竞赛 / 2025 年广东省大学生程序设计竞赛](https://board.xcpcio.com/provincial-contest%2F2025%2Fjiangsu?group=official)。补题：[Gym 105945](https://codeforces.com/gym/105945)。catalog 目前合为一条记录，共 12 题，并有 QOJ 2058?v=1 来源；复核共用题单、日期和两省榜单的表达。

- [ ] **25-19 郑州邀请赛/CCPC河南省赛**（2025-06-02；已收录待复核）
  名称／榜单：[2025 CCPC 全国邀请赛（郑州）暨第七届 CCPC 河南省赛](https://board.xcpcio.com/ccpc%2F11st%2Fzhengzhou-invitational?group=official)。补题：[Gym 105941](https://codeforces.com/gym/105941)。catalog 已有 13 题；原表榜单路径含 `11st`，catalog 为 `11th`，待核验链接并补查 QOJ 来源。

- [ ] **25-20 四川省赛**（2025-06-08；已收录待复核）
  名称／榜单：[2025 四川省大学生程序设计竞赛](https://board.xcpcio.com/provincial-contest%2F2025%2Fsichuan?group=official)。补题：[Gym 105949](https://codeforces.com/gym/105949)。catalog 已有 12 题及 QOJ 2152 来源；复核逐题映射。

- [x] **25-21 贵州省赛**（2025-06-08；新增候选）
  2026-10-02 已审核用户授权导出的 [Gym 615540](https://codeforces.com/gym/615540) 完整 A–M 13 题，与 [RankLand 原赛](https://rl.algoux.cn/collection/official?rankId=gzcpc2025) 及 XCPC Rating 全部题名／题号一致。补录 2025-06-08 原赛、13 个 Rating 和明确奖项；CF 匿名可访问性仍未确认，不标记公开 Gym。见 [审核记录](cf-metadata-import-2026-10-02.md)。

- [ ] **25-22 福建邀请赛暨省赛**（2025-06-21；已收录待复核）
  名称／榜单：[第十二届福建省大学生程序设计竞赛暨2025年CCPC福建邀请赛](https://pintia.cn/rankings/1934898936967766016)。补题：[Gym 105977](https://codeforces.com/gym/105977)。catalog 已有 13 题；复核题单与榜单，并补查 QOJ 来源。

- [ ] **25-23 内蒙古区赛**（2025-06-22；新增候选）
  名称／榜单：[“华讯杯”内蒙古自治区第十八届大学生程序设计竞赛](https://rl.algoux.cn/collection/official?rankId=nmcpc18th)。补题：[PTA 题集入口](https://pintia.cn/market/item/1939950898541187072)。先保留参考，查找 CF／QOJ 镜像或可人工核验的完整题单。

- [ ] **25-24 上海市赛**（2025-07-05；已收录待复核）
  名称／榜单：[「华为智联杯」无线程序设计竞赛暨 2025 年上海市大学生程序设计竞赛](https://board.xcpcio.com/provincial-contest%2F2025%2Fshanghai?group=official)。补题：[Gym 105992](https://codeforces.com/gym/105992)。catalog 已有 13 题及 QOJ 2238 来源；复核逐题映射与标题别名。

- [ ] **25-25 CCPC南昌邀请赛/江西省赛**（2025-09-13；已收录，旧榜单错配已修正，逐题映射待复核）
  名称／榜单：[2025 CCPC 全国邀请赛（南昌）暨第二届江西省赛](https://board.xcpcio.com/ccpc%2F11st%2Fnanchang-invitational?group=official)。补题：[QOJ 2521](https://qoj.ac/contest/2521)。catalog 已有 13 题；误挂的 ICPC 榜单已移除，当前使用 RankLand `ccpc2025invitational-nanchang`。原表 `11st` 链接仅作原始证据保留，逐题映射仍待复核。

- [ ] **25-26 湖南省赛**（2025-10-12；已收录待复核）
  官方名称：湖南省第二十一届大学生计算机程序设计竞赛。原表没有榜单超链接；补题：[Gym 106139](https://codeforces.com/gym/106139)。catalog 已有 11 题及 QOJ 2566 来源；复核逐题映射并补查榜单。

- [ ] **25-27 辽宁省赛**（2025-11-15；已收录待复核）
  名称／榜单：[第六届辽宁省大学生程序设计竞赛](https://board.xcpcio.com/provincial-contest/2025/liaoning?group=official)。补题：[Gym 106380](https://codeforces.com/gym/106380)。catalog 已有 13 题及 QOJ 2642 来源；复核逐题映射与别名。

## 2026-11-02 长春、西安补录

- [x] 用户浏览器导出 [QOJ 长春 4582](https://qoj.ac/contest/4582)、[QOJ 西安 4593](https://qoj.ac/contest/4593) 的完整 A–M 题单，逐题核对题名、ID、链接、版本与唯一归属；补入两场及 26 个数值 Rating。分类状态全部为 unknown，未生成标签。见[题单审核](../fixtures/imports/qoj/2026-11-02-changchun-xian-reviewed.json)及[变更回执](../fixtures/imports/catalog-completion/2026-11-02-changchun-xian.json)。
- [x] 长春牌线：撤回将 CCPC26 展示扩展误判为排名变化的阻塞理由。301 个正式队，金银铜名额为 30/60/90，累计边界第 30/90/180 个正式队，solved 为 7/6/4；原始罚时和按分钟比较的三条边界均一致且不并列，已补明确牌线。原提案及纠正证据均保留。
- [x] 西安牌线：用户明确确认铜奖边界由韶关学院「可是雾月真的好可爱」（Team291）获奖，已补明确牌线 4/4/3，铜线第 246 个正式队、3 solved、736 分钟。该确认仅用于本场具体边界，不扩展为通用并列规则。

两场的固定 SRK 提交、内容哈希、当前页面核验及保留的计算提案见[榜单审核记录](../fixtures/imports/rankland/2026-11-02-changchun-xian.json)。

西安共 402 个正式队，SRK 配置的金/银/铜名额为 41/82/123，累计边界为第 41/123/246 个正式队。金线为 4 solved、405 分钟，银线为 4 solved、709 分钟，均不并列；铜边界两队同为 3 solved、736 分钟：韶关学院「可是雾月真的好可爱」（Team291）与浙江育英职业技术学院「miao~」（Team049）。原始 SRK 顺序是 Team291 在前；现有计算器为同分数据添加的 teamId 排序会将 Team049 放在前面，该顺序不能当作官方授奖依据。用户随后确认实际由韶关获奖，已将其记录为铜奖末位队伍，保留此前并列报告、阻塞理由和确认原话。下一支不并列队为 3 solved、759 分钟，铜线数值始终为 3 solved。

## 其他待办

- [ ] 对已收录 CF 比赛补查 QOJ 来源，核验逐题对应后补映射，保留内部 ID 和现有来源。
- [ ] 完善构建期 Gym 题单获取脚本的认证和错误报告。历史批次曾遇到匿名 `contest.standings` 认证失败；后续以实际响应和用户自有权限为准，不把失败当成空题单。
- [ ] 继续核验缺失牌线的榜单资格与最高组别；组别不明、榜单不完整时保留缺口，不能为了完成清单估算数据。
