import { useState } from 'react'
import axios from 'axios'
import { BookOpen, GitBranch, Loader, CheckCircle, Package } from 'lucide-react'

export default function RepoPage() {
  const [owner, setOwner] = useState('')
  const [repo, setRepo] = useState('')
  const [loading, setLoading] = useState(false)
  const [connected, setConnected] = useState<any>(null)
  const [indexing, setIndexing] = useState(false)
  const [indexed, setIndexed] = useState(false)

  const connect = async () => {
    if (!owner || !repo) return
    setLoading(true)
    try {
      const res = await axios.post('/api/repo/connect', { owner, repo })
      setConnected(res.data.repo)
    } catch (e: any) { alert(e.response?.data?.error ?? e.message) }
    setLoading(false)
  }

  const index = async () => {
    setIndexing(true)
    await axios.post('/api/repo/index', { owner, repo, maxFiles: 100 })
    setTimeout(() => { setIndexed(true); setIndexing(false) }, 3000)
  }

  const examples = [
    { owner: 'microsoft', repo: 'vscode' },
    { owner: 'facebook', repo: 'react' },
    { owner: 'vercel', repo: 'next.js' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-1">Connect Repository</h1>
        <p className="text-gray-400">Index your GitHub codebase with nv-embedcode-7b-v1 code-specific embeddings</p>
      </div>
      <div className="grid grid-cols-2 gap-6">
        <div className="card space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">GitHub Owner</label><input className="input" placeholder="microsoft" value={owner} onChange={e => setOwner(e.target.value)} /></div>
            <div><label className="label">Repository</label><input className="input" placeholder="vscode" value={repo} onChange={e => setRepo(e.target.value)} /></div>
          </div>
          <div>
            <div className="label">Quick Examples</div>
            <div className="flex gap-2 flex-wrap">
              {examples.map(ex => (
                <button key={ex.repo} onClick={() => { setOwner(ex.owner); setRepo(ex.repo) }}
                  className="text-xs text-blue-400 bg-gray-800 hover:bg-gray-700 rounded-full px-3 py-1 transition-colors">
                  {ex.owner}/{ex.repo}
                </button>
              ))}
            </div>
          </div>
          <button className="btn-primary w-full flex items-center justify-center gap-2" onClick={connect} disabled={loading || !owner || !repo}>
            {loading ? <Loader className="w-4 h-4 animate-spin" /> : <GitBranch className="w-4 h-4" />}
            Connect Repository
          </button>
          {connected && (
            <div className="bg-gray-800 rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-2 text-green-400 font-medium">
                <CheckCircle className="w-4 h-4" /> Connected: {connected.name}
              </div>
              <div className="text-sm text-gray-400">{connected.description}</div>
              <div className="flex gap-4 text-xs text-gray-500">
                <span>⭐ {connected.stars?.toLocaleString()}</span>
                <span>📦 {connected.size?.toLocaleString()} KB</span>
                <span>💻 {connected.language}</span>
              </div>
              <button className="btn-primary w-full flex items-center justify-center gap-2 py-2" onClick={index} disabled={indexing || indexed}>
                {indexing ? <Loader className="w-4 h-4 animate-spin" /> : <Package className="w-4 h-4" />}
                {indexed ? '✓ Indexed with nv-embedcode-7b' : indexing ? 'Indexing...' : 'Index Codebase'}
              </button>
            </div>
          )}
        </div>
        <div className="card">
          <h3 className="font-semibold text-white mb-4">How FORGE Indexes Your Code</h3>
          <div className="space-y-4">
            {[
              { step: '1', title: 'Code Discovery', desc: 'GitHub tree API finds all .ts, .js, .py, .go, .rs files', color: 'bg-violet-600' },
              { step: '2', title: 'Code Embedding', desc: 'nv-embedcode-7b-v1 creates semantic vectors for each file (not text — code-aware)', color: 'bg-blue-600' },
              { step: '3', title: 'Vector Index', desc: 'Embeddings stored for sub-second semantic search across entire codebase', color: 'bg-green-600' },
              { step: '4', title: 'Context Assembly', desc: 'Relevant code retrieved and passed to Nemotron-Ultra for 1M-context reasoning', color: 'bg-orange-600' },
            ].map(s => (
              <div key={s.step} className="flex gap-3">
                <div className={`w-6 h-6 rounded-full ${s.color} flex items-center justify-center text-xs font-bold text-white flex-shrink-0`}>{s.step}</div>
                <div><div className="text-sm font-medium text-white">{s.title}</div><div className="text-xs text-gray-400 mt-0.5">{s.desc}</div></div>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 bg-yellow-900/20 border border-yellow-800 rounded-lg text-xs text-yellow-400">
            Requires GITHUB_TOKEN env var with repo read access for private repositories
          </div>
        </div>
      </div>
    </div>
  )
}
