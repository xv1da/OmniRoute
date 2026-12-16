import { router, json, error, storage } from '@appdeploy/sdk';

const API_BASE = 'https://microdramalist.com/api/v1';
const SNAPSHOT_PATH = 'catalogue/daily-snapshot.json';
const SEARCH_TERMS = ['new drama', 'romance', 'revenge', 'billionaire', 'werewolf', 'contract marriage', 'CEO'];
const DETAIL_LIMIT = 18;

type Provider = { platform: string; url: string; language?: string; lastCheckedAt?: string };
type CatalogueItem = {
  id: string; title: string; posterUrl?: string; description?: string;
  genres?: string[]; episodeCount?: number | null; languages?: string[];
  availableOn?: Provider[]; firstSeenAt: string; lastSeenAt: string;
  lastDetailCheckedAt?: string; lastUpdatedAt?: string;
};
type CatalogueChange = {
  id: string; title: string; type: 'new-title' | 'new-episodes';
  message: string; at: string; previousEpisodeCount?: number; episodeCount?: number;
};
type Snapshot = { lastRunAt?: string; lastRunStatus?: string; lastRunMessage?: string; searchTerms?: string[]; items: CatalogueItem[]; changes: CatalogueChange[] };

async function readSnapshot(): Promise<Snapshot> {
  const [file] = await storage.read([SNAPSHOT_PATH]);
  if (!file?.content) return { items: [], changes: [] };
  try {
    const parsed = JSON.parse(file.content) as Snapshot;
    return { items: Array.isArray(parsed.items) ? parsed.items : [], changes: Array.isArray(parsed.changes) ? parsed.changes : [], ...parsed };
  } catch {
    return { items: [], changes: [] };
  }
}

async function fetchJson(path: string): Promise<any> {
  const response = await fetch(API_BASE + path, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  });
  if (response.status === 429) throw new Error('MicroDramaList rate limit reached');
  if (!response.ok) throw new Error('MicroDramaList returned HTTP ' + response.status);
  return response.json();
}

function normalizeDetails(drama: any, previous: CatalogueItem): CatalogueItem {
  const providers = Array.isArray(drama.availableOn) ? drama.availableOn
    .filter((p: any) => p && typeof p.platform === 'string' && typeof p.url === 'string' && /^https:\/\//i.test(p.url))
    .slice(0, 12)
    .map((p: any) => ({
      platform: p.platform,
      url: p.url,
      language: typeof p.language === 'string' ? p.language : '',
      lastCheckedAt: typeof p.lastCheckedAt === 'string' ? p.lastCheckedAt : '',
    })) : [];
  return {
    ...previous,
    title: typeof drama.title === 'string' ? drama.title : previous.title,
    description: typeof drama.description === 'string' ? drama.description : previous.description || '',
    genres: Array.isArray(drama.genres) ? drama.genres.filter((x: unknown) => typeof x === 'string').slice(0, 12) : previous.genres || [],
    episodeCount: Number.isFinite(drama.episodeCount) ? drama.episodeCount : previous.episodeCount ?? null,
    languages: Array.isArray(drama.languages) ? drama.languages.filter((x: unknown) => typeof x === 'string').slice(0, 12) : previous.languages || [],
    availableOn: providers,
    lastDetailCheckedAt: new Date().toISOString(),
  };
}

export const dailyCatalogueRefresh = async (event: {
  type: 'cron'; name: string; invocationId: string; payload: Record<string, unknown>;
  scheduledTime: string; invokedTime: string;
}) => {
  const startedAt = new Date().toISOString();
  const snapshot = await readSnapshot();
  const items = new Map(snapshot.items.map(item => [item.id, item]));
  const changes: CatalogueChange[] = [];
  let successfulSearches = 0;
  let failedSearches = 0;

  for (const term of SEARCH_TERMS) {
    try {
      const found = await fetchJson('/search?q=' + encodeURIComponent(term));
      if (!Array.isArray(found)) { failedSearches++; continue; }
      successfulSearches++;
      for (const result of found.slice(0, 20)) {
        if (!result || typeof result.id !== 'string' || !/^mdid-[a-z0-9]+$/i.test(result.id) || typeof result.title !== 'string') continue;
        const previous = items.get(result.id);
        const now = new Date().toISOString();
        if (!previous) {
          const fresh: CatalogueItem = {
            id: result.id, title: result.title,
            posterUrl: typeof result.posterUrl === 'string' ? result.posterUrl : '',
            description: typeof result.description === 'string' ? result.description : '',
            firstSeenAt: now, lastSeenAt: now,
          };
          items.set(result.id, fresh);
          changes.push({ id: result.id, title: result.title, type: 'new-title', message: 'Newly found in the catalogue', at: now });
        } else {
          previous.lastSeenAt = now;
          if (typeof result.posterUrl === 'string' && result.posterUrl) previous.posterUrl = result.posterUrl;
          if (typeof result.description === 'string' && result.description) previous.description = result.description;
          items.set(result.id, previous);
        }
      }
    } catch (err) {
      failedSearches++;
      console.warn('Daily catalogue search failed for ' + term + ': ' + String(err));
    }
  }

  const detailQueue = [...items.values()]
    .sort((a, b) => {
      if (!a.lastDetailCheckedAt && b.lastDetailCheckedAt) return -1;
      if (a.lastDetailCheckedAt && !b.lastDetailCheckedAt) return 1;
      return (a.lastDetailCheckedAt || '').localeCompare(b.lastDetailCheckedAt || '');
    })
    .slice(0, DETAIL_LIMIT);

  let detailChecks = 0;
  for (const item of detailQueue) {
    try {
      const detail = await fetchJson('/dramas/' + encodeURIComponent(item.id));
      if (!detail || typeof detail.title !== 'string') continue;
      const updated = normalizeDetails(detail, item);
      const before = item.episodeCount;
      const after = updated.episodeCount;
      if (typeof before === 'number' && typeof after === 'number' && after > before) {
        const at = new Date().toISOString();
        changes.push({
          id: item.id, title: updated.title, type: 'new-episodes',
          message: 'Episode count increased from ' + before + ' to ' + after,
          previousEpisodeCount: before, episodeCount: after, at,
        });
        updated.lastUpdatedAt = at;
      }
      items.set(item.id, updated);
      detailChecks++;
    } catch (err) {
      console.warn('Daily catalogue detail check failed for ' + item.id + ': ' + String(err));
    }
  }

  const allItems = [...items.values()]
    .sort((a, b) => (b.lastSeenAt || '').localeCompare(a.lastSeenAt || ''))
    .slice(0, 200);
  const runStatus = successfulSearches > 0 ? (failedSearches ? 'partial' : 'success') : 'failed';
  const message = successfulSearches + ' of ' + SEARCH_TERMS.length + ' searches completed; ' + detailChecks + ' drama details checked.';
  const nextSnapshot: Snapshot = {
    lastRunAt: startedAt,
    lastRunStatus: runStatus,
    lastRunMessage: message,
    searchTerms: SEARCH_TERMS,
    items: allItems,
    changes: [...changes, ...snapshot.changes].slice(0, 80),
  };
  const [saved] = await storage.write([{
    path: SNAPSHOT_PATH,
    content: JSON.stringify(nextSnapshot),
    contentType: 'application/json',
  }]);
  if (!saved) {
    console.error('Daily catalogue snapshot could not be saved');
    return { statusCode: 500 };
  }
  if (runStatus === 'failed') console.error('Daily catalogue refresh failed: no search query succeeded');
  console.log('Daily catalogue refresh: ' + message + ' New titles: ' + changes.filter(c => c.type === 'new-title').length + '; episode increases: ' + changes.filter(c => c.type === 'new-episodes').length);
  return { statusCode: 200 };
};

export const handler = router({
  'GET /api/_healthcheck': [
    async () => json({ message: 'Success', service: 'OmniDrama catalogue adapter' }),
  ],
  'GET /api/catalogue/search': [
    async ({ query }) => {
      const term = (query.q || '').trim();
      if (term.length < 2 || term.length > 80) return error('Search must be between 2 and 80 characters.', 400);
      try {
        const payload: unknown = await fetchJson('/search?q=' + encodeURIComponent(term));
        if (!Array.isArray(payload)) return error('The external catalogue returned an unexpected response.', 502);
        const results = payload.slice(0, 20).filter((item: any) =>
          item && typeof item.id === 'string' && typeof item.title === 'string'
        ).map((item: any) => ({
          id: item.id, title: item.title,
          posterUrl: typeof item.posterUrl === 'string' ? item.posterUrl : undefined,
          description: typeof item.description === 'string' ? item.description : '',
        }));
        return json({ source: 'MicroDramaList', results });
      } catch {
        return error('The external catalogue is temporarily unavailable.', 502);
      }
    },
  ],
  'GET /api/catalogue/dramas/:id': [
    async ({ params }) => {
      const id = params.id || '';
      if (!/^mdid-[a-z0-9]+$/i.test(id)) return error('Invalid catalogue title ID.', 400);
      try {
        const drama = await fetchJson('/dramas/' + encodeURIComponent(id));
        if (!drama || typeof drama.title !== 'string') return error('The external catalogue returned an unexpected response.', 502);
        const availableOn = Array.isArray(drama.availableOn)
          ? drama.availableOn.filter((item: any) =>
              item && typeof item.platform === 'string' && typeof item.url === 'string' && /^https:\/\//i.test(item.url)
            ).map((item: any) => ({
              platform: item.platform, url: item.url,
              language: typeof item.language === 'string' ? item.language : '',
              lastCheckedAt: typeof item.lastCheckedAt === 'string' ? item.lastCheckedAt : '',
            }))
          : [];
        return json({
          source: 'MicroDramaList',
          drama: {
            id: drama.id, title: drama.title,
            description: typeof drama.description === 'string' ? drama.description : '',
            genres: Array.isArray(drama.genres) ? drama.genres : [],
            episodeCount: Number.isFinite(drama.episodeCount) ? drama.episodeCount : null,
            languages: Array.isArray(drama.languages) ? drama.languages : [],
            availableOn,
          },
        });
      } catch {
        return error('The external catalogue is temporarily unavailable.', 502);
      }
    },
  ],
  'GET /api/catalogue/updates': [
    async () => {
      try {
        const snapshot = await readSnapshot();
        return json({
          lastRunAt: snapshot.lastRunAt || null,
          lastRunStatus: snapshot.lastRunStatus || 'waiting',
          lastRunMessage: snapshot.lastRunMessage || 'The first automatic check is scheduled for 07:00 South Africa time.',
          searchTerms: snapshot.searchTerms || SEARCH_TERMS,
          changes: snapshot.changes.slice(0, 30),
          trackedTitles: snapshot.items.length,
        });
      } catch {
        return error('Daily update information is temporarily unavailable.', 502);
      }
    },
  ],
});
