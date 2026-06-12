'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Trash2, Zap, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function CreateSession() {
  const router = useRouter()
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState(['', ''])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const addOption = () => {
    if (options.length < 8) setOptions([...options, ''])
  }

  const removeOption = (index: number) => {
    if (options.length > 2) setOptions(options.filter((_, i) => i !== index))
  }

  const updateOption = (index: number, value: string) => {
    const next = [...options]
    next[index] = value
    setOptions(next)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const validOptions = options.filter((o) => o.trim())
    if (!question.trim()) return setError('질문을 입력해주세요.')
    if (validOptions.length < 2) return setError('선택지를 2개 이상 입력해주세요.')

    setLoading(true)
    const res = await fetch('/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, options: validOptions }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error || '세션 생성에 실패했습니다.')
      setLoading(false)
      return
    }

    const session = await res.json()
    router.push(`/host/${session.id}`)
  }

  return (
    <main className="min-h-screen px-4 py-10">
      <div className="max-w-xl mx-auto space-y-8 animate-fade-in-up">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2 rounded-lg transition-colors hover:opacity-70"
            style={{ color: 'var(--text-secondary)' }}>
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold">새 투표 세션 만들기</h1>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              질문과 선택지를 입력하면 QR 코드가 생성됩니다.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 질문 */}
          <div className="space-y-2">
            <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
              투표 질문
            </label>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="예: 구성원은 어떤 실행 과제를 가장 시급하게 보고 있을까요?"
              rows={3}
              className="w-full rounded-xl px-4 py-3 text-sm resize-none outline-none focus:ring-2 transition-all"
              style={{
                background: 'var(--card)',
                border: '1px solid var(--border)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          {/* 선택지 */}
          <div className="space-y-3">
            <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
              선택지 ({options.length}/8)
            </label>
            {options.map((opt, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-xs w-5 text-center shrink-0"
                  style={{ color: 'var(--text-secondary)' }}>{i + 1}</span>
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => updateOption(i, e.target.value)}
                  placeholder={`선택지 ${i + 1}`}
                  className="flex-1 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 transition-all"
                  style={{
                    background: 'var(--card)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-primary)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => removeOption(i)}
                  disabled={options.length <= 2}
                  className="p-2 rounded-lg transition-colors disabled:opacity-30"
                  style={{ color: 'var(--text-secondary)' }}>
                  <Trash2 size={16} />
                </button>
              </div>
            ))}

            {options.length < 8 && (
              <button
                type="button"
                onClick={addOption}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-colors hover:opacity-80"
                style={{ color: 'var(--accent)', background: 'var(--accent-dim)', border: '1px dashed var(--accent)' }}>
                <Plus size={16} />
                선택지 추가
              </button>
            )}
          </div>

          {error && (
            <p className="text-sm text-red-400 px-1">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-semibold transition-all hover:scale-[1.02] disabled:opacity-60 disabled:scale-100"
            style={{ background: 'var(--accent)', color: '#09090f' }}>
            <Zap size={18} />
            {loading ? '세션 생성 중...' : '투표 시작하기'}
          </button>
        </form>
      </div>
    </main>
  )
}
