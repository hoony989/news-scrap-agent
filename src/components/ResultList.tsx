import { FileText, Trash2, Clock, Zap } from 'lucide-react'
import type { AnalysisResult } from '../services/analyzer'

interface ResultListProps {
  results: AnalysisResult[]
  onDelete: (index: number) => void
}

export default function ResultList({ results, onDelete }: ResultListProps) {
  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-slate-500 border-2 border-dashed border-navy-700 rounded-lg bg-navy-800/20">
        <FileText className="w-10 h-10 mb-2 opacity-50" />
        <span className="text-sm">No analysis saved yet.</span>
        <span className="text-xs text-slate-600 mt-1">Capture a webpage to start.</span>
      </div>
    )
  }

  return (
    <div className="space-y-4 pb-20"> 
      {results.map((result, idx) => (
        <div 
          key={idx} 
          className="bg-navy-800 rounded-lg border border-navy-700 hover:border-blue-500/30 transition-all duration-300 overflow-hidden shadow-lg group"
        >
          {/* Header */}
          <div className="p-4 border-b border-navy-700 flex justify-between items-start bg-navy-800/50">
            <h3 className="font-bold text-blue-400 leading-tight pr-3 text-sm line-clamp-2">
              {result.title}
            </h3>
            <button 
              onClick={(e) => { e.stopPropagation(); onDelete(idx); }}
              className="text-slate-600 hover:text-red-400 transition-colors p-1 -mr-1 rounded"
              title="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          
          {/* Content */}
          <div className="p-4 space-y-3">
            <div className="text-xs text-slate-300 leading-relaxed">
              <span className="text-slate-500 font-semibold uppercase tracking-wider block mb-1 text-[10px]">Summary</span>
              {result.summary}
            </div>
            
            {result.answer && (
              <div className="bg-blue-900/10 p-3 rounded-md border border-blue-500/10">
                <div className="flex items-center gap-1 mb-1 text-blue-400">
                  <Zap className="w-3 h-3" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Insight</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed font-medium">
                  {result.answer}
                </p>
              </div>
            )}
          </div>
          
          {/* Footer */}
          <div className="px-4 py-2 bg-navy-900/30 text-[10px] text-slate-600 flex justify-between items-center border-t border-navy-700/50">
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {result.timestamp || new Date().toLocaleString()}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}