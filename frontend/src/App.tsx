import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { Code2, Search, TestTube, ShieldAlert, BookOpen } from 'lucide-react'
import RepoPage from './pages/RepoPage'
import QueryPage from './pages/QueryPage'
import GeneratePage from './pages/GeneratePage'
import SecurityPage from './pages/SecurityPage'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
                <Code2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-xl font-bold text-white">FORGE</span>
                <span className="text-xs text-gray-500 block -mt-1">AI Engineering Co-Pilot</span>
              </div>
            </div>
            <nav className="flex gap-1">
              {[
                { to: '/', label: 'Repository', icon: BookOpen },
                { to: '/query', label: 'Ask Codebase', icon: Search },
                { to: '/generate', label: 'Generate', icon: Code2 },
                { to: '/security', label: 'Security', icon: ShieldAlert },
              ].map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} end={to === '/'}
                  className={({ isActive }) => `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-violet-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}>
                  <Icon className="w-4 h-4" />{label}
                </NavLink>
              ))}
            </nav>
          </div>
        </header>
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<RepoPage />} />
            <Route path="/query" element={<QueryPage />} />
            <Route path="/generate" element={<GeneratePage />} />
            <Route path="/security" element={<SecurityPage />} />
          </Routes>
        </main>
        <footer className="border-t border-gray-800 py-4 text-center text-xs text-gray-600">
          FORGE — nv-embedcode-7b + Qwen3-Coder-480B + Nemotron-Ultra
        </footer>
      </div>
    </BrowserRouter>
  )
}
