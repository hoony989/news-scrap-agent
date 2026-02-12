import { useState, useEffect } from 'react'
import Header from './components/Header'
import ResultList from './components/ResultList'
import CaptureButton from './components/CaptureButton'
import Settings from './components/Settings'
import { Toaster, toast } from 'react-hot-toast'
import { stitchSnapshots } from './utils/stitcher'
import { analyzeImage } from './services/analyzer'
import type { AnalysisResult } from './services/analyzer'
import { exportToDocx } from './utils/exporter'

function App() {
  const [results, setResults] = useState<AnalysisResult[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingStep, setLoadingStep] = useState<string>('')
  const [showSettings, setShowSettings] = useState(false)
  const [question, setQuestion] = useState('')

  useEffect(() => {
    chrome.storage.local.get(['results'], (data) => {
      if (data.results) {
        setResults(data.results as AnalysisResult[])
      }
    })
  }, [])

  const saveResults = (newResults: AnalysisResult[]) => {
    setResults(newResults)
    chrome.storage.local.set({ results: newResults })
  }

  const handleDelete = (index: number) => {
    const updated = results.filter((_, i) => i !== index)
    saveResults(updated)
    toast.success('Deleted result')
  }

  const handleExport = async () => {
    if (results.length === 0) {
      toast.error('No results to export')
      return
    }
    try {
      await exportToDocx(results)
      toast.success('Report downloaded!')
    } catch (e) {
      console.error(e)
      toast.error('Export failed')
    }
  }

  const handleCapture = async () => {
    if (!question.trim()) {
      toast('Using generic analysis (no specific question)', { icon: 'ℹ️' })
    }

    setLoading(true)
    setLoadingStep('Initializing...')
    
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
      if (!tab.id) throw new Error('No active tab')

      setLoadingStep('Scrolling & Capturing...')
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'START_CAPTURE' })
      
      if (response.status === 'error') throw new Error(response.message)
      
      const { snapshots, totalHeight, viewportHeight } = response.data
      if (!snapshots || snapshots.length === 0) throw new Error('No snapshots captured')

      setLoadingStep('Stitching Images...')
      const stitchedImage = await stitchSnapshots(snapshots, totalHeight, viewportHeight)
      
      setLoadingStep('AI Analysis...')
      const analysis = await analyzeImage(stitchedImage, question)
      
      const newResult: AnalysisResult = {
        ...analysis,
        timestamp: new Date().toLocaleString()
      }
      
      saveResults([newResult, ...results])
      toast.success('Analysis Complete!')
      setQuestion('')

    } catch (err: any) {
      console.error(err)
      toast.error(err.message || 'Process failed')
    } finally {
      setLoading(false)
      setLoadingStep('')
    }
  }

  return (
    <div className="flex flex-col h-screen bg-navy-900 text-slate-100 overflow-hidden font-sans">
      <Header 
        onSettingsClick={() => setShowSettings(!showSettings)} 
        showSettings={showSettings} 
      />
      
      <main className="flex-1 overflow-y-auto p-4 space-y-4 relative scrollbar-thin scrollbar-thumb-navy-700 scrollbar-track-transparent">
        {showSettings ? (
          <Settings />
        ) : (
          <>
            <div className="bg-navy-800 p-4 rounded-lg shadow-md border border-navy-700 relative">
              <h2 className="text-xs font-bold uppercase tracking-wider text-blue-400 mb-2">Analysis Context</h2>
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="w-full h-20 p-3 rounded-md bg-navy-900 border border-navy-700 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500/50 resize-none text-sm leading-relaxed transition-all"
                placeholder="What specific trend or insight are you looking for?"
              />
              {question && (
                <button 
                  onClick={() => setQuestion('')}
                  className="absolute top-4 right-4 text-xs text-slate-500 hover:text-slate-300"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex justify-between items-end pb-1 border-b border-navy-800">
               <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Results ({results.length})</h2>
               {results.length > 0 && (
                 <button 
                   onClick={handleExport}
                   className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors"
                 >
                   Export DOCX
                 </button>
               )}
            </div>
            
            <ResultList results={results} onDelete={handleDelete} />
          </>
        )}
      </main>

      {!showSettings && (
        <div className="p-4 bg-navy-800/90 backdrop-blur-sm border-t border-navy-700 flex flex-col items-center justify-center sticky bottom-0 z-20 shadow-2xl">
          <CaptureButton onClick={handleCapture} loading={loading} />
          {loading && (
            <span className="text-xs text-blue-300 mt-2 animate-pulse">{loadingStep}</span>
          )}
        </div>
      )}
      
      <Toaster 
        position="bottom-center"
        toastOptions={{
          style: {
            background: '#1e293b',
            color: '#fff',
            border: '1px solid #334155',
            fontSize: '14px'
          },
          success: {
            iconTheme: {
              primary: '#3b82f6',
              secondary: '#fff',
            },
          },
        }}
      />
    </div>
  )
}

export default App