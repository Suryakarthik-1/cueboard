import { useState } from 'react'
import { AudioLines, CalendarDays, Clapperboard, ChevronDown, Disc3 } from 'lucide-react'
import { dateLabel, formats, localDate, sampleReleases, statuses, type Release } from './releases'
import './App.css'

function Signal() {
  return <svg className="signal" viewBox="0 0 480 190" fill="none" aria-hidden="true">
    <defs><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" stroke="#85837a" strokeOpacity=".29"/></pattern></defs>
    <path d="M0 0h480v190H0z" fill="url(#grid)"/>
    <path d="M12 105h456" stroke="#a19b84" strokeOpacity=".45" strokeDasharray="3 5"/>
    <path d="M12 105h27l9-8 9 19 11-34 11 46 10-36 10 13h24l11-6 9 15 13-39 13 62 13-84 11 100 13-109 12 86 12-52 12 29 12-7h22l11-8 11 21 10-46 13 68 13-83 12 73 12-51 12 33 12-9 10 5h63" stroke="#f5bb6c" strokeWidth="2" strokeLinejoin="round"/>
    <circle cx="12" cy="105" r="3" fill="#f5bb6c"/><circle cx="468" cy="105" r="3" fill="#f5bb6c"/>
    <text x="12" y="23">CUE / 01</text><text x="468" y="176" textAnchor="end">RELEASE SIGNAL</text>
  </svg>
}

function ReleaseRow({ release, today }: { release: Release, today: string }) {
  const MediaIcon = release.format === 'Song' ? Disc3 : Clapperboard
  const late = release.date < today && release.status !== 'Released'
  return <li className="release-row">
    <time className="release-date" dateTime={release.date} aria-label={dateLabel(release.date, { day: 'numeric', month: 'long', year: 'numeric' })}>
      <strong>{release.date.slice(-2)}</strong><span>{dateLabel(release.date, { month: 'short' })}</span>
    </time>
    <div className="release-name">
      <span className={`cover ${release.format === 'Song' ? 'cover-song' : 'cover-film'}`} aria-hidden="true"><MediaIcon size={21}/></span>
      <div><h3>{release.title}</h3><span>{release.format}</span></div>
    </div>
    <div className="release-status">
      <span className={`badge badge-${statuses.indexOf(release.status)}`}>{release.status}</span>
      {late && <span className="overdue">Overdue</span>}
    </div>
    <div className="next-step">{release.next || '—'}</div>
  </li>
}

export default function App() {
  const [releases] = useState(sampleReleases)
  const [view, setView] = useState<'Upcoming' | 'Past'>('Upcoming')
  const [format, setFormat] = useState('')
  const [status, setStatus] = useState('')
  const today = localDate()
  const upcoming = releases.filter(release => release.date >= today).length
  const past = releases.length - upcoming
  const queue = releases
    .filter(release => (view === 'Upcoming' ? release.date >= today : release.date < today)
      && (!format || release.format === format) && (!status || release.status === status))
    .sort((a, b) => view === 'Upcoming' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date))
  return <>
    <header className="masthead">
      <div className="wrap">
        <div className="topline">
          <div className="brand"><span className="brand-mark"><AudioLines size={21}/></span> Cueboard</div>
          <div className="studio"><span/> STUDIO WORKSPACE</div>
        </div>
        <div className="intro">
          <div className="intro-copy">
            <div className="eyebrow"><span>01</span> / RELEASE OPERATIONS</div>
            <h1>Release board<span>.</span></h1>
            <p>Track what’s dropping, what’s ready, and what needs a nudge.</p>
            <time className="today" dateTime={today}><CalendarDays size={15}/> {dateLabel(today, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</time>
          </div>
          <Signal />
        </div>
      </div>
    </header>
    <main className="wrap main">
      <div className="section-head"><div><div className="eyebrow section-index">02 / THE SCHEDULE</div><h2>Releases</h2></div></div>
      <div className="board" aria-label="Release schedule">
        <div className="toolbar">
          <div className="views" role="group" aria-label="Release date view">
            {(['Upcoming', 'Past'] as const).map(label => <button key={label} type="button" aria-pressed={view === label} onClick={() => setView(label)}>
              {label} <span>{label === 'Upcoming' ? upcoming : past}</span>
            </button>)}
          </div>
          <div className="filters" role="group" aria-label="Filter releases">
            <label className="filter"><span className="sr-only">Format</span><select value={format} onChange={event => setFormat(event.target.value)}>
              <option value="">All formats</option>{formats.map(option => <option key={option}>{option}</option>)}
            </select><ChevronDown size={14} aria-hidden="true"/></label>
            <label className="filter"><span className="sr-only">Status</span><select value={status} onChange={event => setStatus(event.target.value)}>
              <option value="">All statuses</option>{statuses.map(option => <option key={option}>{option}</option>)}
            </select><ChevronDown size={14} aria-hidden="true"/></label>
          </div>
        </div>
        <div className="sr-only" role="status">{queue.length} {view.toLowerCase()} {queue.length === 1 ? 'release' : 'releases'} shown</div>
        <div className="columns" aria-hidden="true"><span>Date</span><span>Release</span><span>Status</span><span>Next step</span></div>
        {queue.length ? <ul className="release-list" aria-label={`${view} releases`} role="list">{queue.map(release => <ReleaseRow key={release.id} release={release} today={today}/>)}</ul> :
          <div className="empty">
            <h3>{format || status ? 'No matching releases' : `No ${view.toLowerCase()} releases`}</h3>
            {format || status ? <button className="secondary" onClick={() => { setFormat(''); setStatus('') }}>Clear filters</button> : <p>Releases appear here based on their target date.</p>}
          </div>}
      </div>
      <footer className="foot"><span>Sample releases</span><span>BUILT FOR FILM & MUSIC</span></footer>
    </main>
  </>
}