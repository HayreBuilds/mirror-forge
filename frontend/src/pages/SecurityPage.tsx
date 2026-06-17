import { useState } from 'react'
import axios from 'axios'
import { ShieldAlert, Loader, AlertTriangle, CheckCircle } from 'lucide-react'
import Editor from '@monaco-editor/react'

export default function SecurityPage() {
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState('typescript')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const scan = async () => {
    if (!code.trim()) return
    setLoading(true); setResult(null)
    try {
      const res = await axios.post('/api/generate/security-scan', { code, language })
      setResult(res.data)
    } catch (e: any) { alert(e.response?.data?.error ?? e.message) }
    setLoading(false)
  }

  const vulnCount = result ? (result.vulnerabilities?.match(/"severity"/g) ?? []).length : 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-1">Security Vulnerability Scanner</h1>
        <p className="text-gray-400">Nemotron-Ultra — OWASP Top 10, injection attacks, authentication flaws</p>
      </div>
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="label mb-0">Code to Scan</label>
              <select className="text-xs bg-gray-800 border border-gray-700 rounded px-2 py-1 text-gray-300" value={language} onChange={e => setLanguage(e.target.value)}>
                {['typescript', 'javascript', 'python', 'java', 'go'].map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
            <Editor height="350px" defaultLanguage={language} language={language} theme="vs-dark" value={code} onChange={v => setCode(v ?? '')} options={{ minimap: { enabled: false }, fontSize: 12 }} />
          </div>
          <button className="btn-primary w-full flex items-center justify-center gap-2" onClick={scan} disabled={loading || !code.trim()}>
            {loading ? <Loader className="w-4 h-4 animate-spin" /> : <ShieldAlert className="w-4 h-4" />}
            Scan for Vulnerabilities
          </button>
        </div>
        <div className="space-y-4">
          {result && (
            <div className="card">
              <div className="flex items-center gap-3 mb-4">
                {vulnCount > 0 ? <AlertTriangle className="w-5 h-5 text-red-400" /> : <CheckCircle className="w-5 h-5 text-green-400" />}
                <div>
                  <h3 className="font-semibold text-white">Scan Complete</h3>
                  <div className="text-xs text-gray-400">{vulnCount > 0 ? `${vulnCount} potential issues detected` : 'No critical issues found'}</div>
                </div>
              </div>
              <div className="bg-gray-800 rounded-lg p-4 text-xs text-gray-300 whitespace-pre-wrap font-mono overflow-auto max-h-96">
                {result.vulnerabilities}
              </div>
            </div>
          )}
          {loading && (
            <div className="card flex flex-col items-center justify-center py-16">
              <Loader className="w-8 h-8 text-violet-400 animate-spin mb-4" />
              <div className="text-gray-400">Scanning with Nemotron-Ultra...</div>
            </div>
          )}
          {!loading && !result && (
            <div className="card">
              <h3 className="font-semibold text-white mb-4">Vulnerability Categories Checked</h3>
              <div className="space-y-2">
                {['SQL/NoSQL Injection', 'XSS (Cross-Site Scripting)', 'CSRF Vulnerabilities', 'Hardcoded Secrets/Keys', 'Insecure Authentication', 'Path Traversal', 'Insecure Deserialization', 'SSRF Attacks', 'Command Injection', 'Broken Access Control'].map(v => (
                  <div key={v} className="flex items-center gap-2 text-sm text-gray-300">
                    <div className="w-1.5 h-1.5 rounded-full bg-violet-400" />{v}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
