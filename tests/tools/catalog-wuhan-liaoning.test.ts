import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { problemIdentity, readJson, sha256 } from '../../scripts/source-import-lib.mjs';
import { latestAutoSyncAward, latestRatingValue } from '../../scripts/catalog-rating-review.mjs';

const catalog = await readJson('catalog/default-catalog.min.json');
const standings = await readJson('fixtures/imports/rankland/2026-12-02-wuhan-liaoning.json');
const review = await readJson('fixtures/imports/qoj/2026-12-02-wuhan-liaoning-reviewed.json');

it('preserves complete and versioned QOJ mappings from the reviewed contest pages', async () => {
  const raw = await readFile(`fixtures/imports/qoj/${review.review.raw_filename}`, 'utf8');
  expect(sha256(raw)).toBe(review.review.raw_sha256);
  expect(review.review.input_catalog_sha256).toBe(standings.input_catalog_sha256);
  const catalogSources = new Map<string, { url: string; problemId: string }[]>();
  for (const problem of catalog.problems) {
    for (const source of problem.sources) {
      const identity = problemIdentity(source.url);
      if (!identity) continue;
      const owners = catalogSources.get(identity) ?? [];
      owners.push({ url: source.url, problemId: problem.problemId });
      catalogSources.set(identity, owners);
    }
  }

  const browserPages = JSON.parse(raw).contests;
  for (const [index, entry] of review.contests.entries()) {
    const evidence = standings.contests[index];
    const contest = catalog.contests.find((row: { contestId: string }) => row.contestId === evidence.contest_id);
    expect(contest.contestId).toBe(entry.target_contest.contest_id);
    expect(contest.startAt).toBe(new Date(evidence.start_at).toISOString());
    expect(contest.sources).toEqual(entry.target_contest.sources);
    expect(contest.sources.find((source: { is_default?: boolean }) => source.is_default)?.url).toBe(evidence.page_url);
    expect(entry.problems).toEqual(browserPages[index].problems);
    expect(entry.problems.map((row: { ordinal: string }) => row.ordinal)).toEqual(evidence.event_identity.problem_ordinals);
    expect(contest.problemIds).toHaveLength(entry.problems.length);
    for (const [index, row] of entry.problems.entries()) {
      const problemId = contest.problemIds[index];
      const problem = catalog.problems.find((item: { problemId: string }) => item.problemId === problemId);
      expect(problem).toMatchObject({ title: row.title, ordinal: row.ordinal });
      expect(problem.rating).toBe(latestRatingValue(problemId, undefined));
      expect(catalogSources.get(problemIdentity(row.url)!)).toEqual([{ url: row.url, problemId }]);
    }
  }
});

it('records the provincial group award and withholds the tied Wuhan boundary', () => {
  const [wuhan, liaoning] = standings.contests;
  const wuhanContest = catalog.contests.find((row: { contestId: string }) => row.contestId === wuhan.contest_id);
  const liaoningContest = catalog.contests.find((row: { contestId: string }) => row.contestId === liaoning.contest_id);
  const silverBoundary = wuhan.award_decision.boundary_rows[1];
  expect(silverBoundary.at.solved).toBe(silverBoundary.next.solved);
  expect(silverBoundary.at.penalty).toBe(silverBoundary.next.penalty);
  const resolvedWuhanAward = latestAutoSyncAward(wuhan.contest_id);
  expect(wuhanContest.awardCutoffs).toEqual(resolvedWuhanAward?.awardCutoffs);
  expect(wuhanContest.estimatedAwardCutoffs).toBeUndefined();

  expect(liaoning.award_decision.group.marker).toBe('official');
  expect(liaoningContest.awardCutoffs).toEqual(liaoning.award_decision.value);
  const { gold, silver, bronze } = liaoningContest.awardCutoffs.cutoffs;
  expect([gold.solved, silver.solved, bronze.solved]).toEqual([9, 6, 3]);
});
