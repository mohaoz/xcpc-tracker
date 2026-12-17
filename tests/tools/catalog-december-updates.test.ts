import { describe, expect, it } from "vitest";
import { problemIdentity, readJson } from "../../scripts/source-import-lib.mjs";
import { latestAutoSyncAward, latestRatingValue } from "../../scripts/catalog-rating-review.mjs";

const catalog = await readJson("catalog/default-catalog.min.json");
const receipt = await readJson("fixtures/imports/auto-sync/2026-12-17-sync-receipt.json");
const qojReviewed = await readJson("fixtures/imports/qoj/2026-12-17-shenyang-fuzhou-reviewed.json");

const contestsById = new Map<string, any>(catalog.contests.map((c: any) => [c.contestId, c]));
const problemsById = new Map<string, any>(catalog.problems.map((p: any) => [p.problemId, p]));

describe("December 2026 multi-source catalog updates (v0.9.4)", () => {
  it("records a valid approved receipt matching the published catalog snapshot", () => {
    expect(receipt.schema_version).toBe(1);
    expect(receipt.review.status).toBe("approved");
    expect(receipt.srk_commit_sha).toBe("8b95a73ca41bc28e8b7815e0d43e20119576f91f");
    expect(receipt.summary.added_contests).toBe(1);
    expect(receipt.summary.dates_filled).toBe(2);
    expect(receipt.summary.awards_added).toBe(2);
    expect(receipt.summary.mirrors_added).toBe(1);
    expect(receipt.summary.ratings_added).toBe(39);
    expect(receipt.summary.ratings_updated).toBe(1768);
    expect(receipt.summary.tags_problems_added).toBe(13);
    expect(qojReviewed.contests).toHaveLength(2);
  });

  it("publishes 2026 ICPC Shenyang Regional from public UCup 4926?v=1 and withholds its tied silver boundary", () => {
    const added = receipt.changes.addedContests[0];
    const contest = contestsById.get(added.contestId);
    expect(contest).toBeTruthy();
    expect(contest.title).toContain("沈阳站");
    expect(contest.startAt).toBe("2026-11-15T01:00:00.000Z");
    expect(contest.problemIds).toHaveLength(13);
    expect(contest.sources.some((s: any) => s.provider === "qoj" && s.url === "https://qoj.ac/contest/4926?v=1")).toBe(true);
    expect(contest.sources.find((s: any) => s.is_default)?.url).toBe("https://rl.algoux.cn/collection/official?rankId=icpc2026shenyang");
    expect(contest.awardCutoffs).toEqual(latestAutoSyncAward(added.contestId)?.awardCutoffs);
    expect(contest.estimatedAwardCutoffs).toBeUndefined();

    const silverBoundary = added.boundaryReport.boundaries[1];
    expect(silverBoundary.medal).toBe("silver");
    expect(silverBoundary.rank).toBe(120);
    expect(silverBoundary.tied).toBe(true);
    expect(silverBoundary.at.solved).toBe(silverBoundary.next.solved);
    expect(silverBoundary.at.penalty).toBe(silverBoundary.next.penalty);

    const reviewedShenyang = qojReviewed.contests[0];
    for (const [index, row] of reviewedShenyang.problems.entries()) {
      const problem = problemsById.get(contest.problemIds[index]);
      expect(problem).toMatchObject({ ordinal: row.ordinal, title: row.title });
      expect(problem.sources.some((s: any) => s.provider === "qoj" && problemIdentity(s.url) === `qoj:${row.provider_problem_id}`)).toBe(true);
    }
  });

  it("unblocks Northeast 2026 and Guangdong 2023 RankLand standings/dates/awards while quarantining stale Rating titles", () => {
    const ne = catalog.contests.find((c: any) => c.title.includes("第二十届东北"));
    expect(ne.startAt).toBe("2026-05-24T01:00:00.000Z");
    expect(ne.sources.find((s: any) => s.is_default)?.url).toBe("https://rl.algoux.cn/collection/official?rankId=northeastcpc20th");
    expect(ne.awardCutoffs.source).toBe("explicit");
    expect([ne.awardCutoffs.cutoffs.gold.solved, ne.awardCutoffs.cutoffs.silver.solved, ne.awardCutoffs.cutoffs.bronze.solved]).toEqual([5, 4, 3]);

    const gd = catalog.contests.find((c: any) => c.title.includes("2023 Guangdong"));
    expect(gd.startAt).toBe("2023-05-14T02:00:00.000Z");
    expect(gd.sources.find((s: any) => s.is_default)?.url).toBe("https://rl.algoux.cn/collection/official?rankId=gdcpc20th");
    expect(gd.awardCutoffs.source).toBe("explicit");
    expect([gd.awardCutoffs.cutoffs.gold.solved, gd.awardCutoffs.cutoffs.silver.solved, gd.awardCutoffs.cutoffs.bronze.solved]).toEqual([7, 5, 3]);

    const quarantinedSlugs = receipt.blocked
      .filter((b: any) => b.type === "rating_title_conflict_quarantine")
      .map((b: any) => b.title)
      .sort();
    expect(quarantinedSlugs).toEqual([
      "provincial__gd__gdcpc20th",
      "provincial__northeast__northeastcpc20th",
    ]);
  });

  it("adds verified QOJ 3784 mirror, ratings, and tags for Fuzhou 2026 from RankLand SRK and XCPC Rating", () => {
    const fz = catalog.contests.find((c: any) => c.title.includes("第十三届福建"));
    expect(fz.sources.some((s: any) => s.provider === "qoj" && s.url === "https://qoj.ac/contest/3784")).toBe(true);
    const fzProblems = fz.problemIds.map((id: string) => problemsById.get(id));
    expect(fzProblems.every((p: any) => p.sources.some((s: any) => s.provider === "qoj"))).toBe(true);
    expect(fzProblems.every((p: any) => typeof p.rating === "number" && Number.isFinite(p.rating))).toBe(true);
    expect(fzProblems.every((p: any) => Array.isArray(p.tags) && p.tags.length > 0)).toBe(true);
  });

  it("applies BlendRating v2 updates consistently with latestRatingValue", () => {
    for (const row of [...receipt.changes.ratingsAdded, ...receipt.changes.ratingsUpdated]) {
      expect(problemsById.get(row.problemId).rating).toBe(latestRatingValue(row.problemId, undefined));
    }
  });
});
