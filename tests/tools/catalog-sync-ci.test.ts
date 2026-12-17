import { describe, expect, it } from "vitest";
import {
  buildCfSignedUrl,
  deterministicContestId,
  hasAmbiguousGroupMarkers,
  parseBoardIndex,
  parseCfStandingsProblems,
  parseUcupContestHtml,
  parseUcupSchedule,
  syncCatalog,
} from "../../scripts/sync-catalog-ci.mjs";
import { validateSnapshot } from "../../scripts/source-schemas.mjs";

function makeSrk({
  title = "The 2026 ICPC Asia Shenyang Regional Contest",
  startAt = "2026-11-15T09:00:00+08:00",
  problems = [
    { alias: "A", title: "", link: "" },
    { alias: "B", title: "", link: "" },
  ],
  markers = [],
  counts = [1, 1, 1],
  tiedSilver = false,
} = {}) {
  return {
    type: "general",
    version: "0.3.10",
    contest: {
      title: { "zh-CN": title },
      startAt,
      duration: [5, "h"],
      frozenDuration: [1, "h"],
    },
    problems,
    markers,
    sorter: { algorithm: "ICPC" },
    series: [
      {
        title: "#",
        segments: [
          { style: "gold", title: "Gold" },
          { style: "silver", title: "Silver" },
          { style: "bronze", title: "Bronze" },
        ],
        rule: { preset: "ICPC", options: { count: { value: counts } } },
      },
    ],
    rows: [
      {
        user: { id: "T1", name: "Team 1", official: true },
        score: { value: 2, time: [100, "min"] },
        statuses: [{ result: "AC" }, { result: "AC" }],
      },
      {
        user: { id: "T2", name: "Team 2", official: true },
        score: { value: 1, time: [50, "min"] },
        statuses: [{ result: "AC" }, { result: null }],
      },
      {
        user: { id: "T3", name: "Team 3", official: true },
        score: { value: 1, time: [tiedSilver ? 50 : 90, "min"] },
        statuses: [{ result: "AC" }, { result: null }],
      },
      {
        user: { id: "T4", name: "Team 4", official: true },
        score: { value: 0, time: [0, "min"] },
        statuses: [{ result: null }, { result: null }],
      },
    ],
  };
}

function makeRankland(srkPath: string, labels: string[], uniqueKey: string, srk: any) {
  return {
    index: [{ srk_path: srkPath, labels, name: labels.at(-1) }],
    collection: {
      success: true,
      data: {
        content: {
          root: {
            children: [
              {
                name: labels[0],
                children: [
                  {
                    type: 1,
                    name: labels[1],
                    uniqueKey,
                  },
                ],
              },
            ],
          },
        },
      },
    },
    info: {
      success: true,
      data: {
        uk: uniqueKey,
        srkFileID: "123456",
        name: srk.contest.title["zh-CN"],
        startAt: srk.contest.startAt,
      },
    },
  };
}

describe("CI multi-source catalog sync", () => {
  it("parses Universal Cup schedules and public contest HTML including ?v=1 detection", () => {
    const stages = parseUcupSchedule({
      season: 5,
      rows: [
        {
          date: "2026-11-28",
          stage: "9",
          contest: "Shenyang",
          statements: [{ type: "pdf", href: "https://contest.ucup.ac/download.php?type=attachments&id=4926&r=0" }],
          upsolving: [{ type: "upsolving", href: "https://qoj.ac/contest/4926" }],
        },
        {
          date: "2026-12-12",
          stage: "11",
          contest: "Jingzhou",
          upsolving: [],
        },
      ],
    });
    expect(stages).toHaveLength(1);
    expect(stages[0].qojContestId).toBe("4926");
    expect(stages[0].ucupUrl).toBe("https://contest.ucup.ac/contest/4926");

    const html = `
      <html><head><title>The 2026 ICPC Asia Shenyang Regional Contest - Dashboard - Contest - Universal Cup Judging System</title></head>
      <body>
        <a href="/contest/4926?v=1">Original</a>
        <table>
          <tr><td>A</td><td><a href="/contest/4926/problem/25334?v=1">Minimalism &amp; Co.</a></td></tr>
          <tr><td>B</td><td><a href="/contest/4926/problem/25335?v=1">Oddly Covered</a></td></tr>
        </table>
      </body></html>
    `;
    const parsed = parseUcupContestHtml(html, "4926", "https://contest.ucup.ac/contest/4926?v=1");
    expect(parsed?.title).toBe("The 2026 ICPC Asia Shenyang Regional Contest");
    expect(parsed?.canonicalContestUrl).toBe("https://qoj.ac/contest/4926?v=1");
    expect(parsed?.versionParams).toEqual(["1"]);
    expect(parsed?.problems).toEqual([
      {
        ordinal: "A",
        title: "Minimalism & Co.",
        url: "https://qoj.ac/contest/4926/problem/25334?v=1",
        provider_problem_id: "25334",
      },
      {
        ordinal: "B",
        title: "Oddly Covered",
        url: "https://qoj.ac/contest/4926/problem/25335?v=1",
        provider_problem_id: "25335",
      },
    ]);
    expect(parseUcupContestHtml("<title>403 - Universal Cup Judging System</title>", "3784", "https://contest.ucup.ac/contest/3784")).toBeNull();
  });

  it("signs Codeforces API URLs deterministically and parses standings problem lists", () => {
    const url = buildCfSignedUrl("contest.standings", { contestId: "106799", from: "1", count: "1" }, "mykey", "mysecret", 1700000000, "654321");
    expect(url).toMatch(/^https:\/\/codeforces\.com\/api\/contest\.standings\?apiKey=mykey&contestId=106799&count=1&from=1&time=1700000000&apiSig=654321[a-f0-9]{128}$/);
    const parsed = parseCfStandingsProblems("106799", {
      status: "OK",
      result: {
        contest: { id: 106799, name: "The 2026 ICPC Asia Chengdu Regional Contest" },
        problems: [
          { index: "A", name: "Alpha" },
          { index: "B", name: "Beta" },
        ],
      },
    });
    expect(parsed?.problems).toHaveLength(2);
    expect(parsed?.problems[0]).toEqual({
      ordinal: "A",
      title: "Alpha",
      url: "https://codeforces.com/gym/106799/problem/A",
      provider_problem_id: "106799:A",
    });
  });

  it("adds a new UCup+SRK contest, withholds tied awards, and produces a valid catalog snapshot", async () => {
    const srkPath = "official/icpc/icpc2026/icpc2026shenyang.srk.json";
    const srk = makeSrk({ tiedSilver: true });
    const rl = makeRankland(srkPath, ["ICPC", "2026 沈阳站"], "icpc2026shenyang", srk);

    const catalog = {
      schemaVersion: 1,
      exportKind: "local_catalog_snapshot",
      version: "0.9.3",
      exportedAt: "2026-12-02T00:00:00.000Z",
      contests: [],
      problems: [],
    };
    const before = JSON.stringify(catalog);
    const result = syncCatalog({
      catalog,
      srkCommit: "a".repeat(40),
      srkIndex: rl.index,
      srkFiles: new Map([[srkPath, JSON.stringify(srk)]]),
      ranklandCollection: rl.collection,
      ranklandInfos: new Map([[srkPath, rl.info]]),
      ucupStages: [
        { season: 5, stage: "9", contest: "Shenyang", date: "2026-11-28", qojContestId: "4926", qojUrl: "https://qoj.ac/contest/4926", ucupUrl: "https://contest.ucup.ac/contest/4926", statements: [] },
      ],
      ucupPages: new Map([
        [
          "4926",
          {
            contestId: "4926",
            title: "The 2026 ICPC Asia Shenyang Regional Contest",
            requestedUrl: "https://contest.ucup.ac/contest/4926?v=1",
            canonicalContestUrl: "https://qoj.ac/contest/4926?v=1",
            versionParams: ["1"],
            problems: [
              { ordinal: "A", title: "Minimalism", url: "https://qoj.ac/contest/4926/problem/25334?v=1", provider_problem_id: "25334" },
              { ordinal: "B", title: "Oddly Covered", url: "https://qoj.ac/contest/4926/problem/25335?v=1", provider_problem_id: "25335" },
            ],
          },
        ],
      ]),
    });

    expect(JSON.stringify(catalog)).toBe(before);
    expect(result.changed).toBe(true);
    expect(result.changes.addedContests).toHaveLength(1);
    expect(result.catalog.contests).toHaveLength(1);
    expect(result.catalog.contests[0].contestId).toBe(deterministicContestId("https://qoj.ac/contest/4926?v=1"));
    expect(result.catalog.contests[0].awardCutoffs).toBeUndefined();
    expect(result.blocked).toHaveLength(1);
    expect(result.blocked[0].reason).toContain("Tied medal boundary");
    await validateSnapshot(result.catalog);
  });

  it("unblocks existing contests via SRK problem identity, adds verified QOJ mirrors, and blocks ambiguous group awards", async () => {
    const existingId = deterministicContestId("https://qoj.ac/contest/3934");
    const fuzhouId = deterministicContestId("https://codeforces.com/gym/106565");
    const shaanxiId = deterministicContestId("https://codeforces.com/gym/106532");

    const neSrkPath = "official/provincial/northeast/northeastcpc20th.srk.json";
    const neSrk = makeSrk({
      title: "第二十届东北地区大学生程序设计竞赛",
      startAt: "2026-05-24T09:00:00+08:00",
      problems: [
        { alias: "A", title: "Alpha", link: "https://qoj.ac/contest/3934/problem/18945" },
        { alias: "B", title: "Beta", link: "https://qoj.ac/contest/3934/problem/18946" },
      ],
    });
    const fzSrkPath = "official/ccpc/ccpc2026/ccpc2026invitational-fuzhou.srk.json";
    const fzSrk = makeSrk({
      title: "福州邀请赛",
      startAt: "2026-05-30T12:00:00+08:00",
      problems: [
        { alias: "A", title: "Foo", link: "https://qoj.ac/contest/3784/problem/18355" },
        { alias: "B", title: "Bar", link: "https://qoj.ac/contest/3784/problem/18356" },
      ],
    });
    const snSrkPath = "official/provincial/sn/sncpc14th.srk.json";
    const snSrk = makeSrk({
      title: "第 14 届陕西省赛",
      startAt: "2026-05-16T10:30:00+08:00",
      problems: [
        { alias: "A", title: "SnA", link: "https://codeforces.com/gym/106532/problem/A" },
        { alias: "B", title: "SnB", link: "https://codeforces.com/gym/106532/problem/B" },
      ],
      markers: [
        { id: "代码之战", label: "代码之战" },
        { id: "编程之星", label: "编程之星" },
      ],
    });
    expect(hasAmbiguousGroupMarkers(snSrk, undefined)).toBe(true);

    const collection = {
      success: true,
      data: {
        content: {
          root: {
            children: [
              {
                name: "省赛",
                children: [
                  { type: 1, name: "东北", uniqueKey: "northeastcpc20th" },
                  { type: 1, name: "福州", uniqueKey: "ccpc2026invitational-fuzhou" },
                  { type: 1, name: "陕西", uniqueKey: "sncpc14th" },
                ],
              },
            ],
          },
        },
      },
    };
    const srkIndex = [
      { srk_path: neSrkPath, labels: ["省赛", "东北"], name: "东北" },
      { srk_path: fzSrkPath, labels: ["省赛", "福州"], name: "福州" },
      { srk_path: snSrkPath, labels: ["省赛", "陕西"], name: "陕西" },
    ];
    const ranklandInfos = new Map([
      [neSrkPath, { success: true, data: { uk: "northeastcpc20th", srkFileID: "1", name: neSrk.contest.title["zh-CN"], startAt: neSrk.contest.startAt } }],
      [fzSrkPath, { success: true, data: { uk: "ccpc2026invitational-fuzhou", srkFileID: "2", name: fzSrk.contest.title["zh-CN"], startAt: fzSrk.contest.startAt } }],
      [snSrkPath, { success: true, data: { uk: "sncpc14th", srkFileID: "3", name: snSrk.contest.title["zh-CN"], startAt: snSrk.contest.startAt } }],
    ]);

    const catalog = {
      schemaVersion: 1,
      exportKind: "local_catalog_snapshot",
      version: "0.9.3",
      exportedAt: "2026-12-02T00:00:00.000Z",
      contests: [
        {
          contestId: existingId,
          title: "第二十届东北地区大学生程序设计竞赛",
          aliases: [],
          tags: ["2026"],
          startAt: null,
          curationStatus: "problem_listed",
          problemIds: [`${existingId}:A`, `${existingId}:B`],
          sources: [{ provider: "qoj", kind: "contest", url: "https://qoj.ac/contest/3934", provider_contest_id: "3934" }],
          notes: null,
          generatedFrom: "catalog",
          deletedAt: null,
        },
        {
          contestId: fuzhouId,
          title: "福州邀请赛",
          aliases: [],
          tags: ["2026"],
          startAt: "2026-05-30T04:00:00.000Z",
          curationStatus: "problem_listed",
          problemIds: [`${fuzhouId}:A`, `${fuzhouId}:B`],
          sources: [
            { provider: "codeforces", kind: "contest", url: "https://codeforces.com/gym/106565", provider_contest_id: "106565" },
            { provider: "rankland", kind: "standings", url: "https://rl.algoux.cn/collection/official?rankId=ccpc2026invitational-fuzhou", provider_contest_id: `srk:${fzSrkPath}`, is_default: true },
          ],
          notes: null,
          generatedFrom: "catalog",
          deletedAt: null,
        },
        {
          contestId: shaanxiId,
          title: "第 14 届陕西省赛",
          aliases: [],
          tags: ["2026"],
          startAt: "2026-05-16T02:30:00.000Z",
          curationStatus: "problem_listed",
          problemIds: [`${shaanxiId}:A`, `${shaanxiId}:B`],
          sources: [{ provider: "codeforces", kind: "contest", url: "https://codeforces.com/gym/106532", provider_contest_id: "106532" }],
          notes: null,
          generatedFrom: "catalog",
          deletedAt: null,
        },
      ],
      problems: [
        { problemId: `${existingId}:A`, contestId: existingId, ordinal: "A", title: "Alpha", aliases: [], sources: [{ provider: "qoj", kind: "problem", url: "https://qoj.ac/contest/3934/problem/18945", provider_problem_id: "18945" }] },
        { problemId: `${existingId}:B`, contestId: existingId, ordinal: "B", title: "Beta", aliases: [], sources: [{ provider: "qoj", kind: "problem", url: "https://qoj.ac/contest/3934/problem/18946", provider_problem_id: "18946" }] },
        { problemId: `${fuzhouId}:A`, contestId: fuzhouId, ordinal: "A", title: "Foo", aliases: [], sources: [{ provider: "codeforces", kind: "problem", url: "https://codeforces.com/gym/106565/problem/A", provider_problem_id: "106565:A" }] },
        { problemId: `${fuzhouId}:B`, contestId: fuzhouId, ordinal: "B", title: "Bar", aliases: [], sources: [{ provider: "codeforces", kind: "problem", url: "https://codeforces.com/gym/106565/problem/B", provider_problem_id: "106565:B" }] },
        { problemId: `${shaanxiId}:A`, contestId: shaanxiId, ordinal: "A", title: "SnA", aliases: [], sources: [{ provider: "codeforces", kind: "problem", url: "https://codeforces.com/gym/106532/problem/A", provider_problem_id: "106532:A" }] },
        { problemId: `${shaanxiId}:B`, contestId: shaanxiId, ordinal: "B", title: "SnB", aliases: [], sources: [{ provider: "codeforces", kind: "problem", url: "https://codeforces.com/gym/106532/problem/B", provider_problem_id: "106532:B" }] },
      ],
    };

    const columnarRating = {
      contests: {
        ccpc__ccpc2026__ccpc2026invitational_fuzhou: { contestTitle: "福州邀请赛", startAt: "2026-05-30T12:00:00+08:00" },
      },
      table: {
        fields: ["contestSlug", "alias", "title", "problemUrl", "detailTags", "problemRating", "status", "confidence"],
        rows: [
          ["ccpc__ccpc2026__ccpc2026invitational_fuzhou", "A", "Foo", "https://qoj.ac/contest/3784/problem/18355", ["模拟"], 900, "classified", 0.9],
          ["ccpc__ccpc2026__ccpc2026invitational_fuzhou", "B", "Bar", "https://qoj.ac/contest/3784/problem/18356", ["贪心"], 1400, "classified", 0.9],
        ],
      },
    };

    const result = syncCatalog({
      catalog,
      srkCommit: "b".repeat(40),
      srkIndex,
      srkFiles: new Map([
        [neSrkPath, JSON.stringify(neSrk)],
        [fzSrkPath, JSON.stringify(fzSrk)],
        [snSrkPath, JSON.stringify(snSrk)],
      ]),
      ranklandCollection: collection,
      ranklandInfos,
      ratingRaw: columnarRating,
    });

    const ne = result.catalog.contests.find((c: any) => c.contestId === existingId);
    expect(ne.startAt).toBe("2026-05-24T01:00:00.000Z");
    expect(ne.awardCutoffs.source).toBe("explicit");
    expect(ne.sources.some((s: any) => s.provider === "rankland" && s.is_default)).toBe(true);

    const fz = result.catalog.contests.find((c: any) => c.contestId === fuzhouId);
    expect(fz.sources.some((s: any) => s.provider === "qoj" && s.url === "https://qoj.ac/contest/3784")).toBe(true);
    const fzA = result.catalog.problems.find((p: any) => p.problemId === `${fuzhouId}:A`);
    expect(fzA.rating).toBe(900);
    expect(fzA.tags).toEqual(["模拟"]);

    const sn = result.catalog.contests.find((c: any) => c.contestId === shaanxiId);
    expect(sn.awardCutoffs).toBeUndefined();
    expect(result.blocked.some((b: any) => b.contestId === shaanxiId && /Ambiguous/.test(b.reason))).toBe(true);

    await validateSnapshot(result.catalog);
  });

  it("never attaches a second RankLand SRK onto an already-linked contest and quarantines partial title-conflicting Rating slugs", async () => {
    const invId = deterministicContestId("https://codeforces.com/gym/105911");
    const provSrkPath = "official/provincial/jx/jxcpc2025.srk.json";
    const provSrk = makeSrk({
      title: "2025 ICPC Nanchang Invitational",
      startAt: "2025-05-18T09:00:00+08:00",
      problems: [
        { alias: "A", title: "Alpha", link: "https://codeforces.com/gym/105911/problem/A" },
        { alias: "B", title: "Beta", link: "https://codeforces.com/gym/105911/problem/B" },
      ],
    });
    const rl = makeRankland(provSrkPath, ["省赛", "江西 2025"], "jxcpc2025", provSrk);
    const catalog = {
      schemaVersion: 1,
      exportKind: "local_catalog_snapshot",
      version: "0.9.3",
      exportedAt: "2026-12-02T00:00:00.000Z",
      contests: [
        {
          contestId: invId,
          title: "2025 ICPC Nanchang Invitational",
          aliases: [],
          tags: ["2025", "icpc"],
          startAt: "2025-05-18T01:00:00.000Z",
          curationStatus: "problem_listed",
          problemIds: [`${invId}:A`, `${invId}:B`],
          sources: [
            { provider: "codeforces", kind: "contest", url: "https://codeforces.com/gym/105911", provider_contest_id: "105911" },
            { provider: "rankland", kind: "standings", url: "https://rl.algoux.cn/collection/official?rankId=icpc2025invitational-nanchang", provider_contest_id: "srk:official/icpc/icpc2025/icpc2025invitational-nanchang.srk.json", is_default: true },
          ],
          notes: null,
          generatedFrom: "catalog",
          deletedAt: null,
        },
      ],
      problems: [
        { problemId: `${invId}:A`, contestId: invId, ordinal: "A", title: "Alpha", aliases: [], sources: [{ provider: "codeforces", kind: "problem", url: "https://codeforces.com/gym/105911/problem/A", provider_problem_id: "105911:A" }] },
        { problemId: `${invId}:B`, contestId: invId, ordinal: "B", title: "Beta", aliases: [], sources: [{ provider: "codeforces", kind: "problem", url: "https://codeforces.com/gym/105911/problem/B", provider_problem_id: "105911:B" }] },
      ],
    };

    const badRating = [
      { contestSlug: "corrupted_slug", alias: "A", title: "Alpha", problemUrl: "https://codeforces.com/gym/105911/problem/A", detailTags: ["should-not-leak"], problemRating: 1500, status: "classified", confidence: 0.9 },
      { contestSlug: "corrupted_slug", alias: "B", title: "Wrong Stale Title", problemUrl: "https://codeforces.com/gym/105911/problem/B", detailTags: ["should-not-leak"], problemRating: 2100, status: "classified", confidence: 0.9 },
    ];

    const result = syncCatalog({
      catalog,
      srkCommit: "c".repeat(40),
      srkIndex: rl.index,
      srkFiles: new Map([[provSrkPath, JSON.stringify(provSrk)]]),
      ranklandCollection: rl.collection,
      ranklandInfos: new Map([[provSrkPath, rl.info]]),
      ratingRaw: badRating,
    });

    expect(result.changes.standingsAdded).toHaveLength(0);
    expect(result.changes.ratingsAdded).toHaveLength(0);
    expect(result.changes.tagsAdded).toHaveLength(0);
    expect(result.blocked.some((b: any) => b.type === "rating_title_conflict_quarantine" && b.title === "corrupted_slug")).toBe(true);
    await validateSnapshot(result.catalog);
  });

  it("parses XCPCIO Board indexes, links Board fallback standings, reports pending 2026 contests, and withdraws direct-source Rating conflicts", async () => {
    const boardEntries = parseBoardIndex({
      icpc: {
        "51st": {
          chengdu: {
            board_link: "/icpc/51st/chengdu",
            config: {
              contest_name: { fallback_lang: "zh-CN", texts: { "zh-CN": "成都站" } },
              start_time: 1792890600,
              problems: [{ label: "A" }, { label: "B" }],
            },
          },
          shanghai: {
            board_link: "/icpc/51st/shanghai",
            config: {
              contest_name: "上海站",
              start_time: 1796518800,
              problems: [{ label: "A" }, { label: "B" }],
            },
          },
        },
      },
    });
    expect(boardEntries).toHaveLength(2);

    const cid = deterministicContestId("https://qoj.ac/contest/4607?v=1");
    const catalog = {
      schemaVersion: 1,
      exportKind: "local_catalog_snapshot",
      version: "0.9.4",
      exportedAt: "2026-12-17T00:00:00.000Z",
      contests: [
        {
          contestId: cid,
          title: "成都站",
          aliases: [],
          tags: ["2026"],
          startAt: "2026-10-25T01:10:00.000Z",
          curationStatus: "problem_listed",
          problemIds: [`${cid}:A`, `${cid}:B`],
          sources: [{ provider: "qoj", kind: "contest", url: "https://qoj.ac/contest/4607?v=1", provider_contest_id: "4607" }],
          notes: null,
          generatedFrom: "catalog",
          deletedAt: null,
        },
      ],
      problems: [
        {
          problemId: `${cid}:A`,
          contestId: cid,
          ordinal: "A",
          title: "Alpha",
          aliases: [],
          rating: 1500,
          sources: [
            { provider: "qoj", kind: "problem", url: "https://qoj.ac/contest/4607/problem/23592?v=1", provider_problem_id: "23592" },
            { provider: "xcpc_rating", kind: "metadata", url: "https://hei-maom.github.io/xcpcrating/#/problems", provider_problem_id: "slug_a:A" },
          ],
        },
        {
          problemId: `${cid}:B`,
          contestId: cid,
          ordinal: "B",
          title: "Beta",
          aliases: [],
          sources: [
            { provider: "qoj", kind: "problem", url: "https://qoj.ac/contest/4607/problem/23593?v=1", provider_problem_id: "23593" },
          ],
        },
      ],
    };

    const conflictingRating = [
      { contestSlug: "slug_a", alias: "A", title: "Alpha", problemUrl: "https://qoj.ac/contest/4607/problem/23592", detailTags: [], problemRating: 1600, status: "unknown", confidence: 0 },
      { contestSlug: "slug_b", alias: "A", title: "Alpha", problemUrl: "https://qoj.ac/contest/4607/problem/23592", detailTags: [], problemRating: 1900, status: "unknown", confidence: 0 },
    ];

    const result = syncCatalog({
      catalog,
      boardEntries,
      ratingRaw: conflictingRating,
      options: { refreshRatings: true, now: "2026-12-17T00:00:00.000Z" },
    });

    expect(result.changes.standingsAdded).toHaveLength(1);
    expect(result.changes.standingsAdded[0].provider).toBe("xcpcio_board");
    expect(result.pendingUpstream.some((p: any) => p.id === "/icpc/51st/shanghai")).toBe(true);
    expect(result.changes.ratingsWithdrawn).toHaveLength(1);
    expect(result.catalog.problems.find((p: any) => p.problemId === `${cid}:A`).rating).toBeUndefined();
    await validateSnapshot(result.catalog);
  });
});
