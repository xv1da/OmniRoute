import { useEffect, useMemo, useState } from 'react';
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
            <span /> FREE TO WATCH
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
                  Find free episodes <ExternalLink size={16} />
                </a>
              </div>
            </div>
            <aside className="player-info">
              <span className="eyebrow">FREE SOURCE LISTING</span>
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
                Zero coins.
              </h1>
              <p>
                Discover short dramas and independent stories from sources that
                offer free, authorised viewing.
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
              <span>FREE-TO-WATCH SOURCES</span>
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
                    <span className="free-label">FREE SOURCE</span>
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
          <section className="source-strip">
            <div>
              <span className="eyebrow">ONE PLACE TO DISCOVER</span>
              <h2>Stories from more than one source.</h2>
              <p>
                Discover titles across FreeDrama.ai and other catalogues, then
                follow authorised viewing links. FreeDrama.ai is a catalogue
                reference; video access and any restrictions remain with the
                original provider. We never bypass subscriptions, ads, DRM or
                regional access rules.
              </p>
            </div>
            <div className="source-links">
              <a
                href="https://freedrama.ai/"
                target="_blank"
                rel="noreferrer"
              >
                FreeDrama.ai catalogue <ExternalLink size={15} />
              </a>
              <a
                href="https://www.youtube.com/"
                target="_blank"
                rel="noreferrer"
              >
                YouTube <ExternalLink size={15} />
              </a>
              <a
                href="https://archive.org/details/movies"
                target="_blank"
                rel="noreferrer"
              >
                Internet Archive <ExternalLink size={15} />
              </a>
            </div>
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
