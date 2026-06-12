import Link from 'next/link'
import { BarChart3, Zap, Users, BrainCircuit } from 'lucide-react'

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center space-y-8 animate-fade-in-up">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-sm"
            style={{ borderColor: 'var(--accent)', color: 'var(--accent)', background: 'var(--accent-dim)' }}>
            <Zap size={14} />
            실시간 투표 플랫폼
          </div>
          <h1 className="text-5xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            구성원의 목소리를<br />
            <span style={{ color: 'var(--accent)' }}>실시간</span>으로 듣다
          </h1>
          <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
            QR 코드 하나로 참가자들이 즉시 투표하고,<br />
            AI가 결과를 분석해 인사이트와 권고안을 제공합니다.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {[
            { icon: Users, label: '간편한 참여', desc: 'QR 스캔으로 즉시 투표' },
            { icon: BarChart3, label: '실시간 집계', desc: '투표 즉시 결과 반영' },
            { icon: BrainCircuit, label: 'AI 인사이트', desc: '결과 요약 & 권고안' },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="rounded-xl p-4 border text-left space-y-2"
              style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
              <Icon size={20} style={{ color: 'var(--accent)' }} />
              <p className="font-semibold text-sm">{label}</p>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{desc}</p>
            </div>
          ))}
        </div>

        <Link href="/host/create"
          className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-lg transition-all hover:scale-105"
          style={{ background: 'var(--accent)', color: '#09090f' }}>
          <Zap size={20} />
          투표 세션 시작하기
        </Link>
      </div>
    </main>
  )
}
