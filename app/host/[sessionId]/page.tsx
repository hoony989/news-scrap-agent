'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { Users, BrainCircuit, QrCode, StopCircle, Copy, Check } from 'lucide-react'
import QRCode from 'qrcode'

interface Option { id: string; text: string; order: number; _count: { votes: number } }
interface Session { id: string; question: string; isActive: boolean; options: Option[]; _count: { votes: number } }

const COLORS = ['#00d4aa','#7c3aed','#f59e0b','#ef4444','#3b82f6','#ec4899','#10b981','#f97316']

export default function HostDashboard() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const [session, setSession]     = useState<Session | null>(null)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [insight, setInsight]     = useState('')
  const [insightLoading, setInsightLoading] = useState(false)
  const [insightVisible, setInsightVisible] = useState(false)
  const [ending, setEnding]       = useState(false)
  const [copied, setCopied]       = useState(false)

  const voteUrl = typeof window !== 'undefined' ? `${window.location.origin}/vote/${sessionId}` : ''

  useEffect(() => {
    if (!voteUrl) return
    QRCode.toDataURL(voteUrl, { width: 220, margin: 2, color: { dark: '#09090f', light: '#f1f5f9' } }).then(setQrDataUrl)
  }, [voteUrl])

  useEffect(() => {
    const fetch_ = async () => {
      try { const r = await fetch(`/api/sessions/${sessionId}`); if (r.ok) setSession(await r.json()) } catch {}
    }
    fetch_()
    const id = setInterval(fetch_, 2000)
    return () => clearInterval(id)
  }, [sessionId])

  const handleEnd = async () => {
    if (!confirm('투표를 종료하시겠습니까?')) return
    setEnding(true)
    await fetch(`/api/sessions/${sessionId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isActive: false }) })
    setEnding(false)
  }

  const handleInsight = useCallback(async () => {
    setInsightLoading(true); setInsightVisible(true)
    const r = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId }) })
    const d = await r.json()
    setInsight(d.insight || d.error || '분석에 실패했습니다.')
    setInsightLoading(false)
  }, [sessionId])

  const copyUrl = () => { navigator.clipboard.writeText(voteUrl); setCopied(true); setTimeout(() => setCopied(false), 2000) }

  const total = session?._count.votes ?? 0

  if (!session) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-3">
        <div className="w-8 h-8 border-2 rounded-full animate-spin mx-auto" style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }} />
        <p style={{ color: 'var(--text-secondary)' }}>세션 로딩 중...</p>
      </div>
    </div>
  )

  return (
    <main className="min-h-screen p-4 lg:p-6">
      <header className="flex items-center justify-between mb-6 pb-4 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-3">
          <div className="px-3 py-1 rounded-full text-xs font-medium"
            style={{ background: session.isActive ? '#00d4aa20' : '#ef444420', color: session.isActive ? '#00d4aa' : '#ef4444' }}>
            {session.isActive ? '● 투표 진행 중' : '■ 투표 종료'}
          </div>
          <div className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
            <Users size={14} /><span>{total}명 참여</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleInsight}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105"
            style={{ background: '#7c3aed20', color: '#a78bfa', border: '1px solid #7c3aed50' }}>
            <BrainCircuit size={16} />AI 인사이트
          </button>
          {session.isActive && (
            <button onClick={handleEnd} disabled={ending}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105 disabled:opacity-50"
              style={{ background: '#ef444420', color: '#ef4444', border: '1px solid #ef444450' }}>
              <StopCircle size={16} />{ending ? '종료 중...' : '투표 종료'}
            </button>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6">
        <aside className="space-y-4">
          <div className="rounded-2xl p-5 border" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <p className="text-xs mb-2 uppercase tracking-widest" style={{ color: 'var(--accent)' }}>투표 질문</p>
            <h2 className="text-xl font-bold leading-snug">{session.question}</h2>
          </div>

          <div className="rounded-2xl p-5 border text-center space-y-3" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-2">
              <QrCode size={16} style={{ color: 'var(--accent)' }} />
              <p className="text-xs uppercase tracking-widest" style={{ color: 'var(--accent)' }}>참여 QR</p>
            </div>
            {qrDataUrl && (
              <div className="flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qrDataUrl} alt="QR 코드" className="rounded-xl w-48 h-48" />
              </div>
            )}
            <button onClick={copyUrl}
              className="flex items-center gap-2 mx-auto px-3 py-1.5 rounded-lg text-xs hover:opacity-80"
              style={{ background: 'var(--border)', color: 'var(--text-secondary)' }}>
              {copied ? <Check size={12} /> : <Copy size={12} />}{copied ? '복사됨!' : '링크 복사'}
            </button>
          </div>

          {insightVisible && (
            <div className="rounded-2xl p-5 border space-y-3 animate-fade-in-up" style={{ background: '#12102a', borderColor: '#7c3aed50' }}>
              <div className="flex items-center gap-2">
                <BrainCircuit size={16} style={{ color: '#a78bfa' }} />
                <p className="text-xs uppercase tracking-widest" style={{ color: '#a78bfa' }}>AI 인사이트</p>
              </div>
              {insightLoading ? (
                <div className="space-y-2">
                  {[80,60,45].map(w => <div key={w} className="h-3 rounded animate-pulse" style={{ background: 'var(--border)', width: `${w}%` }} />)}
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>AI가 분석 중입니다...</p>
                </div>
              ) : (
                <div className="text-sm whitespace-pre-wrap leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{insight}</div>
              )}
            </div>
          )}
        </aside>

        <section>
          <p className="text-xs mb-4 uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>실시간 결과</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {[...session.options].sort((a, b) => b._count.votes - a._count.votes).map((opt, rank) => {
              const votes = opt._count.votes
              const pct   = total > 0 ? Math.round((votes / total) * 100) : 0
              const color = COLORS[opt.order % COLORS.length]
              const isTop = rank === 0 && votes > 0
              return (
                <div key={opt.id} className="rounded-2xl p-5 border transition-all duration-500"
                  style={{ background: isTop ? `${color}15` : 'var(--card)', borderColor: isTop ? `${color}60` : 'var(--border)' }}>
                  {isTop && <div className="text-xs mb-2 font-medium" style={{ color }}>1위</div>}
                  <h3 className="font-semibold text-base mb-4 leading-snug">{opt.text}</h3>
                  <div className="h-1.5 rounded-full mb-3 overflow-hidden" style={{ background: 'var(--border)' }}>
                    <div className="h-full rounded-full transition-all duration-700 ease-out" style={{ width: `${pct}%`, background: color }} />
                  </div>
                  <div className="flex items-end justify-between">
                    <span className="text-3xl font-bold" style={{ color }}>{pct}%</span>
                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{votes}표</span>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </main>
  )
}
