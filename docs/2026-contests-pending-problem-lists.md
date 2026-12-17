# 2026 待补题目列表比赛

本文件仅用于维护者跟踪尚未取得完整、可核验题目列表的比赛。这里的条目不会进入 `catalog/default-catalog.min.json`，也不会生成到公开站点资源中。

只有在题目序号、标题、题目链接和来源映射全部完成复核后，比赛才可连同题目列表一起加入公开 catalog。

2025／2026 参考表的逐项补录进度、QOJ 入口及批量题单导出步骤见[比赛补录与 QOJ 更新 TODO](contest-update-todo.md)。

2026-10-01 已按正式目录移除 9 月已收录的秦皇岛和 CCPC 网络赛。随后用户已导出并审核12场150题，新增CCPC Final2025、CCPC河南2026、东北2026三场37题。首批 QOJ 导出记录见[候选清单](qoj-export-candidates-2026-10-01.json)；对应原始和审核题单保存在 fixtures/imports/qoj/2026-10-01-*。东北原赛榜单因题目错配仍不挂接。

2026-11-02 已按用户浏览器完整导出补入 CCPC 长春站和 ICPC 西安站，各 13 题；原赛日期均核实为 2026-10-18，移出下表。题单审核见[本批次记录](../fixtures/imports/qoj/2026-11-02-changchun-xian-reviewed.json)，待核验牌线见[比赛补录待办](contest-update-todo.md#2026-11-02-长春西安补录)。

2026-12-02 已补入 ICPC 武汉站和第七届辽宁省赛，共 27 题。下表记录尚待核验的题单及后续赛程，已完赛场次以原赛正式赛日期为准。见[本批次题单审核](../fixtures/imports/qoj/2026-12-02-wuhan-liaoning-reviewed.json)。

2026-12-17 通过多源 CI 自动同步补入 ICPC 沈阳区域赛（2026-11-15，13 题，`QOJ 4926?v=1`，由 Universal Cup Stage 9 公开页与原赛 RankLand 榜单交叉核验），移出下表；同批解除 2026 东北地区赛榜单/牌线阻塞，补齐福州邀请赛（QOJ 3784）的 QOJ 镜像，并将已完赛的 ICPC 上海区域赛移入下表待补题单。见[本批次回执](../fixtures/imports/auto-sync/2026-12-17-sync-receipt.json)。

同日复查了 2026 ICPC 东亚区和 CCPC 第 12 届已完赛场次。三场全国／东亚区网络预选赛、ICPC 西安／成都／武汉、CCPC 长春和女生专场均已收录。成都已补 CF 镜像；QOJ 4931 对应另行补录的 2019 ICPC 沈阳站。赛季范围和日期以[ICPC 北京总部](https://icpc.pku.edu.cn/tzgg/)、[CCPC 组委会](https://ccpc.io/event)和原赛榜单为准，逐题入口核对 [QOJ 东亚区归档](https://qoj.ac/category/763)、[Codeforces Gym](https://codeforces.com/gyms)和 [XCPC Rating](https://hei-maom.github.io/xcpcrating/#/problems)。

## 已完赛，待核验可追踪题单

| 日期 | 比赛 | 已知来源与进度 |
| --- | --- | --- |
| 2026-04-25 | ICPC 新疆赛 | 已有牛客题单，待 CF/QOJ 镜像。[牛客](https://ac.nowcoder.com/acm/contest/134222) · [RankLand](https://rl.algoux.cn/ranklist/xjcpc2026) |
| 2026-05-10、05-24 | 安徽省赛初赛、正式赛 | 有分开的原赛榜单，待 CF/QOJ 题单。[初赛](https://rl.algoux.cn/ranklist/ahcpc2026preliminary) · [正式赛](https://rl.algoux.cn/ranklist/ahcpc2026) |
| 2026-05-24 | 第 17 届 ICPC 河南省大学生程序设计竞赛 - 正式赛 | [XCPCIO Board](https://board.xcpcio.com/provincial-contest/2026/henan-icpc) |
| 2026-05-31 | 广西邀请赛暨第九届广西大学生程序设计大赛 | 已有牛客题单，待 CF/QOJ 镜像。[牛客](https://ac.nowcoder.com/acm/contest/136164) |
| 2026-05-31 | 内蒙古第十九届大学生程序设计竞赛 | 已有 PTA 题集，待 CF/QOJ 镜像。[PTA](https://pintia.cn/market/item/2061646727891632128) |
| 2026-06-07 | 2026 CCPC 中国大学生程序设计竞赛全国邀请赛（贵州）暨贵州省赛 - 正式赛 | Gym 线索 695551 尚无可核验完整题单。[XCPCIO Board](https://board.xcpcio.com/ccpc/12th/guizhou-invitational) |
| 2026-11-08 | ICPC 南京区域赛 | 正式榜 A–M，待逐题标题及 CF/QOJ 链接。[XCPCIO Board](https://board.xcpcio.com/icpc/51st/nanjing) · [RankLand](https://rl.algoux.cn/ranklist/icpc2026nanjing) |
| 2026-11-08 | CCPC 乐山站 | 正式榜 A–M，已有题名，待 CF/QOJ 链接。[CCPC 原赛榜](https://rank.iccpc.cn/r/6503f86d-8281-4d33-9da0-b41e6fff4726) · [RankLand](https://rl.algoux.cn/ranklist/ccpc2026leshan) |
| 2026-11-15 | CCPC 荆州站 | 正式榜 A–N，已有题名。Universal Cup Stage 11 已于 12 月 12 日重现，12 月 17 日复查时补题栏仍为空。[RankLand](https://rl.algoux.cn/ranklist/ccpc2026jingzhou) · [Universal Cup](https://ucup.ac/) |
| 2026-11-22 | CCPC 厦门站 | 正式榜 A–M，已有题名，待 CF/QOJ 链接。[RankLand](https://rl.algoux.cn/ranklist/ccpc2026xiamen) |
| 2026-11-28 | CCPC 高职专场 | 正赛已结束，阿兔编程公开 12 题补题赛，待 CF/QOJ 镜像。[阿兔编程](https://atuer.cn/contest/6b0aa18b1147a2369fe4bfa4) |
| 2026-11-29 | CCPC 新疆赛 | 已有牛客正赛和重现赛及原赛 RankLand 榜单，待 CF/QOJ 镜像。[牛客](https://ac.nowcoder.com/acm/contest/145110) · [RankLand](https://rl.algoux.cn/ranklist/xjccpc2026) |
| 2026-12-06 | ICPC 上海区域赛 | 正式榜 A–M，待逐题标题及 CF/QOJ 链接。[XCPCIO Board](https://board.xcpcio.com/icpc/51st/shanghai) · [RankLand](https://rl.algoux.cn/ranklist/icpc2026shanghai) |

## 后续赛程

| 日期 | 比赛 | 已知来源与进度 |
| --- | --- | --- |
| 2026-12-19–20 | ICPC 南昌区域赛 | 正式赛 12 月 20 日。[更新后的参赛指南](https://icpc.pku.edu.cn/tzgg/bd2cec641fa04d9884104c6509261186.htm) |
| 2027-01-09–10 | ICPC 香港区域赛 | [ICPC 北京总部公告](https://icpc.pku.edu.cn/tzgg/) |
| 2027-01-26–28 | ICPC 东亚区决赛（EC-Final 2026） | [XCPC Link](https://xcpc.link/) |
| 2027-04-04–09 | 2026 ICPC 世界总决赛 | [ICPC 官方赛站](https://worldfinals.icpc.global/2026/) |
