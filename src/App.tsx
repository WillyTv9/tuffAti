import { HashRouter, NavLink, Link, Route, Routes, useLocation } from 'react-router-dom'
import { useStore } from './lib/store'
import { Icon } from './components/Icons'
import Home from './pages/Home'
import Exam, { ExamResultPage } from './pages/Exam'
import Study from './pages/Study'
import Dispense from './pages/Dispense'
import Stats from './pages/Stats'
import Settings from './pages/Settings'

const NAV = [
  { to: '/', n: 'home', t: 'Home', end: true },
  { to: '/esame', n: 'exam', t: 'Esame' },
  { to: '/studio', n: 'study', t: 'Studio' },
  { to: '/dispense', n: 'book', t: 'Dispense' },
  { to: '/statistiche', n: 'stats', t: 'Statistiche' }
]

function Shell() {
  const { run } = useStore()
  const { pathname } = useLocation()
  const focus = (!!run && pathname === '/esame') || pathname.startsWith('/dispense/')
  return (
    <div className={'shell' + (focus ? ' focus' : '')}>
      <aside className="rail">
        <Link to="/" className="brand"><img src="./icon.svg" alt="" width="34" height="34" /><b>Tuffati</b></Link>
        <nav aria-label="Principale">
          {NAV.map(i => <NavLink key={i.to} to={i.to} end={i.end} className="nav"><Icon n={i.n} /><span>{i.t}</span></NavLink>)}
        </nav>
        <NavLink to="/impostazioni" className="nav set"><Icon n="gear" /><span>Impostazioni</span></NavLink>
      </aside>
      <header className="mhead"><Link to="/" className="brand"><img src="./icon.svg" alt="" width="28" height="28" /><b>Tuffati</b></Link><NavLink to="/impostazioni" className="icon-btn" aria-label="Impostazioni"><Icon n="gear" /></NavLink></header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/esame" element={<Exam />} />
          <Route path="/esame/risultato/:id" element={<ExamResultPage />} />
          <Route path="/studio" element={<Study />} />
          <Route path="/dispense" element={<Dispense />} />
          <Route path="/dispense/:page" element={<Dispense />} />
          <Route path="/statistiche" element={<Stats />} />
          <Route path="/impostazioni" element={<Settings />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <nav className="tabbar" aria-label="Principale">
        {NAV.map(i => <NavLink key={i.to} to={i.to} end={i.end} className="tab"><Icon n={i.n} size={24} /><span>{i.t}</span></NavLink>)}
      </nav>
    </div>
  )
}
export default function App() { return <HashRouter><Shell /></HashRouter> }
