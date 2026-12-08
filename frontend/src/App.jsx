import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider'
import BookParcelPage from './pages/BookParcelPage'
import LoginPage from './pages/LoginPage'
import MyParcelsPage from './pages/MyParcelsPage'
import NavBar from './components/NavBar'
import ProtectedRoute from './components/ProtectedRoute'
import './App.css'

const AgentPanel = lazy(() => import('./pages/AgentPanel'))

function AppLayout() {
  return (
    <>
      <NavBar />
      <main className="page-shell">
        <Routes>
          <Route path="/book" element={<BookParcelPage />} />
          <Route path="/my-parcels" element={<MyParcelsPage />} />
          <Route element={<ProtectedRoute requiredRole="agent" />}>
            <Route
              path="/agent"
              element={
                <Suspense fallback={<div className="agent-loading">Loading agent tools…</div>}>
                  <AgentPanel />
                </Suspense>
              }
            />
          </Route>
        </Routes>
      </main>
      <footer className="site-footer">
        <span>SwiftParcel</span>
        <span>Moving your moments, safely.</span>
      </footer>
    </>
  )
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/*" element={<AppLayout />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
