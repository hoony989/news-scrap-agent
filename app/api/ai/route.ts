import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import db from '@/lib/db'

const client = new Anthropic()

export async function POST(request: Request) {
  const { sessionId } = await request.json()

  const session = await db.session.findUnique({
    where: { id: sessionId },
    include: {
      options: { orderBy: { order: 'asc' }, include: { _count: { select: { votes: true } } } },
      _count: { select: { votes: true } },
    },
  })

  if (!session) return NextResponse.json({ error: '세션을 찾을 수 없습니다.' }, { status: 404 })
  if (session._count.votes === 0) return NextResponse.json({ error: '투표 데이터가 없습니다.' }, { status: 400 })

  const total = session._count.votes
  const results = session.options
    .map(o => `- ${o.text}: ${o._count.votes}표 (${Math.round((o._count.votes / total) * 100)}%)`)
    .join('\n')

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [{
      role: 'user',
      content: `당신은 조직 의사결정 회의의 투표 결과를 분석하는 전문가입니다.

투표 질문: "${session.question}"
총 참가자: ${total}명

투표 결과:
${results}

다음 형식으로 한국어로 분석해주세요:

**📊 결과 요약**
(2-3문장으로 핵심 결과 요약)

**💡 주요 인사이트**
• (구성원들의 우선순위와 의견 분포에 대한 핵심 인사이트 2-3가지)

**🚀 권고 다음 단계**
• (조직이 취해야 할 구체적인 액션 2-3가지)

간결하고 실용적으로 작성해주세요.`,
    }],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : ''
  return NextResponse.json({ insight: text })
}
