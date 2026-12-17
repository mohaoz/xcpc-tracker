#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  atomicJson,
  names,
  normalizeTitle,
  parallel,
  problemIdentity,
  readJson,
  sha256,
  unique,
} from './source-import-lib.mjs';
import {
  awardResult,
  calculateAwards,
  minutes,
  parseIndex,
  preferredAwardGroup,
  verifyPage,
} from './rankland-lib.mjs';
import {
  applyRating,
  inspectRating,
  normalizeRatingSnapshot,
  RATING_URL,
} from './import-xcpc-rating.mjs';
import { calculateBoardAwards } from './xcpcio-gap-awards.mjs';
import { validateSnapshot } from './source-schemas.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, '..');

export const UPSTREAM_URLS = {
  srkHead: 'https://api.github.com/repos/algoux/srk-collection/commits/HEAD',
  srkRawBase: 'https://raw.githubusercontent.com/algoux/srk-collection',
  ranklandCollection: 'https://rl.algoux.cn/api/v2/public/collections/official',
  ranklandContestBase: 'https://rl.algoux.cn/api/v2/public/contests',
  boardIndex: 'https://board-data.xcpcio.com/data/index/contest_list.json',
  boardDataBase: 'https://board-data.xcpcio.com/data',
  rating: RATING_URL,
  ucupSchedule: season => `https://assets.ucup.ac/data/seasons/${season}/schedule.json`,
  ucupContestBase: 'https://contest.ucup.ac',
  cfGymList: 'https://codeforces.com/api/contest.list?gym=true',
};

const UUID_URL_NAMESPACE = Buffer.from('6ba7b8119dad11d180b400c04fd430c8', 'hex');

const LOCATION_TOKENS = [
  ['北京', ['beijing', '北京']],
  ['上海', ['shanghai', '上海']],
  ['天津', ['tianjin', '天津']],
  ['重庆', ['chongqing', '重庆']],
  ['武汉', ['wuhan', '武汉']],
  ['沈阳', ['shenyang', '沈阳']],
  ['南京', ['nanjing', '南京']],
  ['杭州', ['hangzhou', '杭州']],
  ['济南', ['jinan', '济南']],
  ['威海', ['weihai', '威海']],
  ['桂林', ['guilin', '桂林']],
  ['哈尔滨', ['harbin', '哈尔滨']],
  ['郑州', ['zhengzhou', '郑州']],
  ['南昌', ['nanchang', '南昌']],
  ['长春', ['changchun', '长春']],
  ['湘潭', ['xiangtan', '湘潭']],
  ['成都', ['chengdu', '成都']],
  ['广州', ['guangzhou', '广州']],
  ['深圳', ['shenzhen', '深圳']],
  ['西安', ['xi_an', "xi'an", 'xian', '西安']],
  ['福州', ['fuzhou', '福州']],
  ['秦皇岛', ['qinhuangdao', '秦皇岛']],
  ['绵阳', ['mianyang', '绵阳']],
  ['昆明', ['kunming', '昆明']],
  ['合肥', ['hefei', '合肥']],
  ['香港', ['hongkong', 'hong kong', '香港']],
  ['澳门', ['macau', '澳门']],
  ['乐山', ['leshan', '乐山']],
  ['荆州', ['jingzhou', '荆州']],
  ['厦门', ['xiamen', '厦门']],
  ['江苏', ['jiangsu', '江苏']],
  ['浙江', ['zhejiang', 'wulin', '浙江']],
  ['山东', ['shandong', '山东']],
  ['湖南', ['hunan', '湖南']],
  ['湖北', ['hubei', '湖北']],
  ['江西', ['jiangxi', '江西']],
  ['吉林', ['jilin', '吉林']],
  ['黑龙江', ['heilongjiang', '黑龙江']],
  ['辽宁', ['liaoning', '辽宁']],
  ['广东', ['guangdong', '广东']],
  ['福建', ['fujian', '福建']],
  ['新疆', ['xinjiang', '新疆']],
  ['河北', ['hebei', '河北']],
  ['河南', ['henan', '河南']],
  ['贵州', ['guizhou', '贵州']],
  ['广西', ['guangxi', '广西']],
  ['陕西', ['shaanxi', '陕西']],
  ['四川', ['sichuan', '四川']],
  ['安徽', ['anhui', '安徽']],
  ['东北', ['northeast', 'northeastern', '东北']],
];

function cleanText(value) {
  return String(value ?? '').replace(/\s+/gu, ' ').trim();
}

function decodeHtmlEntities(value) {
  return String(value ?? '')
    .replace(/&amp;/gu, '&')
    .replace(/&lt;/gu, '<')
    .replace(/&gt;/gu, '>')
    .replace(/&quot;/gu, '"')
    .replace(/&#39;|&apos;/gu, "'")
    .replace(/&#x([0-9a-f]+);/giu, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/gu, (_, dec) => String.fromCodePoint(Number.parseInt(dec, 10)));
}

export function deterministicContestId(seed) {
  const hash = createHash('sha1').update(UUID_URL_NAMESPACE).update(String(seed)).digest();
  hash[6] = (hash[6] & 0x0f) | 0x50;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  const hex = hash.toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

export function srkTitle(srk) {
  const title = srk?.contest?.title;
  if (typeof title === 'string') return cleanText(title);
  if (title && typeof title === 'object') {
    return cleanText(title['zh-CN'] ?? title.fallback ?? title.en ?? Object.values(title)[0]);
  }
  return '';
}

export function boardTitle(contestName) {
  if (typeof contestName === 'string') return cleanText(contestName);
  const texts = contestName?.texts;
  if (texts && typeof texts === 'object') {
    return cleanText(texts['zh-CN'] ?? texts[contestName.fallback_lang] ?? texts.en ?? Object.values(texts)[0]);
  }
  return '';
}

export function parseBoardIndex(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Invalid XCPCIO Board index');
  }
  const entries = [];
  function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (typeof node.board_link === 'string') {
      const path = node.board_link.replace(/\/$/, '');
      if (!/^\/[a-zA-Z0-9_/-]+$/.test(path) || path.includes('//')) return;
      const title = boardTitle(node.config?.contest_name);
      const rawStart = node.config?.start_time;
      const startMs = typeof rawStart === 'number' && Number.isFinite(rawStart)
        ? (rawStart >= 1e11 ? rawStart : rawStart * 1000)
        : NaN;
      entries.push({
        boardPath: path,
        title,
        url: `https://board.xcpcio.com${path}`,
        startAt: Number.isFinite(startMs) ? new Date(startMs).toISOString() : null,
        config: node.config ?? null,
      });
      return;
    }
    for (const child of Object.values(node)) walk(child);
  }
  walk(raw);
  return entries.sort((a, b) => a.boardPath.localeCompare(b.boardPath));
}

export function inferContestTags(srkPath, title, startAt) {
  const tags = [];
  const yearMatch = String(startAt ?? '').match(/^(\d{4})/) ?? String(title).match(/\b(20\d{2})\b/);
  if (yearMatch) tags.push(yearMatch[1]);
  const lower = `${srkPath} ${title}`.toLowerCase();
  if (/\bicpc\b|icpc/.test(lower)) tags.push('icpc');
  if (/\bccpc\b|ccpc/.test(lower)) tags.push('ccpc');
  if (/ec-?final|ecfinal|东亚区总决赛/.test(lower)) tags.push('ec');
  if (/world\s*finals|worldfinals|总决赛|final/.test(lower)) tags.push('总决赛');
  else if (/invitational|邀请赛/.test(lower)) tags.push('邀请赛');
  else if (/preliminary|网络/.test(lower)) tags.push('网络赛');
  else if (/ladies|female|女生/.test(lower)) tags.push('女生专场');
  else if (/vocational|\bhv\b|高职/.test(lower)) tags.push('高职专场');
  else if (/^official\/provincial\/|省赛|市赛|区赛|地区赛/.test(lower)) tags.push('省赛');
  else if (/区域赛|regional|^official\/(icpc|ccpc)\//.test(lower)) tags.push('区域赛');
  for (const [label, patterns] of LOCATION_TOKENS) {
    if (patterns.some(pattern => lower.includes(pattern))) {
      tags.push(label);
      break;
    }
  }
  return unique(tags);
}

export function parseUcupSchedule(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.rows)) {
    throw new Error('Invalid Universal Cup schedule');
  }
  const season = Number(raw.season);
  const stages = [];
  for (const row of raw.rows) {
    const upsolving = Array.isArray(row.upsolving) ? row.upsolving : [];
    const qojLink = upsolving
      .map(item => item?.href)
      .find(href => typeof href === 'string' && /^https:\/\/qoj\.ac\/contest\/\d+/.test(href));
    if (!qojLink) continue;
    const contestId = qojLink.match(/^https:\/\/qoj\.ac\/contest\/(\d+)/)?.[1];
    if (!contestId) continue;
    const rawDate = Array.isArray(row.date) ? row.date[0] : row.date;
    const statements = (Array.isArray(row.statements) ? row.statements : [])
      .map(s => s?.href)
      .filter(href => typeof href === 'string');
    stages.push({
      season,
      stage: String(row.stage ?? ''),
      contest: cleanText(row.contest),
      date: typeof rawDate === 'string' ? rawDate : null,
      qojContestId: contestId,
      qojUrl: `https://qoj.ac/contest/${contestId}`,
      ucupUrl: `${UPSTREAM_URLS.ucupContestBase}/contest/${contestId}`,
      statements,
    });
  }
  return stages;
}

export function parseUcupContestHtml(html, contestId, requestedUrl) {
  const text = String(html ?? '');
  const titleMatch = text.match(/<title>([\s\S]*?)<\/title>/i);
  const rawTitle = cleanText(decodeHtmlEntities(titleMatch?.[1] ?? ''));
  if (!rawTitle || /^403\b|^404\b|login|sign in/i.test(rawTitle)) {
    return null;
  }
  const cleanContestTitle = rawTitle
    .replace(/\s*-\s*Dashboard\s*-\s*Contest\s*-\s*Universal Cup Judging System\s*$/i, '')
    .replace(/\s*-\s*Contest\s*-\s*Universal Cup Judging System\s*$/i, '')
    .trim();

  const versionMatches = [...text.matchAll(new RegExp(`/contest/${contestId}\\?v=(\\d+)`, 'gu'))];
  const versionParams = unique(versionMatches.map(m => m[1]));

  const requestedVersion = (() => {
    try {
      return new URL(requestedUrl).searchParams.get('v');
    } catch {
      return null;
    }
  })();
  const suffix = requestedVersion ? `?v=${requestedVersion}` : '';
  const canonicalContestUrl = `https://qoj.ac/contest/${contestId}${suffix}`;

  const problems = [];
  const seenOrdinals = new Set();
  const seenIds = new Set();
  const rowPattern = /<tr\b[^>]*>([\s\S]*?)<\/tr>/giu;
  let rowMatch;
  while ((rowMatch = rowPattern.exec(text))) {
    const rowHtml = rowMatch[1];
    const cellMatch = rowHtml.match(
      new RegExp(
        `<td\\b[^>]*>\\s*([A-Za-z][A-Za-z0-9]*)\\s*<\\/td>[\\s\\S]*?href="(\\/contest\\/${contestId}\\/problem\\/(\\d+)(?:\\?v=\\d+)?)"[^>]*>([\\s\\S]*?)<\\/a>`,
        'iu',
      ),
    );
    if (!cellMatch) continue;
    const ordinal = cleanText(cellMatch[1]);
    const providerProblemId = cellMatch[3];
    const problemTitle = cleanText(decodeHtmlEntities(cellMatch[4].replace(/<[^>]+>/gu, ' ')));
    if (!ordinal || !providerProblemId || !problemTitle) continue;
    if (seenOrdinals.has(ordinal.toLowerCase()) || seenIds.has(providerProblemId)) {
      throw new Error(`Duplicate UCup problem ordinal/ID in contest ${contestId}`);
    }
    seenOrdinals.add(ordinal.toLowerCase());
    seenIds.add(providerProblemId);
    problems.push({
      ordinal,
      title: problemTitle,
      url: `https://qoj.ac/contest/${contestId}/problem/${providerProblemId}${suffix}`,
      provider_problem_id: providerProblemId,
    });
  }

  return {
    contestId: String(contestId),
    title: cleanContestTitle,
    requestedUrl,
    canonicalContestUrl,
    versionParams,
    problems,
  };
}

export function buildCfSignedUrl(method, params, apiKey, apiSecret, nowSec = Math.floor(Date.now() / 1000), rand = '123456') {
  if (!apiKey || !apiSecret) throw new Error('Codeforces API credentials required');
  const fullParams = { ...params, apiKey, time: String(nowSec) };
  const sortedQuery = Object.keys(fullParams)
    .sort()
    .map(key => `${key}=${fullParams[key]}`)
    .join('&');
  const sigInput = `${rand}/${method}?${sortedQuery}#${apiSecret}`;
  const hash = createHash('sha512').update(sigInput).digest('hex');
  return `https://codeforces.com/api/${method}?${sortedQuery}&apiSig=${rand}${hash}`;
}

export function parseCfStandingsProblems(contestId, apiResponse) {
  if (apiResponse?.status !== 'OK' || !Array.isArray(apiResponse.result?.problems)) return null;
  const problems = apiResponse.result.problems.map(problem => ({
    ordinal: cleanText(problem.index),
    title: cleanText(problem.name),
    url: `https://codeforces.com/gym/${contestId}/problem/${cleanText(problem.index)}`,
    provider_problem_id: `${contestId}:${cleanText(problem.index)}`,
  }));
  if (!problems.length || problems.some(p => !p.ordinal || !p.title)) return null;
  return {
    contestId: String(contestId),
    title: cleanText(apiResponse.result.contest?.name),
    url: `https://codeforces.com/gym/${contestId}`,
    problems,
  };
}

export function hasAmbiguousGroupMarkers(srk, selectedGroup) {
  if (selectedGroup) return false;
  const markers = srk?.markers ?? [];
  const nonAuxiliary = markers.filter(marker => {
    const id = String(marker?.id ?? '').toLowerCase();
    const label = typeof marker?.label === 'string'
      ? marker.label
      : Object.values(marker?.label ?? {}).join(' ');
    const text = `${id} ${label}`.toLowerCase();
    if (/^(female|girl|girls|default|official|star|unofficial)$/i.test(id)) return false;
    if (/女队|女生|默认赛事|正式/.test(text) && !/本科|高职|专科|邀请|省赛|track|组|代码|编程|计算/i.test(text)) return false;
    return true;
  });
  return nonAuxiliary.length >= 2 || nonAuxiliary.some(marker => {
    const text = `${marker?.id ?? ''} ${typeof marker?.label === 'string' ? marker.label : Object.values(marker?.label ?? {}).join(' ')}`;
    return /本科|高职|专科|独立学院|邀请|省赛|undergraduate|vocational|invitational|track/i.test(text);
  });
}

export function extractBoundaryReport(srk, selectedGroup) {
  const series = (srk?.series ?? []).filter(
    s => s.rule?.preset === 'ICPC' && (!selectedGroup || s.rule.options?.filter?.byMarker === selectedGroup),
  );
  if (series.length !== 1) return null;
  const config = series[0].rule?.options;
  const counts = config?.count?.value;
  if (!Array.isArray(counts) || counts.length !== 3) return null;
  const eligible = (srk.rows ?? [])
    .filter(r => r.user?.official === true && (!selectedGroup || r.user.markers?.includes(selectedGroup)))
    .map(r => ({
      teamId: String(r.user.id),
      solved: r.score?.value,
      penalty: minutes(r.score?.time),
    }));
  eligible.sort((a, b) => b.solved - a.solved || a.penalty - b.penalty || a.teamId.localeCompare(b.teamId));
  let rank = 0;
  const boundaries = [];
  for (const [index, medal] of ['gold', 'silver', 'bronze'].entries()) {
    rank += counts[index];
    const at = eligible[rank - 1] ?? null;
    const next = eligible[rank] ?? null;
    boundaries.push({
      medal,
      rank,
      at,
      next,
      tied: Boolean(at && next && at.solved === next.solved && at.penalty === next.penalty),
    });
  }
  return { eligible_team_count: eligible.length, official_rule: series[0].rule, boundaries };
}

function buildCatalogIndexes(catalog) {
  const problemsByContest = new Map();
  const problemByIdentity = new Map();
  const contestByQojId = new Map();
  const contestByCfId = new Map();
  const contestBySrkPath = new Map();
  const contestByBoardPath = new Map();

  for (const contest of catalog.contests) {
    problemsByContest.set(contest.contestId, []);
    for (const source of contest.sources ?? []) {
      if (source.provider === 'rankland' && source.provider_contest_id?.startsWith('srk:')) {
        contestBySrkPath.set(source.provider_contest_id.slice(4), contest);
      }
      if (source.provider === 'xcpcio_board' && source.url) {
        try {
          contestByBoardPath.set(decodeURIComponent(new URL(source.url).pathname).replace(/\/$/, ''), contest);
        } catch {
          // Ignore malformed URL.
        }
      }
      if (source.provider === 'qoj' && source.kind === 'contest') {
        const qid = source.provider_contest_id || source.url?.match(/\/contest\/(\d+)/)?.[1];
        if (qid) contestByQojId.set(String(qid), contest);
      }
      if (source.provider === 'codeforces' && source.kind === 'contest') {
        const cid = source.provider_contest_id || source.url?.match(/\/gym\/(\d+)/)?.[1];
        if (cid) contestByCfId.set(String(cid), contest);
      }
    }
  }
  for (const problem of catalog.problems) {
    const list = problemsByContest.get(problem.contestId) ?? [];
    list.push(problem);
    problemsByContest.set(problem.contestId, list);
    for (const source of problem.sources ?? []) {
      const id = problemIdentity(source.url);
      if (!id) continue;
      const owners = problemByIdentity.get(id) ?? [];
      owners.push(problem);
      problemByIdentity.set(id, owners);
    }
  }
  return {
    problemsByContest,
    problemByIdentity,
    contestByQojId,
    contestByCfId,
    contestBySrkPath,
    contestByBoardPath,
  };
}

function extractLocationLabels(text) {
  const lower = String(text ?? '').toLowerCase();
  const matched = [];
  for (const [label, patterns] of LOCATION_TOKENS) {
    if (patterns.some(pattern => lower.includes(pattern))) matched.push(label);
  }
  return unique(matched);
}

export function matchSrkToCatalog(srkEntry, srk, catalog, indexes = buildCatalogIndexes(catalog)) {
  const existingLinked = indexes.contestBySrkPath.get(srkEntry.srk_path);
  if (existingLinked) {
    return { contest: existingLinked, method: 'existing_rankland_source' };
  }

  const srkProblems = Array.isArray(srk?.problems) ? srk.problems : [];
  if (!srkProblems.length) return null;
  const srkOrdinals = srkProblems.map(p => cleanText(p.alias)).sort();
  const srkDate = String(srk?.contest?.startAt ?? '').slice(0, 10);
  const title = srkTitle(srk);
  const category = srkEntry.srk_path.split('/')[1];

  // Method 1: Complete 1-to-1 problem identity + normalized title match via SRK problem links.
  const srkIdentities = srkProblems.map(p => ({
    ordinal: cleanText(p.alias),
    title: cleanText(p.title),
    identity: problemIdentity(p.link),
  }));
  if (srkIdentities.every(p => p.identity && p.title)) {
    const candidateContests = new Set();
    for (const p of srkIdentities) {
      for (const owner of indexes.problemByIdentity.get(p.identity) ?? []) {
        candidateContests.add(owner.contestId);
      }
    }
    const exactMatches = [];
    for (const contestId of candidateContests) {
      const contest = catalog.contests.find(c => c.contestId === contestId);
      if ((contest.sources ?? []).some(s => s.provider === 'rankland' && s.kind === 'standings')) continue;
      const curated = indexes.problemsByContest.get(contestId) ?? [];
      if (curated.length !== srkProblems.length) continue;
      if (contest.startAt && srkDate && contest.startAt.slice(0, 10) !== srkDate) continue;
      const lowerTitle = normalizeTitle(contest.title);
      if (category === 'icpc' && lowerTitle.includes('ccpc') && !lowerTitle.includes('icpc')) continue;
      if (category === 'ccpc' && lowerTitle.includes('icpc') && !lowerTitle.includes('ccpc')) continue;
      const allExact = srkIdentities.every(sp => {
        const cp = curated.find(p => p.ordinal === sp.ordinal);
        if (!cp) return false;
        const ownsId = cp.sources.some(s => problemIdentity(s.url) === sp.identity);
        return ownsId && names(cp).includes(normalizeTitle(sp.title));
      });
      if (allExact) exactMatches.push(contest);
    }
    if (exactMatches.length === 1) {
      return { contest: exactMatches[0], method: 'complete_problem_identity_and_title' };
    }
  }

  // Method 2: Unique exact normalized title/alias + same date + same ordinal set (link-only).
  if (title && srkDate) {
    const normSrkTitle = normalizeTitle(title);
    const titleMatches = catalog.contests.filter(contest => {
      if ((contest.sources ?? []).some(s => s.provider === 'rankland' && s.kind === 'standings')) return false;
      if (!contest.startAt || contest.startAt.slice(0, 10) !== srkDate) return false;
      const curated = indexes.problemsByContest.get(contest.contestId) ?? [];
      if (curated.length !== srkProblems.length) return false;
      const curatedOrdinals = curated.map(p => cleanText(p.ordinal)).sort();
      if (JSON.stringify(curatedOrdinals) !== JSON.stringify(srkOrdinals)) return false;
      const contestNames = unique([contest.title, ...(contest.aliases ?? []), ...(contest.sources ?? []).map(s => s.source_title)].filter(Boolean).map(normalizeTitle));
      return contestNames.includes(normSrkTitle);
    });
    if (titleMatches.length === 1) {
      return { contest: titleMatches[0], method: 'exact_title_date_and_ordinals' };
    }
  }

  return null;
}

export function matchBoardToCatalog(boardEntry, boardConfig, catalog, indexes = buildCatalogIndexes(catalog)) {
  const existing = indexes.contestByBoardPath.get(boardEntry.boardPath);
  if (existing) return existing;
  if (!boardEntry.title || !boardEntry.startAt || !Array.isArray(boardConfig?.problems)) return null;
  if (/warmup|practice|dress-rehearsal|热身|练习/i.test(`${boardEntry.boardPath} ${boardEntry.title}`)) return null;

  const boardDate = boardEntry.startAt.slice(0, 10);
  const normTitle = normalizeTitle(boardEntry.title);
  const boardOrdinals = boardConfig.problems.map(p => cleanText(p.label ?? p)).sort();
  const matches = catalog.contests.filter(contest => {
    if ((contest.sources ?? []).some(s => s.provider === 'xcpcio_board' && s.kind === 'standings')) return false;
    if (!contest.startAt || contest.startAt.slice(0, 10) !== boardDate) return false;
    const curated = indexes.problemsByContest.get(contest.contestId) ?? [];
    if (curated.length !== boardOrdinals.length) return false;
    const curatedOrdinals = curated.map(p => cleanText(p.ordinal)).sort();
    if (JSON.stringify(curatedOrdinals) !== JSON.stringify(boardOrdinals)) return false;
    const contestNames = unique([contest.title, ...(contest.aliases ?? []), ...(contest.sources ?? []).map(s => s.source_title)].filter(Boolean).map(normalizeTitle));
    return contestNames.includes(normTitle);
  });
  return matches.length === 1 ? matches[0] : null;
}

export function matchUcupStageToSrk(stage, ucupContest, srkEntries, srkByPath, catalog, indexes = buildCatalogIndexes(catalog)) {
  if (!ucupContest?.problems?.length) return null;
  if (indexes.contestByQojId.has(String(ucupContest.contestId))) return null;
  for (const problem of ucupContest.problems) {
    if (indexes.problemByIdentity.has(`qoj:${problem.provider_problem_id}`)) return null;
  }

  const ucupOrdinals = ucupContest.problems.map(p => p.ordinal).sort();
  const stageTime = stage.date ? Date.parse(`${stage.date}T00:00:00Z`) : NaN;
  const ucupLocations = extractLocationLabels(`${stage.contest} ${ucupContest.title}`);
  if (!ucupLocations.length) return null;

  const ucupLower = `${stage.contest} ${ucupContest.title}`.toLowerCase();
  const isUcupIcpc = /\bicpc\b/.test(ucupLower);
  const isUcupCcpc = /\bccpc\b/.test(ucupLower);

  const candidates = [];
  for (const entry of srkEntries) {
    if (indexes.contestBySrkPath.has(entry.srk_path)) continue;
    const srk = srkByPath.get(entry.srk_path);
    if (!srk) continue;
    if (!Array.isArray(srk.problems) || srk.problems.length !== ucupContest.problems.length) continue;
    const srkOrdinals = srk.problems.map(p => cleanText(p.alias)).sort();
    if (JSON.stringify(srkOrdinals) !== JSON.stringify(ucupOrdinals)) continue;

    const title = srkTitle(srk);
    const srkLocations = extractLocationLabels(`${entry.srk_path} ${entry.labels.join(' ')} ${title}`);
    if (!ucupLocations.some(loc => srkLocations.includes(loc))) continue;

    const category = entry.srk_path.split('/')[1];
    if (isUcupIcpc && category === 'ccpc') continue;
    if (isUcupCcpc && category === 'icpc') continue;

    const srkTime = Date.parse(srk.contest?.startAt ?? '');
    if (Number.isFinite(stageTime) && Number.isFinite(srkTime)) {
      const diffDays = (stageTime - srkTime) / 86400000;
      if (diffDays < -2 || diffDays > 60) continue;
    }

    const srkTitled = srk.problems.filter(p => cleanText(p.title));
    if (srkTitled.length > 0) {
      const titlesAgree = srkTitled.every(sp => {
        const up = ucupContest.problems.find(p => p.ordinal === cleanText(sp.alias));
        return up && normalizeTitle(up.title) === normalizeTitle(sp.title);
      });
      if (!titlesAgree) continue;
    }

    candidates.push({ entry, srk });
  }

  return candidates.length === 1 ? candidates[0] : null;
}

export function extractVerifiedQojMirror(contest, curatedProblems, mirrorProblems, qojContestUrl, qojContestId, indexes) {
  if ((contest.sources ?? []).some(s => s.provider === 'qoj' && s.kind === 'contest')) return null;
  if (indexes.contestByQojId.has(String(qojContestId))) return null;
  if (!Array.isArray(mirrorProblems) || mirrorProblems.length !== curatedProblems.length) return null;

  const mapped = [];
  const seenIds = new Set();
  for (const cp of curatedProblems) {
    const mp = mirrorProblems.find(p => cleanText(p.ordinal) === cleanText(cp.ordinal));
    if (!mp || !mp.provider_problem_id || !mp.url || !mp.title) return null;
    if (seenIds.has(mp.provider_problem_id)) return null;
    seenIds.add(mp.provider_problem_id);
    if (!names(cp).includes(normalizeTitle(mp.title))) return null;
    const identity = problemIdentity(mp.url);
    if (!identity || !identity.startsWith('qoj:')) return null;
    const existingOwners = indexes.problemByIdentity.get(identity) ?? [];
    if (existingOwners.some(owner => owner.problemId !== cp.problemId)) return null;
    mapped.push({ problem: cp, mirror: mp });
  }
  return { contestUrl: qojContestUrl, contestId: String(qojContestId), mapped };
}

function addQojMirrorFromSrk(srk) {
  const srkProblems = Array.isArray(srk?.problems) ? srk.problems : [];
  if (!srkProblems.length) return null;
  const parsed = [];
  let contestId = null;
  for (const sp of srkProblems) {
    const link = cleanText(sp.link);
    const title = cleanText(sp.title);
    const ordinal = cleanText(sp.alias);
    const match = link.match(/^https:\/\/qoj\.ac\/contest\/(\d+)\/problem\/(\d+)(\?v=\d+)?\/?$/);
    if (!match || !title || !ordinal) return null;
    if (contestId && contestId !== match[1]) return null;
    contestId = match[1];
    parsed.push({
      ordinal,
      title,
      url: `https://qoj.ac/contest/${match[1]}/problem/${match[2]}${match[3] ?? ''}`,
      provider_problem_id: match[2],
    });
  }
  if (!contestId) return null;
  return { contestId, contestUrl: `https://qoj.ac/contest/${contestId}`, problems: parsed };
}

function eventSignature(title, pathOrId, startAt) {
  const date = String(startAt ?? '').slice(0, 10);
  if (!date) return null;
  const text = `${pathOrId ?? ''} ${title ?? ''}`.toLowerCase();
  const series = /ladies|female|girl|女生/.test(text)
    ? 'ladies'
    : /vocational|\bhv\b|高职/.test(text)
      ? 'vocational'
      : /\bccpc\b|ccpc/.test(text)
        ? 'ccpc'
        : /\bicpc\b|icpc/.test(text)
          ? 'icpc'
          : 'other';
  const locs = extractLocationLabels(text).sort().join(',');
  return `${date}::${series}::${locs || normalizeTitle(String(title ?? '').replace(/[-–—\s]*正式赛$/u, ''))}`;
}

function catalogHasEvent(catalog, title, pathOrId, startAt) {
  const sig = eventSignature(title, pathOrId, startAt);
  if (!sig) return false;
  return catalog.contests.some(c => {
    if (!c.startAt || c.startAt.slice(0, 10) !== sig.slice(0, 10)) return false;
    const cSigs = [
      eventSignature(c.title, c.sources?.map(s => s.provider_contest_id ?? s.url).join(' '), c.startAt),
      ...(c.aliases ?? []).map(a => eventSignature(a, '', c.startAt)),
    ];
    return cSigs.includes(sig);
  });
}

function mergeContestSource(sources, nextSource) {
  const key = s => `${s.provider}::${s.kind}::${s.provider_contest_id ?? s.url}`;
  const out = [...(sources ?? [])];
  const idx = out.findIndex(s => key(s) === key(nextSource));
  if (idx < 0) out.push(nextSource);
  else out[idx] = { ...out[idx], ...nextSource };
  return out;
}

function mergeProblemSource(sources, nextSource) {
  const key = s => `${s.provider}::${s.kind}::${s.provider_problem_id ?? s.url}`;
  const out = [...(sources ?? [])];
  const idx = out.findIndex(s => key(s) === key(nextSource));
  if (idx < 0) out.push(nextSource);
  else out[idx] = { ...out[idx], ...nextSource };
  return out;
}

function normalizeBoardCollection(value, fallbackKey) {
  if (Array.isArray(value)) return value;
  if (value && typeof value === 'object') {
    return Object.entries(value).map(([id, item]) => (
      item && typeof item === 'object' ? { [fallbackKey]: id, id, ...item } : { id, value: item }
    ));
  }
  return [];
}

export function syncCatalog({
  catalog,
  srkCommit,
  srkIndex = [],
  srkFiles = new Map(),
  ranklandCollection = null,
  ranklandInfos = new Map(),
  boardEntries = [],
  boardDetails = new Map(),
  ratingRaw = null,
  ucupStages = [],
  ucupPages = new Map(),
  cfGyms = [],
  options = {},
}) {
  const out = structuredClone(catalog);
  const now = options.now ?? new Date().toISOString();
  const refreshRatings = Boolean(options.refreshRatings);

  const changes = {
    addedContests: [],
    standingsAdded: [],
    datesFilled: [],
    awardsAdded: [],
    mirrorsAdded: [],
    ratingsAdded: [],
    ratingsUpdated: [],
    ratingsWithdrawn: [],
    tagsAdded: [],
  };
  const blocked = [];
  const pendingUpstream = [];

  const srkByPath = new Map();
  const srkShaByPath = new Map();
  for (const [path, rawText] of srkFiles.entries()) {
    srkByPath.set(path, typeof rawText === 'string' ? JSON.parse(rawText) : rawText);
    srkShaByPath.set(path, sha256(typeof rawText === 'string' ? rawText : JSON.stringify(rawText)));
  }

  function verifySrkPage(entry, srk) {
    if (!ranklandCollection) return null;
    const info = ranklandInfos.get(entry.srk_path);
    if (!info) return null;
    try {
      return verifyPage(entry, ranklandCollection, info, srk);
    } catch {
      return null;
    }
  }

  // 1. Add new verified contests from RankLand SRK + public Universal Cup problem pages.
  let indexes = buildCatalogIndexes(out);
  for (const stage of ucupStages) {
    const ucupContest = ucupPages.get(stage.qojContestId);
    if (!ucupContest || !ucupContest.problems.length) continue;
    const matched = matchUcupStageToSrk(stage, ucupContest, srkIndex, srkByPath, out, indexes);
    if (!matched) continue;
    const { entry, srk } = matched;
    const pageUrl = verifySrkPage(entry, srk);
    if (!pageUrl) {
      blocked.push({
        type: 'ucup_contest',
        title: srkTitle(srk) || ucupContest.title,
        qojUrl: ucupContest.canonicalContestUrl,
        srkPath: entry.srk_path,
        reason: 'RankLand page verification failed or unavailable',
      });
      continue;
    }

    const contestId = deterministicContestId(ucupContest.canonicalContestUrl);
    if (out.contests.some(c => c.contestId === contestId)) continue;
    const primaryTitle = srkTitle(srk) || ucupContest.title;
    const startAt = Number.isFinite(Date.parse(srk.contest?.startAt))
      ? new Date(srk.contest.startAt).toISOString()
      : null;
    const aliases = unique([ucupContest.title].filter(t => t && t !== primaryTitle));
    const tags = inferContestTags(entry.srk_path, primaryTitle, startAt);
    const sources = [
      {
        provider: 'qoj',
        kind: 'contest',
        url: ucupContest.canonicalContestUrl,
        provider_contest_id: String(ucupContest.contestId),
        source_title: ucupContest.title,
        label: 'QOJ',
      },
      {
        provider: 'rankland',
        kind: 'standings',
        url: pageUrl,
        provider_contest_id: `srk:${entry.srk_path}`,
        source_title: primaryTitle,
        label: 'RankLand',
        is_default: true,
      },
    ];

    const newProblems = ucupContest.problems.map(problem => ({
      problemId: `${contestId}:${problem.ordinal}`,
      contestId,
      ordinal: problem.ordinal,
      title: problem.title,
      aliases: [],
      sources: [
        {
          provider: 'qoj',
          kind: 'problem',
          url: problem.url,
          provider_problem_id: problem.provider_problem_id,
          source_title: problem.title,
          label: `QOJ ${problem.ordinal}`,
        },
      ],
    }));

    const newContest = {
      contestId,
      title: primaryTitle,
      aliases,
      tags,
      startAt,
      curationStatus: 'problem_listed',
      problemIds: newProblems.map(p => p.problemId),
      sources,
      notes: null,
      generatedFrom: 'catalog',
      deletedAt: null,
    };

    const group = preferredAwardGroup(srk);
    let awardStatus = 'withheld';
    let awardReason = null;
    let boundaryReport = null;
    if (hasAmbiguousGroupMarkers(srk, group)) {
      awardReason = 'Ambiguous multi-group markers require explicit review';
    } else {
      const calc = calculateAwards(srk, group);
      if (calc.status === 'proposed') {
        const result = awardResult(srk, calc, group);
        newContest.awardCutoffs = {
          source: 'explicit',
          sourceProvider: 'rankland',
          sourceLabel: `RankLand / algoUX · 官方奖项配置${group ? ` · ${result.group.label}` : ''}`,
          sourceUrl: pageUrl,
          eligibleTeamCount: calc.eligible_team_count,
          cutoffs: calc.cutoffs,
        };
        awardStatus = 'explicit';
      } else {
        awardReason = calc.reason;
        boundaryReport = extractBoundaryReport(srk, group);
      }
    }

    out.contests.push(newContest);
    out.problems.push(...newProblems);
    changes.addedContests.push({
      contestId,
      title: primaryTitle,
      startAt,
      problemCount: newProblems.length,
      qojUrl: ucupContest.canonicalContestUrl,
      ucupUrl: ucupContest.requestedUrl,
      srkPath: entry.srk_path,
      srkSha256: srkShaByPath.get(entry.srk_path) ?? null,
      pageUrl,
      awardStatus,
      awardReason,
      boundaryReport,
      awardCutoffs: newContest.awardCutoffs ?? null,
    });
    if (awardReason) {
      blocked.push({
        type: 'award_withheld',
        contestId,
        title: primaryTitle,
        srkPath: entry.srk_path,
        reason: awardReason,
        boundaryReport,
      });
    }
    indexes = buildCatalogIndexes(out);
  }

  // 2. Attach RankLand standings, dates, explicit awards, and SRK QOJ mirrors to existing contests.
  for (const entry of srkIndex) {
    const srk = srkByPath.get(entry.srk_path);
    if (!srk) continue;
    const match = matchSrkToCatalog(entry, srk, out, indexes);
    if (!match) continue;
    const { contest, method } = match;
    const curatedProblems = indexes.problemsByContest.get(contest.contestId) ?? [];

    const alreadyHasRankland = (contest.sources ?? []).some(
      s => s.provider === 'rankland' && s.provider_contest_id === `srk:${entry.srk_path}`,
    );
    let pageUrl = contest.sources?.find(
      s => s.provider === 'rankland' && s.provider_contest_id === `srk:${entry.srk_path}`,
    )?.url ?? null;

    if (!alreadyHasRankland) {
      pageUrl = verifySrkPage(entry, srk);
      if (pageUrl) {
        const hasDefault = (contest.sources ?? []).some(s => s.is_default);
        const primary = srkTitle(srk);
        const nextSource = {
          provider: 'rankland',
          kind: 'standings',
          url: pageUrl,
          provider_contest_id: `srk:${entry.srk_path}`,
          source_title: primary,
          label: 'RankLand',
          ...(!hasDefault ? { is_default: true } : {}),
        };
        contest.sources = mergeContestSource(contest.sources, nextSource);
        if (primary && primary !== contest.title && !contest.aliases.includes(primary)) {
          contest.aliases = unique([...contest.aliases, primary]);
        }
        changes.standingsAdded.push({
          contestId: contest.contestId,
          title: contest.title,
          provider: 'rankland',
          srkPath: entry.srk_path,
          srkSha256: srkShaByPath.get(entry.srk_path) ?? null,
          pageUrl,
          method,
        });
        indexes = buildCatalogIndexes(out);
      }
    }

    if (!contest.startAt && pageUrl && method === 'complete_problem_identity_and_title' && Number.isFinite(Date.parse(srk.contest?.startAt))) {
      const iso = new Date(srk.contest.startAt).toISOString();
      contest.startAt = iso;
      changes.datesFilled.push({
        contestId: contest.contestId,
        title: contest.title,
        startAt: iso,
        sourceStartAt: srk.contest.startAt,
        srkPath: entry.srk_path,
      });
    }

    if (!contest.awardCutoffs && pageUrl && method === 'complete_problem_identity_and_title') {
      const group = preferredAwardGroup(srk);
      if (hasAmbiguousGroupMarkers(srk, group)) {
        blocked.push({
          type: 'award_withheld',
          contestId: contest.contestId,
          title: contest.title,
          srkPath: entry.srk_path,
          reason: 'Ambiguous multi-group markers require explicit review',
        });
      } else {
        const calc = calculateAwards(srk, group);
        if (calc.status === 'proposed') {
          const result = awardResult(srk, calc, group);
          const nextAwardCutoffs = {
            source: 'explicit',
            sourceProvider: 'rankland',
            sourceLabel: `RankLand / algoUX · 官方奖项配置${group ? ` · ${result.group.label}` : ''}`,
            sourceUrl: pageUrl,
            eligibleTeamCount: calc.eligible_team_count,
            cutoffs: calc.cutoffs,
          };
          contest.awardCutoffs = nextAwardCutoffs;
          if (contest.estimatedAwardCutoffs) delete contest.estimatedAwardCutoffs;
          changes.awardsAdded.push({
            contestId: contest.contestId,
            title: contest.title,
            srkPath: entry.srk_path,
            srkSha256: srkShaByPath.get(entry.srk_path) ?? null,
            pageUrl,
            eligibleTeamCount: calc.eligible_team_count,
            cutoffs: calc.cutoffs,
            awardCutoffs: nextAwardCutoffs,
          });
        } else {
          blocked.push({
            type: 'award_withheld',
            contestId: contest.contestId,
            title: contest.title,
            srkPath: entry.srk_path,
            reason: calc.reason,
            boundaryReport: extractBoundaryReport(srk, group),
          });
        }
      }
    }

    const srkQoj = addQojMirrorFromSrk(srk);
    if (srkQoj) {
      const verified = extractVerifiedQojMirror(contest, curatedProblems, srkQoj.problems, srkQoj.contestUrl, srkQoj.contestId, indexes);
      if (verified) {
        contest.sources = mergeContestSource(contest.sources, {
          provider: 'qoj',
          kind: 'contest',
          url: verified.contestUrl,
          provider_contest_id: verified.contestId,
          source_title: srkTitle(srk) || contest.title,
          label: 'QOJ',
        });
        for (const { problem, mirror } of verified.mapped) {
          problem.sources = mergeProblemSource(problem.sources, {
            provider: 'qoj',
            kind: 'problem',
            url: mirror.url,
            provider_problem_id: mirror.provider_problem_id,
            source_title: mirror.title,
            label: `QOJ ${mirror.ordinal}`,
          });
          if (mirror.title !== problem.title && !problem.aliases.includes(mirror.title)) {
            problem.aliases = unique([...problem.aliases, mirror.title]);
          }
        }
        changes.mirrorsAdded.push({
          contestId: contest.contestId,
          title: contest.title,
          provider: 'qoj',
          source: 'srk',
          url: verified.contestUrl,
          problemCount: verified.mapped.length,
        });
        indexes = buildCatalogIndexes(out);
      }
    }
  }

  // 3. XCPCIO Board (board-data.xcpcio.com): link fallback standings & fill missing explicit awards when RankLand is absent.
  for (const boardEntry of boardEntries) {
    const detail = boardDetails.get(boardEntry.boardPath);
    const config = detail?.config ?? boardEntry.config;
    const matchedContest = matchBoardToCatalog(boardEntry, config, out, indexes);
    if (!matchedContest) {
      if (
        boardEntry.startAt &&
        boardEntry.startAt.slice(0, 4) >= String(new Date(now).getUTCFullYear()) &&
        /^\/(icpc|ccpc|provincial-contest)\//.test(boardEntry.boardPath) &&
        !/warmup|practice|dress-rehearsal|热身|练习/i.test(`${boardEntry.boardPath} ${boardEntry.title}`) &&
        !catalogHasEvent(out, boardEntry.title, boardEntry.boardPath, boardEntry.startAt)
      ) {
        const sig = eventSignature(boardEntry.title, boardEntry.boardPath, boardEntry.startAt);
        if (!pendingUpstream.some(item => item.signature === sig)) {
          pendingUpstream.push({
            provider: 'xcpcio_board',
            id: boardEntry.boardPath,
            title: boardEntry.title,
            startAt: boardEntry.startAt,
            url: boardEntry.url,
            signature: sig,
          });
        }
      }
      continue;
    }

    const alreadyHasBoard = (matchedContest.sources ?? []).some(
      s => s.provider === 'xcpcio_board' && s.kind === 'standings',
    );
    if (!alreadyHasBoard) {
      matchedContest.sources = mergeContestSource(matchedContest.sources, {
        provider: 'xcpcio_board',
        kind: 'standings',
        url: boardEntry.url,
        provider_contest_id: boardEntry.boardPath,
        source_title: boardEntry.title,
        label: 'XCPCIO Board',
      });
      changes.standingsAdded.push({
        contestId: matchedContest.contestId,
        title: matchedContest.title,
        provider: 'xcpcio_board',
        boardPath: boardEntry.boardPath,
        pageUrl: boardEntry.url,
        method: 'exact_title_date_and_ordinals',
      });
      indexes = buildCatalogIndexes(out);
    }

    // Only use Board explicit awards as fallback when contest has no RankLand standings, no award_rules, and no awardCutoffs.
    const hasRankland = (matchedContest.sources ?? []).some(s => s.provider === 'rankland' && s.kind === 'standings');
    const hasAwardRules = (matchedContest.sources ?? []).some(s => s.kind === 'award_rules');
    if (!hasRankland && !hasAwardRules && !matchedContest.awardCutoffs && detail?.config && detail?.teams && detail?.runs) {
      try {
        const calculated = calculateBoardAwards(
          detail.config,
          normalizeBoardCollection(detail.teams, 'team_id'),
          normalizeBoardCollection(detail.runs, 'submission_id'),
        );
        if (calculated?.source === 'explicit' && calculated.cutoffs) {
          const nextAwardCutoffs = {
            source: 'explicit',
            sourceProvider: 'xcpcio_board',
            sourceLabel: 'XCPCIO Board · 官方奖项配置',
            sourceUrl: boardEntry.url,
            eligibleTeamCount: calculated.eligibleTeamCount,
            cutoffs: calculated.cutoffs,
          };
          matchedContest.awardCutoffs = nextAwardCutoffs;
          if (matchedContest.estimatedAwardCutoffs) delete matchedContest.estimatedAwardCutoffs;
          changes.awardsAdded.push({
            contestId: matchedContest.contestId,
            title: matchedContest.title,
            boardPath: boardEntry.boardPath,
            pageUrl: boardEntry.url,
            eligibleTeamCount: calculated.eligibleTeamCount,
            cutoffs: calculated.cutoffs,
            awardCutoffs: nextAwardCutoffs,
          });
        }
      } catch {
        // Group ambiguity, unfinished contest, or boundary tie keeps the gap withheld.
      }
    }
  }

  // Record uncatalogued current-year RankLand official SRKs in the pending summary.
  const currentYear = String(new Date(now).getUTCFullYear());
  for (const entry of srkIndex) {
    if (indexes.contestBySrkPath.has(entry.srk_path)) continue;
    const srk = srkByPath.get(entry.srk_path);
    if (!srk) continue;
    const startAt = srk.contest?.startAt ?? null;
    if (!startAt || !startAt.startsWith(currentYear)) continue;
    if (!/^official\/(icpc|ccpc|provincial)\//.test(entry.srk_path)) continue;
    const title = srkTitle(srk);
    if (catalogHasEvent(out, title, entry.srk_path, startAt)) continue;
    const sig = eventSignature(title, entry.srk_path, startAt);
    if (!pendingUpstream.some(item => item.signature === sig)) {
      pendingUpstream.push({
        provider: 'rankland',
        id: entry.srk_path,
        title,
        startAt: Number.isFinite(Date.parse(startAt)) ? new Date(startAt).toISOString() : startAt,
        url: `https://github.com/algoux/srk-collection/blob/${srkCommit ?? 'HEAD'}/${entry.srk_path}`,
        signature: sig,
      });
    }
  }

  // 4. Optional authenticated Codeforces Gym mirrors (when CF_API_KEY/CF_API_SECRET were provided).
  for (const gym of cfGyms) {
    if (!gym?.contestId || !Array.isArray(gym.problems) || !gym.problems.length) continue;
    if (indexes.contestByCfId.has(String(gym.contestId))) continue;
    for (const contest of out.contests) {
      if ((contest.sources ?? []).some(s => s.provider === 'codeforces' && s.kind === 'contest')) continue;
      const curated = indexes.problemsByContest.get(contest.contestId) ?? [];
      if (curated.length !== gym.problems.length) continue;
      const mapped = [];
      let ok = true;
      for (const cp of curated) {
        const gp = gym.problems.find(p => p.ordinal === cp.ordinal);
        if (!gp || !names(cp).includes(normalizeTitle(gp.title))) { ok = false; break; }
        const identity = problemIdentity(gp.url);
        const existingOwners = identity ? indexes.problemByIdentity.get(identity) ?? [] : [];
        if (existingOwners.some(owner => owner.problemId !== cp.problemId)) { ok = false; break; }
        mapped.push({ problem: cp, mirror: gp });
      }
      if (!ok) continue;
      contest.sources = mergeContestSource(contest.sources, {
        provider: 'codeforces',
        kind: 'contest',
        url: gym.url,
        provider_contest_id: String(gym.contestId),
        source_title: gym.title || contest.title,
        label: 'Codeforces Gym',
      });
      for (const { problem, mirror } of mapped) {
        problem.sources = mergeProblemSource(problem.sources, {
          provider: 'codeforces',
          kind: 'problem',
          url: mirror.url,
          provider_problem_id: mirror.provider_problem_id,
          source_title: mirror.title,
          label: `CF ${mirror.ordinal}`,
        });
      }
      changes.mirrorsAdded.push({
        contestId: contest.contestId,
        title: contest.title,
        provider: 'codeforces',
        source: 'codeforces_api',
        url: gym.url,
        problemCount: mapped.length,
      });
      indexes = buildCatalogIndexes(out);
      break;
    }
  }

  // 5. XCPC Rating enrichment (fill missing tags/ratings; optionally refresh Rating-owned values & withdraw direct conflicts).
  let ratingSha256 = null;
  if (ratingRaw != null) {
    const ratingBytes = typeof ratingRaw === 'string' ? ratingRaw : JSON.stringify(ratingRaw);
    ratingSha256 = sha256(ratingBytes);
    const parsedRating = typeof ratingRaw === 'string' ? JSON.parse(ratingRaw) : ratingRaw;
    const rows = normalizeRatingSnapshot(parsedRating);
    const rawInspected = inspectRating(out, rows);
    const conflictingSlugs = new Set(
      rawInspected.unresolved
        .filter(u => u.reason === 'Provider ID matched but title conflicts')
        .map(u => u.contest_slug),
    );
    for (const slug of [...conflictingSlugs].sort()) {
      const conflictCount = rawInspected.unresolved.filter(
        u => u.contest_slug === slug && u.reason === 'Provider ID matched but title conflicts',
      ).length;
      blocked.push({
        type: 'rating_title_conflict_quarantine',
        title: slug,
        reason: `XCPC Rating slug has ${conflictCount} title-conflicting problem(s); quarantined entire contest to prevent stale tag/rating leakage`,
      });
    }
    const inspected = {
      ...rawInspected,
      matches: rawInspected.matches.filter(m => !conflictingSlugs.has(m.contest_slug)),
      contest_mappings: rawInspected.contest_mappings.filter(m => !conflictingSlugs.has(m.contest_slug)),
    };
    const rowByKey = new Map(rows.map(r => [`${r.contestSlug}:${r.alias}`, r]));
    const applied = applyRating(out, inspected);

    // Guard: never let applyRating attach a bare QOJ contest source without per-problem QOJ sources.
    for (let i = 0; i < out.contests.length; i++) {
      const beforeContest = out.contests[i];
      const nextContest = applied.contests[i];
      const hadQoj = (beforeContest.sources ?? []).some(s => s.provider === 'qoj' && s.kind === 'contest');
      if (!hadQoj) {
        const contestProblems = applied.problems.filter(p => p.contestId === nextContest.contestId);
        const allHaveQojProblems = contestProblems.every(p => (p.sources ?? []).some(s => s.provider === 'qoj' && s.kind === 'problem'));
        if (!allHaveQojProblems) {
          nextContest.sources = (nextContest.sources ?? []).filter(s => !(s.provider === 'qoj' && s.kind === 'contest'));
        }
      }
    }

    const matchesByProblem = new Map();
    for (const m of inspected.matches) {
      const list = matchesByProblem.get(m.problem_id) ?? [];
      list.push(m);
      matchesByProblem.set(m.problem_id, list);
    }

    for (let i = 0; i < out.problems.length; i++) {
      const before = out.problems[i];
      const next = applied.problems[i];
      const beforeTags = [...(before.tags ?? [])].sort();
      const nextTags = [...(next.tags ?? [])].sort();
      if (JSON.stringify(beforeTags) !== JSON.stringify(nextTags)) {
        const added = nextTags.filter(t => !beforeTags.includes(t));
        if (added.length) {
          changes.tagsAdded.push({ problemId: before.problemId, contestId: before.contestId, added });
        }
      }
      const matches = matchesByProblem.get(before.problemId) ?? [];
      const candidates = matches
        .map(m => ({ source_identity: `${m.contest_slug}:${m.ordinal}`, value: rowByKey.get(`${m.contest_slug}:${m.ordinal}`)?.problemRating }))
        .filter(c => typeof c.value === 'number' && Number.isFinite(c.value) && c.value >= 0);
      const uniqueValues = unique(candidates.map(c => c.value));
      const ratingOwned = before.sources.some(s => s.provider === 'xcpc_rating');
      if (uniqueValues.length > 1) {
        if (refreshRatings && before.rating != null && ratingOwned) {
          delete next.rating;
          changes.ratingsWithdrawn.push({
            problemId: before.problemId,
            contestId: before.contestId,
            previousValue: before.rating,
            sources: candidates.map(c => `${c.source_identity}=${c.value}`),
          });
        }
      } else if (uniqueValues.length === 1) {
        const value = uniqueValues[0];
        if (before.rating == null) {
          next.rating = value;
          changes.ratingsAdded.push({
            problemId: before.problemId,
            contestId: before.contestId,
            value,
            source: candidates[0].source_identity,
          });
        } else if (refreshRatings && before.rating !== value && ratingOwned) {
          next.rating = value;
          changes.ratingsUpdated.push({
            problemId: before.problemId,
            contestId: before.contestId,
            previousValue: before.rating,
            value,
            source: candidates[0].source_identity,
          });
        }
      }
    }
    out.contests = applied.contests;
    out.problems = applied.problems;
  }

  out.problems.sort((left, right) => {
    const contestKey = cleanText(left.contestId).localeCompare(cleanText(right.contestId));
    if (contestKey !== 0) return contestKey;
    return cleanText(left.ordinal).localeCompare(cleanText(right.ordinal), undefined, {
      numeric: true,
      sensitivity: 'base',
    });
  });
  const problemIdsByContest = new Map();
  for (const problem of out.problems) {
    const list = problemIdsByContest.get(problem.contestId) ?? [];
    list.push(problem.problemId);
    problemIdsByContest.set(problem.contestId, list);
  }
  for (const contest of out.contests) {
    contest.problemIds = problemIdsByContest.get(contest.contestId) ?? [];
  }

  const changed = JSON.stringify(out) !== JSON.stringify(catalog);
  if (changed) {
    out.exportedAt = now;
  }

  const summary = {
    changed,
    added_contests: changes.addedContests.length,
    standings_added: changes.standingsAdded.length,
    dates_filled: changes.datesFilled.length,
    awards_added: changes.awardsAdded.length,
    mirrors_added: changes.mirrorsAdded.length,
    ratings_added: changes.ratingsAdded.length,
    ratings_updated: changes.ratingsUpdated.length,
    ratings_withdrawn: changes.ratingsWithdrawn.length,
    tags_problems_added: changes.tagsAdded.length,
    blocked_items: blocked.length,
    pending_upstream: pendingUpstream.length,
    total_contests: out.contests.length,
    total_problems: out.problems.length,
  };

  const receipt = {
    schema_version: 1,
    generated_at: now,
    srk_commit_sha: srkCommit ?? null,
    rating_sha256: ratingSha256,
    summary,
    changes,
    blocked,
    pending_upstream: pendingUpstream,
  };

  return {
    catalog: out,
    changed,
    summary,
    changes,
    blocked,
    pendingUpstream,
    receipt,
    reportMarkdown: renderSyncMarkdown(receipt),
  };
}

export function renderSyncMarkdown(receipt) {
  const { summary, changes, blocked } = receipt;
  const pendingUpstream = receipt.pending_upstream ?? [];
  const lines = [
    '# XCPC Tracker 自动同步报告',
    '',
    `- 生成时间：${receipt.generated_at}`,
    `- RankLand / SRK 提交：\`${receipt.srk_commit_sha ?? '未提供'}\``,
    `- XCPC Rating SHA256：\`${receipt.rating_sha256 ? receipt.rating_sha256.slice(0, 16) : '未提供'}\``,
    `- 目录累计：**${summary.total_contests} 场 / ${summary.total_problems} 题**`,
    '',
    '## 变更摘要',
    '',
    `- 新增比赛：${summary.added_contests}`,
    `- 新增榜单来源（RankLand / XCPCIO Board）：${summary.standings_added}`,
    `- 补全原赛日期：${summary.dates_filled}`,
    `- 新增明确牌线：${summary.awards_added}`,
    `- 新增题目镜像：${summary.mirrors_added}`,
    `- 新增 Rating：${summary.ratings_added}（刷新：${summary.ratings_updated}，冲突撤回：${summary.ratings_withdrawn ?? 0}）`,
    `- 新增题目标签：${summary.tags_problems_added} 题`,
    `- 人工待审/保留缺口：${summary.blocked_items}`,
    `- 上游已出榜但缺可追踪题单：${summary.pending_upstream ?? 0}`,
    '',
  ];

  if (changes.addedContests.length) {
    lines.push('## 新增比赛', '');
    for (const c of changes.addedContests) {
      const cutoffs = c.awardCutoffs?.cutoffs ?? c.cutoffs;
      const awardText = c.awardStatus === 'explicit' && cutoffs
        ? `明确牌线 Au/Ag/Cu = ${cutoffs.gold.solved}/${cutoffs.silver.solved}/${cutoffs.bronze.solved}`
        : `牌线暂留空（${c.awardReason ?? '待审'}）`;
      lines.push(`- **${c.title}**（${c.startAt?.slice(0, 10) ?? '待核日期'}，${c.problemCount} 题）：[QOJ](${c.qojUrl}) · [RankLand](${c.pageUrl}) · ${awardText}`);
    }
    lines.push('');
  }

  if (changes.standingsAdded.length || changes.awardsAdded.length || changes.datesFilled.length) {
    lines.push('## 榜单 / 日期 / 牌线补全', '');
    for (const s of changes.standingsAdded) {
      lines.push(`- 榜单：**${s.title}** → [${s.provider === 'xcpcio_board' ? 'XCPCIO Board' : 'RankLand'}](${s.pageUrl})（\`${s.method}\`）`);
    }
    for (const d of changes.datesFilled) {
      lines.push(`- 日期：**${d.title}** → \`${d.startAt}\``);
    }
    for (const a of changes.awardsAdded) {
      lines.push(`- 牌线：**${a.title}** → Au/Ag/Cu = ${a.cutoffs.gold.solved}/${a.cutoffs.silver.solved}/${a.cutoffs.bronze.solved}（有效队 ${a.eligibleTeamCount}）`);
    }
    lines.push('');
  }

  if (changes.mirrorsAdded.length) {
    lines.push('## 新增题目镜像', '');
    for (const m of changes.mirrorsAdded) {
      lines.push(`- **${m.title}** → ${m.provider.toUpperCase()} (${m.problemCount} 题，来源 \`${m.source}\`)：${m.url}`);
    }
    lines.push('');
  }

  if (blocked.length) {
    lines.push('## 保留缺口 / 需人工复核', '');
    for (const item of blocked) {
      const tieNote = item.boundaryReport?.boundaries
        ?.filter(b => b.tied)
        .map(b => `${b.medal}@${b.rank}: ${b.at?.teamId}(${b.at?.solved}/${b.at?.penalty}) vs ${b.next?.teamId}(${b.next?.solved}/${b.next?.penalty})`)
        .join('; ');
      lines.push(`- **${item.title ?? item.srkPath}**：${item.reason}${tieNote ? `（${tieNote}）` : ''}`);
    }
    lines.push('');
  }

  if (pendingUpstream.length) {
    lines.push('## 上游已出榜但缺可追踪题单（RankLand / XCPCIO Board）', '');
    for (const item of pendingUpstream.slice(0, 20)) {
      lines.push(`- ${item.startAt?.slice(0, 10) ?? '无日期'} · **${item.title}**（${item.provider}）：${item.url}`);
    }
    lines.push('');
  }

  return `${lines.join('\n')}\n`;
}

async function fetchText(url, headers = {}) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(25000),
    headers: {
      'User-Agent': 'xcpc-tracker-ci/1.0',
      Accept: 'application/json, text/html, text/plain, */*',
      ...headers,
    },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`);
  return response.text();
}

async function bumpPatchVersion(catalogPath) {
  const rootPkgPath = resolve(repoRoot, 'package.json');
  const webPkgPath = resolve(repoRoot, 'web/package.json');
  const rootLockPath = resolve(repoRoot, 'package-lock.json');
  const webLockPath = resolve(repoRoot, 'web/package-lock.json');

  const rootPkg = await readJson(rootPkgPath);
  const parts = String(rootPkg.version).split('.').map(Number);
  if (parts.length !== 3 || parts.some(n => !Number.isInteger(n))) {
    throw new Error(`Cannot bump non-semver version: ${rootPkg.version}`);
  }
  const nextVersion = `${parts[0]}.${parts[1]}.${parts[2] + 1}`;
  rootPkg.version = nextVersion;
  await atomicJson(rootPkgPath, rootPkg);

  const webPkg = await readJson(webPkgPath);
  webPkg.version = nextVersion;
  await atomicJson(webPkgPath, webPkg);

  for (const lockPath of [rootLockPath, webLockPath]) {
    try {
      const lock = await readJson(lockPath);
      lock.version = nextVersion;
      if (lock.packages?.['']) lock.packages[''].version = nextVersion;
      await atomicJson(lockPath, lock);
    } catch {
      // Ignore missing lockfile.
    }
  }

  const catalog = await readJson(catalogPath);
  catalog.version = nextVersion;
  await atomicJson(catalogPath, catalog);
  return nextVersion;
}

async function fetchLiveSources(catalog, options) {
  const ghHeaders = process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {};
  const head = JSON.parse(await fetchText(UPSTREAM_URLS.srkHead, ghHeaders));
  const srkCommit = head.sha;
  if (!/^[a-f0-9]{40}$/.test(srkCommit)) throw new Error('Invalid SRK HEAD commit');

  const [configText, ranklandCollection, boardRaw, ratingRaw, ucupRaw] = await Promise.all([
    fetchText(`${UPSTREAM_URLS.srkRawBase}/${srkCommit}/official/config.yaml`),
    fetchText(UPSTREAM_URLS.ranklandCollection).then(JSON.parse),
    fetchText(UPSTREAM_URLS.boardIndex).then(JSON.parse).catch(() => null),
    fetchText(UPSTREAM_URLS.rating),
    fetchText(UPSTREAM_URLS.ucupSchedule(options.ucupSeason ?? 5)).then(JSON.parse).catch(() => ({ season: 5, rows: [] })),
  ]);

  const srkIndex = parseIndex(configText);
  const boardEntries = boardRaw ? parseBoardIndex(boardRaw) : [];
  const ucupStages = parseUcupSchedule(ucupRaw);

  const indexes = buildCatalogIndexes(catalog);
  const ucupPages = new Map();
  const pendingUcup = ucupStages.filter(stage => !indexes.contestByQojId.has(stage.qojContestId));
  await parallel(pendingUcup, async stage => {
    try {
      const defaultHtml = await fetchText(stage.ucupUrl);
      const parsedDefault = parseUcupContestHtml(defaultHtml, stage.qojContestId, stage.ucupUrl);
      if (!parsedDefault) return;
      if (parsedDefault.versionParams.includes('1')) {
        const v1Url = `${stage.ucupUrl}?v=1`;
        const v1Html = await fetchText(v1Url);
        const parsedV1 = parseUcupContestHtml(v1Html, stage.qojContestId, v1Url);
        if (parsedV1?.problems.length) {
          ucupPages.set(stage.qojContestId, parsedV1);
          return;
        }
      }
      if (parsedDefault.problems.length) {
        ucupPages.set(stage.qojContestId, parsedDefault);
      }
    } catch {
      // Non-public or temporarily unavailable UCup page is skipped cleanly.
    }
  }, 4);

  const leaves = [];
  function walkLeaves(node, labels = []) {
    const next = node.name ? [...labels, node.name] : labels;
    if (node.type === 1) leaves.push({ ...node, labels: next });
    for (const child of node.children ?? []) walkLeaves(child, next);
  }
  walkLeaves(ranklandCollection.data?.content?.root ?? {});
  const leafByLabels = new Map(leaves.map(l => [JSON.stringify(l.labels), l]));

  // Rolling recent-year window + linked contests missing QOJ mirror / awards / date + unlinked catalog contests.
  const thisYear = new Date().getUTCFullYear();
  const recentYearPattern = new RegExp(`\\b(${thisYear - 1}|${thisYear}|${thisYear + 1})\\b`);
  const catalogNeedSrkPaths = new Set();
  for (const contest of catalog.contests) {
    const rl = contest.sources?.find(s => s.provider === 'rankland' && s.provider_contest_id?.startsWith('srk:'));
    const hasQoj = contest.sources?.some(s => s.provider === 'qoj' && s.kind === 'contest');
    if (rl && (!hasQoj || !contest.awardCutoffs || !contest.startAt)) {
      catalogNeedSrkPaths.add(rl.provider_contest_id.slice(4));
    }
  }
  const targetSrkEntries = srkIndex.filter(entry => {
    if (options.srkPaths?.length && options.srkPaths.includes(entry.srk_path)) return true;
    if (catalogNeedSrkPaths.has(entry.srk_path)) return true;
    if (indexes.contestBySrkPath.has(entry.srk_path)) return false;
    return recentYearPattern.test(`${entry.srk_path} ${entry.labels.join(' ')}`);
  });

  const srkFiles = new Map();
  const ranklandInfos = new Map();
  await parallel(targetSrkEntries, async entry => {
    try {
      const srkText = await fetchText(`${UPSTREAM_URLS.srkRawBase}/${srkCommit}/${entry.srk_path}`);
      srkFiles.set(entry.srk_path, srkText);
      const leaf = leafByLabels.get(JSON.stringify(entry.labels));
      if (leaf?.uniqueKey) {
        const info = JSON.parse(await fetchText(`${UPSTREAM_URLS.ranklandContestBase}/${encodeURIComponent(leaf.uniqueKey)}`));
        ranklandInfos.set(entry.srk_path, info);
      }
    } catch {
      // Skip individual SRK fetch failures without aborting unaffected contests.
    }
  }, 6);

  // Fetch XCPCIO Board config/team/run ONLY for:
  // 1) linked Board contests missing RankLand & missing awards, OR
  // 2) unlinked Board entries whose title + date match an existing catalog contest missing xcpcio_board.
  const boardDetails = new Map();
  const unlinkedBoardCatalogKeys = new Set(
    catalog.contests
      .filter(c => c.startAt && !(c.sources ?? []).some(s => s.provider === 'xcpcio_board' && s.kind === 'standings'))
      .flatMap(c =>
        unique([c.title, ...(c.aliases ?? []), ...(c.sources ?? []).map(s => s.source_title)].filter(Boolean).map(normalizeTitle))
          .map(title => `${c.startAt.slice(0, 10)}::${title}`),
      ),
  );
  const candidateBoards = boardEntries.filter(entry => {
    if (/warmup|practice|dress-rehearsal|热身|练习/i.test(`${entry.boardPath} ${entry.title}`)) return false;
    const linked = indexes.contestByBoardPath.get(entry.boardPath);
    if (linked) {
      const hasRankland = (linked.sources ?? []).some(s => s.provider === 'rankland');
      return !hasRankland && !linked.awardCutoffs && !(linked.sources ?? []).some(s => s.kind === 'award_rules');
    }
    return Boolean(entry.startAt && entry.title && unlinkedBoardCatalogKeys.has(`${entry.startAt.slice(0, 10)}::${normalizeTitle(entry.title)}`));
  });
  await parallel(candidateBoards, async entry => {
    try {
      const path = entry.boardPath.replace(/^\/+/, '');
      const config = JSON.parse(await fetchText(`${UPSTREAM_URLS.boardDataBase}/${path}/config.json`));
      const detail = { config };
      const linked = indexes.contestByBoardPath.get(entry.boardPath);
      if (linked && !linked.awardCutoffs && !(linked.sources ?? []).some(s => s.provider === 'rankland')) {
        const [teams, runs] = await Promise.all([
          fetchText(`${UPSTREAM_URLS.boardDataBase}/${path}/team.json`).then(JSON.parse),
          fetchText(`${UPSTREAM_URLS.boardDataBase}/${path}/run.json`).then(JSON.parse),
        ]);
        detail.teams = teams;
        detail.runs = runs;
      }
      boardDetails.set(entry.boardPath, detail);
    } catch {
      // Ignore individual Board fetch failures.
    }
  }, 6);

  // Optional authenticated Codeforces Gym mirror discovery when credentials are supplied.
  const cfGyms = [];
  const cfKey = process.env.CF_API_KEY;
  const cfSecret = process.env.CF_API_SECRET;
  if (cfKey && cfSecret) {
    try {
      const gymList = JSON.parse(await fetchText(UPSTREAM_URLS.cfGymList));
      const recentGyms = (gymList.result ?? []).filter(g => {
        if (indexes.contestByCfId.has(String(g.id))) return false;
        const text = `${g.name ?? ''} ${g.country ?? ''} ${g.city ?? ''}`;
        return /icpc|ccpc|provincial|invitational|regional/i.test(text) && recentYearPattern.test(text);
      }).slice(0, 25);
      for (const gym of recentGyms) {
        try {
          const signedUrl = buildCfSignedUrl('contest.standings', { contestId: String(gym.id), from: '1', count: '1' }, cfKey, cfSecret);
          const standings = JSON.parse(await fetchText(signedUrl));
          const parsed = parseCfStandingsProblems(gym.id, standings);
          if (parsed) cfGyms.push(parsed);
        } catch {
          // Skip unavailable or private gyms.
        }
      }
    } catch {
      // Skip if CF API is temporarily unreachable.
    }
  }

  return {
    srkCommit,
    srkIndex,
    srkFiles,
    ranklandCollection,
    ranklandInfos,
    boardEntries,
    boardDetails,
    ratingRaw,
    ucupStages,
    ucupPages,
    cfGyms,
  };
}

function parseCliArgs(argv) {
  const options = {
    apply: false,
    refreshRatings: false,
    bumpVersion: false,
    ucupSeason: 5,
    catalogPath: resolve(repoRoot, 'catalog/default-catalog.min.json'),
    reportPath: resolve(repoRoot, 'tmp/sync-ci/report.md'),
    receiptPath: resolve(repoRoot, 'tmp/sync-ci/receipt.json'),
    receiptReviewer: null,
    srkPaths: [],
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--apply') options.apply = true;
    else if (arg === '--dry-run') options.apply = false;
    else if (arg === '--refresh-ratings') options.refreshRatings = true;
    else if (arg === '--bump-version') options.bumpVersion = true;
    else if (arg === '--ucup-season' && argv[i + 1]) options.ucupSeason = Number(argv[++i]);
    else if (arg === '--catalog' && argv[i + 1]) options.catalogPath = resolve(argv[++i]);
    else if (arg === '--report' && argv[i + 1]) options.reportPath = resolve(argv[++i]);
    else if (arg === '--receipt' && argv[i + 1]) options.receiptPath = resolve(argv[++i]);
    else if (arg === '--receipt-reviewer' && argv[i + 1]) options.receiptReviewer = argv[++i];
    else if (arg === '--srk-path' && argv[i + 1]) options.srkPaths.push(argv[++i]);
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return options;
}

async function main() {
  const options = parseCliArgs(process.argv.slice(2));
  const inputCatalogBytes = await readFile(options.catalogPath);
  const catalog = JSON.parse(inputCatalogBytes);
  const sources = await fetchLiveSources(catalog, options);
  const result = syncCatalog({ catalog, ...sources, options });

  await validateSnapshot(result.catalog);
  await mkdir(dirname(options.reportPath), { recursive: true });
  await writeFile(options.reportPath, result.reportMarkdown, 'utf8');

  let nextVersion = result.catalog.version;
  if (options.apply && result.changed) {
    await atomicJson(options.catalogPath, result.catalog);
    if (options.bumpVersion) {
      nextVersion = await bumpPatchVersion(options.catalogPath);
    }
  }

  const outputCatalogBytes = await readFile(options.catalogPath);
  const finalReceipt = {
    ...result.receipt,
    version: nextVersion,
    input_catalog_sha256: sha256(inputCatalogBytes),
    output_catalog_sha256: sha256(outputCatalogBytes),
    ...(options.receiptReviewer
      ? {
          review: {
            status: 'approved',
            reviewed_by: options.receiptReviewer,
            reviewed_at: result.receipt.generated_at,
          },
        }
      : {}),
  };
  if (result.changed || !options.receiptReviewer) {
    await atomicJson(options.receiptPath, finalReceipt, false);
  }

  console.log(JSON.stringify({
    apply: options.apply,
    version: nextVersion,
    reportPath: options.reportPath,
    receiptPath: options.receiptPath,
    ...result.summary,
  }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}
