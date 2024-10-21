import { useState } from 'react'
import axios from 'axios'
import { Search, MessageSquare, Loader, Code2 } from 'lucide-react'
import Editor from '@monaco-editor/react'

export default function QueryPage() {
  const [repoKey, setRepoKey] = useState('')
  const [question, setQuestion] = useState('')
  const [context, setContext] = useState('')
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(false)

  const ask = async () => {
    if (!question.trim()) return
    setLoading(true)
    setAnswer('')
    try {
      const res = await axios.post('/api/query/ask', { repoKey: repoKey || undefined, question, context: context || undefined })
      setAnswer(res.data.answer)
    } catch (e: any) { alert(e.response?.data?.error ?? e.message) }
    setLoading(false)
  }

  const SAMPLE_QUESTIONS = [
    "How does the authentication middleware work?",
    "What's the database schema for users?",
    "Where are API routes defined?",
    "Explain the caching strategy",
    "What tests exist for the payment flow?",
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-1">Ask Your Codebase</h1>
        <p className="text-gray-400">Nemotron-Ultra (1M context) — answers any question about any codebase</p>
      </div>
      <div className="grid grid-cols-5 gap-6">
        <div className="col-span-2 space-y-4">
          <div className="card space-y-3">
            <div>
              <label className="label">Repository (optional)</label>
              <input className="input" placeholder="owner/repo" value={repoKey} onChange={e => setRepoKey(e.target.value)} />
            </div>
            <div>
              <label className="label">Your Question</label>
              <textarea className="input resize-none h-24" placeholder="How does the payment flow work?" value={question} onChange={e => setQuestion(e.target.value)} />
            </div>
            <div>
              <label className="label">Code Context (optional)</label>
              <Editor
                height="180px"
                defaultLanguage="typescript"
                theme="vs-dark"
                value={context}
                onChange={(v) => setContext(v ?? '')}
                options={{ minimap: { enabled: false }, fontSize: 12 }}
              />
            </div>
            <button className="btn-primary w-full flex items-center justify-center gap-2" onClick={ask} disabled={loading || !question.trim()}>
              {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Ask Nemotron-Ultra
            </button>
          </div>
          <div className="card">
            <div className="label">Sample Questions</div>
            <div className="space-y-1.5">
              {SAMPLE_QUESTIONS.map(q => (
                <button key={q} onClick={() => setQuestion(q)} className="w-full text-left text-xs text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 rounded px-3 py-1.5 transition-colors">{q}</button>
              ))}
            </div>
          </div>
        </div>
        <div className="col-span-3">
          <div className="card h-full min-h-96">
            <div className="flex items-center gap-2 mb-4">
              <MessageSquare className="w-5 h-5 text-violet-400" />
              <h3 className="font-semibold text-white">Answer</h3>
              {answer && <span className="badge badge-blue ml-auto">nemotron-3-ultra-550b</span>}
            </div>
            {loading && <div className="flex items-center gap-3 text-gray-400"><Loader className="w-5 h-5 animate-spin text-violet-400" /><span>Reasoning across your codebase...</span></div>}
            {answer && <div className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">{answer}</div>}
            {!loading && !answer && <p className="text-gray-500 text-sm">Ask a question about your codebase above</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
