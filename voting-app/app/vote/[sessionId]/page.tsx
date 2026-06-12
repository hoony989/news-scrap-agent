'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { CheckCircle2, Vote } from 'lucide-react'

interface Option {
  id: string
  text: string
  order: number
}

interface Session {
  id: string
  question: string
  isActive: boolean
  options: Option[]
}

const ACCENT_COLORS = [
  '#00d4aa', '#7c3aed', '#f59e0b', '#ef4444',
  '#3b82f6', '#ec4899', '#10b981', '#f97316',
]

export default function VotePage() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const [session, setSession] = useState<Session | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [alreadyVoted, setAlreadyVoted] = useState(false)

  useEffect(() => {
    const voted = localStorage.getItem(`voted_${sessionId}`)
    if (voted) setAlreadyVoted(true)

    fetch(`/api/sessions/${sessionId}`)
      .then((r) => r.json())
      .then(setSession)
  }, [sessionId])

  const handleSubmit = async () => {
    if (!selected) return
    setSubmitting(true)
    setError('')

    const res = await fetch('/api/votes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, optionId: selected }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error || '투표에 실패했습니다.')
      setSubmitting(false)
      return
    }

    localStorage.setItem(`voted_${sessionId}`, '1')
    setSubmitted(true)
    setSubmitting(false)
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 rounded-full animate-spin"
          style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }} />
      </div>
    )
  }

  if (alreadyVoted || submitted) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center space-y-4 animate-fade-in-up">
          <CheckCircle2 size={64} className="mx-auto" style={{ color: 'var(--accent)' }} />
          <h2 className="text-2xl font-bold">투표 완료!</h2>
          <p style={{ color: 'var(--text-secondary)' }}>소중한 의견 감사합니다.<br />결과는 진행자 화면에서 확인하세요.</p>
        </div>
      </main>
    )
  }

  if (!session.isActive) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold">투표가 종료되었습니다</h2>
          <p style={{ color: 'var(--text-secondary)' }}>이 세션의 투표가 마감되었습니다.</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen px-4 py-10">
      <div className="max-w-lg mx-auto space-y-6 animate-fade-in-up">
        {/* 질문 */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--accent)' }}>
            <Vote size={14} />
            실시간 투표 참여
          </div>
          <h1 className="text-2xl font-bold leading-snug">{session.question}</h1>
        </div>

        {/* 선택지 */}
        <div className="space-y-3">
          {session.options.map((opt) => {
            const color = ACCENT_COLORS[opt.order % ACCENT_COLORS.length]
            const isSelected = selected === opt.id

            return (
              <button
                key={opt.id}
                onClick={() => setSelected(opt.id)}
                className="w-full text-left rounded-2xl p-4 border transition-all duration-200 hover:scale-[1.02]"
                style={{
                  background: isSelected ? `${color}20` : 'var(--card)',
                  borderColor: isSelected ? color : 'var(--border)',
                  boxShadow: isSelected ? `0 0 0 1px ${color}` : 'none',
                }}>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all"
                    style={{
                      borderColor: isSelected ? color : 'var(--border)',
                      background: isSelected ? color : 'transparent',
                    }}>
                    {isSelected && <div className="w-2 h-2 rounded-full bg-black" />}
                  </div>
                  <span className="font-medium">{opt.text}</span>
                </div>
              </button>
            )
          })}
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          onClick={handleSubmit}
          disabled={!selected || submitting}
          className="w-full py-4 rounded-2xl font-semibold text-lg transition-all hover:scale-[1.02] disabled:opacity-40 disabled:scale-100"
          style={{ background: 'var(--accent)', color: '#09090f' }}>
          {submitting ? '제출 중...' : '투표하기'}
        </button>
      </div>
    </main>
  )
}
