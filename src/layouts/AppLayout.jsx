import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Bug, CheckSquare, Columns3, FolderKanban, LayoutDashboard, LogOut, Menu, Settings, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Logo } from '../components/ui'

const nav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/board', label: 'Board', icon: Columns3 },
  { to: '/bugs', label: 'Bug reports', icon: Bug },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function AppLayout() {
  const [open, setOpen] = useState(false)
  const { user, signOut } = useAuth()
  useLocation() // re-render on navigation
  const name = user?.user_metadata?.full_name || user?.email

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="icon-btn" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
        <Logo />
      </header>
      <aside className={`sidebar ${open ? 'is-open' : ''}`}>
        <div className="sidebar-logo"><Logo /></div>
        <nav aria-label="Main">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className="nav-link" onClick={() => setOpen(false)}><Icon size={17} />{label}</NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="user-chip" title={user?.email}>{name}</div>
          <button className="nav-link" onClick={signOut}><LogOut size={17} />Log out</button>
        </div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <main className="main"><Outlet /></main>
    </div>
  )
}
