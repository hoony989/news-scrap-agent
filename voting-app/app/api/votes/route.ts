import { NextResponse } from 'next/server'
import db from '@/lib/db'
import emitter from '@/lib/events'

export async function POST(request: Request) {
  const { sessionId, optionId } = await request.json()

  if (!sessionId || !optionId) {
    return NextResponse.json({ error: '잘못된 요청입니다.' }, { status: 400 })
  }

  const session = await db.session.findUnique({ where: { id: sessionId } })
  if (!session) {
    return NextResponse.json({ error: '세션을 찾을 수 없습니다.' }, { status: 404 })
  }
  if (!session.isActive) {
    return NextResponse.json({ error: '투표가 종료되었습니다.' }, { status: 400 })
  }

  const vote = await db.vote.create({
    data: { sessionId, optionId },
  })

  emitter.emit(`session:${sessionId}`, { type: 'vote' })

  return NextResponse.json(vote, { status: 201 })
}
