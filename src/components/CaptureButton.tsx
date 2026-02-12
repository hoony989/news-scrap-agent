import { Camera, Loader2 } from 'lucide-react'

interface CaptureButtonProps {
  onClick: () => void
  loading?: boolean
}

export default function CaptureButton({ onClick, loading }: CaptureButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className={`
        flex items-center gap-2 px-6 py-3 rounded-full font-semibold shadow-lg transition-all
        ${loading 
          ? 'bg-navy-700 text-slate-400 cursor-not-allowed' 
          : 'bg-blue-600 hover:bg-blue-500 text-white hover:shadow-blue-500/25 active:scale-95'
        }
      `}
    >
      {loading ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Analyzing...</span>
        </>
      ) : (
        <>
          <Camera className="w-5 h-5" />
          <span>Capture & Analyze</span>
        </>
      )}
    </button>
  )
}