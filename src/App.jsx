import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { isConfigured } from './lib/supabase'
import AppLayout from './layouts/AppLayout'
import Landing from './pages/Landing'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import Projects from './pages/Projects'
import ProjectDetail from './pages/ProjectDetail'
import Tasks from './pages/Tasks'
import Board from './pages/Board'
import Bugs from './pages/Bugs'
import Settings from './pages/Settings'
import NotFound from './pages/NotFound'

function ProtectedRoute() {
  const { user, loading } = useAuth()
  if (loading) return <div className="center-screen"><span className="spinner" aria-label="Loading" /></div>
  return user ? <AppLayout /> : <Navigate to="/login" replace />
}

function PublicOnly() {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? <Navigate to="/dashboard" replace /> : <Outlet />
}

export default function App() {
  return (
    <>
      {!isConfigured && (
        <div className="config-banner">Supabase is not configured. Copy .env.example to .env and add your project URL and anon key.</div>
      )}
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route element={<PublicOnly />}>
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/signup" element={<AuthPage mode="signup" />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/board" element={<Board />} />
          <Route path="/bugs" element={<Bugs />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
