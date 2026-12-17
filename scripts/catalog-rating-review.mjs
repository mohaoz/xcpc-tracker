import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const load = relPath => JSON.parse(readFileSync(resolve(repoRoot, relPath), 'utf8'));
export const historicalRatingRefresh = load('fixtures/imports/xcpc-rating/2026-10-01-full-refresh.json');

const autoSyncDir = resolve(repoRoot, 'fixtures/imports/auto-sync');
export const autoSyncReceipts = existsSync(autoSyncDir)
  ? readdirSync(autoSyncDir)
      .filter(name => name.endsWith('.json'))
      .sort()
      .map(name => JSON.parse(readFileSync(join(autoSyncDir, name), 'utf8')))
      .filter(receipt => receipt?.review?.status === 'approved')
  : [];

export function latestRatingValue(problemId, earlier) {
  let value = earlier;
  const hist = historicalRatingRefresh.rating_changes.find(r => r.problem_id === problemId);
  if (hist) value = hist.value ?? undefined;
  for (const receipt of autoSyncReceipts) {
    const added = receipt.changes?.ratingsAdded?.find(r => r.problemId === problemId);
    if (added) value = added.value ?? undefined;
    const updated = receipt.changes?.ratingsUpdated?.find(r => r.problemId === problemId);
    if (updated) value = updated.value ?? undefined;
    const withdrawn = receipt.changes?.ratingsWithdrawn?.find(r => r.problemId === problemId);
    if (withdrawn) value = undefined;
  }
  return value;
}

export function latestTagsValue(problemId, earlier = []) {
  let tags = [...(earlier ?? [])];
  for (const receipt of autoSyncReceipts) {
    const added = receipt.changes?.tagsAdded?.find(t => t.problemId === problemId);
    if (added?.added?.length) {
      tags = [...new Set([...tags, ...added.added])].sort();
    }
  }
  return tags;
}

export function latestAutoSyncAward(contestId) {
  let value;
  for (const receipt of autoSyncReceipts) {
    const added = receipt.changes?.awardsAdded?.find(a => a.contestId === contestId);
    if (added) value = added;
  }
  return value;
}

export function latestAutoSyncDate(contestId) {
  let value;
  for (const receipt of autoSyncReceipts) {
    const filled = receipt.changes?.datesFilled?.find(d => d.contestId === contestId);
    if (filled) value = filled;
  }
  return value;
}

export function latestAutoSyncStandings(contestId) {
  let value;
  for (const receipt of autoSyncReceipts) {
    const added = receipt.changes?.standingsAdded?.find(s => s.contestId === contestId);
    if (added) value = added;
  }
  return value;
}
