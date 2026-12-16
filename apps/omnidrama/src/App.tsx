import { useEffect, useMemo, useState } from 'react';
import { api } from '@appdeploy/client';
import {
  Search,
  Play,
  Bookmark,
  Clock3,
  Film,
  Compass,
  SlidersHorizontal,
  ExternalLink,
  Menu,
  X,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

type Drama = {
  id: number;
  title: string;
  genre: string;
  language: string;
  source: string;
  description: string;
  episodes: string;
  status: string;
  art: string;
  free: boolean;
  url: string;
};
const dramas: Drama[] = [
  {
    id: 1,
    title: 'The Last Promise',
    genre: 'Romance',
    language: 'English',
    source: 'YouTube — official uploads',
    description: 'A second chance at love, told in bite-sized chapters.',
    episodes: 'Series listing',
    status: 'Source search',
    art: 'linear-gradient(145deg,#7d3e42,#e9a77a 54%,#321f2a)',
    free: true,
    url: 'https://www.youtube.com/results?search_query=short+drama+the+last+promise+official',
  },
  {
    id: 2,
    title: 'Contract of Hearts',
    genre: 'Romance',
    language: 'English',
    source: 'YouTube — official uploads',
    description: 'A pretend arrangement becomes unexpectedly real.',
    episodes: 'Series listing',
    status: 'Source search',
    art: 'linear-gradient(145deg,#293f57,#c68e79 55%,#e6c7a7)',
    free: true,
    url: 'https://www.youtube.com/results?search_query=short+drama+contract+of+hearts+official',
  },
  {
    id: 3,
    title: 'The Hidden Heiress',
    genre: 'Revenge',
    language: 'English',
    source: 'YouTube — official uploads',
    description: 'A woman returns to reclaim the life taken from her.',
    episodes: 'Series listing',
    status: 'Source search',
    art: 'linear-gradient(145deg,#1e3330,#9a9a68 55%,#c3a17c)',
    free: true,
    url: 'https://www.youtube.com/results?search_query=short+drama+hidden+heiress+official',
  },
  {
    id: 4,
    title: 'One More Summer',
    genre: 'Drama',
    language: 'Korean',
    source: 'Internet Archive',
    description: 'An intimate independent short-film collection.',
    episodes: 'Browse collection',
    status: 'Public archive search',
    art: 'linear-gradient(145deg,#466b75,#e0a77e 55%,#f1d5aa)',
    free: true,
    url: 'https://archive.org/search?query=short+drama+film',
  },
  {
    id: 5,
    title: 'Midnight Vows',
    genre: 'Thriller',
    language: 'English',
    source: 'YouTube — official uploads',
    description: 'A secret changes everything on the eve of a wedding.',
    episodes: 'Series listing',
    status: 'Source search',
    art: 'linear-gradient(145deg,#171c31,#75536c 55%,#d19b7b)',
    free: true,
    url: 'https://www.youtube.com/results?search_query=short+drama+midnight+vows+official',
  },
  {
    id: 6,
    title: 'A Second Beginning',
    genre: 'Family',
    language: 'English',
    source: 'Internet Archive',
    description: 'Stories about family, forgiveness and fresh starts.',
    episodes: 'Browse collection',
    status: 'Public archive search',
    art: 'linear-gradient(145deg,#6b493b,#d8b17b 55%,#e9d7b5)',
    free: true,
    url: 'https://archive.org/search?query=family+short+drama+film',
  },
];
const genres = ['All', 'Romance', 'Drama', 'Revenge', 'Thriller', 'Family'];
function useStoredIds(key: string) {
  const [value, setValue] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem(key) || '[]') as number[]; }
    catch { return []; }
  });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(value)); }, [key, value]);
  return [value, setValue] as const;
}
type LiveDrama = {
  id: string;
  title: string;
  posterUrl?: string;
  description?: string;
};
type DramaDetails = {
  id: string;
  title: string;
  description?: string;
  genres?: string[];
  episodeCount?: number;
  languages?: string[];
  availableOn?: { platform: string; url: string; language?: string; lastCheckedAt?: string }[];
};
function LiveCataloguePanel() {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<LiveDrama[]>([]);
  const [details, setDetails] = useState<DramaDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [searched, setSearched] = useState(false);
  const search = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const term = searchTerm.trim();
    if (term.length < 2) {
      setErrorMessage('Enter at least two characters to search.');
      return;
    }
    setLoading(true);
    setErrorMessage('');
    setDetails(null);
    setSearched(true);
    try {
      const response = await api.get('/api/catalogue/search', { params: { q: term } });
      setResults(Array.isArray(response.data.results) ? response.data.results : []);
    } catch {
      setResults([]);
      setErrorMessage('The live catalogue is temporarily unavailable. Please try again shortly.');
    } finally {
      setLoading(false);
    }
  };
  const openDetails = async (drama: LiveDrama) => {
    setLoading(true);
    setErrorMessage('');
    try {
      const response = await api.get('/api/catalogue/dramas/' + encodeURIComponent(drama.id));
      setDetails(response.data.drama as DramaDetails);
    } catch {
      setErrorMessage('We could not load this title’s details. Try again.');
    } finally {
      setLoading(false);
    }
  };
  return (
    <section className="live-catalogue" id="live-catalogue">
      <div className="live-heading">
        <span className="eyebrow">LIVE METADATA SEARCH</span>
        <h2>Search real drama listings</h2>
        <p>Search a separate public catalogue for titles, descriptions, episode counts and provider links. This does not unlock or verify free playback.</p>
      </div>
      <form className="live-search" onSubmit={search}>
        <input value={searchTerm} onChange={event => setSearchTerm(event.target.value)} placeholder="Try billionaire, revenge, romance…" aria-label="Search live drama catalogue" />
        <button className="primary-btn" type="submit" disabled={loading}>{loading ? 'Searching…' : 'Search catalogue'}</button>
      </form>
      {errorMessage && <p className="live-error" role="alert">{errorMessage}</p>}
      {details && (
        <article className="live-detail">
          <button className="live-back" onClick={() => setDetails(null)}>← Back to results</button>
          <h3>{details.title}</h3>
          <p>{details.description || 'No synopsis supplied by the catalogue.'}</p>
          <div className="live-meta">
            {details.episodeCount ? <span>{details.episodeCount} listed episodes</span> : null}
            {details.genres?.map(item => <span key={item}>{item}</span>)}
            {details.languages?.map(item => <span key={item}>{item}</span>)}
          </div>
          <h4>Provider listings</h4>
          {details.availableOn?.length ? details.availableOn.map((provider, index) => (
            <a className="live-provider" key={provider.platform + index} href={provider.url} target="_blank" rel="noreferrer">
              <span><b>{provider.platform}</b><small>{provider.language || 'Language not specified'} · Provider access rules apply</small>
                <small>{provider.lastCheckedAt && Number.isFinite(Date.parse(provider.lastCheckedAt)) ? `Listing last checked ${new Date(provider.lastCheckedAt).toLocaleDateString()}` : 'Listing check date unavailable'}</small></span>
              <ExternalLink size={16} />
            </a>
          )) : <p>No provider link is listed for this title.</p>}
        </article>
      )}
      {!details && results.length > 0 && (
        <div className="live-results">
          {results.map(drama => (
            <button className="live-result" key={drama.id} onClick={() => openDetails(drama)}>
              {drama.posterUrl ? <img src={drama.posterUrl} alt="" loading="lazy" /> : <span className="live-poster"><Film size={22} /></span>}
              <span><b>{drama.title}</b><small>{drama.description || 'Open for catalogue details'}</small></span>
              <ChevronRight size={18} />
            </button>
          ))}
        </div>
      )}
      {searched && !loading && !errorMessage && results.length === 0 && !details && <p className="live-empty">No matching titles found. Try a shorter or different search.</p>}
      <p className="live-disclaimer">Catalogue metadata is supplied by <a href="https://microdramalist.com/about" target="_blank" rel="noreferrer">MicroDramaList</a>. “Last checked” is the catalogue’s provider-listing timestamp, not a guarantee that a show is currently available or free. Provider links may require payment, coins, an account or ads. OmniDrama does not host episodes.</p>
    </section>
  );
}
type DailyChange = { id: string; title: string; type: 'new-title' | 'new-episodes'; message: string; at: string; episodeCount?: number };
function DailyUpdatesPanel() {
  const [data, setData] = useState<{lastRunAt: string | null; lastRunStatus: string; lastRunMessage: string; trackedTitles: number; changes: DailyChange[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const load = async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const response = await api.get('/api/catalogue/updates');
      setData(response.data);
    } catch {
      setErrorMessage('Daily update information is temporarily unavailable.');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { void load(); }, []);
  return (
    <section className="daily-updates" id="daily-updates">
      <div className="daily-updates-head">
        <div><span className="eyebrow">AUTOMATIC DAILY CHECK</span><h2>New dramas & episode updates</h2>
          <p>OmniDrama checks its catalogue every morning at 07:00 South Africa time.</p></div>
        <button className="daily-refresh" onClick={load} disabled={loading}>{loading ? 'Checking…' : 'Refresh status'}</button>
      </div>
      {loading && !data ? <p className="daily-muted">Loading the latest update report…</p> : null}
      {errorMessage ? <p className="live-error">{errorMessage}</p> : null}
      {data && <>
        <div className="daily-status">
          <span><b>{data.trackedTitles}</b> tracked titles</span>
          <span><b>{data.lastRunStatus === 'success' ? 'Completed' : data.lastRunStatus === 'partial' ? 'Partially completed' : data.lastRunStatus === 'failed' ? 'Check failed' : 'Scheduled'}</b></span>
          <span>{data.lastRunAt ? 'Last check: ' + new Date(data.lastRunAt).toLocaleString() : 'First check: tomorrow at 07:00'}</span>
        </div>
        <p className="daily-muted">{data.lastRunMessage}</p>
        <div className="daily-change-list">
          {data.changes.length ? data.changes.map((change, index) => (
            <article className="daily-change" key={change.id + change.at + index}>
              <span className={change.type === 'new-episodes' ? 'daily-change-tag episode' : 'daily-change-tag'}>{change.type === 'new-episodes' ? 'EPISODES ADDED' : 'NEW CATALOGUE TITLE'}</span>
              <b>{change.title}</b><small>{change.message} · {new Date(change.at).toLocaleDateString()}</small>
            </article>
          )) : <p className="daily-muted">No changes have been recorded yet. New catalogue discoveries and episode-count increases will appear here after the first check.</p>}
        </div>
      </>}
      <p className="daily-disclaimer">Checks use MicroDramaList search results for selected drama topics and refresh up to 18 title details per day. “New” means newly found by this catalogue scan, not independently confirmed release date. Episode changes are based on reported episode counts; provider availability and free access are not guaranteed.</p>
    </section>
  );
}
function App() {
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('All');
  const [tab, setTab] = useState('Discover');
  const [selected, setSelected] = useState<Drama | null>(null);
  const [saved, setSaved] = useStoredIds('omnidrama:saved');
  const [history, setHistory] = useStoredIds('omnidrama:history');
  const [menu, setMenu] = useState(false);
  const visible = useMemo(
    () =>
      dramas.filter(
        d =>
          (genre === 'All' || d.genre === genre) &&
          `${d.title} ${d.genre} ${d.language} ${d.source}`
            .toLowerCase()
            .includes(query.toLowerCase())
      ),
    [genre, query]
  );
  const open = (d: Drama) => {
    setSelected(d);
    setHistory(h => [d.id, ...h.filter(x => x !== d.id)].slice(0, 12));
  };
  const toggleSave = (id: number) =>
    setSaved(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));
  const collection =
    tab === 'Saved'
      ? dramas.filter(d => saved.includes(d.id))
      : tab === 'History'
        ? dramas.filter(d => history.includes(d.id))
        : visible;
  return (
    <div className="shell">
      <header className="topbar">
        <a
          className="brand"
          href="#"
          onClick={() => {
            setTab('Discover');
            setSelected(null);
          }}
        >
          <span className="brand-mark">
            <Film size={20} />
          </span>
          <span>
            OMNI<span className="brand-accent">DRAMA</span>
          </span>
        </a>
        <nav className="desktop-nav">
          <button
            className={tab === 'Discover' ? 'active' : ''}
            onClick={() => setTab('Discover')}
          >
            Discover
          </button>
          <button onClick={() => setTab('Saved')}>My List</button>
          <button onClick={() => setTab('History')}>Continue watching</button>
        </nav>
        <div className="top-actions">
          <span className="free-pill">
            <span /> DISCOVERY HUB
          </span>
          <button
            className="menu-btn"
            onClick={() => setMenu(!menu)}
            aria-label="Menu"
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      {menu && (
        <div className="mobile-menu">
          <button
            onClick={() => {
              setTab('Discover');
              setMenu(false);
            }}
          >
            Discover
          </button>
          <button
            onClick={() => {
              setTab('Saved');
              setMenu(false);
            }}
          >
            My List
          </button>
          <button
            onClick={() => {
              setTab('History');
              setMenu(false);
            }}
          >
            Recently opened
          </button>
        </div>
      )}
      {selected ? (
        <main className="player-page">
          <button className="back" onClick={() => setSelected(null)}>
            ← Back to discovery
          </button>
          <div className="player-layout">
            <div className="player-art" style={{ background: selected.art }}>
              <div className="player-placeholder">
                <Film size={38} />
                <b>Open this drama at its source</b>
                <span>
                  Playback stays with the original authorised provider.
                </span>
                <a
                  className="primary-btn"
                  href={selected.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Check availability <ExternalLink size={16} />
                </a>
              </div>
            </div>
            <aside className="player-info">
              <span className="eyebrow">SOURCE DIRECTORY</span>
              <h1>{selected.title}</h1>
              <p>{selected.description}</p>
              <div className="meta-row">
                <span>{selected.genre}</span>
                <span>{selected.language}</span>
                <span>{selected.episodes}</span>
              </div>
              <h3>Where to watch</h3>
              <div className="source-card">
                <div className="source-icon">
                  <Play size={18} />
                </div>
                <div>
                  <b>{selected.source}</b>
                  <small>
                    {selected.status} · no OmniDrama account required
                  </small>
                </div>
                <a
                  href={selected.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open source"
                >
                  <ExternalLink size={18} />
                </a>
              </div>
              <button
                className="save-wide"
                onClick={() => toggleSave(selected.id)}
              >
                <Bookmark size={17} />
                {saved.includes(selected.id)
                  ? 'Remove from My List'
                  : 'Save to My List'}
              </button>
              <p className="fineprint">
                OmniDrama does not host, unlock or copy videos. Availability and
                any provider restrictions are controlled by the original source.
              </p>
            </aside>
          </div>
        </main>
      ) : (
        <main>
          <section className="hero">
            <div className="hero-copy">
              <span className="eyebrow">
                <Sparkles size={14} /> YOUR NEXT OBSESSION STARTS HERE
              </span>
              <h1>
                Big feelings.
                <br />
                <em>Short episodes.</em>
                <br />
                More to discover.
              </h1>
              <p>
                Find short-drama catalogues and independent stories in one place. Each provider sets its own access rules; some titles may require coins, signup or ads.
              </p>
              <div className="hero-actions">
                <button
                  className="primary-btn"
                  onClick={() =>
                    document
                      .getElementById('catalogue')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }
                >
                  <Play size={16} fill="currentColor" /> Explore dramas
                </button>
                <span className="hero-note">No signup on OmniDrama</span>
              </div>
            </div>
            <div className="hero-visual">
              <div className="hero-poster poster-one">
                <span>01 / LOVE</span>
                <b>
                  THE
                  <br />
                  UNEXPECTED
                </b>
                <small>A STORY IN EVERY MOMENT</small>
              </div>
              <div className="hero-poster poster-two">
                <span>02 / SECRETS</span>
                <b>
                  AFTER
                  <br />
                  MIDNIGHT
                </b>
              </div>
              <div className="hero-stamp">
                WATCH
                <br />
                YOUR WAY
              </div>
            </div>
            <div className="hero-bottom">
              <span>CURATED DISCOVERY</span>
              <span>INDEPENDENT SOURCES</span>
              <span>MADE FOR MOBILE</span>
            </div>
          </section>
          <section className="catalogue" id="catalogue">
            <div className="section-head">
              <div>
                <span className="eyebrow">THE STORY SHELF</span>
                <h2>
                  {tab === 'Saved'
                    ? 'Your saved dramas'
                    : tab === 'History'
                      ? 'Recently opened'
                      : 'Find your next drama'}
                </h2>
              </div>
              <label className="search">
                <Search size={18} />
                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search titles, genres, language…"
                />
              </label>
            </div>
            {tab === 'Discover' && (
              <div className="filters">
                <span>
                  <SlidersHorizontal size={15} /> FILTER
                </span>
                {genres.map(g => (
                  <button
                    key={g}
                    className={genre === g ? 'chosen' : ''}
                    onClick={() => setGenre(g)}
                  >
                    {g}
                  </button>
                ))}
              </div>
            )}
            <p style={{color:'#a49d94',fontSize:11,lineHeight:1.6,margin:'0 0 16px'}}>Preview catalogue: these are sample search suggestions, not verified series or episode inventories. Check the original publisher for free access before watching.</p>
        <div className="grid">
              {collection.map((d, i) => (
                <article className="drama-card" key={d.id}>
                  <button
                    className="poster"
                    style={{ background: d.art }}
                    onClick={() => open(d)}
                    aria-label={'Open ' + d.title}
                  >
                    <span className="poster-index">
                      OD / {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="poster-title">{d.title}</span>
                    <span className="poster-genre">
                      {d.genre.toUpperCase()}
                    </span>
                    <span className="poster-play">
                      <Play size={18} fill="currentColor" />
                    </span>
                  </button>
                  <div className="card-copy">
                    <div>
                      <h3>{d.title}</h3>
                      <p>
                        {d.genre} <i /> {d.language}
                      </p>
                    </div>
                    <button
                      className={
                        'bookmark ' + (saved.includes(d.id) ? 'is-saved' : '')
                      }
                      onClick={() => toggleSave(d.id)}
                      aria-label="Save drama"
                    >
                      <Bookmark size={17} />
                    </button>
                  </div>
                  <div className="card-source">
                    <span>{d.source}</span>
                    <span className="free-label">SEARCH SUGGESTION</span>
                  </div>
                </article>
              ))}
            </div>
            {collection.length === 0 && (
              <div className="empty">
                <Film size={30} />
                <b>Nothing here yet</b>
                <span>
                  Try another search or save a drama to build your list.
                </span>
              </div>
            )}
          </section>
          <LiveCataloguePanel />
          <DailyUpdatesPanel />
          <section className="source-strip" id="sources">
            <div>
              <span className="eyebrow">THE OMNIDRAMA SOURCE NETWORK</span>
              <h2>One search journey. More drama catalogues.</h2>
              <p>
                Browse these independent catalogues to discover titles from
                providers such as NetShort, ReelShort, DramaBox, DramaWave,
                PineDrama, FreeReels and GoodShort. Listings overlap, and
                availability varies by title and region. OmniDrama links to
                catalogue sources; playback and access rules stay with each
                original provider.
              </p>
            </div>
            <div className="source-links">
              <a href="https://freedrama.ai/" target="_blank" rel="noreferrer">
                FreeDrama.ai <ExternalLink size={15} />
              </a>
              <a href="https://twistytv.com/browse" target="_blank" rel="noreferrer">
                TwistyTV <ExternalLink size={15} />
              </a>
              <a href="https://dramadog.app/" target="_blank" rel="noreferrer">
                DramaDog <ExternalLink size={15} />
              </a>
              <a href="https://pidrama.com/en/" target="_blank" rel="noreferrer">
                PiDrama <ExternalLink size={15} />
              </a>
              <a href="https://any-drama.com/en" target="_blank" rel="noreferrer">
                AnyDrama <ExternalLink size={15} />
              </a>
              <a href="https://narto-drama.co/?lang=en-US" target="_blank" rel="noreferrer">
                Narto Drama <ExternalLink size={15} />
              </a>
              <a href="https://www.youtube.com/" target="_blank" rel="noreferrer">
                YouTube official uploads <ExternalLink size={15} />
              </a>
              <a href="https://archive.org/details/movies" target="_blank" rel="noreferrer">
                Internet Archive <ExternalLink size={15} />
              </a>
            </div>
            <p className="fineprint">
              FreeDrama.ai also lists a category identified as PornDrama (18+).
              That category is marked as mature content and is not reproduced
              or hosted by OmniDrama. Catalogue pages are independent third-party
              services; check their terms, age rules and the original provider.
            </p>
          </section>
        </main>
      )}
      <footer>
        <a className="brand" href="#">
          <span className="brand-mark">
            <Film size={18} />
          </span>
          <span>
            OMNI<span className="brand-accent">DRAMA</span>
          </span>
        </a>
        <span>Independent discovery. Original sources.</span>
        <span>© 2026 OmniDrama</span>
      </footer>
      <nav className="bottom-nav">
        <button
          className={tab === 'Discover' ? 'selected' : ''}
          onClick={() => {
            setTab('Discover');
            setSelected(null);
          }}
        >
          <Compass size={19} />
          Discover
        </button>
        <button
          className={tab === 'Saved' ? 'selected' : ''}
          onClick={() => {
            setTab('Saved');
            setSelected(null);
          }}
        >
          <Bookmark size={19} />
          My List
        </button>
        <button
          className={tab === 'History' ? 'selected' : ''}
          onClick={() => {
            setTab('History');
            setSelected(null);
          }}
        >
          <Clock3 size={19} />
          Recent
        </button>
      </nav>
    </div>
  );
}
export default App;
