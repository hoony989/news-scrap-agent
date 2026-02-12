import { Globe, Settings, X } from 'lucide-react'

interface HeaderProps {
  onSettingsClick: () => void
  showSettings: boolean
}

export default function Header({ onSettingsClick, showSettings }: HeaderProps) {
  return (
    <header className="flex items-center justify-between p-4 bg-navy-900 border-b border-navy-700 shadow-sm sticky top-0 z-10">
      <div className="flex items-center gap-2">
        <Globe className="w-6 h-6 text-blue-500" />
        <h1 className="text-lg font-bold text-slate-100 tracking-tight">Global Trend Summarizer</h1>
      </div>
      <button 
        onClick={onSettingsClick}
        className="p-2 hover:bg-navy-800 rounded-lg transition-colors text-slate-400 hover:text-white"
        aria-label={showSettings ? "Close Settings" : "Open Settings"}
      >
        {showSettings ? <X className="w-5 h-5" /> : <Settings className="w-5 h-5" />}
      </button>
    </header>
  )
}