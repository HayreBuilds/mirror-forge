import { useState } from 'react'
import axios from 'axios'
import { Code2, TestTube, BookOpen, Loader } from 'lucide-react'
import Editor from '@monaco-editor/react'

type Tab = 'generate' | 'tests' | 'explain' | 'onboarding'

export default function GeneratePage() {
  const [tab, setTab] = useState<Tab>('generate')
  const [prompt, setPrompt] = useState('')
  const [language, setLanguage] = useState('typescript')
  const [code, setCode] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)

  const run = async () => {
    setLoading(true); setResult('')
    try {
      let res: any
      if (tab === 'generate') res = await axios.post('/api/generate/code', { prompt, language })
      else if (tab === 'tests') res = await axios.post('/api/generate/tests', { code, language })
      else if (tab === 'explain') res = await axios.post('/api/generate/explain', { code, detailLevel: 'detailed' })
      else res = await axios.post('/api/generate/onboarding', { repoName: prompt, codebase: code })
      setResult(res.data.code ?? res.data.tests ?? res.data.explanation ?? res.data.onboardingGuide ?? '')
    } catch (e: any) { alert(e.response?.data?.error ?? e.message) }
    setLoading(false)
  }

  const TABS = [
    { id: 'generate', label: 'Generate Code', icon: Code2 },
    { id: 'tests', label: 'Generate Tests', icon: TestTube },
    { id: 'explain', label: 'Explain Code', icon: BookOpen },
    { id: 'onboarding', label: 'Onboarding Guide', icon: BookOpen },
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Code Generation</h1>
      <div className="flex gap-2 border-b border-gray-800 pb-3">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id as Tab)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === t.id ? 'bg-violet-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}>
            <t.icon className="w-4 h-4" />{t.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-4">
          {(tab === 'generate' || tab === 'onboarding') && (
            <div>
              <label className="label">{tab === 'generate' ? 'What to generate' : 'Repository name'}</label>
              <textarea className="input resize-none h-24" placeholder={tab === 'generate' ? 'A user authentication service with JWT...' : 'my-startup-app'} value={prompt} onChange={e => setPrompt(e.target.value)} />
            </div>
          )}
          <div>
            <label className="label">Language</label>
            <select className="input" value={language} onChange={e => setLanguage(e.target.value)}>
              {['typescript', 'javascript', 'python', 'go', 'rust', 'java', 'sql', 'markdown'].map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          {(tab === 'tests' || tab === 'explain' || tab === 'onboarding') && (
            <div>
              <label className="label">Code / Context</label>
              <Editor height="250px" defaultLanguage={language} theme="vs-dark" value={code} onChange={v => setCode(v ?? '')} options={{ minimap: { enabled: false }, fontSize: 12 }} />
            </div>
          )}
          <button className="btn-primary w-full flex items-center justify-center gap-2" onClick={run} disabled={loading}>
            {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Code2 className="w-4 h-4" />}
            {loading ? 'Generating...' : 'Generate'}
          </button>
        </div>
        <div>
          <label className="label">Output — Qwen3-Coder-480B</label>
          <Editor height="500px" defaultLanguage={language} theme="vs-dark" value={result} onChange={() => {}} options={{ minimap: { enabled: false }, fontSize: 12, readOnly: false }} />
        </div>
      </div>
    </div>
  )
}
