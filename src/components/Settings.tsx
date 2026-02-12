import { useState, useEffect } from 'react'
import { Save, Key } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Settings() {
  const [apiKey, setApiKey] = useState('')
  const [provider, setProvider] = useState('openai')

  useEffect(() => {
    chrome.storage.local.get(['apiKey', 'provider'], (result) => {
      if (result.apiKey) setApiKey(result.apiKey as string)
      if (result.provider) setProvider(result.provider as string)
    })
  }, [])

  const handleSave = () => {
    chrome.storage.local.set({ apiKey, provider }, () => {
      toast.success('Settings saved!')
    })
  }

  return (
    <div className="p-4 space-y-6">
      <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
        <Key className="w-5 h-5 text-blue-500" />
        Configuration
      </h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">AI Provider</label>
          <select 
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            className="w-full bg-navy-800 border border-navy-700 rounded-lg p-2 text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="openai">OpenAI (GPT-4o)</option>
            <option value="gemini">Google Gemini Pro</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">API Key</label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-..."
            className="w-full bg-navy-800 border border-navy-700 rounded-lg p-2 text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none placeholder-slate-600"
          />
          <p className="text-xs text-slate-500 mt-1">Your key is stored locally in your browser.</p>
        </div>

        <button
          onClick={handleSave}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
        >
          <Save className="w-4 h-4" />
          Save Settings
        </button>
      </div>
    </div>
  )
}