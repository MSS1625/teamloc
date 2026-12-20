import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { AppProvider, useApp } from './lib/store'
import { Layout, navigate } from './components/Layout'
import { ToastStack } from './components/ui'
import Dashboard from './pages/Dashboard'
import LiveMap from './pages/LiveMap'
import Reports from './pages/Reports'
import Groups from './pages/Groups'
import Users from './pages/Users'
import Audit from './pages/Audit'
import MobileApp from './pages/MobileApp'
import Login from './pages/Login'

function useHashPath() {
  const [path, setPath] = useState<string>(() => window.location.hash.replace(/^#/, '') || '/')
  useEffect(() => {
    const onChange = () => setPath(window.location.hash.replace(/^#/, '') || '/')
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return path
}

function Page({ path }: { path: string }) {
  switch (path) {
    case '/':
      return <Dashboard />
    case '/map':
      return <LiveMap />
    case '/reports':
      return <Reports />
    case '/groups':
      return <Groups />
    case '/users':
      return <Users />
    case '/audit':
      return <Audit />
    case '/mobile':
      return <MobileApp />
    default:
      return <Dashboard />
  }
}

function AuthGate() {
  const { user, toasts, dismissToast } = useApp()
  const path = useHashPath()

  useEffect(() => {
    if (!user && path !== '/login') navigate('/login')
    if (user && path === '/login') navigate('/')
  }, [user, path])

  if (path === '/login' || !user) {
    return (
      <>
        <Login />
        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </>
    )
  }

  return (
    <>
      <Layout>
        <Page path={path} />
      </Layout>
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AuthGate />
    </AppProvider>
  )
}
