import { createRoot } from 'react-dom/client'
import { useEffect, useRef, useState } from 'react'
import { HashRouter, Routes, Route, Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Menu,
  Moon,
  Search,
  Sun,
  X,
  PanelLeft,
  ChevronDown,
  ChevronRight,
  BookOpen,
  CodeXml,
  ArrowRight,
  Bug,
} from 'lucide-react'
import { MotionConfig } from 'framer-motion'
import { About } from './components/About'
import { Definition } from './components/Definition'
import { Home, Modules, Artwork } from './components/Home'
import { Workspace, Compare } from './components/Workspace'
import { registry, difficulty, levels } from './content/modules'
import { lessons, group } from './engine/input'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './styles.css'
import { Labs } from './labs/Labs'
import { scenarios } from './labs/memoryTrace'
import { matchups } from './labs/compareRun'
import { labRoutes } from './labs/catalog'

const problem = (id: number) => registry[group(id)].path + '/problem/' + lessons[id].slug
const routes = registry.flatMap((m) => [
  { name: m.title, path: m.path, type: 'Module', module: m },
  ...m.concepts.map((concept) => ({
    name: concept.name,
    path: concept.path,
    type: 'Concept',
    module: m,
    concept,
  })),
  ...m.problems.map((p) => ({
    name: p.title,
    path: problem(p.id),
    type: 'Problem',
    module: m,
    lesson: p,
  })),
])
function SearchDialog({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, change] = useState('')
  const [focus, set] = useState(0)
  const navigate = useNavigate()
  const matches = [...routes, ...labRoutes]
    .filter((r) => (r.name + ' ' + r.module.title).toLowerCase().includes(query.toLowerCase().trim()))
    .sort((a, b) => Number(b.type === 'Problem') - Number(a.type === 'Problem'))
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  useEffect(() => {
    dialog.current?.querySelector('.chosen')?.scrollIntoView({ block: 'nearest' })
  }, [focus, query])
  return (
    <dialog
      aria-label="Search topics"
      ref={dialog}
      onClose={close}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault()
          set((focus + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % (matches.length || 1))
        }
        if (e.key === 'Enter' && matches[focus] && e.target instanceof HTMLInputElement) {
          navigate(matches[focus].path)
          close()
        }
      }}
    >
      <div className="flex items-center gap-3 p-4 border-b">
        <Search size={20} />
        <input
          className="grow min-w-0"
          autoFocus
          placeholder="Search modules, problems, concepts…"
          value={query}
          onChange={(e) => {
            change(e.target.value)
            set(0)
          }}
        />
        <button onClick={close} aria-label="Close search">
          <X size={18} />
        </button>
      </div>
      <div className="results">
        {!matches.length && <p className="p-4">No matches. Try “sort” or “trees”.</p>}
        {matches.map((r, i) => (
          <Link key={r.path} className={focus === i ? 'chosen' : ''} to={r.path} onClick={close}>
            {r.type === 'Problem' ? <CodeXml size={17} /> : <BookOpen size={17} />}
            <span>
              {r.name}
              <small>
                {r.module.title} · {r.type}
              </small>
            </span>
          </Link>
        ))}
      </div>
    </dialog>
  )
}
function Header() {
  const [dark, theme] = useState(() => localStorage.getItem('theme') === 'black')
  const [search, toggle] = useState(false),
    [menu, open] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])
  useEffect(() => {
    open(false)
    window.scrollTo(0, 0)
  }, [pathname])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        toggle(true)
      }
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [])
  return (
    <header>
      <div className="wrap nav">
        <Link to="/" className="logo">
          <svg width="34" height="36" viewBox="0 0 36 36" fill="currentColor">
            <path d="M2 10Q0 9 2 8L17 1Q18 0.5 19 1L34 8Q36 9 34 10L19 17Q18 17.5 17 17Z" />
            <path d="M2 17 7 14.7 18 20 29 14.7 34 17Q36 18 34 19L19 26Q18 26.5 17 26L2 19Q0 18 2 17Z" />
            <path d="M2 26 7 23.7 18 29 29 23.7 34 26Q36 27 34 28L19 35Q18 35.5 17 35L2 28Q0 27 2 26Z" />
          </svg>
          AlgoVerse
        </Link>
        <nav className={menu ? 'open' : ''}>
          {[
            ['/', 'Home'],
            ['/modules', 'All Modules'],
            ['/compare', 'Compare'],
            ['/labs', 'Labs'],
            ['/about', 'About'],
          ].map(([to, name]) => (
            <NavLink key={to} to={to} onClick={() => open(false)}>
              {name}
            </NavLink>
          ))}
        </nav>
        <button className="search" aria-label="Search topics" onClick={() => toggle(true)}>
          <Search size={17} />
          <span>Search topics...</span>
          <kbd>⌘ K</kbd>
        </button>
        <button
          className="theme"
          aria-label="Toggle theme"
          title="Toggle theme"
          onClick={() => {
            theme(!dark)
            localStorage.setItem('theme', dark ? 'light' : 'black')
          }}
        >
          {dark ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <button className="menu" aria-label="Menu" onClick={() => open(!menu)}>
          <Menu size={21} />
        </button>
      </div>
      {search && <SearchDialog close={() => toggle(false)} />}
    </header>
  )
}
function Learning() {
  const { pathname } = useLocation()
  const r = routes.find((r) => r.path === pathname)
  const [show, set] = useState(() => window.innerWidth > 1150)
  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 1150px)')
    function onLayoutChange() {
      set(!narrow.matches)
    }
    narrow.addEventListener('change', onLayoutChange)
    return () => narrow.removeEventListener('change', onLayoutChange)
  }, [])
  const [expanded, toggle] = useState([r?.module.index])
  useEffect(() => {
    if (window.innerWidth <= 1150) set(false)
    const current = registry.find((m) => pathname.startsWith(m.path + '/') || pathname === m.path)
    if (current) toggle((prev) => (prev.includes(current.index) ? prev : [...prev, current.index]))
  }, [pathname])
  if (!r) return <Missing />
  const m = r.module
  const concept = 'concept' in r ? r.concept : undefined
  const p = 'lesson' in r ? r.lesson : concept ? lessons[concept.id] : undefined
  const matchingConcept =
    m.concepts.find((c) => c.name === p?.title) ??
    m.concepts.find(
      (c) =>
        c.id === p?.id &&
        [
          'BFS',
          'DFS',
          'Shortest paths',
          'Minimum spanning trees',
          'Binary search trees',
          'Height and depth',
        ].includes(c.name),
    )
  return (
    <div className={'layout ' + (show ? 'show' : '')}>
      {show && (
        <>
          <div className="shade" onClick={() => set(false)} />
          <aside>
            <div className="flex items-center justify-between px-2 mb-3">
              <strong>All modules</strong>
              <button aria-label="Close sidebar" onClick={() => set(false)}>
                <PanelLeft size={17} />
              </button>
            </div>
            {registry.map((mod) => (
              <div key={mod.path}>
                <div className={'sideHead ' + (m === mod ? 'chosen' : '')}>
                  <Link to={mod.path}>{mod.title}</Link>
                  <button
                    aria-label={'Expand ' + mod.title}
                    aria-expanded={expanded.includes(mod.index)}
                    onClick={() =>
                      toggle(
                        expanded.includes(mod.index)
                          ? expanded.filter((v) => v !== mod.index)
                          : [...expanded, mod.index],
                      )
                    }
                  >
                    {expanded.includes(mod.index) ? (
                      <ChevronDown size={15} />
                    ) : (
                      <ChevronRight size={15} />
                    )}
                  </button>
                </div>
                {expanded.includes(mod.index) && (
                  <section>
                    <small>Concepts</small>
                    {mod.concepts.map((c) => (
                      <NavLink key={c.path} to={c.path}>
                        {c.name}
                      </NavLink>
                    ))}
                    <small>Solved problems</small>
                    {mod.problems.map((q) => (
                      <NavLink key={q.slug} to={problem(q.id)}>
                        {q.title}
                      </NavLink>
                    ))}
                  </section>
                )}
              </div>
            ))}
          </aside>
        </>
      )}
      <main className="lesson min-w-0">
        <div className="crumb">
          {!show && (
            <button title="Open sidebar" aria-label="Open sidebar" onClick={() => set(true)}>
              <PanelLeft size={18} />
            </button>
          )}
          <Link to="/modules">All modules</Link> / <Link to={m.path}>{m.title}</Link>
          {p && <> / {concept ? 'Concept' : difficulty[p.id % 5]}</>}
        </div>
        {!p ? (
          <>
            <div className="flex justify-between items-center gap-4">
              <h2>{m.title}</h2>
              <Artwork index={m.index} />
            </div>
            <Definition topic={m} />
            <div className="card intro grid md:grid-cols-3 gap-5">
              {[
                ['Prerequisites', m.requires],
                ['Tradeoffs', m.trade],
                ['In practice', m.use],
              ].map(([label, t]) => (
                <div key={label}>
                  <h4>{label}</h4>
                  <p>{t}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between gap-3 mt-8 mb-4">
              <h3>Core concepts</h3>
              <span className={'badge tier' + m.level}>{levels[m.level]}</span>
            </div>
            <div className="grid md:grid-cols-2 gap-3">
              {m.concepts.map((c, i) => (
                <Link className="card row" key={c.name} to={c.path}>
                  <span className="accent">{String(i + 1).padStart(2, '0')}</span>
                  {c.name}
                  <ChevronRight size={16} />
                </Link>
              ))}
            </div>
            <h3 className="mt-8 mb-4">Interactive playground</h3>
            <Workspace key={m.path} id={m.concepts[0].id} compact />
            <h3 className="mt-8 mb-4">Solved problems</h3>
            {m.problems.map((q, i) => (
              <Link className="row card mb-2" key={q.id} to={problem(q.id)}>
                {q.title}
                <span className="muted text-xs ml-auto">{difficulty[i]}</span>
                <ArrowRight size={16} />
              </Link>
            ))}
            <Link className="btn mt-4" to={'/labs/debug?topic=' + m.path.split('/').pop()}>
              <Bug size={16} />
              Find the bug in {m.title}
            </Link>
            <h3 className="mt-8 mb-4">Quick revision</h3>
            <div className="card intro">
              {m.concepts.map((c) => (
                <div key={c.name} className="py-3 border-b">
                  <b>{c.name}</b> · <span className="accent">{c.cost}</span>
                  <p>{c.definition}</p>
                </div>
              ))}
              <h4 className="mt-4">Common mistakes</h4>
              {m.problems.map((q) => (
                <p key={q.id}>{q.mistake}</p>
              ))}
            </div>
          </>
        ) : (
          <>
            <h2>{r.name}</h2>
            {concept ? (
              <>
                <Definition topic={concept} />
                <p className="text-sm mb-5">
                  Complexity · <b>{concept.cost}</b>
                </p>
              </>
            ) : (
              <details className="topic-reference">
                <summary>Topic definition · {matchingConcept?.name ?? m.title}</summary>
                <Definition topic={matchingConcept ?? m} />
              </details>
            )}
            {(scenarios.some((s) => s.id === p.id) || matchups.some((s) => s.id === p.id)) && (
              <div className="mt-3 flex flex-wrap gap-4 text-sm accent">
                {scenarios.some((s) => s.id === p.id) && (
                  <Link to={'/labs/memory?topic=' + p.slug}>Explore memory →</Link>
                )}
                {matchups.some((s) => s.id === p.id) && (
                  <Link to={'/labs/brute-force?topic=' + p.slug}>Brute force vs optimized →</Link>
                )}
              </div>
            )}
            <Workspace key={pathname} id={p.id} related={!!concept} />
            <div className="flex flex-wrap justify-between mt-6 gap-3">
              <Link className="btn" to={m.path}>
                Back to {m.title}
              </Link>
              {concept && p.id < 70 ? (
                <Link className="btn primary" to={problem(p.id)}>
                  Open solved problem <ArrowRight size={16} />
                </Link>
              ) : (
                p.id < 69 && (
                  <Link className="btn primary" to={problem(p.id + 1)}>
                    Next problem <ArrowRight size={16} />
                  </Link>
                )
              )}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
function Missing() {
  return (
    <div className="wrap py-16">
      <h2>Page not found</h2>
      <Link to="/modules" className="accent">
        Browse modules
      </Link>
    </div>
  )
}
function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/modules" element={<Modules />} />
        <Route path="/modules/*" element={<Learning />} />
        <Route path="/labs/:slug?" element={<Labs />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<Missing />} />
      </Routes>
    </MotionConfig>
  )
}
createRoot(document.getElementById('root')!).render(
  <HashRouter>
    <App />
  </HashRouter>,
)
